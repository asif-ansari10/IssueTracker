# 🐞 Role-Based Issue Tracker

A secure and scalable **MERN Stack** Issue Tracking System with **Role-Based Access Control**, designed for real-world team use.

---

## 🚀 Key Features

| Feature | User | Developer | Admin |
|--------|:---:|:---:|:---:|
| Login / Signup (JWT Security) | ✅ | ✅ | ✅ |
| Create Issues | ✅ | ✅ | ✅ |
| Edit Own Issues | ✅ | ✅ | ✅ |
| Assign Issues | ❌ | ❌ | ✅ |
| Update Status | ❌ | ✅ | ✅ |
| View/Comment Issues Assigned | ✅ | ✅ | ✅ |
| Delete Issues | ❌ | ❌ | ✅ |
| View Activity Log | ❌ | ❌ | ✅ |
| Manage User Roles | ❌ | ❌ | ✅ |

🔹 Fully **Dark Mode / Light Mode** UI  
🔹 **Pagination**, **Filters**, **Search**  
🔹 Beautiful & Responsive Tailwind UI  
🔹 Automatic Audit Logging (Activity Log)

---

## Tech Stack

### 🔹 Frontend
- React + Vite
- Tailwind CSS
- Axios
- React Router DOM
- React Hot Toast

### 🔹 Backend
- Node.js + Express.js
- JWT Authentication
- MongoDB + Mongoose
- Bcrypt

---

## Project Structure

IssueTracker/
├── client/ → React Frontend
├── server/ → Node + Express Backend
├── docker-compose.yml
└── README.md

Run Full App with Single Command

docker-compose up --build

Runs:
Frontend → http://localhost:5173
Backend API → http://localhost:5174
MongoDB → Inside container