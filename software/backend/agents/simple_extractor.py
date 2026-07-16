import re
from typing import Dict, Any

class SimpleExtractor:
    """Simple regex-based extractor for Form 16 - fallback when API fails"""
    
    def extract_from_text(self, text: str) -> Dict[str, Any]:
        """Extract income and deductions using regex patterns"""
        
        result = {
            "income": {
                "salary_income": 0,
                "interest_income": 0,
                "capital_gains": 0,
                "other_sources": 0
            },
            "deductions": {
                "80C": 0,
                "80D": 0,
                "HRA": 0
            }
        }
        
        # Remove commas from numbers for easier parsing
        text_clean = text.replace(",", "")
        
        # Pattern for Indian currency: Rs. or ₹ followed by digits
        currency_pattern = r"(?:Rs\.?|₹)\s*([\d]+)"
        
        # Extract Gross Salary / Total Gross Salary
        patterns_salary = [
            r"(?:Gross Salary|Total Gross Salary|Salary as per section 17\(1\))[^\d]*" + currency_pattern,
            r"(?:1\.|a\))\s+Salary[^\d]*" + currency_pattern
        ]
        
        for pattern in patterns_salary:
            match = re.search(pattern, text_clean, re.IGNORECASE)
            if match:
                result["income"]["salary_income"] = int(match.group(1))
                print(f"✓ Found Salary: {result['income']['salary_income']}")
                break
        
        # Extract 80C deductions
        patterns_80c = [
            r"80C[^\d]*" + currency_pattern,
            r"(?:EPF|PPF|ELSS|LIC)[^\d]*" + currency_pattern
        ]
        
        for pattern in patterns_80c:
            match = re.search(pattern, text_clean, re.IGNORECASE)
            if match:
                result["deductions"]["80C"] = int(match.group(1))
                print(f"✓ Found 80C: {result['deductions']['80C']}")
                break
        
        # Extract 80D (Health Insurance)
        patterns_80d = [
            r"80D[^\d]*" + currency_pattern,
            r"(?:Health Insurance|Medical Insurance|Insurance Premium)[^\d]*" + currency_pattern
        ]
        
        for pattern in patterns_80d:
            match = re.search(pattern, text_clean, re.IGNORECASE)
            if match:
                result["deductions"]["80D"] = int(match.group(1))
                print(f"✓ Found 80D: {result['deductions']['80D']}")
                break
        
        # Extract HRA
        patterns_hra = [
            r"(?:HRA|House Rent Allowance)[^\d]*" + currency_pattern,
            r"10\(13A\)[^\d]*" + currency_pattern
        ]
        
        for pattern in patterns_hra:
            match = re.search(pattern, text_clean, re.IGNORECASE)
            if match:
                result["deductions"]["HRA"] = int(match.group(1))
                print(f"✓ Found HRA: {result['deductions']['HRA']}")
                break
        
        print(f"\n📊 Extraction Summary: Salary={result['income']['salary_income']}, 80C={result['deductions']['80C']}, 80D={result['deductions']['80D']}, HRA={result['deductions']['HRA']}")
        
        return result
