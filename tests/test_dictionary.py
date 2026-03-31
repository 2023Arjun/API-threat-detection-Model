import requests

def test_dictionary_valid_word(ml_logger):
    """Simulates a standard search for a common term."""
    global response_obj
    # Searching for 'security' - a core theme of your research
    response_obj = requests.get("https://api.dictionaryapi.dev/api/v2/entries/en/security")
    assert response_obj.status_code == 200
    assert "definition" in response_obj.text

def test_dictionary_technical_term(ml_logger):
    """Simulates a search for a technical research term."""
    global response_obj
    response_obj = requests.get("https://api.dictionaryapi.dev/api/v2/entries/en/anomaly")
    assert response_obj.status_code == 200

def test_dictionary_not_found(ml_logger):
    """Captures 404 behavior (User error), which is still 'Normal' traffic."""
    global response_obj
    # Searching for a gibberish word
    response_obj = requests.get("https://api.dictionaryapi.dev/api/v2/entries/en/nonexistentword123")
    # Note: 404 is a valid response for a 'Normal' user making a mistake
    assert response_obj.status_code == 404