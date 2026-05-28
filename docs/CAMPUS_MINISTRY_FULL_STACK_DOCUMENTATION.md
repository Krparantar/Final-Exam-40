# Full-Stack Web Architecture Documentation

## Campus Ministries System

A comprehensive full-stack web architecture documentation provides a blueprint of how the frontend, backend, database, and infrastructure interact. This document applies that format to the Campus Ministries System, a web-based platform for Xavier University Ateneo de Cagayan's Campus Ministries Office.

The system supports student formation workflows including recollection schedules, evaluation forms, student records, role-based dashboards, account management, QR-enabled certificate generation, and certificate verification.

---

## 1. Executive Architecture Overview

The Campus Ministries System uses a decoupled client-server architecture. The frontend is a React single-page application that communicates with a Node.js and Express backend through REST API endpoints. The backend manages authentication, authorization, business rules, and persistence through MongoDB using Mongoose models.

### High-Level Flow

1. A user accesses the frontend through the browser.
2. The React application routes the user to the correct dashboard based on role.
3. The frontend sends API requests to the backend using Axios.
4. The backend validates the request, checks authentication and role permissions, and performs the required business operation.
5. MongoDB stores and retrieves accounts, recollections, evaluations, certificates, templates, events, and recommendations.
6. The backend returns JSON responses to the frontend.
7. The frontend updates the interface and displays feedback to the user.

### System Users

- Student
- Student Assistant
- Formator or Staff
- Administrator

### Core System Capabilities

- Email/password login and Google sign-in
- JWT-based session authentication
- Automatic logout after inactivity
- Role-based dashboard routing
- Student profile management
- Recollection schedule creation and participation
- Evaluation creation, enrollment, and submission
- Student record monitoring
- Certificate template management
- QR-enabled certificate generation and verification
- CSV export and reporting
- Optional email notification support

---

## 2. Frontend Architecture

The frontend is implemented as a React 18 single-page application built with Vite. It handles user interface rendering, route protection, role-specific navigation, API communication, form interactions, and user feedback.

### Frontend Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | Component-based user interface |
| Vite | Frontend development server and build tool |
| React Router DOM | Client-side routing |
| React Context API | Authentication state management |
| Axios | HTTP client for backend API calls |
| Tailwind CSS | Utility-based styling |
| React Hot Toast | User notifications |
| Google OAuth Client | Google login support |
| jsPDF and html2canvas | Certificate rendering and export support |
| React QR Code | QR code display for certificate features |

### Frontend Folder Structure

```text
frontend/
├── public/
│   └── assets/                 # Logos, background image, and static media
├── src/
│   ├── components/             # Page and reusable UI components
│   ├── context/
│   │   └── AuthContext.jsx     # Authentication provider and user session state
│   ├── services/
│   │   └── api.js              # Axios API client configuration
│   ├── App.jsx                 # Main routes, layout, and role navigation
│   ├── index.jsx               # React application bootstrap
│   └── index.css               # Global and Tailwind styles
├── Dockerfile
├── package.json
├── tailwind.config.js
└── vite.config.js
```

### Main Frontend Responsibilities

- Render login, dashboard, profile, records, recollection, evaluation, and certificate screens.
- Redirect users to their correct home page after login.
- Protect routes using the authenticated user's role.
- Prevent unauthorized access to admin, formator, and student assistant functions.
- Send API requests through the shared Axios client.
- Handle expired or unauthorized API responses by clearing the token and returning the user to login.
- Display success and error notifications.

### Frontend Routing Summary

| Route | User Role | Purpose |
|---|---|---|
| `/login` | Public | Login page |
| `/student/dashboard` | Student, Student Assistant | Student dashboard |
| `/student/profile` | Student, Student Assistant | Student profile |
| `/formator/dashboard` | Staff/Formator | Formator dashboard |
| `/admin/dashboard` | Admin | Admin dashboard |
| `/admin/accounts` | Admin | Account management |
| `/admin/student-records` | Admin, Staff | Student record monitoring |
| `/admin/student-records/profile/:studentId` | Admin, Staff | Detailed student profile view |
| `/admin/evaluation-builder` | Admin, Staff | Evaluation form builder |
| `/evaluation/:id` | Authenticated users | Evaluation answering page |
| `/admin/recollections` | Admin, Staff | Recollection schedule manager |
| `/admin/recollections/:id/registrants` | Admin, Staff | Recollection registrants |
| `/admin/certificate-templates` | Admin, Staff | Certificate template manager |
| `/admin/certificates` | Admin, Staff | Certificate generator |
| `/admin/certificate-scan` | Admin, Staff, Student Assistant | Certificate verification scanner |

