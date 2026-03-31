import pytest
import requests

BASE_URL = "http://localhost:5001/api"
HEADERS = {"X-Traffic-Type": "normal"}

# --- 1. LOCAL API TESTS ---
def test_local_status(ml_logger):
    res = requests.get(f"{BASE_URL}/status", headers=HEADERS)
    assert res.status_code == 200

def test_local_books(ml_logger):
    res = requests.get(f"{BASE_URL}/books", headers=HEADERS)
    assert res.status_code == 200

# --- 2. EXTERNAL API TESTS (VIA LOCAL PROXY) ---
@pytest.mark.parametrize("target", ["store", "social", "dictionary", "weather", "placeholder"])
def test_external_profiles_via_proxy(target, ml_logger):
    """Hits external APIs through the local Node.js 'Sensor'"""
    url = f"{BASE_URL}/proxy?target={target}"
    res = requests.get(url, headers=HEADERS)
    assert res.status_code == 200