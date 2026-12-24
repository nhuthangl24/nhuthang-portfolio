# nhuthang. — Personal Portfolio, Lab, Blog & Góc Tâm Sự

Full-stack personal portfolio platform with an integrated Admin Dashboard, built with **Next.js App Router (TypeScript)**, **Tailwind CSS**, and **Firebase (Authentication, Cloud Firestore, Firebase Storage, Firebase Admin SDK)**.

## 1. Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Firebase credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## 2. Firebase Configuration

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** → **Email/Password** provider.
   - Create your administrator user account manually in Firebase Console (public registration is disabled).
   - Add the administrator email(s) to `ADMIN_ALLOWED_EMAILS` in `.env.local` (or add a document `admins/{uid}` with `{ active: true }` in Firestore).
3. Enable **Cloud Firestore** and **Firebase Storage**.
4. Generate a **Service Account** private key in **Project Settings → Service Accounts** and set:
   - `FIREBASE_ADMIN_PROJECT_ID`
   - `FIREBASE_ADMIN_CLIENT_EMAIL`
   - `FIREBASE_ADMIN_PRIVATE_KEY` (escape newlines as `\n`)
   > Never expose `FIREBASE_ADMIN_*` variables with a `NEXT_PUBLIC_` prefix.

## 3. Deploy Firestore & Storage Rules + Indexes

Install Firebase CLI (`npm i -g firebase-tools`) and deploy rules & indexes:
```bash
firebase login
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 4. Seed Initial Content (Optional)

Once signed in at `/admin/login`, if your Firestore collections are empty, click **Khởi tạo dữ liệu mẫu** on the Dashboard (`/admin`) to populate the initial Portfolio, Labs, Blog posts, Thoughts, and Skills.

## 5. Production Build & Vercel Deployment

Verify TypeScript, ESLint, and production build locally:
```bash
npx tsc --noEmit
npm run lint
npm run build
```

Deploy to Vercel and configure all environment variables from `.env.example` in your Vercel Project Settings.
