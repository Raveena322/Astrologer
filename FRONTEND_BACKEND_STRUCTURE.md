## Project Structure – Frontend vs Backend

This Next.js project already has a natural separation between **frontend (UI)** and **backend (APIs & database)**. This file is a quick map so you can easily see what is what.

### Frontend (UI)

- **`app/`**
  - All pages and layouts users see in the browser.
  - Examples:
    - `app/page.tsx` – Home page
    - `app/booking/page.tsx` – Booking form
    - `app/ask-question/page.tsx` – Ask question page
    - `app/dashboard/page.tsx` – User dashboard
    - `app/admin/page.tsx` – Shastri/admin dashboard
- **`components/`**
  - Reusable React UI components (Navbar, Footer, PaymentOptions, etc.).
- **`contexts/`**
  - React context for client-side auth (`AuthContext`).
- **Styling / config**
  - `app/globals.css`
  - `tailwind.config.ts`

You can think of **`app/`, `components/`, and `contexts/` as the “frontend folder”**.

### Backend (APIs, DB, Payments)

- **`app/api/`**
  - All **Next.js API routes** (run on the server, not in the browser).
  - `app/api/bookings/*` – Create / fetch / update bookings.
  - `app/api/questions/*` – Create / fetch questions.
  - `app/api/payments/*` – Razorpay order + verification.
  - `app/api/stripe/*` – Stripe payment intents + webhooks.
- **`lib/db.ts`**
  - MongoDB (Mongoose) connection helper.
- **`lib/models/`**
  - Mongoose models:
    - `User.ts`, `Booking.ts`, `Question.ts`, `Payment.ts`.
- **`lib/firebase/config.ts`**
  - Firebase app, Auth, and Firestore setup.
- **`server.js`**
  - Custom Node/Express server (if you use it).

You can think of **`app/api/`, `lib/`, and `server.js` as the “backend folder”**.

### How to remember quickly

- **Frontend = UI:** `app/*` (except `app/api`), `components/*`, `contexts/*`, CSS & Tailwind.
- **Backend = Logic & Data:** `app/api/*`, `lib/db.ts`, `lib/models/*`, `lib/firebase/*`, `server.js`.

If you want, you can open this file side‑by‑side in your editor to quickly jump to frontend vs backend parts without changing the actual Next.js structure.


