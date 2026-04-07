# 🏥 LifeCare Hospital Application

> MERN Stack · React 18 + Vite · Node.js + Express · MongoDB Atlas · WebSocket

---

## 📁 Project Structure

```
hospital/
├── backend/
│   ├── config/
│   │   └── seed.js              ← Seeds 25 patients on first run
│   ├── middleware/
│   │   └── auth.js              ← JWT auth middleware
│   ├── models/
│   │   ├── Patient.js           ← Patient schema
│   │   └── BloodRequest.js      ← Blood request schema
│   ├── routes/
│   │   ├── auth.js              ← POST /api/auth/login
│   │   ├── patients.js          ← CRUD /api/patients
│   │   └── bloodRequests.js     ← POST/GET /api/blood-requests
│   ├── users.json               ← Nurse staff user (no bcrypt)
│   ├── server.js                ← Express + WebSocket entry
│   ├── package.json
│   └── .env                     ← Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx        ← Sidebar + nav shell
    │   │   ├── Layout.module.css
    │   │   ├── StatCard.jsx      ← Reusable stat card
    │   │   ├── BloodGroupBadge.jsx
    │   │   ├── StatusBadge.jsx
    │   │   ├── Toast.jsx
    │   │   └── useToast.js
    │   ├── context/
    │   │   ├── AuthContext.jsx   ← JWT auth state
    │   │   └── useWebSocket.js   ← WS hook with reconnect
    │   ├── pages/
    │   │   ├── LoginPage.jsx     ← Login screen
    │   │   ├── HomePage.jsx      ← Dashboard + stats
    │   │   ├── PatientsPage.jsx  ← 25 patients + Request Blood
    │   │   └── RequestsPage.jsx  ← Blood request tracking
    │   ├── App.jsx               ← Router
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js            ← Port 3100, proxy → 4001
    └── package.json
```

---

## ⚙️ Setup

### 1. Configure `.env` (backend)

```env
PORT=4001
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/lifecare_hospital?retryWrites=true&w=majority
JWT_SECRET=hospital_jwt_secret_2026
BLOODBANK_API=http://localhost:4002
HOSPITAL_LAT=12.9815
HOSPITAL_LON=80.2180
```

### 2. Run Backend

```bash
cd backend
npm install
npm run dev
```

Expected output:
```
✅ MongoDB Atlas connected
✅ 25 patients seeded successfully
🚀 Hospital Backend  → http://localhost:4001
🔌 WebSocket         → ws://localhost:4001
```

### 3. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: **http://localhost:3100**

---

## 🔑 Login Credentials

| Email                  | Password   | Role         |
|------------------------|------------|--------------|
| nurse@lifecare.com     | Staff@123  | Nurse Staff  |

---

## 🌐 API Reference

### Auth (Public)
```
POST /api/auth/login          { email, password }
```

### Patients (Protected — Bearer token required)
```
GET    /api/patients           ?search=&bloodGroup=&status=
GET    /api/patients/stats     { total, sent, pending, critical }
GET    /api/patients/:id
POST   /api/patients           { name, age, bloodGroup, disease, requiredUnits, location }
PATCH  /api/patients/:id       partial update
DELETE /api/patients/:id
```

### Blood Requests (Protected)
```
GET    /api/blood-requests            list all
GET    /api/blood-requests/stats      { total, pending, processing, fulfilled }
POST   /api/blood-requests            send to blood bank
PATCH  /api/blood-requests/:id/status { status }
```

---

## 🔄 Blood Request Flow

```
Nurse clicks "Request Blood"
        ↓
POST /api/blood-requests (Hospital Backend :4001)
        ↓
Save BloodRequest to MongoDB
        ↓
Forward to Blood Bank: POST http://localhost:4002/api/requests/hospital-request
        ↓
{ hospitalRequestId, patientName, bloodGroup, requiredUnits, location, hospitalLat, hospitalLon }
        ↓
Blood Bank runs OSRM + ML → returns top 5 donors
```

---

## 🩺 Seeded Patients (25)

| # | Name              | Blood Group | Disease              |
|---|-------------------|-------------|----------------------|
| 1 | Arjun Sharma      | O+          | Anemia               |
| 2 | Lakshmi Devi      | B+          | Thalassemia          |
| 3 | Pradeep Kumar     | A+          | Trauma Surgery       |
| 4 | Meena Rajan       | AB+         | Leukemia             |
| 5 | Suresh Babu       | O-          | Cardiac Surgery      |
| 6 | Kavitha Nair      | B-          | Uterine Fibroids     |
| 7 | Ramesh Iyer       | A-          | Liver Cirrhosis      |
| 8 | Padma Venkat      | AB-         | Sickle Cell          |
| 9 | Karthik Raja      | O+          | Bone Marrow          |
|10 | Anitha Selvam     | B+          | Dengue Shock         |
|11 | Vijay Krishnan    | A+          | Road Accident        |
|12 | Saranya Murugan   | O-          | Ectopic Pregnancy    |
|13 | Manoj Pillai      | B+          | Kidney Failure       |
|14 | Geetha Reddy      | AB+         | GI Bleed             |
|15 | Deepak Sundar     | A-          | Hemophilia           |
|16 | Revathi Ganesh    | O+          | Hip Replacement      |
|17 | Bala Subramanian  | B-          | Colon Cancer         |
|18 | Nithya Chandran   | A+          | Post-Partum Hem.     |
|19 | Arun Prasad       | AB-         | Aplastic Anemia      |
|20 | Sumathi Ravi      | O+          | Accident Trauma      |
|21 | Harish Babu       | B+          | Spinal Surgery       |
|22 | Kamala Krishnan   | A+          | Ovarian Cyst         |
|23 | Senthil Nathan    | O-          | Burn Injuries        |
|24 | Priya Venkatesan  | AB+         | Miscarriage          |
|25 | Ganesh Murthy     | B-          | Aortic Aneurysm      |

---

## 🔌 WebSocket Events

| Type                 | Trigger                            |
|----------------------|------------------------------------|
| `CONNECTED`          | Client connects                    |
| `BLOOD_REQUEST_SENT` | Nurse sends blood request          |

---

## 🛠️ Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Frontend   | React 18 + Vite (port 3100)        |
| Backend    | Node.js + Express (port 4001)      |
| Database   | MongoDB Atlas                      |
| Auth       | JWT (no bcrypt — users.json store) |
| Realtime   | WebSocket (ws)                     |
| HTTP       | Axios                              |
