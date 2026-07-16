import sys
sys.path.insert(0, '.')

from agents.document_parser import DocumentParserAgent
from agents.combined_extraction_agent import CombinedExtractionAgent

# Test the sample PDF
pdf_path = "sample_files/Sample_Form16_24LPA.pdf"

print("=" * 80)
print("TESTING DOCUMENT PARSING")
print("=" * 80)

parser = DocumentParserAgent()
text = parser.parse_document(pdf_path)

print(f"\nExtracted Text (first 1000 chars):")
print(text[:1000])
print("\n" + "=" * 80)
print("TESTING COMBINED EXTRACTION")
print("=" * 80)

extractor = CombinedExtractionAgent()
result = extractor.extract_all_data(text)

print("\nExtraction Result:")
import json
print(json.dumps(result, indent=2))

income_data, deduction_data = extractor.split_result(result)
print("\nIncome Data:")
print(json.dumps(income_data, indent=2))
print("\nDeduction Data:")
print(json.dumps(deduction_data, indent=2))
