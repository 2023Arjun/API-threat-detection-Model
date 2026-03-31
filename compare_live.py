import requests
import os

API_URL = "http://localhost:5001/api/books"
INPUT_FILE = "external_payloads/owasp_live.txt"
HEADERS = {"X-Traffic-Type": "live"}

with open(INPUT_FILE, "r") as f:
    payloads = [line.strip() for line in f.readlines() if line.strip()]

print(f"📦 Ingesting {len(payloads)} Live OWASP Payloads...")

for p in payloads:
    try:
        # The 'live' header tells the Node app to save this to live_owasp_traffic.csv
        requests.post(API_URL, json={"title": p}, headers=HEADERS, timeout=5)
    except:
        continue

print("✅ Live Benchmark Collection Complete.")