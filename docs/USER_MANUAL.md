# Campus Ministries System User Manual

## 1. Introduction

The Campus Ministries System is a browser-based application for managing Campus Ministries Office workflows. It supports student records, recollection schedules, CMO events, evaluations, certificate templates, QR-enabled certificate generation, certificate verification, account management, email notifications, reports, and automated backup history.

The local system address is usually:

```text
http://localhost:3000
```

## 2. User Roles

| Role | Main Dashboard | Main Access |
| --- | --- | --- |
| Student | Student Dashboard | Profile, recollections, evaluations, certificates |
| Student Assistant | Student Dashboard | Student access plus certificate verification |
| Formator | Formator Dashboard | Dashboard, student records, certificate tools, verification |
| Admin | Admin Dashboard | Full access to accounts, records, events, certificates, reports, backups |

## 3. Test Accounts

Use these accounts for local testing:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `dfabela@xu.edu.ph` | `admin123` |
| Formator | `formator@xu.edu.ph` | `password123` |

Student accounts may be created through Student Records or Google login, depending on the test setup.

## 4. Signing In

1. Open `http://localhost:3000`.
2. Select or change the account type if needed.
3. Enter your Xavier University email.
4. Enter your password.
5. Click **Log In**.

After login, the system redirects based on role:

- Admin -> Admin Dashboard
- Formator -> Formator Dashboard
- Student or Student Assistant -> Student Dashboard

## 5. Google Login

If Google login is configured:

1. Click **Continue with your Xavier Google account**.
2. Choose your Xavier University Google account.
3. Complete Google verification.
4. The system creates or signs in the user based on the email and selected account type.

Students who sign in with Google may need to complete their student profile before they can see matching recollection schedules.

## 6. Forgot Password

1. On the login page, click **Forgot password?**
2. Enter your registered school email.
3. Request the reset code.
4. Enter the reset code.
5. Enter and confirm the new password.
6. Return to login and sign in with the new password.

In local/demo mode, the reset code may be displayed by the system instead of being emailed.

## 7. Session Timeout

For security, the system logs out authenticated users after 5 minutes of inactivity.

Activity that resets the timer includes:

- Clicking
- Typing
- Moving the mouse
- Scrolling
- Touching the screen

When the session expires, the system clears the login token and redirects to the login page.

## 8. Student Guide

### 8.1 Student Dashboard

The Student Dashboard shows:

- Available recollection schedules
- New recollection notices
- Pending evaluations
- Available evaluations
- Issued certificates

### 8.2 Complete Student Profile

The profile is used to match students with correct recollection schedules.

1. Go to **Student Profile**.
2. Select college.
3. Select department/course.
4. Select year level.
5. Save the profile.

The system uses department/course and year level to show eligible recollections.

### 8.3 Register For Recollection

1. Go to **Student Dashboard**.
2. Find **Recollection Schedules**.
3. Review the date, venue, department/course, year level, facilitator, and slots.
4. Click **Participate**.

After registration, the button changes to **Registered**.

Students only see schedules that match their profile department/course and year level.

### 8.4 Recollection Email Notifications

When a new matching recollection schedule is created, the system can email eligible students if SMTP is configured.

Students may receive email when:

- A new schedule is created for their course/department and year level.
- A schedule assigned to their course/department and year level is deleted.

### 8.5 Submit Evaluations

1. Go to the pending evaluation section.
2. Open the evaluation form.
3. Answer all required questions.
4. Submit the evaluation.

Submitted evaluations are removed from the pending list.

### 8.6 Enroll In Available Evaluations

If available evaluations are shown:

1. Review the evaluation details.
2. Click **Enroll**.
3. The evaluation appears in the pending/assigned evaluation list.

### 8.7 View And Download Certificates

The certificate section shows issued certificates.

Students can:

- View certificate details.
- View QR code.
- Download certificate as PDF.

The QR code is used by authorized users to verify certificate authenticity.

## 9. Student Assistant Guide

Student Assistants have normal student access plus certificate verification access.

### 9.1 Verify Certificate

1. Click **Verify Certificate**.
2. Use camera scanning if available.
3. If camera scanning is unavailable, paste or type the QR/manual code.
4. Submit the verification.
5. Review whether the certificate is valid or invalid.

## 10. Formator Guide

### 10.1 Formator Dashboard

The Formator dashboard uses the CMO event manager view. It shows dashboard cards and CMO event dates.

Formator users can:

- View dashboard metrics.
- Create and manage CMO events within allowed access.
- View student records.
- Manage certificate templates.
- Generate certificates.
- Verify certificates.

### 10.2 Add CMO Event

1. Open the Formator Dashboard.
2. Click **Add Event**.
3. Select event date and time.
4. Select college and department/course.
5. Enter description.
6. Select batch and year level.
7. Enter venue.
8. Set available slots.
9. Select or enter person in charge.
10. Click **Add Event**.

Past dates cannot be selected. If a past date is entered, the system clears or rejects it.

### 10.3 Delete CMO Event

1. Find the event in the CMO Event Dates table.
2. Click **Delete**.
3. Confirm the deletion.

When the event is deleted, the system sends or prepares email deletion notices for affected students.

### 10.4 View Registrants

1. In the CMO Event Dates table, click **Registrants**.
2. Review the list of students registered for the schedule.

### 10.5 Student Records

