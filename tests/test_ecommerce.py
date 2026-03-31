import requests

def test_get_all_products(ml_logger):
    global response_obj
    response_obj = requests.get("https://fakestoreapi.com/products")
    # Accepting any Success code (200-299)
    assert response_obj.status_code in range(200, 300)
    assert len(response_obj.json()) > 0

def test_get_single_category(ml_logger):
    global response_obj
    response_obj = requests.get("https://fakestoreapi.com/products/category/jewelery")
    assert response_obj.status_code == 200
    assert "jewelery" in response_obj.text

def test_add_new_product(ml_logger):
    global response_obj
    payload = {"title": "Research Tool", "price": 29.99, "description": "API Test", "category": "electronic"}
    response_obj = requests.post("https://fakestoreapi.com/products", json=payload)
    # FakeStore specifically returns 200, but 201 is also common
    assert response_obj.status_code in [200, 201]