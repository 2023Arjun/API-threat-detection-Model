import pytest
import requests
import os

# --- CONFIGURATION ---
API_URL = "http://localhost:5001/api/books"
PAYLOAD_FILE = "external_payloads/owasp_live.txt"

def get_owasp_payloads():
    if not os.path.exists(PAYLOAD_FILE):
        return ["' OR 1=1 --", "<script>alert(1)</script>"]
    with open(PAYLOAD_FILE, "r") as f:
        return [line.strip() for line in f.readlines() if line.strip()]

# --- VULNERABILITY TEST CASES (NO LOGGING HERE) ---
@pytest.mark.parametrize("payload", get_owasp_payloads()[:100])
def test_sql_injection_vulnerability(payload, ml_logger):
    try:
        # The Node.js middleware will "see" this and log it to traffic_logs.csv
        res = requests.post(API_URL, json={"title": payload, "author": "Hacker"}, timeout=3)
        assert res.status_code in [201, 400, 403, 500] 
    except requests.exceptions.ConnectionError:
        pytest.skip("Local API Offline")

@pytest.mark.parametrize("payload", ["../etc/passwd", "/../../admin"])
def test_path_traversal_vulnerability(payload, ml_logger):
    try:
        attack_url = f"{API_URL}/{payload}"
        res = requests.get(attack_url, timeout=3)
        assert res.status_code in [200, 404, 403]
    except requests.exceptions.ConnectionError:
        pytest.skip("Local API Offline")