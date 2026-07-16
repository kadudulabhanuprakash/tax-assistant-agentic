# Setup Guide

## 1. Environment Variables

Create a file named `.env` in the `backend/` directory.

### For Real-Time Processing (Requires Keys)
```ini
# Toggle to force real mode (optional, system auto-detects)
USE_MOCK_SERVICES=false

# Google Cloud Document AI
GOOGLE_APPLICATION_CREDENTIALS="path/to/your-service-account-key.json"
GOOGLE_CLOUD_PROJECT_ID="your-project-id"
DOCUMENT_AI_LOCATION="us"
DOCUMENT_AI_PROCESSOR_ID="your-processor-id"

# Google Gemini
GEMINI_API_KEY="your-gemini-api-key"
```

### For Demo Mode (Default)
You don't need to do anything! If the variables above are missing, the system will print:
`[SYSTEM] credentials not found. Switching to MOCK/DEMO mode.`

## 2. Installation

**Backend**
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

**Frontend**
```bash
cd frontend
npm install
```
