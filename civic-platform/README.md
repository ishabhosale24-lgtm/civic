# CivicTrack - Local Civic Issue Reporting & Resolution Platform

CivicTrack is a scoped MERN-stack platform for reporting and resolving local civic issues. It is intentionally sized for a solo full-stack build: citizens file photo + GPS complaints, officers manage the complaint queue, and admins review ward-wise workload and resolution-time metrics.

## Current MVP Scope

- Citizen: register/login, report an issue with GPS + photo, track status, view complaint history, and upvote community complaints.
- Officer: department-filtered dashboard, status counts, complaint status updates, notes, and optional resolution photos.
- Admin: summary cards, ward-wise complaint statistics, average resolution time by category, and staff account creation.
- AI feature: Gemini image-based categorization and urgency estimation from the first uploaded complaint photo.

## Deliberately Out Of Scope For This Build

These are good future-work bullets for a report or viva, but they are not part of the current MVP:

- Offline complaint filing with IndexedDB/service-worker queueing.
- QR-code based tracking.
- Live heatmaps or dense geospatial analytics.
- Duplicate detection using image embeddings or geo/text similarity.
- Push notifications for complaint status changes.

## Project Structure

```text
civic-platform/
|-- backend/          Express + MongoDB API
|   |-- models/       User, Complaint (Mongoose schemas)
|   |-- controllers/  Business logic
|   |-- routes/       API route definitions
|   |-- middleware/   Auth, error handling, file upload
|   |-- utils/        JWT, Cloudinary upload, AI service, seed script
|   `-- server.js     Entry point (Express + Socket.io)
`-- frontend/         React (Vite) + Tailwind
    `-- src/
        |-- pages/       Route-level components
        |-- components/  Reusable UI pieces
        |-- context/     Auth state
        `-- api/         Axios instance
```

## Setup

### Prerequisites

- Node.js 18+ (needed for native `fetch` used in the AI service)
- MongoDB running locally, or a MongoDB Atlas cluster
- Optional external services:
  - Cloudinary for image storage
  - Google AI Studio / Gemini API key for AI categorization

### Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MongoDB URI, JWT secret, Cloudinary keys, and optional Gemini key
npm run seed
npm run dev
```

The backend starts on `http://localhost:5000`.

Demo logins after seeding, all using password `password123`:

- `admin@civic.gov` - admin access
- `officer@civic.gov` - roads department officer
- `citizen@example.com` - citizen account

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend starts on `http://localhost:5173`.

## AI Feature

The single AI feature is image categorization. When a citizen uploads a complaint photo and `GEMINI_API_KEY` is configured, the backend sends the first uploaded image to Gemini and stores:

- `aiCategory`
- `aiConfidence`
- `aiUrgency`

If the key is missing or the API call fails, complaint creation still succeeds using the citizen-selected category.

## Demo Script

1. Log in as `citizen@example.com`, report an issue with location and photo, then open the complaint detail page to show status tracking.
2. Upvote a community complaint from the citizen dashboard.
3. Log in as `officer@civic.gov`, filter the department queue, and update a complaint status with a note.
4. Log in as `admin@civic.gov`, show ward-wise stats and average resolution time.
5. If `GEMINI_API_KEY` is configured, mention the image categorization fields saved on the complaint document.
