# How to Acquire API Keys for Real-Time Processing

To make the Tax Assistant work with real data, you need two things:
1. **Google Cloud Service Account** (for Document AI)
2. **Gemini API Key** (for AI Reasoning)

Follow these steps exactly.

---

## Part 1: Gemini API Key (Easier, do this first)

1. Go to **[Google AI Studio](https://aistudio.google.com/)**.
2. Sign in with your Google Account.
3. Click on **"Get API key"** (top left).
4. Click **"Create API key in new project"**.
5. Copy the key string (it starts with `AIza...`).
6. Paste this into your `backend/.env` file as:
   ```ini
   GEMINI_API_KEY="your_copied_key_here"
   ```

---

## Part 2: Google Cloud Document AI (For OCR)

This is more involved but required for reading PDFs professionally.

### Step A: Create Project & Enable API
1. Go to **[Google Cloud Console](https://console.cloud.google.com/)**.
2. Click the project dropdown (top left) → **"New Project"**. Name it "Tax-Assistant".
3. Once created, select the project.
4. Search for **"Document AI API"** in the top search bar.
5. Click **"Enable"**.

### Step B: Create a Processor
1. In the Cloud Console search bar, type **"Document AI"** and select "Document AI" (under Products).
2. Click **"Explore Processors"**.
3. Scroll down to **"General"** and find **"Form Parser"** (or just "OCR Parser" if you prefer, but Form Parser is better for tax docs).
    - *Note*: If asked, make sure to enable the API.
4. Click **"Create Processor"**.
5. Name it `tax-doc-processor`.
6. Select region `US` (or `EU`).
7. **Important**: Copy the **Processor ID** (it looks like `a12b3c4d5e6f...`).
8. Add this to `backend/.env`:
   ```ini
   DOCUMENT_AI_PROCESSOR_ID="your_processor_id"
   DOCUMENT_AI_LOCATION="us"
   GOOGLE_CLOUD_PROJECT_ID="your-project-id" (Found on Dashboard home)
   ```

### Step C: Create Service Account (The "Key" File)
1. Go to **"IAM & Admin"** → **"Service Accounts"** (left sidebar).
2. Click **"+ Create Service Account"**.
3. Name: `tax-backend-sa`. Click "Create and Continue".
4. **Grant Access**: Select Role **"Document AI API User"**. Click "Continue", then "Done".
5. In the list, click on your new service account email.
6. Go to the **"Keys"** tab (top bar).
7. Click **"Add Key"** → **"Create new key"**.
8. Select **JSON** and click **"Create"**.
9. A file will download to your computer.
10. **Action**:
    - Rename this file to `service_account.json`.
    - Move it into your `software/backend/` folder.
    - Update `backend/.env`:
      ```ini
      GOOGLE_APPLICATION_CREDENTIALS="service_account.json"
      ```

---

## Summary Checklist for `backend/.env`

Your `.env` file should look like this when done:

```ini
GEMINI_API_KEY="AIzaSy..."
GOOGLE_CLOUD_PROJECT_ID="tax-assistant-123"
DOCUMENT_AI_LOCATION="us"
DOCUMENT_AI_PROCESSOR_ID="90f..."
GOOGLE_APPLICATION_CREDENTIALS="service_account.json"
```
