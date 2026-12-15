# 🕳️ GaddeGuru

**A crowd-sourced pothole reporter for Bengaluru.**
Pin a pothole on the map in a few seconds. If someone has already reported it nearby, your report upvotes theirs instead of creating a duplicate, so the loudest, most-reported potholes rise to the top.

---

## The problem

Bengaluru's roads are full of potholes, and reports to the authorities often disappear without a trace. The same pothole gets reported again and again in different places, nobody can see what has already been flagged, and there is no clear picture of which stretches of road are the worst.

## What GaddeGuru does

- **Click-to-pin reporting:** click anywhere on the map to drop a pin, or tap **Use GPS** to lock onto your current location.
- **Severity tagging:** mark each pothole as `low`, `medium` or `high`. Pins are colour-coded on the map.
- **Automatic duplicate detection:** a new report within **30 metres** of an existing one is merged into it as an upvote, using MongoDB's geospatial index.
- **Live map of all reports:** every report appears as a pin with its title, severity and description in a popup.
- **One-click refresh** to pull the latest reports.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Leaflet (OpenStreetMap tiles), lucide-react icons |
| Backend | Node.js, Express 4, CORS, dotenv |
| Database | MongoDB Atlas with Mongoose 8 (GeoJSON + `2dsphere` index) |
| Hosting | Render (single web service) |

## Project structure

```
GaddeGuru/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx            # Page layout, report form, API calls
│   │   └── components/
│   │       └── PotholeMap.jsx # Leaflet map, pins and popups
│   └── dist/                  # Production build served by Express
├── server/                    # Express backend
│   ├── index.js               # API routes + static file serving
│   └── models/
│       └── Pothole.js         # Mongoose schema with 2dsphere index
└── README.md
```

## How it works

1. The user picks a spot on the map (or uses GPS), enters a title, an optional description and a severity, then submits.
2. The frontend sends `POST /api/potholes` with `lat` and `lng`.
3. The server stores the location as GeoJSON (`[longitude, latitude]`) and checks for an existing pothole within 30 m using a `$near` query on the `2dsphere` index.
4. If one exists, its upvote count is increased. Otherwise a new pothole is created.
5. The map reloads and shows the updated pins.

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/potholes` | Returns all reported potholes, newest first |
| `POST` | `/api/potholes` | Reports a pothole, or upvotes an existing one within 30 m |

**POST body**

```json
{
  "title": "Large pothole near the bus stop",
  "description": "Water collects here after rain",
  "severity": "high",
  "lat": 12.9716,
  "lng": 77.5946
}
```

`severity` must be `low`, `medium` or `high` (default `medium`). `title`, `lat` and `lng` are required.

## Getting started

### Prerequisites

- Node.js 18 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and its connection string

### 1. Clone

(The repository is hosted on the GitHub account `youruntypicalmallugeek`; see the repository note below.)

```bash
git clone https://github.com/your-untypical-mallu-geek/GaddeGuru.git
cd GaddeGuru
```

### 2. Backend

```bash
cd server
npm install
```

Create `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/gaddeguru
PORT=5000
```

```bash
npm run dev     # development (nodemon)
# or
npm start       # production
```

### 3. Frontend

```bash
cd client
npm install
npm run dev     # development server
npm run build   # production build into client/dist
```

> The frontend reads its backend address from `API_URL` at the top of `client/src/App.jsx`. Make sure it points to your own backend (your Render URL, or `http://localhost:5000` when running locally).

## Deployment (Render)

GaddeGuru deploys as **one web service**. The Express server also serves the built React app from `client/dist`, so the frontend and backend do not need to be deployed separately.

| Setting | Value |
|---|---|
| Service type | Web Service |
| Build command | `cd client && npm install && npm run build && cd ../server && npm install` |
| Start command | `node server/index.js` |
| Environment variable | `MONGODB_URI` = your Atlas connection string |

In MongoDB Atlas, open **Network Access** and allow Render to connect (for testing, `0.0.0.0/0` works).

## Note on the repository

Due to GitHub account issues within our team, we uploaded the source code to the repository of our classmate **Civin VV** (GitHub profile: **youruntypicalmallugeek**). This repository therefore appears under that account. Civin VV is not one of the five developers listed below; the account simply hosts the code. The project itself was planned and built by the team members in the next section.

## Team and roles

GaddeGuru was planned and built from scratch in eight days by a team of five.

| Name | Role | Responsibilities |
|---|---|---|
| **Harsha C** | Project Lead and Full-Stack Developer | Project planning, architecture decisions, frontend-backend integration, code reviews and final release |
| **Harshavardhan** | Backend Developer | Express server, REST API, Mongoose model, geospatial duplicate-detection logic |
| **Abhay Murthy** | Frontend Developer | React UI, Leaflet map, report form, GPS button, responsive layout |
| **Nikhil** | Database and DevOps Engineer | MongoDB Atlas setup, geospatial indexing, environment configuration, Render deployment |
| **Nandeesh** | QA Tester and Documentation Lead | Test plan, manual and edge-case testing, bug reports, README and project documentation |

## Contributors

Thank you to everyone who built GaddeGuru:

- **Harsha C**
- **Harshavardhan**
- **Abhay Murthy**
- **Nikhil**
- **Nandeesh**

## Roadmap

- Photo upload for each report
- Pothole status tracking (reported, acknowledged, fixed) with community verification
- Ward-wise dashboard and a "worst roads in Bengaluru" ranking
- User accounts and phone OTP login
- Automatic escalation to the relevant civic authority

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes and push the branch
4. Open a pull request
