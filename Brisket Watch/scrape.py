"""
scraper.py — Brisket Watch™ (clean version, no Playwright needed)
-----------------------------------------------------------------
The AVI Dish site exposes a direct JSON API:
  GET https://dish.avifoodsystems.com/api/menu-items/week
      ?date=3/13/2026&locationId=111&mealId=183

Each item in the response has:
  - name:        "BBQ Brisket"
  - date:        "2026-03-08T00:00:00"
  - stationName: "SMOKE & FIRE LUNCH" or "SMOKE & FIRE DINNER" etc.

We just filter for items whose name contains "brisket" (case-insensitive).

Run manually or via cron (every Sunday midnight):
  0 0 * * 0 /path/to/venv/bin/python /path/to/scraper.py

Install deps:
  pip install requests
"""

import json
import requests
from datetime import datetime, timedelta
from pathlib import Path

# ── Config ────────────────────────────────────────────────────────────────────
API_BASE    = "https://dish.avifoodsystems.com/api/menu-items/week"
LOCATION_ID = 111
MEAL_ID     = 183
OUTPUT_FILE = Path(__file__).parent / "brisket_sightings.json"

HEADERS = {
    "Referer": "https://dish.avifoodsystems.com/oberlincollege",
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
}

# Map station name keywords → meal period + time
STATION_MEAL_MAP = [
    ("BREAKFAST", "Breakfast", "7:00 AM – 10:30 AM"),
    ("BRUNCH",    "Brunch",    "10:00 AM – 2:00 PM"),
    ("LUNCH",     "Lunch",     "11:30 AM – 2:00 PM"),
    ("DINNER",    "Dinner",    "5:00 PM – 8:00 PM"),
]

def get_meal_info(station_name: str) -> tuple[str, str]:
    """Return (meal_label, time_string) from a station name like 'SMOKE & FIRE DINNER'."""
    upper = station_name.upper()
    for keyword, label, time in STATION_MEAL_MAP:
        if keyword in upper:
            return label, time
    return "Meal", "See dining hours"


def fetch_week(date: datetime) -> list[dict]:
    """Fetch one week of menu data from AVI and return brisket items."""
    date_str = f"{date.month}/{date.day}/{date.year}"
    params = {
        "date":       date_str,
        "locationId": LOCATION_ID,
        "mealId":     MEAL_ID,
    }
    print(f"  → Fetching week of {date_str}...")

    try:
        r = requests.get(API_BASE, params=params, headers=HEADERS, timeout=15)
        r.raise_for_status()
        items = r.json()
    except Exception as e:
        print(f"  ✗ Request failed: {e}")
        return []

    print(f"  ✓ Got {len(items)} menu items")

    brisket_items = [
        item for item in items
        if "brisket" in item.get("name", "").lower()
        or "corned beef" in item.get("name", "").lower()
    ]

    print(f"  🥩 Found {len(brisket_items)} brisket item(s)")

    sightings = []
    for item in brisket_items:
        raw_date = item.get("date", "")
        try:
            dt = datetime.fromisoformat(raw_date)
        except ValueError:
            print(f"  ⚠ Could not parse date: {raw_date}")
            continue

        station   = item.get("stationName", "")
        meal, time = get_meal_info(station)
        date_key   = dt.strftime("%Y-%m-%d")

        sighting = {
            "id":       f"{date_key}-{meal.lower()}",
            "date":     date_key,
            "label":    dt.strftime("%a %b %-d"),   # e.g. "Tue Mar 3"
            "meal":     meal,
            "time":     time,
            "station":  station,
            "item_name": item.get("name", "Brisket"),
            "location": "Stevenson Dining Hall",
        }

        # Avoid duplicates (same date + meal period appearing multiple times)
        if not any(s["id"] == sighting["id"] for s in sightings):
            sightings.append(sighting)
            print(f"    • {sighting['label']} — {meal} ({sighting['item_name']})")

    return sightings


def scrape_two_weeks() -> list[dict]:
    """Fetch current week + next week, deduplicate, sort by date."""
    today        = datetime.now()
    this_monday  = today - timedelta(days=today.weekday())
    next_monday  = this_monday + timedelta(weeks=1)

    print(f"\n🔍 Scraping week of {this_monday.strftime('%b %-d')}...")
    week1 = fetch_week(this_monday)

    print(f"\n🔍 Scraping week of {next_monday.strftime('%b %-d')}...")
    week2 = fetch_week(next_monday)

    # Deduplicate by id across both weeks
    seen = {}
    for s in week1 + week2:
        seen[s["id"]] = s

    # Sort by date, then meal order
    meal_order = {"Breakfast": 0, "Brunch": 1, "Lunch": 2, "Dinner": 3}
    return sorted(seen.values(), key=lambda s: (s["date"], meal_order.get(s["meal"], 9)))


def main():
    print("🥩 Brisket Watch™ Scraper")
    print("=" * 40)

    sightings = scrape_two_weeks()

    output = {
        "last_updated": datetime.now().isoformat(),
        "sightings": sightings,
    }

    OUTPUT_FILE.write_text(json.dumps(output, indent=2))

    print(f"\n{'=' * 40}")
    print(f"✅ Done! {len(sightings)} brisket sighting(s) saved to {OUTPUT_FILE.name}")

    if sightings:
        print("\n📅 Brisket schedule:")
        for s in sightings:
            print(f"  🥩 {s['label']} — {s['meal']} — {s['item_name']}")
    else:
        print("\n😢 No brisket found this week. The dark ages continue.")


if __name__ == "__main__":
    main()
