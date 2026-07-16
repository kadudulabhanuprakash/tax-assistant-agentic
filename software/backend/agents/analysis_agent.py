from services.gemini_service import GeminiService
import json

class TaxAnalysisAgent:
    def __init__(self):
        self.llm_service = GeminiService()

    def analyze(self, text_data: str):
        """
        Uses LLM to perform multi-step analysis:
        1. Income Classification
        2. Deduction Identification
        3. Simple Tax Calculation (verification)
        4. Optimization Advice
        """
        print(f"[TaxAnalysisAgent] Sending text to Gemini...")
        
        prompt = """
        You are an expert Indian Tax Chartered Accountant. Analyze the provided financial document text.
        
        Return a strict JSON object (no markdown formatting) with the following structure:
        {
            "income_details": {
                "salary_income": 0,
                "interest_income": 0,
                "capital_gains": 0,
                "other_sources": 0,
                "total_income": 0
            },
            "deductions_detected": [
                {"section": "80C", "amount": 0, "description": "..."}
            ],
            "tax_calculation": {
                "old_regime_tax": 0,
                "new_regime_tax": 0,
                "recommendation": "Old/New Regime"
            },
            "optimization_suggestions": [
                "Suggestion 1...",
                "Suggestion 2..."
            ]
        }
        """
        
        response_text = self.llm_service.analyze(prompt, context=text_data)
        
        # Robust JSON Extraction
        try:
            # Match strict JSON object using Regex
            import re
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                cleaned_json = json_match.group(0)
                data = json.loads(cleaned_json)
                
                if isinstance(data, dict) and "error" in data:
                    return f"Error from AI: {data['error']}"
                    
                return data
            else:
                # If regex fails, maybe it returned a plain error string?
                if "error" in response_text.lower():
                     return response_text
                
                return {
                    "error": "No JSON found in response",
                    "raw_response": response_text
                }
        except json.JSONDecodeError:
            return {
                "error": "Failed to parse LLM response",
                "raw_response": response_text
            }
