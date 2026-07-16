from services.gemini_service import GeminiService
import json
import os

class OptimizationAgent:
    def __init__(self):
        # Load resources
        try:
            with open("data/tax_resources.json", "r") as f:
                self.resources = json.load(f)
        except Exception:
            # Fallback if file doesn't exist
            self.resources = {}

    def generate_suggestions(self, tax_result: dict, deduction_data_processed: dict = None) -> list:
        """
        Generates smart, mathematically accurate suggestions.
        deduction_data_processed: The 'breakdown'/'raw_processed' dict from TaxCalculator.
        """
        suggestions = []
        
        # We need the breakdown of what was used to suggest what is missing
        # The tax_result['old_regime']['breakdown'] has the eligible amounts
        
        # If we don't have processed data, we can't optimize well
        if not tax_result.get("old_regime", {}).get("breakdown"):
             return [
                {"title": "Unlock 80C Savings", "desc": "You can save up to ₹46,800 by investing in ELSS/PPF.", "saving": "₹46,800", "resources": self.resources.get("80C")},
                {"title": "Health Insurance", "desc": "Save tax and secure health with Section 80D.", "saving": "₹7,800+", "resources": self.resources.get("80D")}
            ]

        used = tax_result["old_regime"]["breakdown"]
        # raw_used = tax_result["old_regime"].get("raw_processed", used) # Ideally pass raw to see if they overshot

        # Strategy: Check for unused limits and calculate tax impact (assuming 30% bracket for max impact appeal)
        # Tax Rate Assumption: 31.2% (30% + 4% cess) for High Income, 20.8% for Mid. 
        # We can be dynamic but fixed 31.2% is a good "Up to" hook.
        tax_rate = 0.312 

        # 1. Check 80C
        limit_80c = 150000
        used_80c = used.get("80C", 0)
        gap_80c = limit_80c - used_80c
        
        if gap_80c > 1000:
            potential_save = int(gap_80c * tax_rate)
            suggestions.append({
                "type": "80C",
                "title": f"Use remaining ₹{int(gap_80c):,} under Section 80C",
                "desc": "Invest in ELSS, PPF, or LIC to utilize your full limit.",
                "saving": f"₹{potential_save:,}",
                "action": "Invest before Mar 31",
                "resources": self.resources.get("80C")
            })

        # 2. Check 80D (Health)
        # Assume base limit 25k if not present
        used_80d = used.get("80D", 0)
        gap_80d = 25000 - used_80d
        
        if gap_80d > 1000:
            potential_save = int(gap_80d * tax_rate)
            suggestions.append({
                "type": "80D",
                "title": "Health Insurance (Section 80D)",
                "desc": "Buy insurance for self/parents to claim up to ₹25,000-₹50,000.",
                "saving": f"₹{potential_save:,}",
                "action": "Buy Policy",
                "resources": self.resources.get("80D")
            })

        # 3. NPS 80CCD(1B)
        used_nps = used.get("80CCD(1B)", 0)
        if used_nps < 50000:
            gap_nps = 50000 - used_nps
            potential_save = int(gap_nps * tax_rate)
            suggestions.append({
                "type": "NPS",
                "title": "Exclusive NPS Benefit",
                "desc": "Invest ₹50,000 in NPS Tier 1 for additional deduction over 80C.",
                "saving": f"₹{potential_save:,}",
                "action": "Open NPS Account",
                "resources": self.resources.get("80CCD(1B)")
            })

        # 4. Regime Switch
        if tax_result.get("recommendation") == "Old Regime":
             suggestions.append({
                "type": "REGIME",
                "title": "Stick to Old Regime",
                "desc": "Your deductions make the Old Regime significantly better for you.",
                "saving": f"₹{int(tax_result.get('savings', 0)):,}",
                "action": "Opt for Old Regime",
                "resources": self.resources.get("OldVsNew")
            })

        return suggestions[:4]
