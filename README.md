# HMS Care - Hospital Management System

HMS Care is a production-ready, full-featured Hospital Management System designed using the MERN (MongoDB, Express, React, Node.js) stack. It is built to optimize clinical operations, manage rosters, book consultations, compile billing invoices, and track medical records.

## Project Scope

- **Role-Based Access Control (RBAC)**: Distinct permissions and custom panels for Admin, Doctor, Receptionist, and Patient.
- **Roster & Consultations**: Dynamic appointment scheduling preventing double bookings.
- **Clinical Prescriptions**: Standardized Rx compile engine with download-friendly PDF generation.
- **Financial Billing**: Automatic tally of doctor fees, pharmacy medicine costs, and payment collections with PDF receipts.
- **Aesthetic Dashboard**: Custom Glassmorphism UI styled using Tailwind, including light/dark toggle and Chart.js analytics graphs.
- **Compliance Logs**: Internal system audit logs tracking account actions (logins, bookings, prescriptions, payments).
- **Email Alerts**: Email confirmations and password resets powered by Nodemailer.

---

## System Architecture

```mermaid
graph TD
    User([User Browser]) -->|HTTP / JSON| API[Express API Gateway]
    API -->|Auth Middleware| JWT[JWT Validator / RBAC]
    JWT -->|Controller| BusinessLogic[Business Logic Controllers]
    BusinessLogic -->|Mongoose| MongoDB[(MongoDB Atlas)]
    BusinessLogic -->|Nodemailer| Email[Email Service]
    BusinessLogic -->|Multer/Cloudinary| Storage[Cloudinary Image Storage]
    BusinessLogic -->|pdfkit| PDF[PDF Generator]
```

For a comprehensive review, see our [Architecture & Installation Guide](file:///C:/Users/thoma/.gemini/antigravity/scratch/hospital-management-system/INSTALLATION.md).

---

## Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER {
        ObjectId id PK
        string name
        string email
        string password
        string role
        string avatar
        string resetPasswordToken
        date resetPasswordExpire
    }
    PATIENT {
        ObjectId id PK
        ObjectId user FK
        int age
        string gender
        string bloodGroup
        string phone
        string address
        array medicalHistory
        array allergies
        array documents
    }
    DOCTOR {
        ObjectId id PK
        ObjectId user FK
        string specialization
        int experience
        string department
        int consultationFee
        array availability
        string status
    }
    APPOINTMENT {
        ObjectId id PK
        ObjectId patient FK
        ObjectId doctor FK
        date date
        string timeSlot
        string status
        string reason
        string notes
    }
    PRESCRIPTION {
        ObjectId id PK
        ObjectId appointment FK
        ObjectId patient FK
        ObjectId doctor FK
        date date
        string diagnosis
        array medicines
        string advice
    }
    BILL {
        ObjectId id PK
        ObjectId patient FK
        ObjectId appointment FK
        int consultationFee
        int medicineCharges
        int otherCharges
        int totalAmount
        string paymentStatus
        string paymentMethod
        date paidAt
    }
    AUDIT_LOG {
        ObjectId id PK
        ObjectId user FK
        string action
        string details
        string ipAddress
        date timestamp
    }

    USER ||--o| PATIENT : "has profile"
    USER ||--o| DOCTOR : "has profile"
    PATIENT ||--o{ APPOINTMENT : "books"
    DOCTOR ||--o{ APPOINTMENT : "attends"
    APPOINTMENT ||--|| PRESCRIPTION : "details"
    APPOINTMENT ||--|| BILL : "bills"
    USER ||--o{ AUDIT_LOG : "triggers"
```

---

## Developer Guides

- **API Documentation**: [API_DOCUMENTATION.md](file:///C:/Users/thoma/.gemini/antigravity/scratch/hospital-management-system/API_DOCUMENTATION.md)
- **Local Setup & Seeding**: [INSTALLATION.md](file:///C:/Users/thoma/.gemini/antigravity/scratch/hospital-management-system/INSTALLATION.md)
- **Production Deployment**: [DEPLOYMENT.md](file:///C:/Users/thoma/.gemini/antigravity/scratch/hospital-management-system/DEPLOYMENT.md)
