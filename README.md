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
├── client/                                  # Next.js (App Router) Frontend
│   ├── app/
│   │   ├── layout.jsx                       # Root layout, fonts, theme & AuthProvider
│   │   ├── page.jsx                         # Home / community feed
│   │   ├── prescriptions/
│   │   │   └── page.jsx                     # User medicine schedules & reminders view
│   │   ├── create-post/
│   │   │   └── page.jsx                     # Share health experience form
│   │   ├── messages/
│   │   │   └── page.jsx                     # Real-time / inbox messaging UI
│   │   ├── todo-in-pregnancy/
│   │   │   └── page.jsx                     # Pregnancy care guidelines
│   │   ├── test-guidelines/
│   │   │   └── page.jsx                     # Medical test guidelines
│   │   ├── dashboard/
│   │   │   └── page.jsx                     # Admin moderation & analytics panel
│   │   ├── profile/
│   │   │   └── page.jsx                     # User profile & account settings
│   │   └── auth/
│   │       ├── login/page.jsx               # User/Admin login
│   │       └── register/page.jsx            # Account registration
│   ├── components/
│   │   ├── Navbar.jsx                       # Navigation, Guides dropdown, Bell & polling
│   │   └── AddMedicineModal.jsx             # Dose calculator, 12h AM/PM preview & toggle
│   ├── context/
│   │   └── AuthContext.jsx                  # HttpOnly cookie session & role state
│   ├── lib/
│   │   └── axios.js                         # Base API client with credentials
│   └── assest/
│       └── logo.png                         # Brand logo
│
└── server/                                  # Express.js + MongoDB Backend
    ├── index.js                             # App entry, CORS, cookie parser & route mounts
    ├── config/
    │   └── db.js                            # Mongoose connection setup
    ├── middleware/
    │   ├── auth.middleware.js               # JWT/cookie auth & admin role guard
    │   └── cronAuth.middleware.js           # x-cron-secret verification
    ├── models/
    │   ├── user/user.model.js               # User & role schema
    │   ├── post/post.model.js               # Community posts & approval status
    │   ├── message/message.model.js           # Direct / inbox messages
    │   ├── medicine/medicine.modal.js       # Prescriptions, times & reminderEnabled
    │   └── notifications/
    │       └── notification.model.js          # Unified NotificationDatabase + dedupeKey
    ├── controller/
    │   ├── post.controller.js               # createPost, postStatusUpdate, deletePost
    │   ├── message.controller.js            # sendMessage & inbox queries
    │   ├── notification.controller.js       # getNotifications, markAllRead, helper
    │   └── cron/
    │       └── medicineReminder.controller.js # Asia/Dhaka 15-min pre-dose cron logic
    └── routes/
        ├── authRoute.js
        ├── postRoute.js
        ├── messageRoute.js
        ├── prescriptionRoute.js
        ├── notificationRoute.js
        └── cronRoute.js                     # POST /api/cron/medicine-reminders
