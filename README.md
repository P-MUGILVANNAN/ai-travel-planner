# AI Travel Planner 🌍✈️

**AI Travel Planner** is a production-ready, feature-rich, and visually stunning web application designed to help users plan vacations, generate day-wise schedules using AI, track trip expenditures, discover premium hotels, and collaborate with friends in real-time.

---

## 🛠 Tech Stack

### Frontend
- **React 18** (Vite + TypeScript)
- **Tailwind CSS** (Neon cyan/emerald theme accents, glassmorphic panel styling)
- **Redux Toolkit** (Global JWT credentials & user profiles)
- **React Query** (Server cache syncing)
- **Framer Motion** (Animations)
- **Recharts** (Interpreting expense distributions and analytical bar charts)

### Backend
- **Node.js Express** (ES Modules, JWT authentication middlewares)
- **Socket.IO** (Real-time team cursor coordinates & group chat sync)
- **PDFKit** (Streaming custom PDF brochure downloads)

### AI Service
- **FastAPI** (Python 3)
- **OpenAI Client SDK** (OpenAI-compatible LLM connector with robust offline simulators)

---

## 📂 Project Architecture

```text
├── frontend/             # React TS Client application
│   ├── src/
│   │   ├── components/   # Shared widgets (Navbar, indicators)
│   │   ├── pages/        # Router pages (Landing, Dashboard, TripBoard, Admin)
│   │   ├── redux/        # Redux Toolkit store & auth slices
│   │   ├── services/     # API endpoints client & mock fallbacks
│   │   └── routes/       # React Router DOM definitions
│   └── tailwind.config.js
│
├── backend/              # Node Express WebSocket server
│   ├── src/
│   │   ├── config/       # Mongoose DB connector
│   │   ├── controllers/  # REST routers business logic (Trips, Expenses, PDF)
│   │   ├── models/       # Mongoose Schemas (User, Itinerary, Chats)
│   │   ├── routes/       # Endpoint maps (/api/auth, /api/trips)
│   │   ├── middleware/   # JWT verification middleware
│   │   └── services/     # In-memory local databases fallback
│
└── ai-service/           # FastAPI prompt engine
    ├── app/
    │   ├── prompts/      # System prompt templates & mock JSON models
    │   ├── routes/       # FastAPI endpoints (/api/ai/generate)
    │   └── main.py       # CORS & Uvicorn startup entrypoint
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.9 or higher)
- **MongoDB** (Optional - has automatic in-memory fallback storage mode)

### 2. Configure Environment
1. Copy the template:
   ```bash
   cp .env.example .env
   ```
2. Put in your `OPENAI_API_KEY`, `MONGODB_URI`, etc., inside `.env`.

### 3. Startup Commands

Start each service in a separate terminal:

#### terminal 1: Express API Server
```bash
cd backend
npm install
npm run dev
```

#### terminal 2: React Frontend
```bash
cd frontend
npm install
npm run dev
```

#### terminal 3: Python FastAPI
```bash
cd ai-service
pip install -r requirements.txt
python app/main.py
```

*Or use root npm commands:*
- Install all: `npm run install:all`
- Seed base database: `npm run seed:db`
- Seed extra itineraries: `npm run seed:itinerary`
- Start frontend: `npm run dev:frontend`
- Start backend: `npm run dev:backend`
- Start AI service: `npm run dev:ai`

---

## 📄 Project Documentation

A professional, industry-standard project documentation is available in the root folder of the project:

- **Document Path**: [AI_Travel_Planner_Documentation.docx](file:///d:/STUDY/Trip%20Planner/AI_Travel_Planner_Documentation.docx)
- **Format**: Microsoft Word (.docx)
- **Length**: 20 complete chapters (330 paragraphs, 29 tables, architecture diagrams, and testing matrices)

### How to Update the Table of Contents:
1. Open the [AI_Travel_Planner_Documentation.docx](file:///d:/STUDY/Trip%20Planner/AI_Travel_Planner_Documentation.docx) file in Microsoft Word.
2. Locate the **Table of Contents** section.
3. Right-click on it and choose **Update Field** -> **Update entire table** to automatically calculate page numbers based on Word's default formatting and rendering.

### Regenerating the Documentation:
If you make changes to the layout or need to regenerate the document:
1. Verify `python-docx` is installed:
   ```bash
   pip install python-docx
   ```
2. Run the generator script:
   ```bash
   python "C:\Users\mugil\.gemini\antigravity-ide\brain\2a90e8ef-29e1-4681-96d2-082953cb57ec\scratch\generate_documentation.py"
   ```
   This will update the document in the workspace root.

