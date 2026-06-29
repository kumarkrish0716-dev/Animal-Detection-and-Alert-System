import argparse
import base64
import logging
import time
import os
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor

import cv2
import requests
import serial
from ultralytics import YOLO

# ═══════════════════════════════════════════════════
# LOGGING: Print colored messages to terminal
# ═══════════════════════════════════════════════════
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("WildGuard-Edge")

# ═══════════════════════════════════════════════════
# TARGET ANIMALS: ONLY THESE TRIGGER THE BUZZER
# ═══════════════════════════════════════════════════
TARGET_ANIMALS = {
    "elephant", "deer", "tiger", "cow", "cattle", "buffalo",
    "boar", "wild boar", "lion", "leopard", "bear"
}

# BLOCKED: NEVER ALERT FOR THESE (false positives)
BLOCKED_ANIMALS = {
    "person", "human", "dog", "cat", "bird", "butterfly", "spider",
    "frog", "parrot", "shark", "fish", "turtle", "snake", "lizard",
    "fog", "smoke", "car", "truck", "bus", "motorcycle", "bicycle",
    "cell phone", "book", "chair", "bench", "potted plant", "tv", "umbrella"
}

# ═══════════════════════════════════════════════════
# COMMAND LINE ARGUMENTS (run with: python edge_camera.py --com COM3)
# ═══════════════════════════════════════════════════
parser = argparse.ArgumentParser(description="WildGuard Edge Camera")
parser.add_argument("--server",  default="http://localhost:8000", help="Backend URL")
parser.add_argument("--com",     default="COM3",                  help="Arduino port")
parser.add_argument("--baud",    default=9600,   type=int,        help="Serial speed")
parser.add_argument("--model",   default="best.pt",               help="YOLO weights")
parser.add_argument("--zone",    default="DSCE-Campus",           help="Location name")
parser.add_argument("--cam",     default=0,      type=int,        help="Camera index")
parser.add_argument("--conf",    default=0.50,   type=float,      help="Min confidence")
parser.add_argument("--trigger", default=0.75,   type=float,      help="Trigger threshold")
args = parser.parse_args()

# ═══════════════════════════════════════════════════
# FIND MODEL FILE
# ═══════════════════════════════════════════════════
if not os.path.exists(args.model):
    script_dir = os.path.dirname(os.path.abspath(__file__))
    alt_path = os.path.join(script_dir, args.model)
    if os.path.exists(alt_path):
        args.model = alt_path
    else:
        log.error(f"❌ Model file not found: {args.model}")
        exit(1)

ALERT_URL = f"{args.server.rstrip('/')}/alert"

# ═══════════════════════════════════════════════════
# ARDUINO SETUP
# ═══════════════════════════════════════════════════
arduino = None
try:
    arduino = serial.Serial(port=args.com, baudrate=args.baud, timeout=1)
    time.sleep(2)  # REQUIRED: Arduino resets when serial opens, wait for it
    log.info(f"✅ Arduino connected on {args.com}")
except serial.SerialException as exc:
    log.warning(f"⚠️ Serial unavailable: {exc}")
    log.warning("Running in NO-ARDUINO mode (website logging still works).")

executor = ThreadPoolExecutor(max_workers=4)
_last_sent = {}
COOLDOWN_SEC = 4.0  # Wait 4 seconds between alerts for same animal

def _send_serial(byte: bytes):
    """Send a byte to Arduino through USB cable."""
    if arduino and arduino.is_open:
        try:
            arduino.write(byte)
            log.info(f"🔔 Serial sent: {byte.decode()}")
        except serial.SerialException as exc:
            log.error(f"Serial write error: {exc}")

def _compress_to_b64(frame) -> str:
    """Convert camera image to Base64 text for sending over internet."""
    _, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 60])
    return base64.b64encode(buf.tobytes()).decode("utf-8")

