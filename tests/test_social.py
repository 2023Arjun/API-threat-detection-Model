import requests

def test_create_post(ml_logger):
    global response_obj
    payload = {"title": "K-Means Research", "body": "Quantitative Design", "userId": 1}
    response_obj = requests.post("https://jsonplaceholder.typicode.com/posts", json=payload)
    # This was causing your '201 == 200' error. Fixed now:
    assert response_obj.status_code in [200, 201]

def test_get_user_comments(ml_logger):
    global response_obj
    response_obj = requests.get("https://jsonplaceholder.typicode.com/comments?postId=1")
    assert response_obj.status_code == 200
    assert "id" in response_obj.json()[0]