---

## 3. Backend Architecture

The backend is implemented using Node.js and Express. It exposes REST API endpoints under `/api`, handles authentication and role-based authorization, and connects to MongoDB through Mongoose.

### Backend Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | HTTP server and route framework |
| MongoDB | Primary database |
| Mongoose | Object-document mapping for MongoDB |
| JSON Web Token | Stateless authentication |
| bcryptjs | Password hashing |
| Google Auth Library | Google sign-in verification |
| nodemailer | Optional email delivery |
| qrcode | QR code generation for certificates |
| csv-writer | CSV export support |
| dotenv | Environment variable loading |
| cors | Cross-origin API access |

### Backend Folder Structure

```text
backend/
├── models/                     # Mongoose schemas
├── routes/                     # Express route handlers
├── services/
│   └── emailService.js         # Email sending and preview support
├── Dockerfile
├── package.json
└── server.js                   # Server entry point and route mounting
```

### Backend Route Mounting

The backend entry point mounts the following primary route groups:

```text
/api/auth
/api/user
/api/admin
/api/faculty
/api/formator
/api/student
/api/evaluation
```

The `/api/faculty` and `/api/formator` route groups point to the same staff/formator router so the system can support both naming conventions.

### Backend Responsibilities

- Authenticate users with local credentials or Google login.
- Issue JWT tokens after successful login.
- Verify protected requests through authentication middleware.
- Enforce role-based permissions for admin, staff/formator, student assistant, and student users.
- Create, read, update, and delete system records.
- Manage recollection schedules and participant registration.
- Manage evaluation forms, enrollment, and submissions.
- Generate and verify certificates.
- Manage certificate templates.
- Export reports as CSV.
- Send or preview email notifications depending on SMTP configuration.

---

## 4. Data Layer

The system uses MongoDB as the primary database. Mongoose schemas define the structure of each collection and provide model APIs for backend route handlers.

### Data Technology

| Layer | Technology | Description |
|---|---|---|
| Database | MongoDB 6 | Stores application records |
| ODM | Mongoose | Defines schemas and performs database operations |
| Persistence | Docker volume `mongo-data` | Keeps database data when containers restart |

### Main Data Models

| Model | File | Purpose |
|---|---|---|
| User | `backend/models/userSchema.js` | Accounts for admins, staff, students, and student assistants |
| Recollection | `backend/models/Recollection.js` | Recollection schedules and participation data |
| Evaluation | `backend/models/Evaluation.js` | Evaluation forms, questions, assignments, and submissions |
| Certificate | `backend/models/certificatesSchema.js` | Generated certificate records |
| CertificateTemplate | `backend/models/certTemplateSchema.js` | Reusable certificate layouts and content |
| CertificateRecommendation | `backend/models/CertificateRecommendation.js` | Staff recommendations for student certificates |
| CmoEvent | `backend/models/eventsSchema.js` | Campus ministry event records |

### Data Flow Examples

#### Student Recollection Participation

1. Student opens the dashboard.
2. Frontend fetches available recollection schedules.
3. Student joins a recollection through `/api/student/recollections/:id/participate`.
4. Backend checks the student identity, schedule validity, and available slots.
5. MongoDB updates the recollection participant list.
6. Backend optionally sends or previews a notification email.

#### Certificate Verification

1. Admin, staff, or student assistant opens the certificate scanner.
2. The scanner reads the QR value from a certificate.
3. Frontend sends verification data to the backend.
4. Backend searches certificate records and validates authenticity.
5. Frontend displays the verification result.

---

## 5. API Design Contract

