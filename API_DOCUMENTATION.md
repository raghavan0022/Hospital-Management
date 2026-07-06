# HMS Care - API Documentation

All API requests require appropriate HTTP headers. Protected endpoints require a JSON Web Token (JWT) sent in the authorization header:
`Authorization: Bearer <your_jwt_token>`

---

## Authentication Endpoints

### 1. Register User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane.doe@gmail.com",
    "password": "password123",
    "role": "Patient",
    "age": 28,
    "gender": "Female",
    "phone": "555-0122",
    "address": "123 Parkway Lane"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "_id": "603f9e9a4f1a2c001f3e79bc",
    "name": "Jane Doe",
    "email": "jane.doe@gmail.com",
    "role": "Patient",
    "token": "eyJhbGciOiJIUzI1NiIsIn..."
  }
  ```

### 2. Login User
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "jane.doe@gmail.com",
    "password": "password123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "_id": "603f9e9a4f1a2c001f3e79bc",
    "name": "Jane Doe",
    "email": "jane.doe@gmail.com",
    "role": "Patient",
    "token": "eyJhbGciOiJIUzI1NiIsIn..."
  }
  ```

### 3. Fetch Current Session
- **URL**: `/api/auth/me`
- **Method**: `GET`
- **Access**: Private (Authenticated Session)
- **Response (200 OK)**: Contains complete user details and matching Doctor/Patient profile credentials.

---

## Patient Management Endpoints

### 1. Get Patients List
- **URL**: `/api/patients?search=Jane&page=1&limit=10`
- **Method**: `GET`
- **Access**: Private (`Admin`, `Doctor`, `Receptionist`)
- **Response (200 OK)**: Paginated array of patient details matching query search keywords.

### 2. Register Patient Profile
- **URL**: `/api/patients`
- **Method**: `POST`
- **Access**: Private (`Admin`, `Receptionist`)
- **Request Body**: Contains patient credentials (name, email, age, gender, phone, address).

### 3. Upload Patient Document
- **URL**: `/api/patients/:id/documents`
- **Method**: `POST`
- **Access**: Private (`Admin`, `Doctor`, `Receptionist`, or Patient Owner)
- **Request Body**: `multipart/form-data` with key `document` (File) and key `name` (String).

---

## Doctor & Availability Endpoints

### 1. Get Doctors Directory
- **URL**: `/api/doctors?department=Cardiology&search=Connor`
- **Method**: `GET`
- **Access**: Private (All authorized roles)
- **Response (200 OK)**: List of doctor specialists, fees, and schedule rosters.

### 2. Register Doctor Specialist
- **URL**: `/api/doctors`
- **Method**: `POST`
- **Access**: Private (`Admin`)
- **Request Body**:
  ```json
  {
    "name": "Dr. House",
    "email": "house@hms.com",
    "specialization": "Diagnostic Medicine",
    "experience": 20,
    "department": "General Medicine",
    "consultationFee": 200
  }
  ```

---

## Appointment Booking Endpoints

### 1. Book Appointment
- **URL**: `/api/appointments`
- **Method**: `POST`
- **Access**: Private (Patients or administrative staffs booking for patients)
- **Request Body**:
  ```json
  {
    "doctorId": "603f9e9a4f1a2c001f3e79bd",
    "date": "2026-07-15",
    "timeSlot": "10:00 - 11:00",
    "reason": "Chronic leg pain consultation"
  }
  ```

### 2. Update Appointment / Reschedule / Cancel
- **URL**: `/api/appointments/:id`
- **Method**: `PUT`
- **Access**: Private (Admin, Doctor, Receptionist, or Patient Owner)
- **Request Body**: Accepts `status` ('Confirmed', 'Cancelled', 'Completed'), `date`, `timeSlot`, and `notes`.

---

## Prescription & Billing Endpoints

### 1. Issue Prescription (Rx)
- **URL**: `/api/prescriptions`
- **Method**: `POST`
- **Access**: Private (`Doctor`)
- **Request Body**:
  ```json
  {
    "appointmentId": "603f9e9a4f1a2c001f3e79be",
    "diagnosis": "Peripheral Neuropathy",
    "advice": "Avoid strenuous walking. Take medication with meals.",
    "medicines": [
      { "name": "Gabapentin", "dosage": "300mg", "frequency": "Three times daily", "duration": "14 days" }
    ]
  }
  ```

### 2. Download Prescription PDF
- **URL**: `/api/prescriptions/:id/pdf`
- **Method**: `GET`
- **Access**: Private (Renders PDF output directly to stream)

### 3. Generate Bill Invoice
- **URL**: `/api/bills`
- **Method**: `POST`
- **Access**: Private (`Admin`, `Receptionist`)
- **Request Body**:
  ```json
  {
    "appointmentId": "603f9e9a4f1a2c001f3e79be",
    "medicineCharges": 45.00,
    "otherCharges": 12.50,
    "paymentStatus": "Unpaid"
  }
  ```

### 4. Pay Bill Invoice
- **URL**: `/api/bills/:id/pay`
- **Method**: `PUT`
- **Access**: Private (Admin, Receptionist, or Patient Owner)
- **Request Body**:
  ```json
  {
    "paymentMethod": "Card"
  }
  ```

---

## Analytics Endpoints

### 1. Get Dashboard Analytics
- **URL**: `/api/dashboard/stats`
- **Method**: `GET`
- **Access**: Private (`Admin`, `Receptionist`)
- **Response**: Aggregated counts, monthly revenue curves, doctor distribution counts, and recent system audit logs.
