"""
Tax Slab Configuration Service
Fetches and manages the latest Indian tax slab information
"""

from datetime import datetime
from typing import Dict, Any

class TaxSlabService:
    """Service to manage tax slab data with versioning"""
    
    def __init__(self):
        # Current tax slabs for FY 2024-25 (AY 2025-26)
        self.current_version = "FY 2024-25"
        self.last_updated = "2024-02-01"
        
    def get_current_slabs(self) -> Dict[str, Any]:
        """Returns the current tax slab configuration"""
        return {
            "version": self.current_version,
            "last_updated": self.last_updated,
            "old_regime": {
                "slabs": [
                    {"min": 0, "max": 250000, "rate": 0},
                    {"min": 250001, "max": 500000, "rate": 5},
                    {"min": 500001, "max": 1000000, "rate": 20},
                    {"min": 1000001, "max": float('inf'), "rate": 30}
                ],
                "standard_deduction": 50000,
                "max_80C": 150000,
                "max_80D": 25000,
                "max_80D_senior": 50000,
                "cess": 4  # 4% Health and Education Cess
            },
            "new_regime": {
                "slabs": [
                    {"min": 0, "max": 300000, "rate": 0},
                    {"min": 300001, "max": 600000, "rate": 5},
                    {"min": 600001, "max": 900000, "rate": 10},
                    {"min": 900001, "max": 1200000, "rate": 15},
                    {"min": 1200001, "max": 1500000, "rate": 20},
                    {"min": 1500001, "max": float('inf'), "rate": 30}
                ],
                "standard_deduction": 50000,
                "rebate_87A": 25000,  # Rebate for income up to 7 lakh
                "cess": 4
            },
            "rebate_87A_old": {
                "max_income": 500000,
                "rebate_amount": 12500
            }
        }
    
    def calculate_tax_old_regime(self, taxable_income: float) -> Dict[str, float]:
        """Calculate tax under old regime"""
        slabs = self.get_current_slabs()["old_regime"]["slabs"]
        cess_rate = self.get_current_slabs()["old_regime"]["cess"]
        
        tax = 0
        for slab in slabs:
            if taxable_income > slab["min"]:
                taxable_in_slab = min(taxable_income, slab["max"]) - slab["min"]
                tax += (taxable_in_slab * slab["rate"]) / 100
        
        # Apply rebate under Section 87A if applicable
        rebate_info = self.get_current_slabs()["rebate_87A_old"]
        if taxable_income <= rebate_info["max_income"]:
            tax = max(0, tax - rebate_info["rebate_amount"])
        
        # Add cess
        cess = (tax * cess_rate) / 100
        total_tax = tax + cess
        
        return {
            "base_tax": round(tax, 2),
            "cess": round(cess, 2),
            "total_tax": round(total_tax, 2)
        }
    
    def calculate_tax_new_regime(self, taxable_income: float) -> Dict[str, float]:
        """Calculate tax under new regime"""
        slabs = self.get_current_slabs()["new_regime"]["slabs"]
        cess_rate = self.get_current_slabs()["new_regime"]["cess"]
        rebate_87A = self.get_current_slabs()["new_regime"]["rebate_87A"]
        
        tax = 0
        for slab in slabs:
            if taxable_income > slab["min"]:
                taxable_in_slab = min(taxable_income, slab["max"]) - slab["min"]
                tax += (taxable_in_slab * slab["rate"]) / 100
        
        # Apply rebate under Section 87A for income up to 7 lakh
        if taxable_income <= 700000:
            tax = max(0, tax - rebate_87A)
        
        # Add cess
        cess = (tax * cess_rate) / 100
        total_tax = tax + cess
        
        return {
            "base_tax": round(tax, 2),
            "cess": round(cess, 2),
            "total_tax": round(total_tax, 2)
        }
    
    def get_version_info(self) -> Dict[str, str]:
        """Returns version information for display"""
        return {
            "version": self.current_version,
            "last_updated": self.last_updated,
            "status": "current"
        }
    
    def check_for_updates(self) -> Dict[str, Any]:
        """
        Check if there are updates available
        In production, this would call an external API
        """
        # Mock implementation - in production, this would fetch from a government API
        current_year = datetime.now().year
        current_month = datetime.now().month
        
        # Budget is typically in February
        if current_month >= 2:
            expected_version = f"FY {current_year}-{str(current_year + 1)[-2:]}"
        else:
            expected_version = f"FY {current_year - 1}-{str(current_year)[-2:]}"
        
        is_outdated = expected_version != self.current_version
        
        return {
            "current_version": self.current_version,
            "latest_version": expected_version,
            "is_outdated": is_outdated,
            "update_available": is_outdated,
            "message": "Tax slabs are up to date" if not is_outdated else "New tax slabs available"
        }
