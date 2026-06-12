import os
from pymongo import MongoClient
from dotenv import load_dotenv
import time

def setup_database():
    load_dotenv()
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
    
    try:
        client = MongoClient(MONGO_URI)
        db = client["medai_hospital_db"]
        
        # 1. Clear existing collections to ensure a fresh setup
        print("Flushing old data...")
        db.patients.drop()
        db.doctors.drop()
        db.reports.drop()
        db.appointments.drop()

        print("Setting up MongoDB Collections...")

        # 2. Patients Collection setup
        patients_data = [
            {"name": "John Doe", "age": "45", "gender": "Male", "status": "Active", "created_at": time.time(), "lastVisit": "2026-03-10"},
            {"name": "Sarah Jenkins", "age": "32", "gender": "Female", "status": "Active", "created_at": time.time(), "lastVisit": "2026-04-01"}
        ]
        result = db.patients.insert_many(patients_data)
        patient_ids = result.inserted_ids
        print(f"-> Created {len(patient_ids)} Patients.")

        # 3. Doctors Collection setup
        doctors_data = [
            {"name": "Dr. Adam Smith", "specialty": "Pulmonologist", "status": "Active"},
            {"name": "Dr. Emily Chen", "specialty": "Radiologist", "status": "Active"}
        ]
        db.doctors.insert_many(doctors_data)
        print("-> Created Doctors Database.")

        # 4. Reports Collection setup
        reports_data = [
            {
                "patientId": str(patient_ids[0]),
                "patient": "John Doe",
                "aiResult": "Pneumonia",
                "confidence": 94.2,
                "description": "Mild lower lobe consolidation found.",
                "date": time.strftime("%Y-%m-%d"),
                "status": "Pending Review"
            }
        ]
        db.reports.insert_many(reports_data)
        print("-> Generated dummy Reports mapped to Patient IDs.")

        # 5. Appointments Collection setup
        appointments_data = [
            {
                "patientId": str(patient_ids[1]),
                "doctor_name": "Dr. Adam Smith",
                "date": "2026-04-20",
                "time": "14:30",
                "status": "Scheduled"
            }
        ]
        db.appointments.insert_many(appointments_data)
        print("-> Bootstrapped Appointment timelines.")

        print("\n✅ MongoDB Database 'medai_hospital_db' successfully configured and populated!")

    except Exception as e:
        print(f"Error configuring MongoDB: {e}")

if __name__ == "__main__":
    setup_database()
