# MediCare Bangladesh (Health Community Platform)

A full-stack healthcare community and personal prescription-tracking web application built with **Next.js (App Router)**, **Express.js**, and **MongoDB (Mongoose)**. It combines community experiences, health guidance, real-time messaging, role-based moderation, an automated notification center, and serverless-compatible medicine reminders.

**Live Website: https://health-community-nub.vercel.app**

## Key Features

* **Authentication & Role-Based Access**
  * Cookie-based user and admin authentication (`HttpOnly` cookies via `AuthContext`).
  * Role-aware navigation with a dedicated **Dashboard** link for admins and protected routes for authenticated users.
* **Community Posts & Admin Moderation**
  * Users can create and share health experiences.
  * Pending posts notify admins (`POST_PENDING`).
  * Post status updates and deletions by admins trigger notifications back to the respective authors (`POST_UPDATED`, `POST_DELETED`).
* **Messaging & Real-Time Inbox**
  * Interactive messaging flow with incoming message notifications (`NEW_MESSAGE`).
* **Prescription & Medicine Schedule Manager**
  * Wide, responsive `AddMedicineModal` (`max-w-xl`) with `react-hook-form` validation.
  * Automatic dose-time calculation for `6h`, `8h`, `12h`, and `24h` intervals (`calculateDoseTimes`).
  * 12-hour `AM/PM` preview formatting in the UI (`formatTo12Hour`) while preserving 24-hour `HH:MM` slots for backend cron matching.
  * Tracks `fromDate`, `endDate`, doctor name, treatment institute, optional exercise/diet recommendations, and a per-prescription `reminderEnabled` toggle.
* **Unified Notification Center**
  * Centralized `NotificationDatabase` model supporting `actionUser`, `receivedUser`, `action` enums (`POST_PENDING`, `POST_UPDATED`, `POST_DELETED`, `NEW_MESSAGE`, `MEDICINE_REMINDER`), `text`, `link`, `isRead`, and `dedupeKey`.
  * Integrated bell icon, unread badge counter, dropdown feed, relative time formatting, refresh action, and mark-all-as-read (`PATCH /api/notifications/read-all`) inside `Navbar`.
  * Visibility-aware polling in the client to keep unread counts fresh without unnecessary background load.
* **Serverless-Safe Medicine Reminders (External Cron)**
  * Avoids in-memory `setInterval` timers (which are unreliable on serverless platforms like Vercel).
  * Protected endpoint (`POST /api/cron/medicine-reminders` verified via `x-cron-secret` / `CRON_SECRET`).
  * Evaluates active prescriptions in the `Asia/Dhaka` timezone, triggers `MEDICINE_REMINDER` notifications 15 minutes before each scheduled dose, and prevents duplicates using `dedupeKey` (`MED:<rxId>:<YYYY-MM-DD>:<HH:MM>`).
* **Responsive Navigation & Health Guides**
  * Streamlined emerald-themed `Navbar` with a **Guides** dropdown (`গর্ভাবস্থা-করনীয়`, `টেস্ট গাইড`) and mobile drawer menu.

---

## Tech Stack

* **Frontend:** Next.js (App Router), React, Tailwind CSS, `react-hook-form`, Axios, SweetAlert2
* **Backend:** Node.js, Express.js, MongoDB, Mongoose
* **Scheduling / Automation:** External Cron Scheduler (e.g., cron-job.org) with secret-header verification

---

## Project Structure (Representative)

health-community/
├── client/
│   ├── app/
│   │   ├── layout.jsx
│   │   ├── page.jsx
│   │   ├── prescriptions/
│   │   │   └── page.jsx
│   │   ├── create-post/
│   │   │   └── page.jsx
│   │   ├── messages/
│   │   │   └── page.jsx
│   │   ├── todo-in-pregnancy/
│   │   │   └── page.jsx
│   │   ├── test-guidelines/
│   │   │   └── page.jsx
│   │   ├── dashboard/
│   │   │   └── page.jsx
│   │   ├── profile/
│   │   │   └── page.jsx
│   │   └── auth/
│   │       ├── login/page.jsx
│   │       └── register/page.jsx
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── AddMedicineModal.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── lib/
│   │   └── axios.js
│   └── assest/
│       └── logo.png
│
└── server/
    ├── index.js
    ├── config/
    │   └── db.js
    ├── middleware/
    │   ├── auth.middleware.js
    │   └── cronAuth.middleware.js
    ├── models/
    │   ├── user/user.model.js
    │   ├── post/post.model.js
    │   ├── message/message.model.js
    │   ├── medicine/medicine.modal.js
    │   └── notifications/
    │       └── notification.model.js
    ├── controller/
    │   ├── post.controller.js
    │   ├── message.controller.js
    │   ├── notification.controller.js
    │   └── cron/
    │       └── medicineReminder.controller.js 
    └── routes/
        ├── authRoute.js
        ├── postRoute.js
        ├── messageRoute.js
        ├── prescriptionRoute.js
        ├── notificationRoute.js
        └── cronRoute.js
