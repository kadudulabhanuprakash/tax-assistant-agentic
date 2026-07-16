import google.generativeai as genai
import os
import re
from dotenv import load_dotenv

load_dotenv()

class GeminiService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.initialize()
        return cls._instance

    def initialize(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            print("CRITICAL ERROR: GEMINI_API_KEY missing.")
            self.model = None
            return

        try:
            genai.configure(api_key=self.api_key)

            # Use the latest stable flash model
            self.model = genai.GenerativeModel("gemini-2.0-flash-exp")

            print("Gemini Service Initialized: gemini-2.0-flash-exp")
        except Exception as e:
            print(f"Gemini Init Failed: {e}")
            self.model = None

    def call_gemini_text(self, prompt: str) -> str:
        if not self.model:
            return "Error: Model not initialized."

        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Gemini API Error: {str(e)}"

    def transcribe_file(self, file_path: str) -> str:
        """
        Interprets images/PDFs directly using Gemini Vision.
        Preferred over Tesseract for accuracy.
        """
        if not self.model:
            return "Error: Model not initialized."
            
        try:
            print(f"Uploading {file_path} to Gemini...")
            # Upload the file to Gemini
            sample_file = genai.upload_file(path=file_path, display_name="User Document")
            
            # Prompt for strict transcription
            response = self.model.generate_content(["Please transcribe all text from this document exactly as it appears. Do not summarize.", sample_file])
            
            # Clean up? (Optional, but good practice if heavy usage, though limited API calls)
            # genai.delete_file(sample_file.name)
            
            return response.text
        except Exception as e:
            print(f"Gemini Vision Error: {e}")
            return f"Error reading document: {e}"

    def call_gemini_json(self, prompt: str) -> dict:
        """
        Interacts with Gemini to get a strict JSON response.
        This provides semantic extraction (understanding), not just pattern matching.
        """
        if not self.model:
            return {}

        try:
            # Native JSON Mode (available in recent models/SDKs)
            # We force the structure in the prompt because explicit schema objects can be verbose setup
            # But we use response_mime_type to ensure output is valid JSON
            
            full_prompt = f"""
            You are a Data Extraction API. 
            Output PURE JSON representing the data requested. 
            Do not use markdown blocks.
            
            {prompt}
            """
            
            response = self.model.generate_content(
                full_prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json"
                )
            )
            
            # Clean up potential markdown just in case, though mime_type handles it mostly
            clean_text = response.text.replace("```json", "").replace("```", "").strip()
            
            import json
            return json.loads(clean_text)
            
        except Exception as e:
            print(f"Gemini JSON Error: {e}")
            print(f"Error type: {type(e)}")
            print(f"Full error details: {str(e)}")
            import traceback
            traceback.print_exc()
            return {}

    def get_literacy_tips(self, topic: str) -> str:
        tip_prompt = f"Give a helpful Indian tax tip about {topic}. Max 2 sentences."
        return self.call_gemini_text(tip_prompt)
