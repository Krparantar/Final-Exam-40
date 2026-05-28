# Campus Ministries System Operations Manual

## 1. System Overview

The Campus Ministries System is a full-stack web application for Xavier University Ateneo de Cagayan's Campus Ministries Office. It supports student formation workflows including account management, student records, recollection schedules, CMO events, evaluations, certificate templates, QR-enabled certificate generation, certificate verification, reporting, email notifications, and automated backups.

The system is implemented as a Docker-based local/on-premises deployment with:

- React 18 and Vite frontend
- Tailwind CSS styling
- Node.js and Express backend
- MongoDB 6 database
- Mongoose data models
- JWT authentication
- Google OAuth login support
- SMTP email notification support
- Docker Compose service orchestration
- Automated JSON database backups

## 2. Repository Structure

```text
CAMPUS-MINISTRY-SYSTEM-main/
├── backend/
│   ├── models/
│   │   ├── CertificateRecommendation.js
│   │   ├── Evaluation.js
│   │   ├── Recollection.js
│   │   ├── certTemplateSchema.js
│   │   ├── certificatesSchema.js
│   │   ├── eventsSchema.js
│   │   ├── studentsSchema.js
│   │   └── userSchema.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── evaluation.js
│   │   └── userRoutes.js
│   ├── services/
│   │   ├── backupService.js
│   │   └── emailService.js
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── backups/
│   └── .gitkeep
├── frontend/
│   ├── public/assets/
│   ├── src/
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── index.jsx
│   ├── Dockerfile
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
├── docker-compose.yml
└── .gitignore
```

## 3. Architecture

```text
Browser
  |
  v
React/Vite Frontend
  |
  | REST API over Axios
  v
Express Backend
  |
  | Mongoose
  v
MongoDB
```

The frontend handles screens, routing, role-based navigation, protected routes, local session state, and user feedback. The backend handles authentication, role authorization, business rules, email notifications, certificate generation, certificate verification, backups, and persistence through MongoDB.

## 4. Docker Deployment

The system runs with three primary Docker Compose services.

| Service | Purpose | Port |
| --- | --- | --- |
| `frontend` | React/Vite web application | `3000` |
| `backend` | Express REST API | `5000` |
| `db` | MongoDB database | `27017` |

Important Docker Compose settings:

- MongoDB data is stored in Docker volume `mongo-data`.
- Backend loads SMTP variables from `.smtp.env`.
- Backend stores backups through the mounted folder `./backups:/usr/src/app/backups`.
- Backend uses `MONGO_URI=mongodb://admin:password123@db:27017/ecms?authSource=admin`.

Common commands:

```bash
docker compose up -d
docker compose up -d --build frontend backend
docker compose ps
docker compose logs backend
docker compose logs frontend
```

## 5. Environment Variables

