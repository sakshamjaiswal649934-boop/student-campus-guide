# 🎓 Student Campus Guide — KL University (Vijayawada)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Database: Neon PostgreSQL](https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?style=flat&logo=postgresql&logoColor=white)](https://neon.tech/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)

An interactive web-based navigation system, live building directory, and AI assistant designed for students, faculty, freshers, and visitors at **KL Deemed to be University, Vaddeswaram (Vijayawada Campus)**, backed by **Neon Serverless PostgreSQL (AWS)**.

---

## ✨ Features

- **⚡ Neon Serverless PostgreSQL Database**:
  - Automatically initializes and seeds 18 authentic campus buildings and blocks.
  - Dynamically serves campus directories via REST API (`GET /api/locations`).
  - Logs student AI assistant questions to `chat_queries` table for analytics (`POST /api/chat-log`).

- **🤖 Antigravity Floating AI Assistant (`.ai-fab`)**:
  - Features smooth vertical floating physics (`@keyframes float`) with neon cyan glow.
  - Interactive chat drawer that responds to queries regarding campus departments, labs, canteens, hostels, and sports facilities.
  - Provides direct one-click actions: **🗺 View on Map** and **📍 Get Directions**.

- **🗺 Interactive Google Maps Navigation**:
  - Embedded live campus map centered at KL University Vaddeswaram.
  - Computes turn-by-turn walking routes from the user's current GPS location to the destination block using Google Maps Directions API.

- **🏛 Authentic KL University Building Directory**:
  - **C-Block**: CSE Labs, Sunflower Hall, and KL Adda Cafeteria.
  - **FED Block**: 1st-year B.Tech classrooms, US Pizza food court, and University Central Bookstore.
  - **R-Block**: AI & Data Science Department, R&D labs, and CIIE Innovation Cell.
  - **M-Block**: Mechanical workshops, CAD/CAM labs, and Department Library (M001A).
  - **E-Block**: EEE/ECE laboratories and Rice & Spice Cafeteria.
  - **SDC Block**: Skill Development, IRP Placements Office, and Sai Sahithya Canteen.
  - **Dr. A.P.J. Abdul Kalam Central Library**: 2,20,000+ volumes, RFID checkout, and digital research halls.
  - **Student Activity Center (SAC)**: Student clubs, Samyak/Surabhi fest HQ.
  - **Indoor Stadium & Sports Complex**: Badminton courts, gym, yoga hall, and athletic track.
  - **Residential Hostels**: Aravali, Vindhya, Tulip (Boys) & Himalaya, Lotus, Tulasi (Girls).
  - **Health Centre & Emergency**: 24/7 on-campus medical clinic, doctors, and ambulance.

- **🔍 Live Search & Filter Chips**:
  - Real-time instant search across building names, facilities, and floor levels.
  - Quick filter chips: *All, Academic, Library, Labs, Canteen, Hostel, Sports*.

- **🚶 Digital Guided Campus Tour**:
  - Step-by-step walkthrough across key campus landmarks.

- **📅 Academic Timetable & "Where am I supposed to be?"**:
  - Live clock with real-time class detector: tells students what class/lab they have right now or what's up next.
  - Interactive branch & year selector (CSE, AI&DS, ECE, Mech; 1st to 4th Year) with one-click **"Take Me To Room"** navigation.
  - Full weekly timetable view (Monday – Friday).

- **🧘 Empty Study Spaces & Classroom Finder**:
  - Live occupancy and seat availability tracker across Dr. Kalam Central Library, C-Block, and R-Block.
  - Filter by *Quiet Zones*, *AC Available*, *Power Outlets*, and *Open Desks* with seat percentage progress bars.

- **🍔 Canteen Menus & Live Crowd Meters**:
  - Real-time rush hour meter (🟢 Low, 🟡 Moderate, 🔴 High Rush) and estimated wait times for KL Adda, Central Canteen, US Pizza, Rice & Spice, and Sai Sahithya.
  - Expandable food court menus with vegetarian tags and prices.

- **🚀 Campus Events & Hackathon Board**:
  - Live board of upcoming university hackathons (KL HackIndia 24-Hr Hackathon ₹2,50,000), cultural fests (Samyak, Surabhi), GDSC Google Cloud workshops, and sports tournaments.
  - Category filters, date ribbons, venue details, and instant registration triggers.

- **🚌 Transport & Campus Bus Routes**:
  - Comprehensive transit schedule covering Vijayawada (Benz Circle, Bhavanipuram), Guntur, Tenali, Mangalagiri, and Poranki.
  - Departure times from Main Gate Bus Bay, boarding stop roadmaps, and bus in-charge phone contacts.

