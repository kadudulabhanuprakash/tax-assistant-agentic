
import pdfplumber
import os

file_path = "c:/Users/Arun Kumar/sem 6/SE/final_project/software/backend/uploads/01c629dc-54d4-48d7-b842-dacff2c90c44_Bank Statement Example Final.pdf"

if not os.path.exists(file_path):
    print("File not found")
else:
    try:
        with pdfplumber.open(file_path) as pdf:
            text = ""
            for page in pdf.pages:
                text += page.extract_text() or ""
            print(f"Extracted {len(text)} characters.")
            print("First 200 chars:")
            print(text[:200])
    except Exception as e:
        print(f"Error: {e}")
