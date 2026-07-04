import unittest
from fastapi.testclient import TestClient
from app.main import app
from app.utils.youtube import extract_video_id, get_video_info

client = TestClient(app)

class TestLearningAssistant(unittest.TestCase):
    def test_health_endpoint(self):
        """Verifies that the /health endpoint returns operational status."""
        response = client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "message": "Service is healthy and running"})

    def test_youtube_url_extraction(self):
        """Validates that various formats of YouTube links correctly extract the 11-char ID."""
        valid_urls = [
            "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "https://youtu.be/dQw4w9WgXcQ",
            "https://youtube.com/embed/dQw4w9WgXcQ",
            "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123",
            "https://youtube.com/shorts/dQw4w9WgXcQ"
        ]
        for url in valid_urls:
            self.assertEqual(extract_video_id(url), "dQw4w9WgXcQ")

    def test_invalid_youtube_url_raises_error(self):
        """Ensures that invalid links throw a ValueError."""
        invalid_urls = [
            "https://google.com",
            "https://www.youtube.com/channel/abc",
            "dQw4w9WgXcQ"
        ]
        for url in invalid_urls:
            with self.assertRaises(ValueError):
                extract_video_id(url)

if __name__ == "__main__":
    unittest.main()
