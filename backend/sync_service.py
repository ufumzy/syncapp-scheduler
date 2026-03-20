import time
import json
import os
import requests
import threading
import sys
from datetime import datetime, timedelta
from concurrent.futures import ThreadPoolExecutor

DATA_DIR = os.path.join(os.path.dirname(__file__), '..', 'data')
if len(sys.argv) > 1:
    DATA_DIR = sys.argv[1]

if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR, exist_ok=True)

SETTINGS_FILE = os.path.join(DATA_DIR, 'settings.json')
HISTORY_FILE = os.path.join(DATA_DIR, 'history.json')

file_lock = threading.Lock()
active_syncs = set()
active_syncs_lock = threading.Lock()

def load_settings():
    with file_lock:
        if os.path.exists(SETTINGS_FILE):
            with open(SETTINGS_FILE, 'r') as f:
                try:
                    return json.load(f)
                except:
                    return {"urls": []}
        return {"urls": []}

def save_settings(settings):
    with file_lock:
        with open(SETTINGS_FILE, 'w') as f:
            json.dump(settings, f, indent=4)

def save_history(entry):
    with file_lock:
        history = []
        if os.path.exists(HISTORY_FILE):
            with open(HISTORY_FILE, 'r') as f:
                try:
                    data = json.load(f)
                    if isinstance(data, list):
                        history = data
                except:
                    history = []
        history.insert(0, entry)
        history = list(history)[:100]
        with open(HISTORY_FILE, 'w') as f:
            json.dump(history, f, indent=4)

def should_sync(url_obj):
    now = datetime.now()
    last_sync_str = url_obj.get("last_sync")
    sync_type = url_obj.get("type", "interval")
    value = url_obj.get("value", 5)
    if not last_sync_str: return True
    try:
        last_sync = datetime.strptime(last_sync_str, "%Y-%m-%d %H:%M:%S")
    except: return True

    if sync_type == "interval":
        try: return now >= last_sync + timedelta(minutes=float(value))
        except: return now >= last_sync + timedelta(minutes=5)
    elif sync_type == "daily":
        try:
            h, m = map(int, value.split(':'))
            target_time = now.replace(hour=h, minute=m, second=0, microsecond=0)
            if now >= target_time and last_sync < target_time: return True
        except: pass
    elif sync_type == "weekly":
        try:
            day_str, time_str = value.split(' ')
            h, m = map(int, time_str.split(':'))
            days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
            target_weekday = days.index(day_str.capitalize())
            if now.weekday() == target_weekday:
                target_time = now.replace(hour=h, minute=m, second=0, microsecond=0)
                if now >= target_time and last_sync < target_time: return True
        except: pass
    return False

def perform_sync(url_obj):
    url = url_obj.get("url")
    sync_type = url_obj.get("type", "interval")
    with active_syncs_lock:
        active_syncs.add(url)
    
    max_retries = 3
    entry = None
    for attempt in range(max_retries):
        try:
            start_time = time.time()
            response = requests.get(url, timeout=60) 
            duration = round(float(time.time() - start_time), 2)
            entry = {
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "url": url,
                "status": response.status_code,
                "message": f"Success ({sync_type})",
                "duration": f"{duration}s"
            }
            break
        except requests.exceptions.Timeout:
            if attempt < max_retries - 1:
                time.sleep(5)
                continue
            entry = {
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "url": url,
                "status": "Timeout",
                "message": "Read Timed Out (after 3 retries)",
                "duration": "0s"
            }
        except Exception as e:
            if attempt < max_retries - 1:
                time.sleep(5)
                continue
            entry = {
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "url": url,
                "status": "Failed",
                "message": str(e),
                "duration": "0s"
            }
    if entry: save_history(entry)
    settings = load_settings()
    for obj in settings.get("urls", []):
        if obj.get("url") == url:
            obj["last_sync"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            break
    save_settings(settings)
    with active_syncs_lock:
        active_syncs.discard(url)

def run_sync_service():
    with ThreadPoolExecutor(max_workers=20) as executor:
        while True:
            try:
                settings = load_settings()
                urls = settings.get("urls", [])
                if isinstance(urls, list):
                    for url_obj in urls:
                        url = url_obj.get("url")
                        with active_syncs_lock:
                            if url in active_syncs: continue
                        if should_sync(url_obj):
                            executor.submit(perform_sync, url_obj)
            except: pass
            time.sleep(10)

if __name__ == "__main__":
    run_sync_service()
