from services.gemini_service import GeminiService
from services.cache_service import cache_service
import os
import re
import pdfplumber

class DocumentParserAgent:
    def __init__(self):
        self.gemini = GeminiService()

    def parse_document(self, file_path: str) -> str:
        # Check cache first
        cached_result = cache_service.get_ocr_cache(file_path)
        if cached_result:
            print(f"✅ Cache hit for {file_path} - skipping OCR")
            return cached_result
        if not os.path.exists(file_path):
            return "Error: File not found."

        text = ""
        filename = file_path.lower()

        # STRATEGY 1: Native PDF Extraction (Best for Form 16)
        if filename.endswith(".pdf"):
            try:
                print(f"Attempting PDFPlumber on {filename}...")
                with pdfplumber.open(file_path) as pdf:
                    for page in pdf.pages:
                        page_text = page.extract_text()
                        if page_text:
                            text += page_text + "\n"
                
                # Check if we actually got text (not a scanned PDF)
                if len(text.strip()) > 50:
                    print("PDFPlumber successful. Extracted Text Sample:")
                    print("-" * 50)
                    print(text[:500])
                    print("-" * 50)
                    return self._mask_pii(text)
                else:
                    print("PDFPlumber found no text (Scanned PDF?). Falling back to Vision.")
            except Exception as e:
                print(f"PDFPlumber failed: {e}. Falling back to Vision.")

        # STRATEGY 2: Gemini Vision (Fallback for Images / Scanned PDFs)
        # Only reached if PDF extraction failed or empty, or if file is an image
        text = self.gemini.transcribe_file(file_path)

        masked_text = self._mask_pii(text)
        
        # Cache the result for future use
        cache_service.set_ocr_cache(file_path, masked_text)
        print(f"💾 Cached OCR result for {file_path}")
        
        return masked_text

    def _mask_pii(self, text: str) -> str:
        if not text: return ""
        
        # Mask PAN: ABCDE1234F -> XXXXX1234X
        text = re.sub(r"[A-Z]{5}[0-9]{4}[A-Z]", "XXXXX0000X", text)

        # Mask Account Numbers (simple heuristic)
        text = re.sub(r"\b\d{9,18}\b", "[REDACTED_ACC]", text)

        # Money symbol normalization
        text = re.sub(r"rs\.?", "₹", text, flags=re.IGNORECASE)

        return text
