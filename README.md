# PHR Policy System 🏥

A robust and secure Personal Health Record (PHR) management system that empowers patients to control their medical data through fine-grained access policies. Built with a modern tech stack and designed for high performance and security.

![License](https://img.shields.io/badge/license-ISC-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![React](https://img.shields.io/badge/frontend-React%2019-blue?logo=react)
![Node](https://img.shields.io/badge/backend-Node.js%20Express-green?logo=node.js)
![MySQL](https://img.shields.io/badge/database-MySQL%208.0-orange?logo=mysql)

## 📋 Table of Contents
- [Core Features](#-core-features)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Docker Installation](#docker-installation-recommended)
  - [Manual Installation](#manual-installation)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Security Features](#-security-features)

---

## ✨ Core Features

### 👤 User Roles
- **Patients**: Securely upload health records, manage access policies, and view audit logs.
- **Doctors**: Request access to patient records, view granted records, and maintain clinical notes.

### 🛡️ Access Control Policy
- **Granular Permissions**: Patients can grant `READ` access for specific record types (e.g., Radiology, Lab Results).
- **Time-bound Access**: Optional expiration dates for policies.
- **Instant Revocation**: Patients can revoke access at any time with a single click.

### 📊 Monitoring & Auditing
- **Real-time Logs**: Comprehensive audit trail of every access attempt (Granted vs. Denied).
- **Dashboard Stats**: Visualized summary of records, active policies, and recent activity.

---

## 💻 Tech Stack

**Frontend**
- **Framework**: React 19 (Vite)
- **Styling**: Vanilla CSS (Tailwind compatible)
- **Icons**: Lucide React
- **Notifications**: Sonner

**Backend**
- **Runtime**: Node.js
- **Framework**: Express.js
- **Auth**: JWT (JSON Web Tokens) & BcryptJS
- **API Docs**: Swagger / OpenAPI 3.0

**Database & DevOps**
- **Database**: MySQL 8.0
- **Containerization**: Docker & Docker Compose

---

## 🏗️ Project Architecture

```text
phr-policy-system/
├── backend/            # Express.js Server
│   ├── src/            # Controllers, Routes, Config
│   ├── dataset/        # Data analysis scripts
│   └── package.json    # Backend dependencies
├── react-frontend/     # Vite + React Client
│   ├── src/            # Components, Pages, Hooks
│   └── package.json    # Frontend dependencies
├── database/           # Database Schema & Migrations
└── docker-compose.yml  # Multi-container orchestration
```

---

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose **(Recommended)**
- Node.js (v18+) & NPM
- MySQL 8.0

### Docker Installation (Recommended)
The fastest way to get the system running is using Docker Compose:

1. Clone the repository.
2. Run the following command in the root directory:
   ```bash
   docker-compose up --build
   ```
3. The services will be available at:
   - **Frontend**: `http://localhost:5173`
   - **Backend API**: `http://localhost:5001`

### Manual Installation

#### 1. Backend Setup
```bash
cd backend
npm install
# Create .env file based on .env.example
npm run dev
```

#### 2. Frontend Setup
```bash
cd react-frontend
npm install
npm run dev
```

---

## 🧪 Demonstration Data (Kaggle Dataset)
The project includes a built-in script to import sample medical records from a Kaggle X-ray dataset for testing purposes:

1. Ensure you have the dataset in `backend/dataset/extracted/`.
2. Run the import script:
   ```bash
   cd backend
   node importKaggle.js
   ```
3. **Login credentials for sample data**:
   - **Email**: `kaggle@phr.com`
   - **Password**: `password123`

---

## 📖 API Documentation

Once the backend is running, you can explore and test the APIs using the Swagger UI:
👉 **URL**: `http://localhost:5001/api-docs`

---

## 🗄️ Database Schema

The system uses a relational MySQL schema designed for scale:
- `users`: Core user information and roles.
- `access_policies`: The engine for permission management.
- `health_records`: Encrypted storage for medical data.
- `access_logs`: Persistent audit trail for compliance.

---

## 🔒 Security Features

- **JWT Authentication**: Stateless, secure user sessions.
- **Data Encryption**: (Planned/Implemented) Sensitive medical data is encrypted at rest.
- **Rate Limiting**: Protection against brute-force attacks on auth endpoints.
- **Helmet.js**: Secure HTTP headers to prevent common web vulnerabilities.

---

Developed with ❤️ by the PHR System Team.