### Backend

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_SECURE` | SMTP secure mode flag |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password or app password |
| `SMTP_FROM` | Sender name and email |
| `BACKUP_INTERVAL_HOURS` | Automated backup interval, default `24` |
| `BACKUP_RETENTION_DAYS` | Backup retention period, default `30` |
| `BACKUP_ON_START` | Create backup when backend starts, default `true` |
| `PORT` | Backend port |

### Frontend

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID |

## 6. Authentication And Session Control

The system supports email/password login and Google sign-in. After successful login, the backend returns a JWT containing the user identity and role. The frontend stores the token and sends it with protected API requests.

Session controls:

- Passwords are hashed with `bcryptjs`.
- JWT is verified by backend middleware.
- Protected routes are enforced in `ProtectedRoute.jsx`.
- Users are logged out after 5 minutes of inactivity.
- Unauthorized API responses clear the session and return the user to login.

## 7. Roles And Access

| Role | Main Route | Access |
| --- | --- | --- |
| `student` | `/student/dashboard` | Student dashboard, profile, recollections, evaluations, certificates |
| `student_assistant` | `/student/dashboard` | Student access plus certificate verification scanner |
| `staff` | `/formator/dashboard` | Formator dashboard, student records, certificate tools, scoped recollections |
| `admin` | `/admin/dashboard` | Full dashboard, account management, student records, certificates, reports, backups |

The route group `/api/faculty` and `/api/formator` both use the formator/staff router for compatibility.

## 8. Main Features

### Authentication

- Email/password login
- Google OAuth login
- Password reset flow
- Role-based redirection
- Automatic inactivity logout

### Account Management

- Admin can create, edit, activate, deactivate, promote, and delete admin/formator accounts.
- Formators can be promoted to admin.
- Admin succession rule prevents the system from having zero active admins.
- Admin account deletion requires a second confirmation by typing `DELETE`.
- A logged-in admin cannot delete their own account.

### Student Records

- Admin and formator users can view student records.
- Student profile fields include student ID, email, name, college, department/course, year standing, role, and certificate count.
- Student assistant role can be assigned or removed.

### Recollections And CMO Events

- Admin/formator can create CMO event dates.
- Admin/formator can create recollection schedules.
- Past dates are blocked for event creation and update.
- Students only see schedules matching their course/department and year level.
- Students can register for eligible recollections.
- Registrants can be viewed by admin/formator.

### Email Notifications

SMTP notifications are sent when:

- A matching recollection schedule is created.
- A matching CMO event/recollection is deleted.

Notification targeting uses:

- Student role `student` or `student_assistant`
- Active or non-inactive status
- Matching department/course
- Matching `yearStanding` or batch year

If SMTP is not configured, emails are previewed in backend logs instead of being sent.

### Evaluations

- Admin/formator can create evaluation forms.
- Students can enroll in or answer evaluations.
- Submissions are stored inside the evaluation document.
- Data Management shows recent submissions and CSV export.

### Certificates

- Admin/formator can manage certificate templates.
- Certificates can be generated for students.
- Certificate records include event metadata, QR data, QR code image, status, template data, and issuing user.
- Students can view and download certificates.
- Admin/formator/student assistant can verify certificates through scanner or manual code entry.

### Automated Backup Management

- Backend automatically creates database backups on startup.
- Backend automatically creates backups every `BACKUP_INTERVAL_HOURS`, default 24 hours.
- Backups are retained for `BACKUP_RETENTION_DAYS`, default 30 days.
- Backup files are saved in `backups/`.
- Admin can view Backup History in Data Management.
- Admin can download backup JSON files for off-server storage.
- Backup files are ignored by git because they contain sensitive data.

## 9. Data Models

### User

File: `backend/models/userSchema.js`

Main fields:

```text
email, password, googleId, role, status, fullName, firstName, lastName,
studentId, college, department, major, yearStanding, batch,
resetPasswordToken, resetPasswordExpires, assignedEvaluations,
registeredRecollections, certificates
```

Allowed roles:

```text
student, admin, staff, student_assistant
```

### Recollection

File: `backend/models/Recollection.js`

Main fields:

```text
title, description, date, venue, department, yearLevel,
facilitator, slots, participants
```

### CMO Event

File: `backend/models/eventsSchema.js`

Main fields:

```text
eventDate, department, description, batch, yearLevel,
venue, inCharge, slots, participants, createdBy
```

### Evaluation

File: `backend/models/Evaluation.js`

Used for form creation, assigned students, questions, due dates, and embedded submissions.

### Certificate

File: `backend/models/certificatesSchema.js`

Main fields:

```text
student, eventName, eventDate, qrData, qrCode, status, issuedBy,
templateTitle, certBgImgKey, certEventYearLevel, certEventType,
certEventTheme, certEventVenue, certDirectorName, certSigImgKey
```

### Certificate Template

File: `backend/models/certTemplateSchema.js`

Stores reusable certificate layout and event metadata.

### Certificate Recommendation

File: `backend/models/CertificateRecommendation.js`

Stores formator/staff recommendations for student certificate issuance.

## 10. Entity Relationships

```text
USER
 |-- creates --> EVALUATION
 |-- submits --> EVALUATION.submissions
 |-- registers for --> RECOLLECTION / CMO EVENT
 |-- receives --> CERTIFICATE
 |-- issues --> CERTIFICATE
 |-- recommends --> CERTIFICATE_RECOMMENDATION

RECOLLECTION
 |-- has many --> participants USER[]

CMO EVENT
 |-- has many --> participants USER[]

EVALUATION
 |-- has many --> submissions
