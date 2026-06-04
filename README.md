# BizBot 🤖 - Local Business AI Assistant SaaS Platform

BizBot is a full-stack MERN application that enables small businesses (clinics, gyms, tutors, restaurants, retail shops) to automate customer support, booking requests, order tracking, and lead capture via a WhatsApp-integrated AI chatbot.

---

## Features
- 📊 **Dynamic Dashboard**: View total leads, today's appointments, pending orders, and FAQ hit metrics with Recharts data visualization.
- 💬 **Live Chat Simulator**: A WhatsApp-style live sandbox interface to chat with your AI bot, test FAQ keywords, and trigger automation flows without running Twilio.
- 📅 **Appointment Manager**: View, filter by date/status, and manually schedule bookings.
- 📦 **Orders Kanban Pipeline**: Progress orders through Received, Preparing, Ready, and Delivered states with dynamic itemized additions.
- 👥 **Leads Capturer**: Automatically log names, numbers, and user interests. Support secure CSV downloads.
- 📚 **FAQ Auto-Responder**: Create Q&A keyword triggers to answer questions instantly.
- ⚙️ **Integrations Center**: Configure Twilio WhatsApp, OpenAI GPT-3.5 API keys, and notification toggles.

---

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Recharts, Lucide Icons
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT Auth, Twilio SDK, OpenAI SDK

---

## Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Ensure local MongoDB service is running at `mongodb://localhost:27017`)

---

## Project Structure
```text
bizbot/
├── backend/            # Express REST API
│   ├── config/         # Database connection
│   ├── controllers/    # Request handlers (auth, appointments, etc.)
│   ├── middleware/     # JWT authentication protect rules
│   ├── models/         # Mongoose schemas (User, Lead, Order, FAQ...)
│   └── routes/         # API path mappings
└── frontend/           # Vite React SPA client
    ├── src/
    │   ├── components/ # Reusable layout components (Navbar, Sidebar...)
    │   ├── context/    # Global AuthContext provider
    │   ├── pages/      # Dashboard and Auth views
    │   └── utils/      # Axios API configurator
```

---

## Quick Start Setup

### 1. Database Seeding & Backend Configuration
1. Navigate into the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. A default `.env` is already configured for you:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/bizbot
   JWT_SECRET=super_secret_bizbot_jwt_key_987654321
   ```
4. Start the Express development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Configuration
1. Open a new terminal and navigate into the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open your browser to the URL displayed (usually `http://localhost:5173`).

---

## Testing & Developer Demo login

### 🧪 Database Seeding
To populate the database with a **demo clinic business, 5 bookings, 5 orders, 10 captured leads, and 8 FAQ keywords**:
Send a POST request to the dev-only seeding endpoint using curl or Postman:
```bash
curl -X POST http://localhost:5000/api/seed
```

### 🔑 Login Immediately
Once seeded, you can sign in to the dashboard immediately using the developer credentials:
- **Email**: `demo@bizbot.com`
- **Password**: `password123`

### 💬 Sandbox Simulator
Use the **Chat Simulator** page inside the dashboard to simulate customer messages:
- Type `hours` to test the auto-responding FAQ.
- Type `book` to test the booking helper instructions.
- Type `status [any-order-id]` (copy one from the Orders page, e.g. `status 65d77bf...`) to track order status.
- Add your custom FAQ rules and test how the AI chatbot immediately picks them up!

---

## Twilio & OpenAI Live Deploy

To go live:
1. Obtain Twilio Account SID, Auth Token, and a WhatsApp Sender Number.
2. Get your OpenAI API Key.
3. Login to BizBot, click **Settings**, and paste your credentials.
4. Set your Twilio sandbox/number webhook URL to:
   `http://<your-public-domain>/api/whatsapp/webhook/<your-business-id>`
   *(Note: Use a tool like Ngrok in development to expose localhost:5000 to a public URL).*
