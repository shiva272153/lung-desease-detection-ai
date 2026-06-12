# Hospital MedAI - Quickstart & Installation Guide

Welcome to the MedAI Hospital Management System! This guide specifies exactly how to install dependencies and boot up this project on any new system from scratch.

---

## 🛠️ Prerequisites
Make sure you have these installed globally on your new machine before starting:
1. **Node.js**: (v18+) - Required for the Frontend React App.
2. **Python**: (v3.10+) - Required for the Backend Flask API.
3. **MongoDB**: Installed locally and running on port `27017` *(If you want database features)*.

---

## 1️⃣ Frontend Installation (React/Vite)
*Pura Frontend ka UI aur React components yahan run honge.*

1. Open your terminal at the main project folder (`lung-disease-detection-ai`).
2. Type the following commands to install dependencies and run:
```bash
npm install     # 1. Yeh Frontend ke saare packages download kar lega
npm run dev     # 2. Frontend web server start karne ke liye
```
3. A link will pop up like `http://localhost:5173`. Click it to open your UI!

---

## 2️⃣ Backend Installation (Flask API & AI)
*Sara database connection aur AI Image Processing backend handle karta hai.*

Open a **New Terminal Session** (don't close the frontend one!):

```bash
# 1. Backend directory mein jaayein
cd backend

# 2. Naya Virtual Environment banayein 
python -m venv venv

# 3. Environment Activate Karein (WINDOWS)
.\venv\Scripts\activate
# (For Mac/Linux use: source venv/bin/activate)

# 4. Libraries Install Karein (Tensorflow, Flask, etc.)
pip install -r requirements.txt
```

---

## 3️⃣ AI Model Training (Crucial for Accuracy)
*Since models are large and trained weights aren't always accurate without data, you need to set up the AI.*

```bash
# Isi activated terminal ke andar (backend folder me run karein):
python train_model.py
```
> **⚠️ IMPORTANT AI NOTE:**
> Agar aapko 100% accurate predictions chahiyein medical images par, toh `backend/dataset/` ka folder banake usme apne X-Ray image data daalein (`dataset/Normal`, `dataset/Pneumonia`, `dataset/Fibrosis`). Ye script Transfer Learning use karke MobileNetV2 architecture se real weights train kar degi! Agar dataset folder nahi hoga, yeh automatically dummy weights train karegi bas architecture fallback testing ke liye.

---

## 4️⃣ Database Seeding & Running API Server

Ab database me kuch nakli patients/doctors daalne ke liye ye commands likhein:
```bash
# Dummy Data seed karein (Terminal in 'backend' folder)
python seed_db.py

# Final step: Apne server ko start kardo!
python app.py
```
*Aapko message aayega:* `Running on http://0.0.0.0:5000`

---

## 🎉 Done!
Aapka project 100% connect aur setup ho chuka hai. Frontend aapse interaction lega, Backend data handle karega, aur AI `backend/dataset` ka deep learning knowledge use karke bimari pakad lega!
