# FAQ & Troubleshooting

## Common Issues

### 1. Analysis stuck at "QUEUED"
**Cause:** The backend server is not running or cannot be reached.
**Solution:**
- Ensure you have run `setup_dev.bat` or `uvicorn main:app` in the backend.
- Check if the terminal shows "Application startup complete".
- Verify `http://localhost:8000` is accessible in your browser.

### 2. "OCR Failed" or "Text not found"
**Cause:** The uploaded PDF is a scanned image (not selectable text) and `tesseract` or Gemini Vision could not read it clearly.
**Solution:**
- Try uploading a "native" PDF (generated from a computer, e.g., bank portal).
- If scanning, ensure high contrast and good lighting.
- Download our [Sample File](sample_bank_statement.pdf) to test if the system is working.

### 3. "Decryption Failed"
**Cause:** The security key (`secret.key`) might be missing or mismatched if you restarted the server and wiped the folder.
**Solution:**
- Delete the `uploads/` folder and restart the backend. A new key will be generated.

### 4. "Rate Limit Exceeded"
**Cause:** You have made too many requests in 1 minute.
**Solution:**
- Wait for 60 seconds and try again.

## Need more help?
Chat with our **Help Bot** in the right-hand panel of the application!
