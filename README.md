# SyncApp - Intelligent Background Scheduler

SyncApp is a lightweight, visual desktop application designed to handle background synchronization tasks for multiple URLs. It combines the power of an Electron frontend with a multi-threaded Python backend.

## 🚀 Key Features
- **Background Persistence**: Runs in the system tray with a silent background service.
- **Per-URL Scheduling**: Set unique schedules (Daily, Weekly, or Interval) for up to 200 different URLs.
- **Smart Concurrency**: Implements URL-specific locking and parallel threading to ensure syncs never overlap and always run smoothly.
- **High Resilience**: Built-in OpenSSL support and an automatic retry mechanism (3 attempts) for handling network timeouts or failures.
- **Sync History**: Tracks the last 100 synchronization events with status codes, durations, and accurate timestamps.
- **Modern UI**: Sleek, dark-mode dashboard with real-time status updates and status indicators.

## 🛠️ Technology Stack
- **Frontend**: Electron, Vanilla CSS (Glassmorphism), JavaScript (IPC).
- **Backend**: Python 3, `requests`, `concurrent.futures` (ThreadPoolExecutor).
- **Packaging**: `electron-builder` for portable Windows executables.



## 📦 Problem it Solves
Managing recurring synchronization tasks (like hitting a webhook, triggering a cron job, or updating a cache via URL) often requires keeping a browser tab open or setting up complex server-side crontabs. SyncApp centralizes this into a single, beautiful desktop app that stays out of your way while ensuring your tasks are executed reliably.

<img width="993" height="761" alt="image" src="https://github.com/user-attachments/assets/6da7c478-46eb-4e34-9b86-5789ccd8b1d6" />


<img width="993" height="758" alt="image" src="https://github.com/user-attachments/assets/08f3720b-e026-4da1-be9d-822a7e2e82ab" />


## 📝 License
MIT
