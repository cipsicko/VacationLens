# VacationLens

> A full-stack vacation balance management tool. The backend calculates **Real Availability** by combining your payslip residues with company-wide off-days. The frontend visualises those numbers in a clean Material UI dashboard with an interactive company calendar.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Firebase Setup](#firebase-setup)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Frontend Components](#frontend-components)
- [Firestore Schema](#firestore-schema)

---

## Overview

VacationLens solves the problem of not knowing your **true** remaining vacation hours at any point in the year. Instead of showing the raw balance from your payslip, it deducts:

- **Company Friday Off days** — company-wide Fridays marked as non-working
- **Fixed closures** — statutory or company holidays
- **User-requested days** — personal leave already submitted (pending or approved)

The result is a precise "net available hours / days" figure, refreshed on demand.

---

## Architecture

```
┌─────────────────────────────────────────────┐
│              Browser (React + MUI)           │
│  Dashboard · SummaryCards · CompanyCalendar  │
│  BalanceEntryDialog                          │
└────────────────────┬────────────────────────┘
                     │ HTTP (REST)
┌────────────────────▼────────────────────────┐
│           Node.js / Express API              │
│  /api/admin/company-config                   │
│  /api/user/balances                          │
│  /api/user/availability/:userId              │
└────────────────────┬────────────────────────┘
                     │ Firebase Admin SDK
┌────────────────────▼────────────────────────┐
│                  Firestore                   │
│  company_config/{year}                       │
│  users/{userId}/balances/{id}                │
│  users/{userId}/requested_days/{id}          │
└─────────────────────────────────────────────┘
```

---

## Project Structure

```
VacationLens/
├── server.js                     # Express entry point (port 3000)
├── firebaseConfig.js             # Firebase Admin SDK initialisation
├── .env.example                  # Environment variable template
│
├── routes/
│   ├── companyConfig.js          # POST & GET /api/admin/company-config
│   ├── balances.js               # POST & GET /api/user/balances
│   └── availability.js           # GET /api/user/availability/:userId
│
├── schemas/
│   ├── companyConfig.js          # Firestore schema + validation
│   ├── balance.js                # Balance schema + validation
│   └── requestedDay.js           # Requested day schema + validation
│
├── utils/
│   └── dateHelpers.js            # Date range helpers (no timezone drift)
│
└── client/                       # Vite + React frontend
    └── src/
        ├── main.jsx              # ThemeProvider + CssBaseline root
        ├── App.jsx               # Mounts Dashboard
        ├── theme/
        │   └── theme.js          # Custom MUI theme (deep blue + amber)
        └── components/
            ├── Dashboard.jsx     # Main layout, AppBar, footer
            ├── SummaryCards.jsx  # Three KPI cards grid
            ├── CompanyCalendar.jsx  # DateCalendar with dot markers + Popover
            └── BalanceEntryDialog.jsx  # Manual slip data entry Dialog
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 5 |
| **UI library** | Material UI (MUI) v9 + MUI X Date Pickers v9 |
| **Date handling** | Day.js |
| **Backend** | Node.js, Express 5 |
| **Database** | Firebase Firestore (via Admin SDK) |
| **Config** | dotenv |

---

## Prerequisites

- **Node.js** ≥ 18 (v20+ recommended)
- **npm** ≥ 9
- A **Firebase project** with Firestore enabled
- A Firebase **Service Account** JSON key (downloaded from the Firebase Console)

---

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) → your project → **Project Settings → Service Accounts**.
2. Click **Generate new private key** and save the JSON file.
3. In Firestore, start in **Native mode**.
4. Add the following Firestore security rules (or restrict as needed):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

---

## Getting Started

### 1 — Clone and install backend dependencies

```bash
git clone <repo-url>
cd VacationLens
npm install
```

### 2 — Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your Firebase credentials (see [Environment Variables](#environment-variables)).

### 3 — Start the API server

```bash
npm start
# → VacationLens server listening on port 3000
```

### 4 — Install and start the frontend

```bash
cd client
npm install
npm run dev
# → Local: http://localhost:5173
```

Both servers must run simultaneously. The frontend talks to the backend on `http://localhost:3000`.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in **one** of these two credential strategies:

### Option A — Individual fields

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"
```

### Option B — Service Account JSON file path

```env
FIREBASE_SERVICE_ACCOUNT_PATH=./vacationlens-firebase-adminsdk.json
# or use the standard Google variable:
GOOGLE_APPLICATION_CREDENTIALS=./vacationlens-firebase-adminsdk.json
```

> **Note:** Never commit `.env` or your service account JSON. Both are already in `.gitignore`.

---

## API Reference

### Admin

#### `POST /api/admin/company-config`
Creates or replaces the company configuration for a given year.

**Body:**
```json
{
  "year": 2026,
  "friday_off_days": ["2026-05-22", "2026-05-29"],
  "fixed_closures": [
    { "date": "2026-12-25", "reason": "Christmas Day" }
  ]
}
```

**Responses:** `201 Created` (new) · `200 OK` (updated) · `400 Bad Request`

---

#### `GET /api/admin/company-config/:year`
Retrieves the company configuration for the given year.

**Response:** `200 OK` · `404 Not Found`

---

### User

#### `POST /api/user/balances`
Saves a monthly payslip entry for a user.

**Body:**
```json
{
  "userId": "u123",
  "vacation_residue": 80,
  "vacation_estimate_dec": 120,
  "rol_residue": 24,
  "rol_estimate_dec": 8
}
```

**Response:** `201 Created` · `400 Bad Request`

---

#### `GET /api/user/balances/:userId`
Returns all balance entries for a user, most recent first.

---

#### `GET /api/user/availability/:userId`
Calculates the **Real Availability** for the current month window.

**Example response:**
```json
{
  "data": {
    "userId": "u123",
    "window": { "from": "2026-05-15", "to": "2026-05-31" },
    "balance": {
      "vacation_residue_hours": 80,
      "balance_recorded_at": "2026-05-01T08:00:00.000Z"
    },
    "deductions": {
      "company_off_dates": ["2026-05-22", "2026-05-29"],
      "company_off_hours": 16,
      "requested_days": [
        { "date": "2026-05-20", "hours": 8, "status": "approved", "note": "Dentist" }
      ],
      "requested_hours": 8,
      "total_deducted_hours": 24
    },
    "availability": {
      "net_hours": 56,
      "net_days": 7
    }
  }
}
```

---

## Frontend Components

| Component | Description |
|---|---|
| `Dashboard` | Root layout — AppBar, responsive Container, footer. Hosts all other components. |
| `SummaryCards` | Three-column KPI grid: **Current Availability** (large hours display), **Company Commitments** (Friday Off + Fixed Closures breakdown), **Yearly Progress** (CircularProgress gauge + LinearProgress bar). All cards show `Skeleton` placeholders while loading. |
| `CompanyCalendar` | `DateCalendar` with custom day rendering: 🔵 blue dot for Friday Off days, 🔴 red dot for Fixed Closures. Clicking any date opens a `Popover` identifying it as Working Day, Weekend, Friday Off, or Company Closure. |
| `BalanceEntryDialog` | MUI `Dialog` form for manual payslip entry. Four `outlined` `TextField` inputs with `hrs` `InputAdornment`, grouped into Vacation and ROL sections. Validates all fields and shows a spinner on save. |

### Replacing mock data with live API

In `Dashboard.jsx`, replace the `MOCK_*` constants and wire up `useEffect` calls:

```js
useEffect(() => {
  fetch(`/api/user/availability/${userId}`)
    .then(r => r.json())
    .then(({ data }) => setAvailability(data));
}, [userId]);
```

---

## Firestore Schema

### `company_config/{year}`
| Field | Type | Description |
|---|---|---|
| `year` | `number` | Calendar year |
| `friday_off_days` | `string[]` | ISO dates `"YYYY-MM-DD"` |
| `fixed_closures` | `object[]` | `{ date, reason }` |
| `created_at` | `string` | ISO timestamp |
| `updated_at` | `string` | ISO timestamp |

### `users/{userId}/balances/{id}`
| Field | Type | Description |
|---|---|---|
| `userId` | `string` | User identifier |
| `vacation_residue` | `number` | Hours from payslip |
| `vacation_estimate_dec` | `number` | Projected hours at Dec 31 |
| `rol_residue` | `number` | ROL hours from payslip |
| `rol_estimate_dec` | `number` | Projected ROL at Dec 31 |
| `recorded_at` | `string` | ISO timestamp |

### `users/{userId}/requested_days/{id}`
| Field | Type | Description |
|---|---|---|
| `date` | `string` | ISO date `"YYYY-MM-DD"` |
| `hours` | `number` | Hours to deduct (default 8) |
| `status` | `string` | `pending` · `approved` · `rejected` |
| `note` | `string` | Optional description |
| `created_at` | `string` | ISO timestamp |

---

> Built with ❤️ using Express, Firebase, React, and Material UI.
