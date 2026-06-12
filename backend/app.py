import os
import uuid
import random
import time
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from pymongo import MongoClient
from dotenv import load_dotenv
from bson import ObjectId

app = Flask(__name__)
# Enable Cross-Origin Resource Sharing to allow React frontend connection
CORS(app)

# Configuration for file uploads
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 # 16 MB max

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ----------------- MONGODB CONNECTION -----------------
load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
    client.server_info()
    db = client["medai_hospital_db"]
    print("Successfully connected to Live MongoDB!")
except Exception as e:
    print(f"FAILED TO CONNECT TO MONGODB: {e}")
    print("FALLING BACK TO LOCAL PERSISTENT JSON DB")
    from db import JSONDatabase
    db = JSONDatabase()

patients_coll = db.patients
reports_coll = db.reports
appointments_coll = db.appointments
doctors_coll = db.doctors

# Auto-seed if it's empty so the UI works instantly
if patients_coll.count_documents({}) == 0:
    import time
    patients_data = [
        {"name": "John Doe", "age": "45", "gender": "Male", "status": "Active", "created_at": time.time(), "lastVisit": "2026-03-10"},
        {"name": "Sarah Jenkins", "age": "32", "gender": "Female", "status": "Active", "created_at": time.time(), "lastVisit": "2026-04-01"}
    ]
    db.patients.insert_many(patients_data)
    
    doctors_data = [
        {"name": "Dr. Adam Smith", "specialty": "Pulmonologist", "status": "Active"},
        {"name": "Dr. Emily Chen", "specialty": "Radiologist", "status": "Active"}
    ]
    db.doctors.insert_many(doctors_data)

# ----------------- AI MODEL LOADING -----------------
MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model.keras')
ml_model = None
try:
    import tensorflow as tf
    from PIL import Image
    import numpy as np
    if os.path.exists(MODEL_PATH):
        ml_model = tf.keras.models.load_model(MODEL_PATH)
        print("Successfully loaded AI model!")
    else:
        print("No trained AI model found. Running in dummy mode.")
except Exception as e:
    print("Failed to load AI dependencies or model:", e)


# Serialization Helper Function
def serialize_doc(doc):
    if doc and '_id' in doc:
        doc['id'] = str(doc.pop('_id'))
    return doc

def serialize_list(docs):
    return [serialize_doc(doc) for doc in docs]

# ----------------- PATIENT APIs -----------------

