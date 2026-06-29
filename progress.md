# WildGuard — Build Progress Log

---

[21:18] — Task: Project initialization
Status: IN PROGRESS
Notes: Creating progress.md and PROJECT_OVERVIEW.md before any code. Workspace: /home/piyush/Downloads/krish

[21:18] — Task: Create progress.md
Status: COMPLETED
Notes: File created successfully


[21:19] — Task: Create PROJECT_OVERVIEW.md
Status: COMPLETED
Notes: Full documentation including tech stack rationale, API contract, DB schema, architecture, how-to-run

[21:19] — Task: Backend folder structure and requirements.txt
Status: IN PROGRESS
Notes: Creating backend/ directory, all Python files

[21:29] — Task: Backend pip install
Status: FAILED
Notes: pydantic-core failed to build wheel on Python 3.14. No pre-built wheel available.
Fix Applied: Downgrading to pydantic v1 compatible stack and using --pre or older versions


[21:31] — Task: Backend seed run
Status: FAILED — SQLAlchemy 2.0.30 incompatible with Python 3.14 (FastIntFlag conflict)
Fix Applied: Upgrading to SQLAlchemy 2.0.x latest / trying 2.1.x pre-release


[21:42] — Task: Running simulate_detection.py
Status: FAILED — ModuleNotFoundError: No module named 'requests'
Fix Applied: Installing requests in .venv and re-running


[21:44] — Task: Creating Frontend Components & Pages
Status: COMPLETED
Notes: Created layout, pages (Overview, Detections, Analytics, Emergency, Settings), charts, live feed, modal, and alert banner components. Wired up Zustand store and useWebSocket hook.

[21:45] — Task: End-to-end System Test
Status: COMPLETED
Notes: Backend is running, DB is seeded with 200 items. Vite dev server is running on port 5173. The simulator (simulate_detection.py) is actively pushing new detections and heartbeats. System status is ONLINE, and live events are broadcasted successfully via WebSockets.


[22:32] — Task: Install ML dependencies (YOLOv8, OpenCV, PySerial)
Status: COMPLETED
Notes: PyTorch, torchvision, ultralytics, opencv-python, and pyserial successfully installed in .venv.

