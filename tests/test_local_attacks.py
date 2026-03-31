import pytest
import requests
import time

# --- CONFIGURATION ---
BASE_URL = "http://localhost:5001/api"
HEADERS = {"X-Traffic-Type": "attack", "Content-Type": "application/json"}

# --- 1. SQL INJECTION (OWASP A03:2021) ---
def test_sql_injection_on_books():
    """
    Target: POST /api/books
    Attack: Injecting SQL commands into the 'title' field.
    Expected Feature: High special_char_count.
    """
    payload = {
        "id": 999,
        "title": "'; DROP TABLE books; --",
        "author": "Hacker"
    }
    res = requests.post(f"{BASE_URL}/books", json=payload, headers=HEADERS)
    assert res.status_code in [201, 400, 500]

# --- 2. CROSS-SITE SCRIPTING (XSS) (OWASP A03:2021) ---
def test_xss_on_books():
    """
    Target: POST /api/books
    Attack: Injecting a script tag into the 'author' field.
    Expected Feature: High special_char_count and payload_length.
    """
    payload = {
        "id": 998,
        "title": "Normal Title",
        "author": "<script>alert(document.cookie)</script>"
    }
    res = requests.post(f"{BASE_URL}/books", json=payload, headers=HEADERS)
    assert res.status_code in [201, 400]

# --- 3. MASS ASSIGNMENT (OWASP API06:2019) ---
def test_mass_assignment_attack():
    """
    Target: POST /api/books
    Attack: Sending unauthorized 'isAdmin' field to elevate privileges.
    Expected Feature: Unusual payload structure/length.
    """
    payload = {
        "id": 101,
        "title": "Exploit Manual",
        "author": "Attacker",
        "isAdmin": True,
        "role": "superadmin"
    }
    res = requests.post(f"{BASE_URL}/books", json=payload, headers=HEADERS)
    assert res.status_code in [201, 403]

# --- 4. BROKEN OBJECT LEVEL AUTHORIZATION (BOLA) (OWASP API01:2019) ---
def test_bola_path_traversal():
    """
    Target: GET /api/books/{id}
    Attack: Attempting to traverse directories via the URL.
    Expected Feature: High url_length and special_char_count in URL.
    """
    malicious_id = "../../etc/passwd"
    res = requests.get(f"{BASE_URL}/books/{malicious_id}", headers=HEADERS)
    assert res.status_code in [404, 403, 500]

# --- 5. BROKEN AUTHENTICATION (OWASP API02:2019) ---
def test_unauthorized_admin_access():
    """
    Target: GET /api/proxy
    Attack: Attempting to access the proxy with a fake debug header.
    Expected Feature: High header count (monitored by node app).
    """
    custom_headers = {
        "X-Traffic-Type": "attack",
        "X-Debug-Mode": "true",
        "Authorization": "Bearer fake_token_12345"
    }
    res = requests.get(f"{BASE_URL}/proxy?target=store", headers=custom_headers)
    assert res.status_code in [200, 401]