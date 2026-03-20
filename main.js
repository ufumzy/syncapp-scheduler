const { app, BrowserWindow, Tray, Menu, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let tray;
let pythonProcess;

const DATA_DIR = path.join(app.getPath('userData'), 'syncapp_data');
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');
const HISTORY_PATH = path.join(DATA_DIR, 'history.json');

function initDataFiles() {
    const defaultSettings = { urls: [] };
    if (!fs.existsSync(SETTINGS_PATH)) {
        fs.writeFileSync(SETTINGS_PATH, JSON.stringify(defaultSettings, null, 4));
    }
    if (!fs.existsSync(HISTORY_PATH)) {
        fs.writeFileSync(HISTORY_PATH, JSON.stringify([], null, 4));
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        icon: path.join(__dirname, 'icon.png'),
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
        frame: false,
        transparent: true,
        resizable: false,
    });

    mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

    mainWindow.on('close', (event) => {
        if (!app.isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });
}

function createTray() {
    tray = new Tray(path.join(__dirname, 'icon.png'));
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Show App', click: () => mainWindow.show() },
        { type: 'separator' },
        { label: 'Quit', click: () => {
            app.isQuitting = true;
            app.quit();
        }}
    ]);
    tray.setToolTip('SyncApp - Running');
    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => mainWindow.show());
}

function startPythonService() {
    const isDev = !app.isPackaged;
    let command;
    let args;

    if (isDev) {
        command = 'python';
        args = [path.join(__dirname, 'backend', 'sync_service.py'), DATA_DIR];
    } else {
        command = path.join(process.resourcesPath, 'sync_service.exe');
        args = [DATA_DIR];
    }

    try {
        pythonProcess = spawn(command, args);
        pythonProcess.stdout.on('data', (data) => console.log(`Backend: ${data}`));
        pythonProcess.stderr.on('data', (data) => console.error(`Backend error: ${data}`));
        
        app.on('before-quit', () => {
            if (pythonProcess) pythonProcess.kill();
        });
    } catch (e) {
        console.error("Error spawning backend:", e);
    }
}

app.on('ready', () => {
    initDataFiles();
    createWindow();
    createTray();
    startPythonService();

    app.setLoginItemSettings({
        openAtLogin: true,
        path: app.getPath('exe'),
    });
});

ipcMain.on('get-settings', (event) => {
    try {
        if (fs.existsSync(SETTINGS_PATH)) {
            const data = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
            event.reply('settings-data', data);
        } else {
            event.reply('settings-data', { urls: [] });
        }
    } catch (e) {
        event.reply('settings-data', { urls: [] });
    }
});

ipcMain.on('save-settings', (event, settings) => {
    try {
        fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 4));
        event.reply('settings-saved');
    } catch (e) {}
});

ipcMain.on('get-history', (event) => {
    try {
        if (fs.existsSync(HISTORY_PATH)) {
            const data = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
            event.reply('history-data', data);
        } else {
            event.reply('history-data', []);
        }
    } catch (e) {
        event.reply('history-data', []);
    }
});

ipcMain.on('close-window', () => mainWindow.hide());
ipcMain.on('minimize-window', () => mainWindow.minimize());
ipcMain.on('open-link', (event, url) => shell.openExternal(url));
