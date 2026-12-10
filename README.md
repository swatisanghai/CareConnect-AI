# CareConnect AI – Healthcare Appointment Management System

An AI-powered healthcare appointment management platform designed to streamline interactions between patients, doctors, and administrators. The application combines appointment management, patient records, doctor availability, notifications, and AI-assisted functionality through Ollama.

## Overview

CareConnect AI is a full-stack web application that provides a centralized platform for managing healthcare appointments and related activities.

The system supports different user roles, allowing patients to manage appointments, doctors to manage their schedules and patient-related activities, and administrators to oversee platform operations.

## Key Features

- **User Authentication:** Secure login and role-based access.
- **Patient Management:** Patient registration, profile management, and account activation.
- **Doctor Management:** Doctor registration, availability management, and administrative oversight.
- **Appointment Management:** Appointment booking, scheduling, and management.
- **Medical Records:** Creation, access, and management of patient medical records.
- **Notifications:** Updates and notifications related to application activities.
- **Administrative Dashboard:** Centralized management of users, doctors, appointments, and platform activities.
- **AI Integration:** Ollama-powered AI functionality integrated into the application.

## Technology Stack

### Frontend
- React
- JavaScript
- HTML5
- CSS3
- Axios
- Vite

### Backend
- Node.js
- Express.js
- JavaScript
- REST APIs

### Database and ORM
- PostgreSQL
- Prisma ORM

### AI Integration
- Ollama

### Development Tools
- Git
- GitHub
- VS Code

## User Roles

### Patient
- Register and activate an account.
- Manage personal profile information.
- Book and manage appointments.
- Access available medical records.
- Receive notifications.

### Doctor
- Manage availability and schedules.
- View and manage appointments.
- Access relevant patient information.
- Maintain medical records.

### Administrator
- Manage users and doctors.
- Oversee appointments and platform activities.
- Import doctor and patient information.
- Review import history.
- Manage administrative operations.

## Application Architecture

The application follows a client-server architecture.

- **Frontend:** React-based user interface.
- **Backend:** Express.js REST API handling business logic and authentication.
- **Database:** PostgreSQL for persistent data storage.
- **ORM:** Prisma for database access and schema management.
- **AI Layer:** Ollama integration for AI-assisted functionality.

## Project Structure

```text
CareConnect-AI/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── controller/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── createAdmin.js
│   │   ├── prisma.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── prisma.config.ts
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   │
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Ollama
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/swatisanghai/CareConnect-AI.git
cd CareConnect-AI
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables.

Example:

```env
DATABASE_URL="your_postgresql_connection_string"
ADMIN_NAME="System Administrator"
ADMIN_EMAIL="your_admin_email"
ADMIN_PASSWORD="your_secure_password"
```

Add other environment variables required by the application.

### 3. Configure the Database

Configure PostgreSQL and update the database connection details.

Run the appropriate Prisma migration and client-generation commands according to the project's Prisma configuration.

### 4. Start the Backend

Run the backend start command defined in `backend/package.json`.

### 5. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 6. Configure Ollama

Install and start Ollama, then download the model configured by the application.

For example:

```bash
ollama pull llama3.2
```

The model name and connection settings should match the configuration used in the backend.

## Screenshots

<img width="1512" height="697" alt="Admin dashboard image" src="https://github.com/user-attachments/assets/c4145acb-e4db-4392-8996-0a420bd378c9" />

## Database Design

### Entity Relationship Diagram (ERD)

**Image file:** [Db diagram for careconnect AI.png](https://github.com/swatisanghai/CareConnect-AI/blob/main/Db%20diagram%20for%20careconnect%20AI.png)

The diagram below illustrates the database structure and relationships between the seven Prisma models used in CareConnect AI.

![CareConnect AI Database ERD](https://github.com/swatisanghai/CareConnect-AI/blob/main/Db%20diagram%20for%20careconnect%20AI.png)


## Future Enhancements

- Enhanced AI-assisted healthcare workflows.
- Improved reporting and analytics.
- Additional appointment management capabilities.
- Further enhancements to user experience and accessibility.

## Author

**Swati Sanghai**

GitHub: https://github.com/swatisanghai

---

*CareConnect AI – Connecting healthcare through technology and AI.*