- **🚨 Emergency & Quick Contacts Directory**:
  - One-click click-to-call directory for 24/7 Campus Health Centre & Ambulance (`86323 99999`), Main Gate Security (`86323 99901`), Women's Helpline & Anti-Ragging Cell (`1800 180 5522`), and Hostel Wardens.

- **📱 Fully Responsive**:
  - Optimized layout for mobile smartphones, tablets, and desktop displays.

---

## 📁 Repository File Structure

```text
├── index.html       # Main Campus Guide frontend with dynamic DB sync & user menu
├── login.html       # Authentication page (Email/Password & Google Sign-In)
├── db.js            # Neon PostgreSQL connection, auth & activity logic
├── server.js        # Node.js HTTP server & REST API endpoints
├── package.json     # Project configuration, dependencies (pg, dotenv)
├── .env.example     # Database environment variable template
├── .env             # Neon database credentials (gitignored)
├── .gitignore       # Standard git ignore rules
├── LICENSE          # MIT License
└── README.md        # Documentation
```

---

## 🗄️ Database Schema (Neon PostgreSQL)

### 1. `users` (User Accounts)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Auto-incrementing unique user ID |
| `email` | `VARCHAR(255) UNIQUE` | Email address (KL or personal) |
| `password_hash` | `VARCHAR(255)` | Salted PBKDF2 cryptographic hash |
| `full_name` | `VARCHAR(255)` | Full user name |
| `auth_provider` | `VARCHAR(50)` | `'email'` or `'google'` |
| `google_id` | `VARCHAR(255)` | Google profile identifier |
| `avatar_url` | `TEXT` | User profile avatar |
| `role` | `VARCHAR(50)` | `Student`, `Faculty`, `Parent`, `Visitor` |
| `department` | `VARCHAR(100)` | College department / major |
| `created_at` | `TIMESTAMP` | Registration date |
| `last_login` | `TIMESTAMP` | Most recent login |

### 2. `user_activities` (Activity Tracking)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Auto-incrementing activity log ID |
| `user_id` | `INTEGER REFERENCES users(id)` | Linked user account |
| `activity_type` | `VARCHAR(50)` | `'login'`, `'search'`, `'get_directions'`, `'view_map'`, `'ai_chat'`, `'tour_step'` |
| `activity_details` | `JSONB` | Dynamic event payload (queries, buildings, stops) |
| `ip_address` | `VARCHAR(100)` | Client IP address |
| `created_at` | `TIMESTAMP` | Event timestamp |

### 3. `user_sessions` (Persistent Logins)
| Column | Type | Description |
| :--- | :--- | :--- |
| `token` | `VARCHAR(128) PRIMARY KEY` | Cryptographic session token |
| `user_id` | `INTEGER REFERENCES users(id)` | Linked user account |
| `expires_at` | `TIMESTAMP` | Expiration date (30-day duration) |

### 4. `campus_locations` (KL University Buildings)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50) PRIMARY KEY` | Unique building ID (e.g. `cblock`, `fed`, `library`) |
| `name` | `VARCHAR(255) NOT NULL` | Official building name |
| `cat` | `VARCHAR(50) NOT NULL` | Category (`Academic`, `Labs`, `Canteen`, etc.) |
| `department` | `VARCHAR(255)` | Departments and facilities housed |
| `floor` | `VARCHAR(100)` | Building floor range |
| `destination` | `TEXT NOT NULL` | Google Maps navigation query |
| `facilities` | `TEXT[]` | Key rooms, labs, and landmarks |

### 5. `chat_queries` (AI Assistant Analytics)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Query ID |
| `user_id` | `INTEGER` | User who asked (or NULL if anonymous) |
| `query` | `TEXT NOT NULL` | Question prompt |
| `matched_location_id` | `VARCHAR(50)` | Matched building identifier |
| `created_at` | `TIMESTAMP` | Timestamp |

---

## 🚀 Quick Start (Running Locally)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/klu-campus-guide.git
cd klu-campus-guide
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Database
Create a `.env` file (or use `.env.example`):
```env
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST.neon.tech/neondb?sslmode=require
PORT=5173
```

### 4. Start the Server
```bash
npm start
```
The server will automatically connect to Neon PostgreSQL, verify or seed the tables, and launch at **`http://localhost:5173`**.

---

## 🌐 Deploy to GitHub Pages / Vercel

- **GitHub Pages**: You can host the frontend directly by enabling GitHub Pages in your repo settings (`Settings` > `Pages` > `main` > `/ (root)`).
- **Vercel / Render**: Deploy the full Node + Neon PostgreSQL backend by linking your GitHub repository and adding `DATABASE_URL` in your environment variables.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
