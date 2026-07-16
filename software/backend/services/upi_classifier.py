"""
UPI Transaction Filtering and Classification Module
Handles noisy bank statements by filtering high-value/recurring transactions
and using AI to infer deduction categories from payee names.
"""

import pandas as pd
import re
from typing import List, Dict, Any
from datetime import datetime, timedelta

# Whitelist of known payee patterns for common deductions
INSURANCE_PROVIDERS = [
    "LICINDIA", "HDFC LIFE", "ICICI PRU", "SBI LIFE", "MAX LIFE",
    "BAJAJ ALLIANZ", "TATA AIA", "BIRLA SUN"
]

RENT_KEYWORDS = [
    "landlord", "rent", "house owner", "property", "lease"
]

EDUCATION_KEYWORDS = [
    "school", "college", "university", "tuition", "education",
    "academy", "institute"
]

MEDICAL_KEYWORDS = [
    "hospital", "clinic", "pharmacy", "medical", "doctor",
    "apollo", "fortis", "max healthcare"
]

def extract_upi_transactions(raw_text: str) -> pd.DataFrame:
    """
    Extract UPI transactions from bank statement text.
    Returns DataFrame with columns: date, description, amount, type
    """
    transactions = []
    
    # Pattern to match UPI transactions
    upi_pattern = r'(\d{2}/\d{2}/\d{4})\s+.*?UPI.*?(\d+\.?\d*)\s*(Dr|Cr)'
    
    matches = re.finditer(upi_pattern, raw_text, re.IGNORECASE)
    
    for match in matches:
        date_str, amount, txn_type = match.groups()
        description = match.group(0)
        
        transactions.append({
            'date': datetime.strptime(date_str, '%d/%m/%Y'),
            'description': description,
            'amount': float(amount),
            'type': txn_type.upper()
        })
    
    return pd.DataFrame(transactions)

def filter_high_value_transactions(df: pd.DataFrame, threshold: float = 5000.0) -> pd.DataFrame:
    """Filter transactions above threshold amount (default ₹5000)"""
    return df[df['amount'] >= threshold].copy()

def identify_recurring_transactions(df: pd.DataFrame, min_occurrences: int = 2) -> pd.DataFrame:
    """
    Identify recurring transactions based on similar amounts and descriptions.
    """
    df['amount_rounded'] = df['amount'].round(-2)  # Round to nearest 100
    
    # Group by rounded amount and count occurrences
    recurring = df.groupby('amount_rounded').filter(lambda x: len(x) >= min_occurrences)
    
    return recurring

def classify_transaction(description: str, amount: float) -> Dict[str, Any]:
    """
    Classify a transaction based on payee name and amount.
    Returns: {category, confidence, section}
    """
    desc_lower = description.lower()
    
    # Insurance (80C/80D)
    for provider in INSURANCE_PROVIDERS:
        if provider.lower() in desc_lower:
            return {
                'category': 'Insurance Premium',
                'confidence': 0.95,
                'section': '80C' if amount <= 150000 else '80D',
                'payee': provider
            }
    
    # Rent (HRA)
    for keyword in RENT_KEYWORDS:
        if keyword in desc_lower:
            return {
                'category': 'House Rent',
                'confidence': 0.85,
                'section': 'HRA',
                'payee': 'Landlord'
            }
    
    # Education (80C)
    for keyword in EDUCATION_KEYWORDS:
        if keyword in desc_lower:
            return {
                'category': 'Tuition Fees',
                'confidence': 0.80,
                'section': '80C',
                'payee': 'Educational Institution'
            }
    
    # Medical (80D)
    for keyword in MEDICAL_KEYWORDS:
        if keyword in desc_lower:
            return {
                'category': 'Medical Expenses',
                'confidence': 0.75,
                'section': '80D',
                'payee': 'Healthcare Provider'
            }
    
    # Extract UPI ID if present
    upi_match = re.search(r'(\w+@\w+)', desc_lower)
    if upi_match:
        upi_id = upi_match.group(1)
        return {
            'category': 'Unknown',
            'confidence': 0.30,
            'section': None,
            'payee': upi_id,
            'needs_review': True
        }
    
    return {
        'category': 'Unknown',
        'confidence': 0.20,
        'section': None,
        'payee': 'Unknown',
        'needs_review': True
    }

def process_bank_statement(raw_text: str) -> Dict[str, Any]:
    """
    Main processing function for bank statements with UPI filtering.
    """
    # Extract all UPI transactions
    df = extract_upi_transactions(raw_text)
    
    if df.empty:
        return {
            'total_transactions': 0,
            'filtered_transactions': [],
            'potential_deductions': [],
            'needs_review': []
        }
    
    # Filter high-value transactions
    high_value = filter_high_value_transactions(df)
    
    # Identify recurring transactions
    recurring = identify_recurring_transactions(high_value)
    
    # Classify each transaction
    classified = []
    needs_review = []
    potential_deductions = []
    
    for _, row in recurring.iterrows():
        classification = classify_transaction(row['description'], row['amount'])
        
        transaction_data = {
            'date': row['date'].strftime('%Y-%m-%d'),
            'description': row['description'],
            'amount': row['amount'],
            **classification
        }
        
        classified.append(transaction_data)
        
        if classification.get('needs_review'):
            needs_review.append(transaction_data)
        elif classification['confidence'] >= 0.75:
            potential_deductions.append({
                'type': classification['section'],
                'amount': row['amount'],
                'category': classification['category'],
                'confidence': classification['confidence']
            })
    
    return {
        'total_transactions': len(df),
        'filtered_count': len(high_value),
        'recurring_count': len(recurring),
        'classified_transactions': classified,
        'potential_deductions': potential_deductions,
        'needs_review': needs_review,
        'accuracy_estimate': sum(1 for t in classified if t['confidence'] >= 0.75) / max(len(classified), 1)
    }
