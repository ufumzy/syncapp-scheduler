# 🚀 SyncApp - Intelligent Background Scheduler

[![Build Status](https://img.shields.io/badge/Build-v1.0.0-blue.svg)](https://github.com/ufumzy/syncapp-scheduler/releases/tag/v1.0.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

<p align="center">
  <img src="https://raw.githubusercontent.com/ufumzy/syncapp-scheduler/main/renderer/assets/preview.png" alt="SyncApp Screenshot" width="800" style="border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
</p>

## The Problem it Solves
Managing recurring URL synchronization tasks often requires keeping a browser tab open or setting up complex server-side crontabs. **SyncApp** centralizes this into a single, beautiful desktop app that stays out of your way while ensuring your tasks are executed reliably.

## Key Features
- **Intelligent Scheduling**: Support for Interval (minutes), Daily (HH:mm), and Weekly (Day HH:mm) syncs for up to 200 URLs.
- **High Reliability**: Integrated **3-retry mechanism** for network timeouts and connection errors.
- **SSL Support**: Fixed "SSL module not available" issues by bundling OpenSSL DLLs directly.
- **Smooth Concurrency**: Multi-threaded Python backend with URL-specific locking to prevent task overlapping.
- **Modern UI**: Sleek dark-mode dashboard with real-time sync history tracking.
- **Background Persistence**: Minimizes to system tray and optimized for low resource usage.

## 📦 How to use:
1. Download the latest `SyncApp 1.0.0.exe` from [Releases](https://github.com/ufumzy/syncapp-scheduler/releases).
2. Run the executable (Portable - no installation required).
3. Add your target URLs, set your schedules, and click **Save Configuration**.

---
*Developed by ufumzy | Modern Desktop Solutions*
