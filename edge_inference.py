import cv2
import time
import base64
import requests
import serial
import serial.tools.list_ports
from ultralytics import YOLO

# ─── Configuration ────────────────────────────────────────────────────────────
MODEL_PATH = "yolov8n.pt"          # Will auto-download if not present
BACKEND_URL = "http://localhost:8000/api/detections"
HEARTBEAT_URL = "http://localhost:8000/api/heartbeat"
CONFIDENCE_THRESHOLD = 0.75
COOLDOWN_SECONDS = 5.0             # Avoid spamming alerts for the same animal
LOCATION = "Webcam Perimeter"
NODE_ID = "edge-node-01"

# COCO Dataset Animal Class IDs & Names
ANIMAL_CLASSES = {
    14: "Bird",
    15: "Cat",
    16: "Dog",
    17: "Horse",
    18: "Sheep",
    19: "Cow",
    20: "Elephant",
    21: "Bear",
    22: "Zebra",
    23: "Giraffe"
}

# ─── Arduino Serial Setup ──────────────────────────────────────────────────────
def init_serial():
    ports = list(serial.tools.list_ports.comports())
    arduino_port = None
    
    # Try to auto-detect Arduino
    for p in ports:
        if "arduino" in p.description.lower() or "ch340" in p.description.lower() or "usb" in p.description.lower():
            arduino_port = p.device
            break
            
    if not arduino_port and ports:
        arduino_port = ports[0].device # Fallback to first available port
        
    if arduino_port:
        try:
            ser = serial.Serial(arduino_port, 9600, timeout=1)
            time.sleep(2) # Allow Arduino to reset
            print(f"[SERIAL] Connected to Arduino on {arduino_port}")
            return ser
        except Exception as e:
            print(f"[SERIAL] Could not open port {arduino_port}: {e}")
    else:
        print("[SERIAL] No Arduino or serial ports detected. Running in bypass mode.")
    return None

# ─── Main Inference Loop ──────────────────────────────────────────────────────
def main():
    print("=== WildGuard Edge Inference Pipeline ===")
    
    # Initialize YOLOv8
    print(f"[ML] Loading model {MODEL_PATH}...")
    model = YOLO(MODEL_PATH)
    
    # Initialize Serial
    ser = init_serial()
    
    # Initialize Webcam
    print("[WEBCAM] Initializing video capture (Device 0)...")
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Could not open webcam. Make sure it is connected and not in use.")
        return

    last_alert_time = {}
    last_heartbeat_time = 0
    
    print("\nPipeline active. Press 'q' in the camera window to exit.\n")
    
    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                print("[ERROR] Failed to grab frame.")
                break
                
            now = time.time()
            
            # Send periodic heartbeats (every 10 seconds)
            if now - last_heartbeat_time >= 10:
                try:
                    requests.post(HEARTBEAT_URL, json={"node_id": NODE_ID, "status": "ONLINE"}, timeout=2)
                    last_heartbeat_time = now
                except Exception:
                    pass

            # Run YOLOv8 inference on the frame
            results = model(frame, verbose=False)[0]
            
            detected_animals = []
            
            for box in results.boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                
                # Check if detected object is an animal and meets the threshold
                if cls_id in ANIMAL_CLASSES and conf >= CONFIDENCE_THRESHOLD:
                    animal_name = ANIMAL_CLASSES[cls_id]
                    detected_animals.append((animal_name, conf, box.xyxy[0].tolist()))
            
            # Process detections
            for animal_name, conf, bbox in detected_animals:
                # Draw bounding box on frame
                x1, y1, x2, y2 = map(int, bbox)
                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2)
                cv2.putText(frame, f"{animal_name} ({conf:.2f})", (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
                
                # Check cooldown
                last_time = last_alert_time.get(animal_name, 0)
                if now - last_time >= COOLDOWN_SECONDS:
                    print(f"[DETECTION] Intrusion detected: {animal_name} ({conf:.0%})")
                    
                    # 1. Trigger Arduino deterrent
                    if ser and ser.is_open:
                        try:
                            ser.write(b'1')
                            print("[ARDUINO] Deterrent trigger byte '1' sent.")
                        except Exception as e:
                            print(f"[ARDUINO] Write error: {e}")
                            
                    # 2. Encode frame to Base64
                    _, buffer = cv2.imencode('.jpg', frame)
                    img_base64 = base64.b64encode(buffer).decode('utf-8')
                    
                    # 3. Post telemetry to Backend
                    payload = {
                        "animal_name": animal_name,
                        "confidence": conf,
                        "location": LOCATION,
                        "image_base64": img_base64,
                        "alert_triggered": True if ser else False
                    }
                    
                    try:
                        resp = requests.post(BACKEND_URL, json=payload, timeout=5)
                        if resp.status_code == 201:
                            print("[BACKEND] Telemetry successfully posted.")
                        else:
                            print(f"[BACKEND] Error {resp.status_code}: {resp.text}")
                    except Exception as e:
                        print(f"[BACKEND] Connection failed: {e}")
                        
                    last_alert_time[animal_name] = now
            
            # Show live feed window
            cv2.imshow("WildGuard Edge Monitor", frame)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
                
    finally:
        print("\nShutting down pipeline...")
        cap.release()
        cv2.destroyAllWindows()
        if ser:
            ser.close()

if __name__ == "__main__":
    main()
