import os
import sys
import numpy as np
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.models import Sequential, Model
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.preprocessing import image_dataset_from_directory
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

def build_transfer_learning_model(input_shape=(150, 150, 3), num_classes=3):
    """
    Builds a robust model using MobileNetV2 for transfer learning on Medical Images.
    """
    # Load pre-trained MobileNetV2 without the top dense layers
    base_model = MobileNetV2(
        weights='imagenet', 
        include_top=False, 
        input_shape=input_shape
    )
    
    # Freeze the base model to prevent destroying pre-trained features
    base_model.trainable = False

    # Add custom head for our specific classification (Normal, Pneumonia, Fibrosis)
    inputs = tf.keras.Input(shape=input_shape)
    
    # Optional data augmentation could be added here in a real scenario
    
    # The pre-trained model
    x = base_model(inputs, training=False)
    
    # Global average pooling reduces the dimensions
    x = GlobalAveragePooling2D()(x)
    
    # Dense layer for learning combinations of features
    x = Dense(128, activation='relu')(x)
    x = Dropout(0.5)(x)
    
    # Final output layer
    outputs = Dense(num_classes, activation='softmax')(x)
    
    model = Model(inputs, outputs)
    
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    return model

def train_model():
    print("==================================================================")
    print("    STARTING ACCURATE AI MODEL TRAINING (TRANSFER LEARNING)       ")
    print("==================================================================")
    
    # Define paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_dir = os.path.join(base_dir, 'dataset')
    
    img_height, img_width = 150, 150
    batch_size = 32
    
    # Check if real dataset exists
    if os.path.exists(dataset_dir) and len(os.listdir(dataset_dir)) > 0:
        print(f"[INFO] Real dataset found at: {dataset_dir}")
        print("[INFO] Attempting to load real images for high accuracy...")
        try:
            train_dataset = image_dataset_from_directory(
                dataset_dir,
                validation_split=0.2,
                subset="training",
                seed=123,
                image_size=(img_height, img_width),
                batch_size=batch_size
            )
            
            val_dataset = image_dataset_from_directory(
                dataset_dir,
                validation_split=0.2,
                subset="validation",
                seed=123,
                image_size=(img_height, img_width),
                batch_size=batch_size
            )
            
            # Apply preprocessing specific to MobileNetV2
            normalization_layer = tf.keras.layers.Rescaling(1./127.5, offset=-1)
            train_dataset = train_dataset.map(lambda x, y: (normalization_layer(x), y))
            val_dataset = val_dataset.map(lambda x, y: (normalization_layer(x), y))

            print("[INFO] Building Model...")
            model = build_transfer_learning_model()
            
            print("[INFO] Commencing Training on Real Data...")
            model.fit(
                train_dataset,
                validation_data=val_dataset,
                epochs=10
            )

            # Save the trained model
            model_path = os.path.join(base_dir, 'model.keras')
            model.save(model_path)
            print(f"\n[SUCCESS] Model successfully trained and saved to: {model_path}")
            return
            
        except Exception as e:
            print(f"[ERROR] Failed to load dataset correctly. Error: {e}")
            print("[INFO] Falling back to Architecture Test mode...")
            
    else:
        print("\n!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
        print(" [WARNING] LOCAL DATASET NOT FOUND")
        print(f" Directory missing or empty: {dataset_dir}")
        print(" To achieve accurate predictions, you MUST place real X-ray images")
        print(" organized in subfolders by class (e.g., Normal, Pneumonia, Fibrosis)")
        print(" inside the 'dataset' folder.")
        print("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n")
        print("[INFO] Proceeding with a test generation using synthetic data just")
        print("[INFO] to compile and save the new Transfer Learning Architecture...\n")
        
    # ------------- FALLBACK ARCHITECTURE TEST -------------
    num_samples = 150
    # Simulate images
    print("Generating synthetic noise data to test the new architecture...")
    X_train = np.random.rand(num_samples, img_height, img_width, 3).astype('float32') * 255.0
    # MobileNetV2 expects values scaled differently, we'll apply it manually here
    X_train = preprocess_input(X_train)
    
    y_train = np.random.randint(0, 3, size=(num_samples,))
    
    print("[INFO] Building MobileNetV2 Architecture...")
    model = build_transfer_learning_model()
    
    print("[INFO] Running a dummy epoch to compile weights...")
    model.fit(X_train, y_train, epochs=1, batch_size=16, verbose=1)
    
    # Save the model
    model_path = os.path.join(base_dir, 'model.keras')
    model.save(model_path)
    print(f"\n[SUCCESS] Transfer Learning Model Architecture saved to: {model_path}")
    print("\n[NOTE] You MUST provide real images in 'backend/dataset' folder")
    print("       and re-run this script to get accurate AI predictions!")

if __name__ == '__main__':
    train_model()
