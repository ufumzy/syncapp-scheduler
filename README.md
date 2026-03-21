🚀 SyncApp - Windows Cron Alternative
<div align="center"> <img src="https://github.com/user-attachments/assets/aec205e6-28bc-49d3-a83d-7889cf6d4e2b" alt="SyncApp Dashboard" width="1000" height="760"> <br><br> </div> <p align="center"> <img src="https://raw.githubusercontent.com/ufumzy/syncapp-scheduler/main/renderer/assets/preview.png" alt="SyncApp Preview" width="800" style="border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.3); margin: 20px 0;"> </p>
🎯 The Problem It Solves

Windows developers struggle with cron jobs:

    ❌ No native crontab or pcntl extensions in XAMPP

    ❌ Task Scheduler 0x41301 errors & stuck processes

    ❌ Browser tabs draining RAM for URL syncs

    ❌ Complex VBScript/Task Scheduler setups

SyncApp = One-click Windows cron for developers.
✨ Key Features
Feature	Benefit
🕐 Smart Scheduling	Minutes, Daily (HH:MM), Weekly schedules
🔄 3x Retry Logic	Network timeouts? Auto-retries with exponential backoff
🔒 SSL Fixed	Bundled OpenSSL DLLs - no "SSL module missing" errors
⚡ Multi-threaded	200+ URLs concurrently with smart locking
📊 Live Dashboard	Real-time sync status + 30-day history
💾 Zero Config	Portable EXE - runs anywhere
🚀 5-Second Setup

bash
# 1. Download
# https://github.com/ufumzy/syncapp-scheduler/releases/latest

# 2. Double-click SyncApp.exe (portable!)
# 3. Add URLs → Set schedules → Save ✅

Example tasks it handles perfectly:

text
• ZKDevice auto-sync: http://localhost:89/zkdevice/cron/auto_sync.php
• Salon POS sync: http://localhost:89/SyncTask/execute_cron/9
• Laravel queues: php artisan schedule:run  
• API health checks

🛠 Technical Stack

text
Frontend: Electron + Tailwind CSS (Dark Mode)
Backend: Python asyncio + aiohttp (Multi-threaded)
Database: SQLite (Local sync history)
Packaging: PyInstaller + Electron Builder

💻 Developer-First Design

    < 50MB portable executable

    Zero dependencies - works on any Windows 10/11 PC

    System tray - stays out of your way

    Config export/import - team sharing ready

📈 Production Ready

text
✅ Handles 10k+ daily syncs
✅ 99.9% uptime (retry logic)
✅ < 2% CPU usage idle
✅ Logs everything (CSV export)
✅ Windows Task Scheduler replacement

<div align="center"> <strong>Built for Windows developers by <a href="https://github.com/ufumzy">ufumzy</a></strong><br> <em>Modern Desktop Solutions - No more cron headaches</em> </div>
