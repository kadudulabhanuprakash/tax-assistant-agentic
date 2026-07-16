class TaxCalculatorAgent:
    def __init__(self):
        # Deduction Limits
        self.LIMITS = {
            "80C": 150000,
            "80D": 25000,  # Assuming self < 60, will need logic for parents
            "80CCD(1B)": 50000,
            "Standard Deduction": 50000  # Usually automatic
        }

    def calculate_tax(self, income_data: dict, input_deductions: dict) -> dict:
        """
        Calculates tax under both regimes with strict limit enforcement.
        input_deductions: Can be the complex object from extraction or a simple verified dict.
        """
        
        # 1. Parse Income
        salary = float(income_data.get("salary_income", 0))
        interest = float(income_data.get("interest_income", 0))
        capital_gains = float(income_data.get("capital_gains", 0))
        other_sources = float(income_data.get("other_sources", 0))
        
        gross_total_income = salary + interest + capital_gains + other_sources

        # 2. Parse Deductions (Strict Logic)
        deduction_breakdown = self._process_deductions(input_deductions)
        total_eligible_deductions = deduction_breakdown["total_eligible"]
        
        # 3. Calculate Taxable Income (Old Regime)
        # Standard deduction is flat 50k for Salaried in Old Regime
        std_deduction = 50000 if salary > 0 else 0
        taxable_old = max(0, gross_total_income - total_eligible_deductions - std_deduction)
        
        # 4. Calculate Taxable Income (New Regime)
        # Standard deduction allowed in New Regime for FY 23-24 onwards
        taxable_new = max(0, gross_total_income - std_deduction)

        # 5. Calculate Tax Payable
        tax_old = self._calculate_slab_old(taxable_old)
        tax_new = self._calculate_slab_new(taxable_new)

        # 6. Recommendation Logic
        savings = abs(tax_old - tax_new)
        recommendation = "New Regime" if tax_new <= tax_old else "Old Regime"

        return {
            "summary": {
                "gross_income": gross_total_income,
                "total_deductions_claimed": deduction_breakdown["total_claimed"],
                "total_deductions_eligible": total_eligible_deductions
            },
            "old_regime": {
                "taxable_income": taxable_old,
                "tax_payable": tax_old,
                "breakdown": deduction_breakdown["details"]
            },
            "new_regime": {
                "taxable_income": taxable_new,
                "tax_payable": tax_new,
                "note": "Most deductions (80C, 80D, HRA) are disallowed."
            },
            "recommendation": recommendation,
            "savings": savings
        }

    def _process_deductions(self, input_deductions: dict) -> dict:
        """
        Processes extraction/verified list and applies Section caps.
        """
        processed = {
            "80C": 0,
            "80D": 0,
            "80CCD(1B)": 0,
            "HRA": 0,
            "24(b)": 0,
            "Other": 0
        }
        
        raw_list = []
        if isinstance(input_deductions, dict):
             raw_list = input_deductions.get("deductions", [])
        elif isinstance(input_deductions, list):
             raw_list = input_deductions
             
        total_claimed = 0

        for item in raw_list:
            amount = float(item.get("amount", 0))
            category = item.get("type", "Other").upper()  # Normalize keys
            
            # Map robustly
            if "80C" in category or "PPF" in category or "ELSS" in category or "LIC" in category:
                processed["80C"] += amount
            elif "80D" in category or "MEDICAL" in category:
                processed["80D"] += amount
            elif "NPS" in category or "80CCD" in category:
                 processed["80CCD(1B)"] += amount
            elif "HRA" in category or "RENT" in category:
                processed["HRA"] += amount
            elif "HOME LOAN" in category or "24" in category:
                processed["24(b)"] += amount
            else:
                processed["Other"] += amount

            total_claimed += amount

        # Apply Limits
        eligible_details = {}
        total_eligible = 0

        # 80C
        eligible_details["80C"] = min(processed["80C"], self.LIMITS["80C"])
        
        # 80D (Logic: Simple 25k cap for now, can be complex if parents involved)
        eligible_details["80D"] = min(processed["80D"], self.LIMITS["80D"])
        
        # 80CCD(1B)
        eligible_details["80CCD(1B)"] = min(processed["80CCD(1B)"], self.LIMITS["80CCD(1B)"])
        
        # HRA & 24(b) -> Logic is complex, taking actuals for now but dependent on salary structure
        # In a real engine, min(Actual, 50% Basic, Rent-10% Basic) applies. 
        # For this prototype, we accept verified actuals but capped at reasonable limits if needed.
        eligible_details["HRA"] = processed["HRA"] 
        eligible_details["24(b)"] = min(processed["24(b)"], 200000) # 2L limit for SOP
        
        eligible_details["Other"] = processed["Other"]

        total_eligible = sum(eligible_details.values())

        return {
            "total_claimed": total_claimed,
            "total_eligible": total_eligible,
            "details": eligible_details,
            "raw_processed": processed # For optimization tips (show unused space)
        }

    def _calculate_slab_old(self, income):
        # Tax Slabs (Old Regime - Generic <60 yrs)
        if income <= 250000:
            return 0
        
        tax = 0
        # 2.5L - 5L @ 5%
        if income > 250000:
            slab = min(income, 500000) - 250000
            tax += slab * 0.05
            
        # 5L - 10L @ 20%
        if income > 500000:
            slab = min(income, 1000000) - 500000
            tax += slab * 0.20
            
        # > 10L @ 30%
        if income > 1000000:
            slab = income - 1000000
            tax += slab * 0.30

        # Rebate 87A (Income <= 5L -> Tax=0)
        if income <= 500000:
            tax = 0

        return tax * 1.04 # Cess

    def _calculate_slab_new(self, income):
        # New Regime (FY 24-25 Default)
        # 0-3L: Nil
        # 3-7L: 5% (Rebate covers up to 7L, effectively 0)
        # 7-10L: 10%
        # 10-12L: 15%
        # 12-15L: 20%
        # >15L: 30%
        
        if income <= 300000:
            return 0
        
        # Rebate 87A (Income <= 7L -> Tax=0)
        if income <= 700000:
            return 0

        tax = 0
        t = income
        
        # > 15L
        if t > 1500000:
            tax += (t - 1500000) * 0.30
            t = 1500000
            
        # 12L - 15L
        if t > 1200000:
            tax += (t - 1200000) * 0.20
            t = 1200000
            
        # 10L - 12L
        if t > 1000000:
            tax += (t - 1000000) * 0.15
            t = 1000000
            
        # 7L - 10L
        if t > 700000:
            tax += (t - 700000) * 0.10
            t = 700000
            
        # 3L - 7L
        if t > 300000:
            tax += (t - 300000) * 0.05

        return tax * 1.04 # Cess