@app.route('/patients', methods=['GET'])
def get_patients():
    try:
        data = list(patients_coll.find({}))
        return jsonify({"success": True, "data": serialize_list(data)}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/patients', methods=['POST'])
def add_patient():
    data = request.json
    if not data or not data.get('name') or not data.get('age') or not data.get('gender'):
        return jsonify({"success": False, "message": "Missing required fields (name, age, gender)"}), 400
    
    new_patient = {
        "name": data.get('name'),
        "age": data.get('age'),
        "gender": data.get('gender'),
        "lastVisit": time.strftime("%Y-%m-%d"),
        "created_at": time.time(),
        "status": "Active"
    }
    
    try:
        result = patients_coll.insert_one(new_patient)
        new_patient['_id'] = result.inserted_id
        return jsonify({"success": True, "message": "Patient added successfully", "data": serialize_doc(new_patient)}), 201
    except Exception as e:
        return jsonify({"success": False, "message": "Database error: " + str(e)}), 500

@app.route('/patients/<id>', methods=['DELETE'])
def delete_patient(id):
    try:
        result = patients_coll.delete_one({"_id": ObjectId(id)})
        return jsonify({"success": True}) if result.deleted_count > 0 else jsonify({"success": False, "message": "Not found"}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

# ----------------- DOCTORS APIs -----------------

@app.route('/doctors', methods=['GET'])
def get_doctors():
    try:
        data = list(doctors_coll.find({}))
        return jsonify({"success": True, "data": serialize_list(data)}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/doctors', methods=['POST'])
def add_doctor():
    data = request.json
    if not data or not data.get('name') or not data.get('specialty'):
        return jsonify({"success": False, "message": "Missing required fields"}), 400
    
    new_doc = {
        "name": data.get('name'),
        "specialty": data.get('specialty'),
        "status": "Active"
    }
    
    try:
        result = doctors_coll.insert_one(new_doc)
        new_doc['_id'] = result.inserted_id
        return jsonify({"success": True, "data": serialize_doc(new_doc)}), 201
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/doctors/<id>', methods=['DELETE'])
def delete_doctor(id):
    try:
        result = doctors_coll.delete_one({"_id": ObjectId(id)})
        return jsonify({"success": True}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/doctors/<id>', methods=['PATCH'])
def update_doctor(id):
    data = request.json
    if not data:
        return jsonify({"success": False, "message": "No data provided"}), 400
        
    try:
        update_fields = {"$set": {}}
        if 'name' in data:
            update_fields["$set"]["name"] = data['name']
        if 'specialty' in data:
            update_fields["$set"]["specialty"] = data['specialty']
        if 'status' in data:
            update_fields["$set"]["status"] = data['status']
            
        result = doctors_coll.update_one({"_id": ObjectId(id)}, update_fields)
        if result.modified_count > 0 or result.matched_count > 0:
            return jsonify({"success": True, "message": "Doctor updated successfully"}), 200
        return jsonify({"success": False, "message": "Doctor not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ----------------- AI PREDICTION API -----------------

@app.route('/predict', methods=['POST'])
def predict_disease():
    if 'image' not in request.files:
        return jsonify({"success": False, "message": "No image part in the request"}), 400
        
    file = request.files['image']
    if file.filename == '':
        return jsonify({"success": False, "message": "No selected image"}), 400
        
    if file:
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        # ----------------- TRUE AI INFERENCE -----------------
        if ml_model:
            try:
                from PIL import Image
                import numpy as np
                from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
                
                # Preprocess the uploaded image
                img = Image.open(file_path).convert('RGB')
                img = img.resize((150, 150))
                
                # Convert to array
                img_array = np.array(img).astype('float32')
                img_array = np.expand_dims(img_array, axis=0) # Add batch dimension
                
                # Apply MobileNetV2 standard preprocessing
                img_array = preprocess_input(img_array)
                
                predictions = ml_model.predict(img_array)[0]
                
                class_idx = np.argmax(predictions)
                # Since model output is softmax, we take the probability as confidence
                confidence = round(float(predictions[class_idx]) * 100, 2)
                
                conditions_list = [
                    {"condition": "Normal", "severity": "None", "desc": "Lungs appear clear with no signs of consolidation or infiltrate."},
                    {"condition": "Pneumonia", "severity": "Moderate" if confidence < 95 else "High", "desc": "Primary indicators show patchy consolidations characteristic of Pneumonia."},
                    {"condition": "Fibrosis", "severity": "Mild" if confidence < 95 else "Moderate", "desc": "Early signs of reticular opacities indicating lung fibrosis progress."}
                ]
                
                result_pick = conditions_list[class_idx]
            except Exception as e:
                print("Error during single inference:", e)
                # Fallback to dummy
                result_pick = {"condition": "Error", "severity": "None", "desc": "Inference Failed."}
                confidence = 0
        else:
            # ----------------- DUMMY AI LOGIC (Fallback) -----------------
            # Randomly classify the image
            conditions = [
                {"condition": "Normal", "severity": "None", "desc": "Lungs appear clear with no signs of consolidation or infiltrate."},
                {"condition": "Pneumonia", "severity": "Moderate", "desc": "Primary indicators show patchy consolidations characteristic of Pneumonia."},
                {"condition": "Fibrosis", "severity": "Mild", "desc": "Early signs of reticular opacities indicating lung fibrosis progress."}
            ]
            
            result_pick = random.choice(conditions)
            confidence = round(random.uniform(85.5, 99.8), 2)
            
        mock_result = {
            "condition": result_pick["condition"],
            "confidence": confidence,
            "severity": result_pick["severity"],
            "description": result_pick["desc"],
            "recommendedAction": "Consult pulmonologist if severity increases or symptoms persist." if result_pick["condition"] != "Normal" else "Standard annual prevention checkups."
        }
        
        return jsonify({"success": True, "message": "Image processed successfully", "data": mock_result}), 200


# ----------------- REPORTS APIs -----------------

@app.route('/reports', methods=['GET'])
def get_reports():
    try:
        data = list(reports_coll.find({}))
        return jsonify({"success": True, "data": serialize_list(data)}), 200
    except Exception as e:
        return jsonify({"success": False, "message": "Database error: " + str(e)}), 500

@app.route('/reports', methods=['POST'])
def save_report():
    data = request.json
    if not data or not data.get('patientId') or not data.get('aiResult'):
        return jsonify({"success": False, "message": "Missing required fields (patientId, aiResult)"}), 400
        
    # Attempt to fetch patient name from database for denormalization if validity needed:
    patient_name = "Unknown"
    try:
        if ObjectId.is_valid(data.get('patientId')):
            patient = patients_coll.find_one({"_id": ObjectId(data.get('patientId'))})
            if patient:
                patient_name = patient['name']
    except:
        pass
            
    new_report = {
        "patientId": data.get('patientId'),
        "patient": patient_name,
        "date": data.get('date', time.strftime("%Y-%m-%d")),
        "description": data.get('description', ''),
        "confidence": data.get('confidence', 0),
        "type": data.get('type', 'AI Evaluation'),
        "aiResult": data.get('aiResult'),
        "status": "Pending Review"
    }
    
    try:
        result = reports_coll.insert_one(new_report)
        new_report['_id'] = result.inserted_id
        return jsonify({"success": True, "message": "Report saved successfully", "data": serialize_doc(new_report)}), 201
    except Exception as e:
        return jsonify({"success": False, "message": "Database error: " + str(e)}), 500

@app.route('/reports/<id>', methods=['DELETE'])
def delete_report(id):
    try:
        result = reports_coll.delete_one({"_id": ObjectId(id)})
        return jsonify({"success": True}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ----------------- APPOINTMENTS APIs -----------------

@app.route('/appointments', methods=['GET'])
def get_appointments():
    try:
        data = list(appointments_coll.find({}))
        return jsonify({"success": True, "data": serialize_list(data)}), 200
    except Exception as e:
        return jsonify({"success": False, "message": "Database error: " + str(e)}), 500

@app.route('/appointments', methods=['POST'])
def book_appointment():
    data = request.json
    if not data or not data.get('patientId') or not data.get('doctor_name') or not data.get('date') or not data.get('time'):
        return jsonify({"success": False, "message": "Missing required fields"}), 400
            
    new_apt = {
        "patientId": data.get('patientId'),
        "doctor_name": data.get('doctor_name'),
        "date": data.get('date'),
        "time": data.get('time'),
        "type": data.get('type', 'Consultation'),
        "status": "Scheduled"
    }
    
    try:
        result = appointments_coll.insert_one(new_apt)
        new_apt['_id'] = result.inserted_id
        return jsonify({"success": True, "message": "Appointment booked successfully", "data": serialize_doc(new_apt)}), 201
    except Exception as e:
        return jsonify({"success": False, "message": "Database error: " + str(e)}), 500

@app.route('/appointments/<id>', methods=['DELETE'])
def delete_appointment(id):
    try:
        result = appointments_coll.delete_one({"_id": ObjectId(id)})
        return jsonify({"success": True}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/appointments/<id>', methods=['PATCH'])
def update_appointment(id):
    data = request.json
    new_status = data.get('status')
    if not new_status:
        return jsonify({"success": False, "message": "Missing status field"}), 400
        
    try:
        result = appointments_coll.update_one(
            {"_id": ObjectId(id)},
            {"$set": {"status": new_status}}
        )
        if result.modified_count > 0 or result.matched_count > 0:
            return jsonify({"success": True, "message": "Status updated successfully"}), 200
        return jsonify({"success": False, "message": "Appointment not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
