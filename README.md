# 🧾 Tax Assistant — AI-Powered Document Analysis

> An intelligent Tax Assistant application that uses **Google Gemini AI** to analyse financial documents (Form 16, bank statements, rent receipts, insurance proofs) and provide personalised tax-saving recommendations.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python · FastAPI · SQLAlchemy · Uvicorn |
| **AI Engine** | Google Gemini API · pdfplumber |
| **Frontend** | Next.js 14 · React 18 · Tailwind CSS |
| **Auth** | JWT (python-jose) · bcrypt |
| **Charts** | Recharts |

---

## ✨ Features

- 📄 **Multi-document upload** — Form 16, bank statements, rent receipts, insurance proofs
- 🤖 **AI-powered extraction** — Gemini extracts income, deductions, and tax data automatically
- 📊 **Interactive dashboard** — Visual charts for income breakdown and tax liability
- 💡 **Optimisation suggestions** — AI recommends 80C, 80D, HRA deductions to minimise tax
- 🔐 **Secure auth** — JWT-based login/register with encrypted passwords
- 🌗 **Dark/Light mode** — Seamless theme switching

---

## 📂 Project Structure

```
final_project/
├── software/
│   ├── backend/              # FastAPI Python backend
│   │   ├── agents/           # Tax-specific AI agents (parse, classify, calculate)
│   │   ├── services/         # Service adapters (Mock ↔ Real AI)
│   │   ├── middleware/       # Auth & request middleware
│   │   ├── utils/            # Helper utilities
│   │   ├── main.py           # FastAPI app entry point
│   │   ├── database.py       # SQLAlchemy DB setup
│   │   ├── requirements.txt  # Python dependencies
│   │   └── .env.example      # Environment variable template
│   ├── frontend/             # Next.js React frontend
│   │   ├── pages/            # Next.js pages (routing)
│   │   ├── components/       # Reusable UI components
│   │   ├── styles/           # Global CSS / Tailwind config
│   │   └── package.json      # Node dependencies
│   ├── setup_dev.bat         # One-click Windows setup script
│   └── README.md             # Detailed setup guide
└── start_project.bat         # Root launcher script
```

---

## ⚡ Quick Start

### Option 1 — One-Click (Windows)

```cmd
start_project.bat
```

### Option 2 — Manual Setup

**Backend**
```bash
cd software/backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env with your GEMINI_API_KEY

uvicorn main:app --reload
```

**Frontend**
```bash
cd software/frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 🔑 API Keys

| Key | Where to get |
|-----|-------------|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/) |

Copy `software/backend/.env.example` → `software/backend/.env` and fill in your keys.

---

## 🏗 Architecture

```
User → Next.js Frontend (port 3000)
            ↓  REST API
       FastAPI Backend (port 8000)
            ↓
       Gemini AI  +  SQLite DB
```

- **Agents Pattern**: Each tax task (parse, classify, calculate, optimise) is an isolated agent in `backend/agents/`
- **Service Adapter**: Automatically switches between Mock mode (no API key) and Real AI mode (with API key)
- **JWT Auth**: All protected routes require a Bearer token issued at login

---

## 📋 Requirements

- Python ≥ 3.10
- Node.js ≥ 18
- npm ≥ 9

---

## 👤 Author

**Bhanu Prakash Kadudu**  
[GitHub](https://github.com/kadudulabhanuprakash)

---

## 📄 License

This project is for educational purposes.
