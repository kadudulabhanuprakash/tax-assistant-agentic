import pytesseract
import os
import cv2
import numpy as np
from pdf2image import convert_from_path
from PIL import Image
import platform

# CONFIGURATION
# 1. Tesseract Path
# Try common Windows paths
possible_tesseract_paths = [
    r'C:\Program Files\Tesseract-OCR\tesseract.exe',
    r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
    os.path.expanduser(r'~\AppData\Local\Programs\Tesseract-OCR\tesseract.exe'),
    os.path.expanduser(r'~\AppData\Local\Tesseract-OCR\tesseract.exe')
]

TESSERACT_CMD = None
for path in possible_tesseract_paths:
    if os.path.exists(path):
        TESSERACT_CMD = path
        break

if TESSERACT_CMD:
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD
else:
    print("WARNING: Tesseract not found in common Windows paths. Relying on system PATH.")


# 2. Poppler Path (For PDF -> Image)
# Expecting it in project utils, or system path
POPPLER_PATH = None
project_poppler = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'utils', 'poppler', 'Release-24.02.0-0', 'poppler-24.02.0', 'Library', 'bin'))
if os.path.exists(project_poppler):
    POPPLER_PATH = project_poppler

def preprocess_image(image):
    """
    Basic image preprocessing to improve OCR accuracy.
    Converts to grayscale and applies thresholding.
    """
    try:
        # Convert PIL Image to OpenCV format
        img_np = np.array(image)
        
        # Convert to grayscale
        if len(img_np.shape) == 3:
            gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)
        else:
            gray = img_np
            
        # Apply thresholding to binarize (black/white)
        # Otsu's thresholding
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Convert back to PIL Image
        return Image.fromarray(thresh)
    except Exception as e:
        print(f"Preprocessing warning: {e}")
        return image

def ocr_image(image_path: str) -> str:
    """Extract text from a single image file."""
    try:
        img = Image.open(image_path)
        processed_img = preprocess_image(img)
        text = pytesseract.image_to_string(processed_img)
        return text
    except Exception as e:
        return f"Error extracting text from image: {str(e)}"

def ocr_pdf(pdf_path: str) -> str:
    """Extract text from a PDF file by converting pages to images first."""
    try:
        # Convert PDF to list of images (one per page)
        # 300 DPI is standard for OCR
        images = convert_from_path(pdf_path, dpi=300, poppler_path=POPPLER_PATH)
        
        full_text = []
        for i, img in enumerate(images):
            processed_img = preprocess_image(img)
            page_text = pytesseract.image_to_string(processed_img)
            full_text.append(f"--- Page {i+1} ---\n{page_text}")
            
        return "\n\n".join(full_text)
    except Exception as e:
        return f"Error extracting text from PDF: {str(e)}"
