import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
import main
from starlette.testclient import TestClient

client = TestClient(main.app)
resp = client.get('/health')
print('AI_ENGINE_HEALTH_SUCCESS:', resp.json())

# Test match ranking endpoint
rank_payload = {
    "job_id": "job-test-01",
    "trade_required": "MASON",
    "max_radius_meters": 10000.0,
    "candidates": [
        {
            "worker_id": "usr-test-01",
            "headline": "Senior Mason",
            "trade": "MASON",
            "experience_years": 4.5,
            "distance_meters": 2200.0,
            "offered_wage_paise": 95000,
            "expected_daily_wage_paise": 90000,
            "rating": 4.8,
            "completed_jobs": 25,
            "is_available": True
        }
    ]
}

rank_resp = client.post('/v1/match/rank', json=rank_payload)
print('AI_ENGINE_RANK_SUCCESS:', rank_resp.status_code, rank_resp.json())