The system uses REST-style JSON APIs. The frontend API client is configured in `frontend/src/services/api.js` and uses `VITE_API_URL`, falling back to `http://localhost:5000/api`.

### Base URLs

| Environment | Base URL |
|---|---|
| Local frontend to local backend | `http://localhost:5000/api` |
| Docker Compose default | `http://localhost:5000/api` |
| Server deployment | `http://<server-host>:5000/api` or reverse-proxy equivalent |

### Common HTTP Responses

| Status | Meaning |
|---|---|
| `200 OK` | Request succeeded |
| `201 Created` | New resource created |
| `400 Bad Request` | Invalid request data |
| `401 Unauthorized` | Missing or invalid authentication |
| `403 Forbidden` | Authenticated user lacks permission |
| `404 Not Found` | Requested record does not exist |
| `500 Internal Server Error` | Unexpected backend failure |

### Primary API Endpoints

| Method and Endpoint | Purpose |
|---|---|
| `POST /api/auth/login` | Login with email and password |
| `POST /api/auth/google` | Login with Google account |
| `POST /api/auth/forgot-password` | Request password reset flow |
| `POST /api/auth/reset-password` | Reset password |
| `GET /api/student/dashboard` | Fetch student dashboard data |
| `GET /api/student/profile` | Fetch current student profile |
| `PUT /api/student/profile` | Update current student profile |
| `POST /api/student/recollections/:id/participate` | Join a recollection schedule |
| `POST /api/student/evaluations/:id/enroll` | Enroll in an evaluation |
| `POST /api/student/evaluations/:id/submit` | Submit evaluation answers |
| `GET /api/formator/dashboard` | Fetch staff/formator dashboard data |
| `POST /api/formator/certificate-recommendations` | Recommend student certificate issuance |
| `GET /api/admin/stats` | Fetch admin statistics |
| `GET /api/admin/stats-detailed` | Fetch detailed dashboard statistics |
| `GET /api/admin/students` | List student records |
| `POST /api/admin/students` | Create student record |
| `PUT /api/admin/students/:id` | Update student record |
| `DELETE /api/admin/students/:id` | Delete student record |
| `GET /api/admin/users` | List accounts |
| `POST /api/admin/users` | Create account |
| `PUT /api/admin/users/:id` | Update account |
| `DELETE /api/admin/users/:id` | Delete account |
| `GET /api/admin/recollections` | List recollection schedules |
| `POST /api/admin/recollections` | Create recollection schedule |
| `DELETE /api/admin/recollections/:id` | Delete recollection schedule |
| `GET /api/admin/evaluations` | List evaluations |
| `POST /api/admin/evaluations` | Create evaluation |
| `DELETE /api/admin/evaluations/:id` | Delete evaluation |
| `GET /api/admin/certificate-templates` | List certificate templates |
| `POST /api/admin/certificate-templates` | Create certificate template |
| `PUT /api/admin/certificate-templates/:id` | Update certificate template |
| `DELETE /api/admin/certificate-templates/:id` | Delete certificate template |
| `POST /api/admin/certificates` | Generate certificate |
| `POST /api/admin/certificates/verify` | Verify certificate |
| `GET /api/admin/export-csv` | Export report data |
| `GET /api/evaluation/:id` | Fetch evaluation by ID |

---

## 6. Authentication and Security Architecture

Security is centered on JWT authentication, password hashing, role-based access control, and runtime configuration through environment variables.

### Authentication Flow

1. User submits login credentials.
2. Backend verifies the email and password or Google token.
3. Backend signs a JWT containing the user identity and role.
4. Frontend stores the token and uses it for authenticated API requests.
5. Protected backend routes verify the token before processing requests.
6. The frontend logs users out automatically after five minutes of inactivity.

### Role-Based Access Control

| Role | Access |
|---|---|
| Student | Own dashboard, profile, recollection participation, evaluation submission |
| Student Assistant | Student features plus certificate scanning |
| Staff/Formator | Dashboard, student records, recollections, evaluations, templates, certificate tools |
| Admin | Full access to accounts, records, reports, evaluations, recollections, templates, and certificates |

