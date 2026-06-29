"""
simulate_detection.py — Sends fake detections and heartbeats to the WildGuard backend.
Run this to demo the live dashboard without real hardware.

Usage: python simulate_detection.py
"""
import requests
import random
import time
import sys

BASE_URL = "http://localhost:8000"

ANIMALS = [
    "Asian Elephant",
    "Wild Boar",
    "Leopard",
    "Wolf",
    "Spotted Deer",
    "Cow",
    "Monkey",
    "Tiger",
    "Hyena",
    "Cattle",
]

LOCATIONS = [
    "North Perimeter",
    "South Fence Line",
    "Highway Sector 3",
    "East Boundary",
    "West Watchtower",
]

animal_idx = 0
last_heartbeat = 0


def send_detection():
    global animal_idx
    animal = ANIMALS[animal_idx % len(ANIMALS)]
    animal_idx += 1
    confidence = round(random.uniform(0.75, 0.99), 2)
    location = random.choice(LOCATIONS)
    alert = confidence > 0.85

    payload = {
        "animal_name": animal,
        "confidence": confidence,
        "location": location,
        "alert_triggered": alert,
    }

    try:
        resp = requests.post(f"{BASE_URL}/api/detections", json=payload, timeout=5)
        if resp.status_code == 201:
            data = resp.json()
            print(f"[DETECTION] {data['animal_name']} @ {data['location']} "
                  f"| conf={data['confidence']:.0%} | {data['severity']} | id={data['id']}")
        else:
            print(f"[ERROR] Detection POST returned {resp.status_code}: {resp.text[:100]}")
    except requests.exceptions.ConnectionError:
        print("[ERROR] Cannot connect to backend at http://localhost:8000 — is it running?")
        sys.exit(1)


def send_heartbeat(status: str = "ONLINE"):
    payload = {"node_id": "edge-node-01", "status": status}
    try:
        resp = requests.post(f"{BASE_URL}/api/heartbeat", json=payload, timeout=5)
        if resp.status_code == 200:
            print(f"[HEARTBEAT] node=edge-node-01 status={status}")
    except Exception as e:
        print(f"[ERROR] Heartbeat failed: {e}")


if __name__ == "__main__":
    print("=== WildGuard Simulator ===")
    print("Sending fake detections every 3-8 seconds, heartbeats every 10 seconds.")
    print("Press Ctrl+C to stop.\n")

    send_heartbeat("ONLINE")
    last_heartbeat = time.time()

    while True:
        send_detection()

        now = time.time()
        if now - last_heartbeat >= 10:
            send_heartbeat("ONLINE")
            last_heartbeat = now

        delay = random.uniform(3, 8)
        time.sleep(delay)
