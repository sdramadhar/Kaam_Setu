# ShramSetu AI — Python Matching & Copilot Microservice

This service implements the 4-stage hybrid ranking formula, explainable recommendation generator, and multilingual voice intent classification for ShramSetu AI.

## Quickstart

```bash
# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI development server
uvicorn main:app --reload --port 8000
```

## Endpoints
- `GET /health`: Health and model status
- `POST /v1/match/rank`: 4-stage candidate re-ranking pipeline
- `POST /v1/copilot/intent`: Multilingual voice intent extraction