### Security Controls

- Passwords are hashed using `bcryptjs`.
- JWT secrets are loaded from environment variables.
- API access is guarded by authentication middleware.
- Admin-only and staff-only routes use role checks.
- Sensitive credentials such as SMTP and Google OAuth values are not hardcoded.
- CORS is enabled for frontend-backend communication.
- Request body size is limited to 15 MB.
- The frontend clears the token and redirects to login on unauthorized API responses.

### Production Security Recommendations

- Replace demo JWT secrets and database credentials.
- Use HTTPS through a reverse proxy such as Nginx.
- Restrict MongoDB network exposure.
- Store secrets using environment-specific secret management.
- Disable or protect seed/demo endpoints in production.
- Add request validation middleware for stricter input validation.
- Add rate limiting for authentication endpoints.

---

## 7. Infrastructure, DevOps, and Deployment

The system is configured for containerized local or on-premises deployment using Docker Compose.

### Docker Compose Services

| Service | Technology | Port | Description |
|---|---|---:|---|
| `db` | MongoDB 6 | `27017` | Primary database |
| `backend` | Node.js/Express | `5000` | REST API server |
| `frontend` | Vite/React | `3000` | Web application |

### Deployment Structure

```text
docker-compose.yml
├── db
│   ├── image: mongo:6
│   └── volume: mongo-data:/data/db
├── backend
│   ├── build: ./backend
│   ├── depends_on: db
│   └── exposes API on port 5000
└── frontend
    ├── build: ./frontend
    ├── depends_on: backend
    └── exposes app on port 3000
```

### Required Environment Variables

#### Backend

```env
PORT=5000
MONGO_URI=mongodb://admin:password123@db:27017/ecms?authSource=admin
JWT_SECRET=replace-this-secret
GOOGLE_CLIENT_ID=
SMTP_HOST=
SMTP_PORT=
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

#### Frontend

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=
```

### Local Run Commands

```bash
docker compose up -d
docker compose ps
docker compose logs backend
docker compose logs frontend
```

### Production Readiness Notes

- The current frontend container runs Vite with `npm start`.
- For production, build the frontend with `npm run build` and serve static files through Nginx or another production-ready static server.
- Use a reverse proxy for HTTPS, compression, and clean routing.
- Use strong MongoDB credentials and persistent volume backups.
- Configure SMTP only with secure app passwords or service credentials.

---

## 8. Observability, Logging, and Maintenance

The current system logs server startup, database connection status, seeded demo data, and email previews in the backend console.

### Current Observability

- Backend console logs for MongoDB connection and seed status.
- Docker Compose logs for frontend and backend containers.
- API error responses returned to the frontend.
- Toast notifications for user-facing success and error states.

### Recommended Enhancements

| Area | Recommendation |
|---|---|
| Logging | Add structured logs for authentication, certificate generation, and failed requests |
| Monitoring | Add uptime checks for frontend, backend, and database |
| Auditing | Track admin account changes, certificate generation, and deletions |
| Backups | Schedule MongoDB volume backups |
| Error Tracking | Add application-level error reporting |
| Testing | Add API and frontend workflow tests for core user paths |

---

## 9. Architecture Summary

The Campus Ministries System is a full-stack web application built around a React frontend, Express backend, and MongoDB database. Its architecture supports the main operational needs of the Campus Ministries Office by combining role-based access, student formation tracking, recollection scheduling, evaluation management, certificate generation, and certificate verification.

The system is ready for local development and Docker-based local-premises deployment. For production use, the next major improvements should focus on hardened secrets, production frontend hosting, stricter validation, rate limiting, monitoring, backups, and HTTPS reverse proxy deployment.

---

## 10. Recommended Next Steps

1. Replace all demo credentials and secrets before deployment.
2. Serve the frontend as a production static build.
3. Add Nginx or another reverse proxy for HTTPS and routing.
4. Add automated backups for MongoDB.
5. Add validation middleware for API payloads.
6. Add audit logging for admin actions and certificate generation.
7. Add automated tests for login, recollection registration, evaluation submission, and certificate verification.
