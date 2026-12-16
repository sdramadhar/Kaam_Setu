import unittest
from main import app, RankRequest, CandidateFeature
from fastapi.testclient import TestClient

client = TestClient(app)

class TestAIEngine(unittest.TestCase):
    def test_health_check(self):
        response = client.get("/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "UP")
        self.assertEqual(data["service"], "kaam-setu-ai-matching-engine")

    def test_candidate_ranking(self):
        payload = {
            "job_id": "job-blr-mason-01",
            "trade_required": "MASONRY",
            "max_radius_meters": 10000.0,
            "candidates": [
                {
                    "worker_id": "usr-ramesh-01",
                    "headline": "Master Mason",
                    "trade": "MASONRY",
                    "experience_years": 12.0,
                    "distance_meters": 1800.0,
                    "offered_wage_paise": 95000,
                    "expected_daily_wage_paise": 90000,
                    "rating": 4.88,
                    "completed_jobs": 142,
                    "is_available": True
                },
                {
                    "worker_id": "usr-shankar-02",
                    "headline": "Carpenter",
                    "trade": "CARPENTRY",
                    "experience_years": 8.0,
                    "distance_meters": 8000.0,
                    "offered_wage_paise": 95000,
                    "expected_daily_wage_paise": 105000,
                    "rating": 4.5,
                    "completed_jobs": 40,
                    "is_available": True
                }
            ]
        }
        response = client.post("/v1/match/rank", json=payload)
        self.assertEqual(response.status_code, 200)
        ranked = response.json()
        self.assertEqual(len(ranked), 2)
        # Ramesh (Mason matching Masonry) must rank #1
        self.assertEqual(ranked[0]["worker_id"], "usr-ramesh-01")
        self.assertGreater(ranked[0]["composite_score"], ranked[1]["composite_score"])
        self.assertIn("en", ranked[0]["explanation"])
        self.assertIn("hi", ranked[0]["explanation"])
        self.assertIn("kn", ranked[0]["explanation"])

    def test_voice_intent_classification(self):
        payload = {
            "query_text": "Mujhe kal Whitefield me painting ka kaam chahiye",
            "language": "hi"
        }
        response = client.post("/v1/copilot/intent", json=payload)
        self.assertEqual(response.status_code, 200)
        intent = response.json()
        self.assertEqual(intent["detected_trade"], "PAINTER")
        self.assertIn("Whitefield", intent["detected_location"])

if __name__ == "__main__":
    unittest.main()
