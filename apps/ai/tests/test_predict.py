from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_predict_empty_query():
    response = client.post("/predict", json={"query": ""})
    assert response.status_code == 422 # Pydantic validation error

def test_predict_missing_query():
    response = client.post("/predict", json={"context": {}})
    assert response.status_code == 422

# Note: We won't test the actual model inference here to keep tests fast,
# unless we mock the PredictionService. For the sake of this sprint,
# the evaluation script serves as our integration test for the model.
