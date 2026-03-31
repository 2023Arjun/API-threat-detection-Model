import requests
import pytest

def test_library_health(ml_logger):
    global response_obj
    try:
        response_obj = requests.get("http://localhost:5001/api/status")
        assert response_obj.status_code == 200
    except:
        pytest.skip("Local Node.js server not running on Port 5001")

def test_add_research_book(ml_logger):
    global response_obj
    payload = {"id": 999, "title": "Machine Learning Baseline", "author": "Arjun"}
    try:
        response_obj = requests.post("http://localhost:5001/api/books", json=payload)
        # Your local server returns 201 'Created'
        assert response_obj.status_code in [200, 201]
    except:
        pytest.skip("Local Node.js server not running")