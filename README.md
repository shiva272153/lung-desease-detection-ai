# 🏥 MedAI: AI-Powered Lung Disease Detection & Hospital Management System

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white&style=flat-square)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white&style=flat-square)](https://vite.dev/)
[![Flask](https://img.shields.io/badge/Flask-3.0-000000?logo=flask&logoColor=white&style=flat-square)](https://flask.palletsprojects.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15-FF6F00?logo=tensorflow&logoColor=white&style=flat-square)](https://www.tensorflow.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

MedAI is a web application designed for hospitals to manage patients, schedule appointments, and leverage **AI-powered deep learning models** to detect lung diseases (like Pneumonia or Fibrosis) from chest X-Ray/CT scans. 

The application is built on a modern tech stack containing a responsive **React 19 + Vite** frontend, a **Flask (Python) REST API** backend, and utilizes **TensorFlow/MobileNetV2** for chest scan classifications. 

---

## 🚀 Key Features

*   **👥 Role-Based Portals**:
    *   **Admin Dashboard**: Manage active doctors, control registrations, monitor hospital stats, and review diagnostics overview.
    *   **Doctor Dashboard**: View appointments, register new patients, trigger AI analysis on chest scans, print reports, and review patients' medical history.
    *   **Patient Dashboard**: Access diagnostic results, view active appointments, and download official PDF medical reports.
*   **🧠 AI Diagnostics Engine**: Auto-processes and normalizes X-Ray scans to run deep-learning inference. Returns disease classification status with a confidence rating.
*   **📑 PDF Export Engine**: Generate clean, print-ready digital reports with patient details, evaluation dates, and AI scans.
*   **💾 Database Fallback**: Natively supports live MongoDB connectivity, with an automatic local JSON-based persistent fallback if MongoDB isn't running, making the system run out-of-the-box without complex setup.

---

## 📂 Project Structure

```bash
lung-disease-detection-ai/
├── backend/                  # Flask REST API & TensorFlow Engine
│   ├── uploads/              # Local uploaded patient scans (ignored in Git)
│   ├── app.py                # Main API entrypoint
│   ├── db.py                 # MongoDB connection & local JSON DB fallback utility
│   ├── database.json         # Local fallback database (ignored in Git)
│   ├── seed_db.py            # Database initializer script
│   ├── train_model.py        # Deep learning training script (Transfer Learning)
│   ├── model.keras           # Trained weights for neural network (ignored in Git)
│   └── requirements.txt      # Python dependencies
├── src/                      # React 19 Frontend Web Application
│   ├── components/           # UI elements (Cards, Buttons, Layouts, Sidebar)
│   ├── pages/                # Page views (Dashboard, Patients, AI Diagnostics, Reports)
│   ├── App.jsx               # Routes and Authentication Provider
│   └── index.css             # Unified CSS Design Tokens & Utilities
├── .env                      # Local environment configuration
├── vite.config.js            # Frontend bundler settings
└── QUICKSTART.md             # Developer setup guidelines
```

---

## 🛠️ Prerequisites

Ensure you have the following installed on your machine:
*   **Node.js** (v18 or above)
*   **Python** (v3.10 or above)
*   **MongoDB Community Server** (Optional — the app automatically switches to local JSON storage if MongoDB is not running!)

---

## 💻 Installation & Local Setup

Follow these steps to boot up both the **Frontend** and **Backend** servers locally.

### 1️⃣ Frontend Setup (React/Vite)

1.  Open a terminal inside the root project directory:
    ```bash
    npm install
    ```
2.  Start the Vite local development server:
    ```bash
    npm run dev
    ```
3.  The frontend is now running at `http://localhost:5173`.

---

### 2️⃣ Backend Setup (Flask API)

1.  Open a **second, separate terminal** in the root directory and change directories into `backend`:
    ```bash
    cd backend
    ```
2.  Create and activate a Python virtual environment:
    ```bash
    # Create the virtual environment
    python -m venv venv

    # Activate on Windows:
    .\venv\Scripts\activate

    # Activate on macOS/Linux:
    source venv/bin/activate
    ```
3.  Install the backend Python dependencies:
    ```bash
    pip install -r requirements.txt
    ```

---

### 3️⃣ AI Model Preparation & Training (Optional but recommended)

Before starting the server, you should prepare the AI Model weights.
*   **Automatic Fallback (Dummy Mode)**: If you run the server directly, the system will use a mock prediction routine.
*   **Train real weights (MobileNetV2)**: 
    1.  Create a folder `backend/dataset/` with three subfolders: `Normal`, `Pneumonia`, and `Fibrosis`.
    2.  Place your training X-Ray images in their respective directories.
    3.  Run the training script to perform transfer learning and generate a real `model.keras` file:
        ```bash
        python train_model.py
        ```

---

### 4️⃣ Seeding & Launching Flask

1.  Seed some mock patients, doctors, and appointment records so the UI is populated immediately:
    ```bash
    python seed_db.py
    ```
2.  Start the Flask backend server:
    ```bash
    python app.py
    ```
3.  The API backend is now running at `http://localhost:5000`.

---

## 🔐 Environment Variables

You can configure environment configurations in the root `.env` file:

```ini
# Frontend settings (Used by Vite)
VITE_API_URL=http://localhost:5000

# Backend settings
MONGO_URI=mongodb://localhost:27017/
```

*For live production deployment, replace `VITE_API_URL` with your hosted API endpoint (e.g. `https://your-backend.onrender.com`).*

---

## 👥 Demo Logins

When starting the project for the first time, you can log in using these default credentials:

| Portal Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `password` |
| **Doctor** | `doctor` | `password` |
| **Patient** | `patient` | `password` *(or select "Enroll Patient" on the landing page)* |

---

## ☁️ Deployment Guide

### A. Backend (Flask API) on Render
1.  Connect your GitHub repository to **Render**.
2.  Select **Web Service**.
3.  Configure parameters:
    *   **Root Directory**: `backend`
    *   **Build Command**: `pip install -r requirements.txt`
    *   **Start Command**: `gunicorn app:app`
4.  Configure `MONGO_URI` environment variable if using MongoDB Atlas.

### B. Frontend (React) on Netlify / Vercel
1.  Connect your repository to **Netlify**.
2.  Configure build settings:
    *   **Build Command**: `npm run build`
    *   **Publish Directory**: `dist`
3.  Add the environment variable `VITE_API_URL` and point it to your deployed Render URL.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*🏥 MedAI is created as an academic prototype to showcase deep-learning-assisted healthcare management interfaces. It is not certified for clinical diagnostic use.*
