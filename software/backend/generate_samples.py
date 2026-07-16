from fpdf import FPDF
import os

# Create directory
os.makedirs("sample_files", exist_ok=True)

class PDF(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 12)
        self.cell(0, 10, 'Sample Tax Document', 0, 1, 'C')
        self.ln(5)

def generate_form16():
    pdf = PDF()
    pdf.add_page()
    pdf.set_font("Arial", size=10)
    
    lines = [
        "FORM 16",
        "Part B (Annexure)",
        "Details of Salary Paid and any other income and tax deducted",
        "--------------------------------------------------------------------------------",
        "Name of Employer: TechAI Solutions Pvt Ltd",
        "Address of Employer: Cyber City, Gachibowli, Hyderabad - 500032",
        "PAN of Employer: AAACF1234H",
        "",
        "Name of Employee: Arun Kumar",
        "PAN of Employee: ABCDE1234F",
        "Assessment Year: 2024-25",
        "Period: 01-Apr-2023 to 31-Mar-2024",
        "--------------------------------------------------------------------------------",
        "",
        "1. Gross Salary",
        "   (a) Salary as per section 17(1) .................. Rs. 24,00,000",
        "   (b) Value of perquisites u/s 17(2) ............... Rs. 0",
        "   (c) Profits in lieu of salary u/s 17(3) .......... Rs. 0",
        "   Total Gross Salary ............................... Rs. 24,00,000",
        "",
        "2. Less: Allowances to the extent exempt u/s 10",
        "   (a) Travel Allowance ............................. Rs. 0",
        "   (b) House Rent Allowance (HRA) ................... Rs. 0",
        "",
        "3. Balance (1-2) .................................... Rs. 24,00,000",
        "",
        "4. Deductions under Chapter VI-A",
        "   (a) Standard Deduction u/s 16(ia) ................ Rs. 50,000",
        "   (b) Professional Tax ............................. Rs. 2,400",
        "",
        "5. Income chargeable under the head 'Salaries' ...... Rs. 23,47,600",
        "",
        "6. Gross Total Income ............................... Rs. 23,47,600",
        "",
        "7. Deductions under Chapter VI-A",
        "   (a) 80C - EPF Contribution ....................... Rs. 21,600",
        "       (Note: Employee requested to submit proofs for others)",
        "",
        "8. Total Income (6-7) ............................... Rs. 23,26,000",
        "",
        "9. Tax Payable",
        "   (a) Tax on Total Income .......................... Rs. 5,10,300",
        "   (b) Cess @ 4% .................................... Rs. 20,412",
        "   Total Tax Payable ................................ Rs. 5,30,712",
        "",
        "--------------------------------------------------------------------------------",
        "Verification",
        "I, Manager HR, son of Person, working in capacity of HR Manager do hereby certify that",
        "a sum of Rs. 5,30,712 has been deducted and deposited to the credit of Central Government."
    ]
    
    for line in lines:
        pdf.cell(0, 7, txt=line, ln=True)
        
    pdf.output("sample_files/Sample_Form16_24LPA.pdf")
    print("Created Sample_Form16_24LPA.pdf")

def generate_bank_statement():
    pdf = PDF()
    pdf.add_page()
    pdf.set_font("Courier", size=9) # Courier for that bank statement feel
    
    header_info = [
        "HDFC BANK - STATEMENT OF ACCOUNTS",
        "Account Holder: Arun Kumar",
        "Address: 123, Tech Park Road, Bengaluru",
        "Account No: 50100234567890",
        "IFSC: HDFC0001234",
        "Period: 01-Apr-2023 to 31-Mar-2024",
        "------------------------------------------------------------------------------------------",
        "Date       | Narration                          | Chq./Ref.No. | Debit (Dr) | Credit (Cr)",
        "------------------------------------------------------------------------------------------"
    ]
    
    transactions = [
        "01-04-2023 | BY SALARY - TECHAI SOL PVT LTD     | NEFT123456   |            | 2,00,000.00",
        "05-04-2023 | TO LANDLORD RENT - PAYMENT         | UPI/Ref1     | 25,000.00  |",
        "10-04-2023 | ACH D - LIC INDIA PREMIUM          | NACH001      | 25,000.00  |",
        "15-04-2023 | SWIGGY - FOOD PAYMENT              | UPI/Swig1    | 450.00     |",
        "20-04-2023 | STAR HEALTH ALLIED INS - PREMIUM   | BILLPAY      | 15,000.00  |",
        "25-04-2023 | PPF SUBSCRIPTION - ONLINE          | NETBNK       | 50,000.00  |",
        "01-05-2023 | BY SALARY - TECHAI SOL PVT LTD     | NEFT123457   |            | 2,00,000.00",
        "05-05-2023 | TO LANDLORD RENT - PAYMENT         | UPI/Ref2     | 25,000.00  |",
        "06-05-2023 | UBER RIDES - APR                   | UPI/Uber1    | 2,300.00   |",
        "10-05-2023 | INVEST - ZERODHA BROKING LTD       | NETBNK       | 10,000.00  |",
        "01-06-2023 | BY SALARY - TECHAI SOL PVT LTD     | NEFT123458   |            | 2,00,000.00",
        "05-06-2023 | TO LANDLORD RENT - PAYMENT         | UPI/Ref3     | 25,000.00  |",
        "20-07-2023 | AMAZON RETAIL INDIA                | CARD1234     | 5,400.00   |",
        "25-07-2023 | PPF SUBSCRIPTION - ONLINE          | NETBNK       | 50,000.00  |",
        "01-08-2023 | BY SALARY - TECHAI SOL PVT LTD     | NEFT123459   |            | 2,00,000.00",
        "15-08-2023 | TERM LIFE POLICY - MAX LIFE        | NACH002      | 12,000.00  |",
        "01-09-2023 | BY SALARY - TECHAI SOL PVT LTD     | NEFT123460   |            | 2,00,000.00",
        "10-09-2023 | NATL PENSION SYS TRUST (NPS)       | BILLPAY      | 50,000.00  |",
    ]
    
    for line in header_info:
        pdf.cell(0, 5, txt=line, ln=True)
    
    pdf.ln(2)
    
    for trans in transactions:
        pdf.cell(0, 5, txt=trans, ln=True)

    pdf.output("sample_files/Sample_BankStatement_With_Rent_Ins.pdf")
    print("Created Sample_BankStatement_With_Rent_Ins.pdf")

if __name__ == "__main__":
    generate_form16()
    generate_bank_statement()
