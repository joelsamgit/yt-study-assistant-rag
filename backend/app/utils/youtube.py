import re
import requests
from typing import Dict, Any

YOUTUBE_REGEX = re.compile(
    r'(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})'
)

def extract_video_id(url: str) -> str:
    """
    Extracts the 11-character YouTube video ID from various styles of YouTube URLs.
    Raises ValueError if the URL is invalid.
    """
    match = YOUTUBE_REGEX.search(url.strip())
    if not match:
        raise ValueError("Invalid YouTube URL. Please provide a valid YouTube link.")
    return match.group(1)

def get_video_info(video_id: str) -> Dict[str, Any]:
    """
    Fetches video metadata (title, thumbnail, author) from the YouTube oEmbed API.
    Does not require API keys and is highly reliable.
    """
    url = f"https://www.youtube.com/watch?v={video_id}"
    oembed_url = f"https://www.youtube.com/oembed?url={url}&format=json"
    
    try:
        response = requests.get(oembed_url, timeout=10)
        response.raise_for_status()
        data = response.json()
        return {
            "video_id": video_id,
            "title": data.get("title", "Unknown Title"),
            "thumbnail_url": data.get("thumbnail_url", f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg"),
            "author_name": data.get("author_name", "Unknown Creator"),
            "video_url": url
        }
    except Exception as e:
        # Fallback if oEmbed fails (e.g. video is private, or server error)
        return {
            "video_id": video_id,
            "title": f"YouTube Video ({video_id})",
            "thumbnail_url": f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg",
            "author_name": "YouTube Creator",
            "video_url": url
        }
