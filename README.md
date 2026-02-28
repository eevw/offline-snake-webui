# Offline Snake (WebUI)

A simple **offline** Snake game with a local Web UI.

- Backend: Python + Flask
- Frontend: Vanilla JS + HTML Canvas (no external CDN)
- Runs locally on macOS (and should work on Linux/Windows too)

## Requirements

- Python 3.10+

## Setup

```bash
cd offline-snake-webui
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run

```bash
python app.py
```

Open:

- http://127.0.0.1:5000

## Controls

- Move: Arrow keys or **W/A/S/D**
- Pause/Resume: **Space**
- Restart: **R**

## Notes

- This project is designed to run fully offline once dependencies are installed.
- If you want LAN access, change `host` in `app.py` from `127.0.0.1` to `0.0.0.0`.
