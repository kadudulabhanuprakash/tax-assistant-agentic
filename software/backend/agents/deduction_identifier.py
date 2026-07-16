from services.gemini_service import GeminiService

class DeductionIdentifierAgent:
    def __init__(self):
        self.gemini = GeminiService()

    def identify_deductions(self, text: str) -> dict:
        prompt = f"""
        Analyze the document. Identify tax deductions under sections 80C, 80D, and HRA (10(13A)).
        Extract amounts as INT.
        
        JSON Structure required:
        {{
            "80C": <int>,
            "80D": <int>,
            "HRA": <int>
        }}
        
        TEXT CONTENT:
        {text[:10000]}
        """
        
        data = self.gemini.call_gemini_json(prompt)
        
        deductions_list = []
        
        if data.get("80C", 0) > 0:
            deductions_list.append({
                "section": "80C",
                "amount": data["80C"],
                "description": "Investments (PPF/ELSS/LIC)"
            })
            
        if data.get("80D", 0) > 0:
            deductions_list.append({
                "section": "80D",
                "amount": data["80D"],
                "description": "Medical Insurance Premium"
            })
            
        if data.get("HRA", 0) > 0:
            deductions_list.append({
                "section": "10(13A)",
                "amount": data["HRA"],
                "description": "House Rent Allowance Exemption"
            })
            
        return {"deductions": deductions_list}