```

Important notes:

- `USER` is the central collection for students, student assistants, formators, and admins.
- `SUBMISSION` is embedded inside `Evaluation.submissions`.
- Recollection and CMO event participation is tracked through `participants` and `registeredRecollections`.
- Certificate records reference the student and the issuing admin/formator.

## 11. API Route Summary

### Authentication

Base path: `/api/auth`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/login` | Email/password login |
| `POST` | `/google` | Google login |
| `POST` | `/forgot-password` | Request reset |
| `POST` | `/reset-password` | Reset password |
| `POST` | `/seed` | Seed demo users |

### Admin

Base path: `/api/admin`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard-cards` | Dashboard cards |
| `GET` | `/events` | List CMO events |
| `POST` | `/events` | Create CMO event |
| `PUT` | `/events/:id` | Update CMO event |
| `DELETE` | `/events/:id` | Delete CMO event and notify affected students |
| `GET` | `/users` | List admin/formator accounts |
| `POST` | `/users` | Create admin/formator account |
| `PUT` | `/users/:id` | Update admin/formator account |
| `DELETE` | `/users/:id` | Delete account with admin succession checks |
| `GET` | `/students` | List student records |
| `POST` | `/students` | Create student record |
| `PUT` | `/students/:id` | Update student record |
| `DELETE` | `/students/:id` | Delete student record |
| `GET` | `/recollections` | List recollection schedules |
| `POST` | `/recollections` | Create recollection and notify matching students |
| `DELETE` | `/recollections/:id` | Delete recollection and notify affected students |
| `GET` | `/recollections/:id` | View registrants |
| `GET` | `/evaluations` | List evaluations |
| `POST` | `/evaluations` | Create evaluation |
| `DELETE` | `/evaluations/:id` | Delete evaluation |
| `GET` | `/certificate-templates` | List templates |
| `POST` | `/certificate-templates` | Create template |
| `PUT` | `/certificate-templates/:id` | Update template |
| `DELETE` | `/certificate-templates/:id` | Delete template |
| `POST` | `/certificates` | Generate certificate |
| `POST` | `/certificates/verify` | Verify certificate |
| `GET` | `/submissions` | List submissions |
| `GET` | `/export-csv` | Export CSV |
| `GET` | `/backups` | List automated backups |
| `GET` | `/backups/:fileName/download` | Download backup |

### Formator

Base path: `/api/formator`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard` | Formator dashboard |
| `POST` | `/certificate-recommendations` | Recommend certificate |

### Student

