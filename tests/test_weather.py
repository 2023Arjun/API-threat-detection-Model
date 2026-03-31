import requests

def test_weather_london(ml_logger):
    """Simulates a data feed request for London coordinates."""
    global response_obj
    url = "https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true"
    response_obj = requests.get(url)
    assert response_obj.status_code == 200
    assert "temperature" in response_obj.json()["current_weather"]

def test_weather_tokyo(ml_logger):
    """Simulates a data feed request for Tokyo coordinates."""
    global response_obj
    url = "https://api.open-meteo.com/v1/forecast?latitude=35.6895&longitude=139.6917&current_weather=true"
    response_obj = requests.get(url)
    assert response_obj.status_code == 200

def test_weather_invalid_coords(ml_logger):
    """Captures system error behavior for out-of-range coordinates."""
    global response_obj
    # Latitude 1000 is impossible
    url = "https://api.open-meteo.com/v1/forecast?latitude=1000&longitude=0&current_weather=true"
    response_obj = requests.get(url)
    # The API returns 400 Bad Request for invalid params
    assert response_obj.status_code == 400