1. Click **Student Records**.
2. Select or search the student group.
3. Review student details, year level, role, and certificate count.

### 10.6 Certificate Templates

1. Click **Certificate Templates**.
2. Add, edit, or delete certificate templates.
3. Configure template title, event type, event theme, date, venue, director name, background image, and signature image.

### 10.7 Generate Certificate

1. Click **Generate Certificate**.
2. Select a certificate template.
3. Enter or upload student details.
4. Generate certificates.
5. The system creates QR-enabled certificate records.

### 10.8 Verify Certificate

1. Click **Verify Certificate**.
2. Scan the QR code or enter QR data manually.
3. Review the certificate verification result.

## 11. Admin Guide

### 11.1 Admin Dashboard

The Admin Dashboard shows dashboard cards and the CMO Event Dates manager.

Admin users can:

- Add events.
- Edit events.
- Delete events.
- View registrants.
- Search and filter events.

### 11.2 Manage Accounts

1. Click **Manage Accounts**.
2. View admin and formator accounts.
3. Search by name, email, or role.
4. Click **Add Account** to create an account.
5. Click **Edit** to update name, email, password, role, or status.
6. Click **Delete** to delete an account.

Admin/formator accounts must use `@xu.edu.ph` email addresses.

### 11.3 Admin Succession Control

The system no longer depends on one permanent admin account.

Rules:

- A formator can be promoted to admin.
- The system must always keep at least one active admin.
- The system blocks deleting, deactivating, or demoting an admin if no active admin would remain.
- Admin users cannot delete their own currently logged-in account.

Recommended process when an admin retires:

1. Promote a trusted formator to admin.
2. Confirm the new admin is active.
3. Deactivate or delete the retiring admin account.

### 11.4 Deleting Admin Accounts

Admin account deletion has a second confirmation.

1. Click **Delete** beside an admin account.
2. Confirm the first warning.
3. Type `DELETE` in the confirmation field.
4. Click **Delete Admin**.

The backend still checks that at least one active admin remains.

### 11.5 Student Records

1. Click **Student Records**.
2. Select a college.
3. Search or filter students.
4. Add or edit student records.
5. View certificate count and completion status.
6. Assign or remove Student Assistant role if needed.

### 11.6 Recollection Schedules

1. Go to **Recollection Schedules** route if available.
2. Enter title, date, venue, department/course, year level, facilitator, slots, and description.
3. Submit the schedule.

The system emails or prepares notices for matching students.

Admin can also delete recollection schedules. Deletion triggers email notices for affected students.

### 11.7 Certificate Templates

1. Click **Certificate Templates**.
2. Create templates for certificate generation.
3. Upload or select background/signature images.
4. Edit template details when needed.

### 11.8 Generate Certificates

1. Click **Generate Certificate**.
2. Select a certificate template.
3. Add student details manually or through CSV upload.
4. Review duplicate student IDs/emails.
5. Generate certificates.

Each generated certificate receives QR verification data.

### 11.9 Verify Certificates

1. Click **Verify Certificate**.
2. Use camera scanning or manual QR input.
3. Review certificate details and validity status.

### 11.10 Data Management

The Data Management page includes:

- Submission statistics
- Recent submissions
- CSV export
- Automated backup history
- Backup downloads

### 11.11 Export CSV Report

1. Go to **Data Management**.
2. Click **Export All Data (CSV)**.
3. Save the downloaded CSV report.

### 11.12 Backup History And Downloads

The system creates backups automatically.

Default backup behavior:

- Backup on backend startup.
- Backup every 24 hours.
- Keep backups for 30 days.

To download a backup:

1. Go to **Data Management**.
2. Review **Backup History**.
3. Click **Download** beside the backup file.
4. Store the backup in approved school storage.

Backups contain sensitive data and should not be shared publicly.

## 12. Email Notification Notes

The system sends email notifications only when SMTP is configured.

If SMTP is not configured:

- The backend logs email previews.
- The web notification still shows how many emails were prepared.

Email notifications are sent for:

- New recollection schedules.
- Deleted recollection schedules or CMO events.

Emails are targeted by:

- Student role
- Active/non-inactive status
- Matching department/course
- Matching year level

## 13. Common Problems

### Login Failed

Check:

- Email spelling
- Password
- Selected account type
- Backend service status

### Google Login Not Available

Google login requires a configured Google Client ID.

### Student Cannot See Recollection

Check:

- Student profile is complete.
- Department/course matches the schedule.
- Year level matches the schedule.
- Schedule date has not passed.

### Student Did Not Receive Email

Check:

- SMTP is configured.
- Student email is correct.
- Student department/course and year level match the schedule.
- Backend logs for SMTP errors or email preview messages.

### Camera Scanner Does Not Work

Some browsers do not support camera scanning or do not allow camera permission.

Use manual QR input as fallback.

### Backup History Is Empty

Check:

- Backend has started successfully.
- Automated backup is enabled.
- `backups/` folder is mounted in Docker.
- Backend logs show `Automated backup ready`.

## 14. Safety Reminders

- Do not share admin credentials.
- Do not upload backup files publicly.
- Use official school emails for admin/formator accounts.
- Use app passwords or approved SMTP relay for email notifications.
- Always promote another admin before deactivating a retiring admin.
- Verify certificate QR codes through the system scanner before accepting certificates as valid.
