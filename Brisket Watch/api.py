"""
api.py — Brisket Watch™ Flask API
"""

import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, jsonify, request, abort
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # allow all origins (fine for a campus app)

DATA_FILE     = Path(__file__).parent / "brisket_sightings.json"
SCRAPE_SECRET = "oberlin-brisket-2026"  # change this before deploying!


def load_data() -> dict:
    if not DATA_FILE.exists():
        return {"last_updated": None, "sightings": []}
    try:
        return json.loads(DATA_FILE.read_text())
    except Exception:
        return {"last_updated": None, "sightings": []}


@app.route("/api/sightings")
def all_sightings():
    data = load_data()
    return jsonify(data)


@app.route("/api/sightings/upcoming")
def upcoming_sightings():
    data  = load_data()
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    upcoming = [s for s in data.get("sightings", []) if s.get("date", "") >= today]
    return jsonify({"last_updated": data.get("last_updated"), "sightings": upcoming})


@app.route("/api/status")
def status():
    data = load_data()
    last = data.get("last_updated")
    days_old = None
    if last:
        try:
            days_old = (datetime.now() - datetime.fromisoformat(last)).days
        except Exception:
            pass
    return jsonify({
        "status":          "ok",
        "last_updated":    last,
        "days_old":        days_old,
        "stale":           days_old is None or days_old > 7,
        "sighting_count":  len(data.get("sightings", [])),
    })


@app.route("/api/scrape", methods=["POST"])
def trigger_scrape():
    """Manually trigger scraper. Requires Authorization header."""
    auth = request.headers.get("Authorization", "")
    if auth != f"Bearer {SCRAPE_SECRET}":
        abort(401)
    try:
        result = subprocess.run(
            [sys.executable, str(Path(__file__).parent / "scraper.py")],
            capture_output=True, text=True, timeout=60
        )
        data = load_data()
        return jsonify({
            "success":        result.returncode == 0,
            "sighting_count": len(data.get("sightings", [])),
            "last_updated":   data.get("last_updated"),
            "output":         result.stdout[-1000:],
            "error":          result.stderr[-500:] if result.returncode != 0 else None,
        })
    except subprocess.TimeoutExpired:
        return jsonify({"success": False, "error": "Timed out"}), 504


if __name__ == "__main__":
    print("🥩 Brisket Watch™ API → http://localhost:5001")
    if not DATA_FILE.exists():
        print("⚠  No brisket_sightings.json — run scraper.py first!")
    app.run(debug=True, host="0.0.0.0", port=5001)
