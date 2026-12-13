# 🌿 MedCare: Healthcare Management System

A full-stack healthcare web app where patients can check symptoms with an AI assistant, book doctors and home-care services, keep their health records in one place, and compare medicine prices.

**Built with:** React 18 · Node.js · Express · MongoDB (Mongoose) · JWT auth · Claude AI API · TensorFlow.js · Netlify Functions

🔗 **Live demo:** _coming soon_ &nbsp;·&nbsp; [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/anjali-pal-26/MedCare)

![MedCare home page](screenshots/home.png)

---

## ✨ Features

| Feature | What it does |
|---|---|
| 🔐 **Secure accounts** | Sign up and log in with JWT tokens; passwords hashed with bcrypt; protected routes on client and server |
| 🤖 **AI symptom checker** | Chat with an AI health assistant (Claude API) for possible conditions, home remedies and OTC suggestions. Upload a prescription or scan photo for analysis. Falls back to built-in offline replies when no API key is set. |
| 🧠 **In-browser image analysis** | TensorFlow.js + MobileNet classify uploaded images directly in the browser before they're sent to the AI |
| 🩺 **Doctor booking** | Filter doctors by specialty, pick a date and time slot, and book. Bookings are saved to MongoDB, with optional email/SMS confirmation (Nodemailer, Twilio). |
| 📋 **Health records** | Upload lab reports, prescriptions and scans (PDF or image), or add notes manually. Records are grouped by type, and files can be viewed and deleted. |
| 💊 **Medicine prices** | Search medicines and compare prices across pharmacies, with the cheapest option highlighted |
| 🏠 **Home care** | Book a nurse, doctor visit, lab test, physiotherapy, ICU setup or counselling at home |
| 👤 **Profile** | Health info (blood group, DOB, allergies) plus live stats for appointments and records |
| 📱 **Responsive** | Works on desktop and mobile |

> Doctor, pharmacy and price listings are sample data for demonstration.

## 📸 Screenshots

| Login | AI Health Assistant |
|---|---|
| ![Login](screenshots/login.png) | ![AI chat](screenshots/chat.png) |
| **Find doctors** | **Book an appointment** |
| ![Doctors](screenshots/doctors.png) | ![Booking](screenshots/booking.png) |
| **Health records** | **Medicine price comparison** |
| ![Records](screenshots/records.png) | ![Medicines](screenshots/medicines.png) |
| **Home care services** | **Profile** |
| ![Home care](screenshots/home-care.png) | ![Profile](screenshots/profile.png) |

<p align="center"><img src="screenshots/mobile.png" alt="Mobile view" width="300"></p>

## 🏗️ Architecture

```
            Browser (React SPA)
                    │   /api/*
                    ▼
   ┌────────────────────────────────────┐
   │ Express API (server/app.js)        │
   │  • Local: node server/index.js     │
   │  • Live:  Netlify Function         │
   │           (netlify/functions/api)  │
   └──┬────────────┬──────────────┬─────┘
      ▼            ▼              ▼
   MongoDB     Claude API     Gmail / Twilio
   (Atlas)     (AI chat)      (notifications)
```

### REST API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, returns a JWT |
| GET / PUT | `/api/auth/me`, `/api/auth/profile` | Get or update the profile |
| POST | `/api/chat/symptom` | AI symptom chat (text + optional image) |
| GET / POST / DELETE | `/api/appointments` | List, book (`/book`) and cancel appointments |
| GET / POST / DELETE | `/api/records` | List, upload and delete records; `GET /:id/file` downloads a file |
| GET / POST | `/api/services` | List and book (`/book`) home-care services |
| GET | `/api/health` | Health check |

## 🚀 Run locally

**Requirements:** [Node.js](https://nodejs.org) 18+ and [MongoDB Community Server](https://www.mongodb.com/try/download/community), or a free [MongoDB Atlas](https://www.mongodb.com/atlas) database.

**Windows (one click):** run `INSTALL.bat` once, then `START_APP.bat`, and open http://localhost:3000.

**Any OS (terminal):**
```bash
git clone https://github.com/anjali-pal-26/MedCare.git
cd MedCare

# Backend → http://localhost:5000
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm start

# Frontend → http://localhost:3000  (in a second terminal)
cd client
npm install
npm start
```

### Environment variables (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | e.g. `mongodb://127.0.0.1:27017/medcare` or an Atlas connection string |
| `JWT_SECRET` | ✅ | Any long random string |
| `ANTHROPIC_API_KEY` | optional | Turns on full AI chat answers |
| `ANTHROPIC_MODEL` | optional | Claude model name (default `claude-sonnet-5-5`) |
| `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | optional | Gmail + App Password for confirmation emails |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | optional | SMS confirmations |

## ☁️ Deploy on Netlify

The frontend is served as a static site and the Express API runs as a single Netlify Function. All of this is set up in [`netlify.toml`](netlify.toml).

1. Create a free **MongoDB Atlas** cluster, add a database user, and allow network access from `0.0.0.0/0`.
2. In Netlify, choose **Add new site → Import an existing project**, then pick this repo. The build settings are read from `netlify.toml`.
3. Under **Site configuration → Environment variables**, add `MONGODB_URI` and `JWT_SECRET`, plus `ANTHROPIC_API_KEY` if you want AI chat.
4. Deploy. The site and the API (`/api/*`) go live on the same URL.

## 📁 Project structure

```
MedCare/
├── client/                    React app
│   └── src/
│       ├── pages/             Home, Chat, Doctors, Records, Meds, HomeService, Profile, Login, Signup
│       ├── components/Shared/ Navigation bar
│       ├── context/           Auth state (JWT)
│       └── services/          API calls, TensorFlow.js image analysis
├── server/                    Express API
│   ├── app.js                 App setup (shared by local + Netlify)
│   ├── index.js               Local server (port 5000)
│   ├── models/                User, Appointment, Record, ServiceBooking
│   ├── routes/                auth, chat, appointments, records, services
│   ├── middleware/            JWT auth guard
│   └── utils/                 Email / SMS notifications
├── netlify/functions/api.js   Serverless wrapper for the API
├── netlify.toml               Netlify build + redirects
├── screenshots/
└── INSTALL.bat / START_APP.bat / FIX_MONGODB.bat
```

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection failed` | Start MongoDB (`FIX_MONGODB.bat` on Windows) or use an Atlas URI |
| `ECONNREFUSED ::1:27017` | Use `127.0.0.1` instead of `localhost` in `MONGODB_URI` |
| "Could not load records — is server running?" | Start the backend (`npm start` in `server/`) |
| Chat says "Offline mode" | Add `ANTHROPIC_API_KEY` and restart the backend |
| Live site: "Database unavailable" | Check `MONGODB_URI` in Netlify and Atlas Network Access (`0.0.0.0/0`) |

## 👩‍💻 Author

**Anjali Pal**, MCA student · [GitHub @anjali-pal-26](https://github.com/anjali-pal-26)

---

⚠️ *MedCare is a student project for learning purposes. It does not provide medical advice. Always consult a qualified doctor.*
