from services.gemini_service import GeminiService

class IncomeClassifierAgent:
    def __init__(self):
        self.gemini = GeminiService()

    def extract_income(self, text: str) -> dict:
        # Prompt for Semantic Understanding
        prompt = f"""
        Analyze the following financial document text (Form 16 / Salary Slip).
        Extract these values as INT (remove commas/currency symbols). If not found, use 0.
        
        JSON Structure required:
        {{
            "salary_income": <int>,
            "interest_income": <int>,
            "capital_gains": <int>,
            "other_sources": <int>
        }}
        
        TEXT CONTENT:
        {text[:10000]}
        """
        
        data = self.gemini.call_gemini_json(prompt)
        
        # Fallback if empty
        return {
            "salary_income": data.get("salary_income", 0),
            "interest_income": data.get("interest_income", 0),
            "capital_gains": data.get("capital_gains", 0),
            "other_sources": data.get("other_sources", 0)
        }