Base path: `/api/student`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard` | Student dashboard |
| `GET` | `/profile` | Get student profile |
| `PUT` | `/profile` | Update student profile |
| `POST` | `/recollections/:id/participate` | Register for recollection |
| `POST` | `/evaluations/:id/enroll` | Enroll in evaluation |
| `POST` | `/evaluations/:id/submit` | Submit evaluation |

## 12. Frontend Screens

| Component | Purpose |
| --- | --- |
| `Login.jsx` | Login and Google sign-in |
| `AdminDashboard.jsx` | Dashboard and CMO event manager |
| `FacultyDashboard.jsx` | Reuses admin dashboard for formator dashboard |
| `ManageAccounts.jsx` | Admin/formator account management |
| `StudentRecords.jsx` | Student records and student assistant role management |
| `StudentDashboard.jsx` | Student recollections, evaluations, and certificates |
| `StudentProfile.jsx` | Student profile completion |
| `EvaluationBuilder.jsx` | Evaluation creation and management |
| `EvaluationForm.jsx` | Student evaluation answering |
| `RecollectionScheduleManager.jsx` | Recollection schedule creation/listing |
| `RecollectionRegistrants.jsx` | Participant/registrant list |
| `CertificateTemplates.jsx` | Certificate template management |
| `CertificateGenerator.jsx` | Certificate generation |
| `CertificateScanner.jsx` | Certificate verification |
| `DataManagement.jsx` | Reports, CSV export, backup history, backup download |

## 13. Core Workflows

### Login

```text
User enters credentials or Google login
Frontend sends request to backend
Backend validates identity
Backend returns JWT and user role
Frontend routes user to role dashboard
```

### Admin Succession

```text
Admin opens Manage Accounts
Admin promotes a formator to admin
System confirms another active admin exists
Retiring admin can be deactivated or deleted
System blocks changes that would leave zero active admins
```

### Admin Account Deletion

```text
Admin clicks Delete
System shows first confirmation
If target account is admin, system asks user to type DELETE
Backend verifies at least one active admin will remain
Account is deleted only if the rule passes
```

### Recollection Creation Notification

```text
Admin/Formator creates schedule
Backend saves schedule
Backend finds matching active students by course/department and year level
Backend sends SMTP email or logs email preview
Frontend shows how many student notifications were prepared
```

### Recollection Deletion Notification

```text
Admin/Formator deletes CMO event or recollection
Backend finds affected students by course/department and year level
Backend sends deletion email or logs preview
Backend removes deleted schedule from registeredRecollections
Frontend shows notification count
```

### Certificate Verification

```text
Admin/Formator/Student Assistant opens scanner
Scanner or manual code captures QR data
Frontend sends QR data to backend
Backend finds certificate record
Frontend displays valid or invalid certificate result
```

### Automated Backup

```text
Backend starts
MongoDB connects
Seed/update routines finish
Automated backup starts if BACKUP_ON_START=true
Backend creates JSON snapshot in backups/
Interval timer creates another backup every BACKUP_INTERVAL_HOURS
Expired backups older than BACKUP_RETENTION_DAYS are removed
Admin views and downloads backups from Data Management
```

## 14. Backup And Recovery Operations

The system currently supports automated backup creation and backup download. Restore is intentionally not exposed in the UI because restoring is destructive and should be handled by an administrator or IT personnel with proper approval.

Backup files include:

- users
- recollections
- evaluations
- certificates
- certificate templates
- certificate recommendations
- CMO events

Backup storage:

```text
backups/cms-backup-YYYY-MM-DDTHH-MM-SS-msZ.json
```

Recommended operational policy:

1. Keep automated backups enabled.
2. Download copies regularly from Data Management.
3. Store copies in approved school storage, external drive, or NAS.
4. Keep backup files private because they contain student and account data.
5. Let IT personnel perform restore operations after approval.

## 15. Email Notification Operations

SMTP settings are loaded from `.smtp.env` through Docker Compose.

Example:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=sender@my.xu.edu.ph
SMTP_PASS=google-app-password
SMTP_FROM=Campus Ministries Office <sender@my.xu.edu.ph>
```

If SMTP is missing, backend logs show:

```text
[Email preview] SMTP is not configured. Email was not sent.
```

## 16. Security Notes

- Use strong production JWT secrets.
- Use official school SMTP credentials or approved SMTP relay.
- Use Google app passwords only when allowed by school Google Workspace policy.
- Keep `.smtp.env` out of git.
- Keep backup JSON files out of git.
- Restrict access to backup files.
- Restrict MongoDB exposure in production.
- Use HTTPS with a reverse proxy in production.
- Protect seed/demo endpoints before production deployment.

## 17. Known Limitations

- Restore backup is not yet available in the UI.
- Automated backups are JSON snapshots, not binary `mongodump` archives.
- Email sending depends on valid SMTP credentials and school Google Workspace permissions.
- Vite is used for the frontend container; production should ideally serve a built static frontend through Nginx or another static server.
- `frontend/dist` is generated build output.

## 18. Developer And Maintenance Commands

Frontend:

```bash
cd frontend
npm install
npm run dev
npm run build
```

Backend:

```bash
cd backend
npm install
npm start
```

Docker:

```bash
docker compose up -d
docker compose up -d --build frontend backend
docker compose ps
docker compose logs backend
docker compose logs frontend
```

Validation:

```bash
node -c backend/server.js
node -c backend/routes/userRoutes.js
node -c backend/services/backupService.js
cd frontend && npm run build
```

## 19. Production Readiness Recommendations

Before production deployment:

1. Replace demo credentials and demo JWT secret.
2. Use HTTPS through a reverse proxy.
3. Use strong MongoDB credentials.
4. Restrict MongoDB network exposure.
5. Store secrets in environment-specific secret management.
6. Configure official SMTP or school SMTP relay.
7. Download and store automated backups off-server.
8. Add restore tooling with strict confirmation and IT approval.
9. Add audit logs for account changes, certificate generation, deletions, and backup downloads.
10. Add automated tests for login, recollection registration, email notification, certificate verification, and backup listing.
