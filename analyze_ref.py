import re
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

path = r"C:\Users\pv99\.gemini\antigravity\brain\6b61cbc8-724b-4b9e-b562-18de64f60d66\.system_generated\steps\190\content.md"
if os.path.exists(path):
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        html = f.read()

    headings = re.findall(r'<h[1-6][^>]*>(.*?)</h[1-6]>', html, re.DOTALL)
    
    print("=== HEADINGS FOUND IN REFERENCE SITE ===")
    for h in headings:
        clean_h = re.sub(r'<[^>]+>', '', h).strip()
        if clean_h and len(clean_h) < 120:
            print("- ", clean_h)
