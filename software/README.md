# Tax Assistant: AI-Powered Document Analysis

A professional-grade Tax Assistant application that uses Google Document AI and Gemini to analyze financial documents.

## 🚀 Quick Start (One-Click)

The project includes a **one-click setup script** for Windows users that installs all dependencies and launches both the backend and frontend automatically.

1.  **Run the script**:
    ```cmd
    setup_dev.bat
    ```
2.  **Wait**: The script will set up Python virtual environments, install `pip` packages, install `npm` modules, and launch the servers.
3.  **Use**: The app will open at `http://localhost:3000`.

---

## 🛠 Manual Setup (Advanced)

If you prefer to set up manually or are on Mac/Linux:

1.  **Backend**:
    ```bash
    cd backend
    python -m venv venv
    # Windows: venv\Scripts\activate | Mac: source venv/bin/activate
    pip install -r requirements.txt
    uvicorn main:app --reload
    ```

2.  **Frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## 🔑 Activating Real AI (Optional)

To switch from Demo Mode to Real-Time AI processing, you need to provide Google Cloud credentials.

1. **Get Credentials**:
   - **Google Cloud Project**: Enable "Document AI API". Create a Processor.
   - **Service Account Key**: Download the JSON key file.
   - **Gemini API Key**: Get it from Google AI Studio.

2. **Configure**:
   - Rename `backend/.env.example` to `backend/.env`.
   - Fill in your keys.

## 🏗 Architecture

- **Backend**: FastAPI (Python)
  - Modular "Agents" for Parsing, Classification, Calculation, and Optimization.
  - Service Adapter Pattern (Switches between Mock/Real automatically).
- **Frontend**: Next.js (React)
  - Premium Tailwind CSS UI.
  - Real-time status polling.

## 📂 Project Structure

- `backend/agents/`: Logic for specific tax tasks.
- `backend/services/`: Integrations (Mock vs Real).
- `frontend/components/`: Reusable UI elements.
