# Smart Inventory System — Memory Mirror

An IoT-enabled inventory and equipment maintenance tracking system built as an academic team project. The system combines an RFID-based identification workflow with a web dashboard for asset records, maintenance history, and QR-based asset labels.

> **Project period:** October 2026  
> **Project type:** Academic team project  
> **Contribution:** Collaborative contributions across multiple parts of the application. See [My contribution](#my-contribution).

## Overview

Memory Mirror is designed to help a lab or workshop register equipment, identify an item by scanning its RFID tag, review its maintenance history, and keep asset records organized in a web console.

## Features

- Asset registration and inventory management.
- RFID UID scanning through an ESP32 + RC522 reader.
- Browser-based RFID scan simulator for development and demonstrations.
- Asset status tracking and maintenance/audit logs.
- QR-code generation for individual assets.
- Staff and lab-admin authentication with workspace-scoped records.
- Live dashboard updates using Server-Sent Events (SSE).
- Local JSON persistence for the current backend; a Supabase schema/configuration scaffold is also included.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js, Zod |
| Data | Local JSON persistence; Supabase schema scaffold |
| IoT | ESP32 Mini, MFRC522 RC522 RFID reader, SSD1306 OLED |
| Other | QR Code generation, REST API, Server-Sent Events |

## Hardware

The firmware example targets an ESP32 Mini with an RC522 RFID reader and an SSD1306 128×64 OLED display.

| Module | ESP32 connection | Protocol |
|---|---|---|
| RC522 SDA/SS | GPIO 5 | SPI chip select |
| RC522 SCK | GPIO 18 | SPI clock |
| RC522 MOSI | GPIO 23 | SPI MOSI |
| RC522 MISO | GPIO 19 | SPI MISO |
| RC522 RST | GPIO 27 | Reset |
| OLED SDA | GPIO 21 | I²C data |
| OLED SCL | GPIO 22 | I²C clock |

Check your exact board and module pinout before wiring. Use 3.3V logic for the RC522.

## Repository Structure

```text
.
├── frontend/                 # React + Vite dashboard
│   └── src/
│       ├── api/               # Browser API client
│       └── components/        # Dashboard and UI components
├── memory-mirror/             # Express backend
│   ├── firmware/              # ESP32 Arduino sketch
│   ├── src/
│   │   ├── config/            # Environment and Supabase setup
│   │   ├── middleware/        # Authentication and uploads
│   │   ├── routes/             # Auth, asset, scan and log APIs
│   │   └── services/           # Data store and event bus
│   └── supabase/              # PostgreSQL schema
├── DESIGN.md
└── README.md
```

## Run Locally

### Requirements

- Node.js 18 or later
- npm
- Optional: Supabase project (the SQL schema is provided as an integration scaffold)

### 1. Configure the backend

```bash
cd memory-mirror
npm install
```

Copy `.env.example` to `.env` and replace every placeholder with your own values. Generate long random secrets; do not commit `.env`.

```bash
# Example: generate independent secrets with Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set at least `JWT_SECRET` and `DEVICE_API_KEY`. Supabase schema/configuration files are included as an integration scaffold; the current store implementation persists locally to JSON. Keep any Supabase service-role key server-side only.

### 2. Install frontend dependencies

Open a second terminal:

```bash
cd frontend
npm install
```

### 3. Start the backend

From `memory-mirror/`:

```bash
npm run dev
```

The API listens on `http://localhost:3000` by default.

### 4. Start the frontend

From `frontend/`:

```bash
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies API and upload requests to the backend.

### 5. Create the first lab account

Use the **Lab Admin** registration flow in the app to create a workspace and administrator account. The repository intentionally contains no preconfigured user accounts or shared demo passwords.

## Environment Variables

See [`memory-mirror/.env.example`](memory-mirror/.env.example). Important variables:

- `JWT_SECRET`: random secret of at least 32 characters for signing local app sessions.
- `DEVICE_API_KEY`: independent random key used by the physical ESP32 device.
- `ADMIN_API_KEY`: optional key for trusted scripts; keep it private.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: optional Supabase connection details.
- `CORS_ORIGINS`: comma-separated list of allowed frontend origins.

Never place backend secrets in frontend source code, firmware committed with real values, screenshots, or public issues.

## ESP32 Firmware Setup

1. Open `memory-mirror/firmware/memory_mirror_esp32.ino` in Arduino IDE.
2. Install the `MFRC522`, `Adafruit SSD1306`, `Adafruit GFX`, and `ArduinoJson` libraries.
3. Set your Wi-Fi credentials, backend scan URL, and the same device key configured in the backend's local `.env` file.
4. Before deployment, configure TLS certificate verification in the sketch. The included insecure TLS call is marked **demo-only** and must not be used on an untrusted network.

## My Contribution

I contributed collaboratively across multiple parts of the team project, helping with application development and integration rather than owning only one isolated module. My work covered multiple areas such as frontend, backend/application logic, IoT integration, data handling, testing, and debugging.

> Update this section with the exact tasks you personally completed before using this repository in a CV or interview. Do not list a module unless you can explain your implementation and decisions.

## Team Credits

This was developed as a team project. Add the names and GitHub profiles of the actual teammates/contributors here, with their agreement:

- [Team member name] — [contribution]
- [Team member name] — [contribution]
- [Team member name] — [contribution]

## Project Notes and Security

- Runtime database files and uploaded images are intentionally excluded from this public source package because they may contain account details or institution-specific records.
- The first run starts with an empty local data store. Register a new lab administrator to begin.
- Passwords are stored as salted scrypt hashes in the local store. Existing local databases with legacy plaintext password fields are migrated to hashes after loading.
- Browser-based scan simulation uses the signed-in user's session; the ESP32 uses the separate device API key.
- Do not commit `.env`, real Wi-Fi credentials, Supabase service-role keys, JWT secrets, device keys, or private uploads.
- No open-source license is included. Public visibility does not automatically grant reuse rights; contact the project contributors for permission before redistributing or reusing their work.

## Acknowledgements

Developed collaboratively as an academic team project. Hardware libraries and framework dependencies remain the property of their respective maintainers and are listed in the package manifests.
