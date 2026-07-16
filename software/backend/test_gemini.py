from services.gemini_service import GeminiService

g = GeminiService()

test_prompt = """
Extract the salary amount from this text and return ONLY a JSON object.

Text: "Salary as per section 17(1) is Rs. 24,00,000"

Return format:
{
  "salary": <number without commas or currency>
}
"""

print("Testing Gemini JSON extraction...")
result = g.call_gemini_json(test_prompt)
print("Result:", result)
print("Type:", type(result))
