# HMS Care - Installation Guide

Follow these instructions to run the HMS Care project locally on your machine.

## Prerequisites

- **Node.js**: Version 16.x or newer is recommended.
- **npm**: Version 8.x or newer.
- **MongoDB**: Access to a MongoDB Atlas cluster or local MongoDB service.

---

## Environment Variables Configuration

Create a `.env` file in the **`backend/`** directory. Add the following variables:

```ini
# Server Setup
PORT=5000
NODE_ENV=development

# Database Setup
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/hms_db?retryWrites=true&w=majority

# Security Secret
JWT_SECRET=yoursupersecurejwtsecretkeyshouldbehere

# Cloudinary Setup (Optional - local fallback exists)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email Setup (Optional - mock logs prints to console exists)
EMAIL_USER=your_email_user@gmail.com
EMAIL_PASS=your_email_password_or_app_pass
```

---

## Project Setup Instructions

### 1. Clone & Set Active Workspace
Ensure your shell context is inside the root project directory:
`C:\Users\thoma\.gemini\antigravity\scratch\hospital-management-system`

### 2. Install Server Dependencies & Seed Database
Navigate to the backend directory and install components:
```bash
cd backend
npm install
```

To initialize your database collection with default demo users, schedules, bills, and activity logs:
```bash
npm run seed
```
*(This command will empty the db and insert seed details. Do not run in production!)*

### 3. Install Frontend Dependencies
Navigate to the frontend folder and install:
```bash
cd ../frontend
npm install
```

---

## Run Development Servers

### 1. Launch backend API Gateway:
From the `backend/` directory:
```bash
npm run dev
```
The server will boot on port `5000` (e.g. `http://localhost:5000`).

### 2. Launch Vite Frontend client:
From the `frontend/` directory:
```bash
npm run dev
```
The application will boot on port `5173` (e.g. `http://localhost:5173`).

---

## Testing Verification

You can log in to the portal using the default seeded accounts:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@hms.com` | `password123` |
| **Doctor (Cardio)** | `sarah.connor@hms.com` | `password123` |
| **Receptionist** | `receptionist@hms.com` | `password123` |
| **Patient** | `james.smith@gmail.com` | `password123` |