def _post_alert(species: str, confidence: float, frame):
    """Send detection data to backend server."""
    try:
        image_b64 = _compress_to_b64(frame)
        payload = {
            "species": species,
            "confidence": confidence,
            "location": args.zone,  # YOUR LOCATION (e.g., DSCE-Campus)
            "image": image_b64,
            "timestamp": datetime.now().isoformat()
        }
        resp = requests.post(ALERT_URL, json=payload, timeout=5)
        if resp.ok:
            data = resp.json()
            log.info(f"📡 Alert logged → id={data.get('id')}")
        else:
            log.warning(f"⚠️ Backend HTTP {resp.status_code}")
    except requests.RequestException as exc:
        log.error(f"❌ HTTP error: {exc}")

# ═══════════════════════════════════════════════════
# LOAD YOLO MODEL
# ═══════════════════════════════════════════════════
log.info(f"🚀 Loading YOLO model: {args.model}")
model = YOLO(args.model)
log.info("✅ Model loaded. Press 'Q' to quit.")

# ═══════════════════════════════════════════════════
# CAMERA LOOP (THE MAIN PROGRAM)
# ═══════════════════════════════════════════════════
cap = cv2.VideoCapture(args.cam)
if not cap.isOpened():
    raise RuntimeError(f"Cannot open camera index {args.cam}")

cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

log.info("📷 Monitoring active. Waiting for target animals...")

try:
    while True:
        # Read one frame from webcam
        ret, frame = cap.read()
        if not ret:
            time.sleep(0.1)
            continue

        # Run YOLO detection on this frame
        results = model(frame, verbose=False)[0]
        best_conf = 0.0
        best_species = None

        # ═══ PROCESS EACH DETECTION ═══
        for box in results.boxes:
            conf = float(box.conf[0])
            
            # Skip low-confidence detections
            if conf < args.conf:
                continue

            # Get animal name from model
            cls_id = int(box.cls[0])
            species = model.names[cls_id].lower().strip()

            # ═══ FILTER 1: BLOCK FALSE POSITIVES ═══
            if species in BLOCKED_ANIMALS:
                continue  # Skip this detection entirely

            # ═══ FILTER 2: ONLY ALLOW TARGET ANIMALS ═══
            if species not in TARGET_ANIMALS:
                continue  # Skip this detection entirely

            # Draw bounding box on frame for display
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            if conf >= args.trigger:
                color = (0, 0, 255)      # RED = will trigger buzzer
                label = f"TARGET: {species.upper()} {conf:.2f}"
            else:
                color = (0, 255, 0)      # GREEN = detected but below trigger
                label = f"{species.upper()} {conf:.2f}"

            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            cv2.putText(frame, label, (x1, y1 - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

            # Track the best detection in this frame
            if conf > best_conf:
                best_conf = conf
                best_species = species

        # ═══ TRIGGER LOGIC ═══
        if best_species and best_conf >= args.trigger:
            now = time.monotonic()
            last_key = f"{best_species}:{args.zone}"
            
            # Cooldown: Don't spam alerts for same animal
            if now - _last_sent.get(last_key, 0) >= COOLDOWN_SEC:
                _last_sent[last_key] = now
                
                # Send '1' to Arduino → Buzzer sounds + LED blinks
                executor.submit(_send_serial, b"1")
                # Send to backend → Website updates
                executor.submit(_post_alert, best_species, best_conf, frame.copy())
                log.info(f"🚨 TARGET: {best_species.upper()} ({best_conf:.2f}) → BUZZER + WEBSITE")

        # Show status on camera window
        cv2.putText(frame, "WildGuard | Targets: Elephant, Deer, Tiger, Boar, Cow", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2)

        # Display the camera feed
        cv2.imshow("WildGuard — Edge Camera", frame)
        
        # Press 'Q' to quit
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break
            
finally:
    # Cleanup when program ends
    cap.release()
    cv2.destroyAllWindows()
    executor.shutdown(wait=False)
    if arduino and arduino.is_open:
        arduino.write(b"0")  # Turn off buzzer
        arduino.close()
        log.info("Arduino disconnected.")