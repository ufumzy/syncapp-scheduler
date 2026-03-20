const { ipcRenderer } = require('electron');

const navItems = document.querySelectorAll('.nav-item');
const panels = document.querySelectorAll('.panel');
const urlListContainer = document.getElementById('url-list-container');
const addUrlBtn = document.getElementById('add-url-btn');
const saveBtn = document.getElementById('save-settings-btn');
const saveMsg = document.getElementById('save-msg');
const historyList = document.getElementById('history-list');
const minimizeBtn = document.getElementById('minimize-btn');
const closeBtn = document.getElementById('close-btn');

navItems.forEach(item => {
    item.addEventListener('click', () => {
        const tab = item.getAttribute('data-tab');
        navItems.forEach(i => i.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        item.classList.add('active');
        document.getElementById(`${tab}-panel`).classList.add('active');
        if (tab === 'history') ipcRenderer.send('get-history');
    });
});

function addUrlRow(obj = null) {
    const row = document.createElement('div');
    row.className = 'url-row';
    const url = obj ? obj.url : '';
    const type = obj ? obj.type : 'interval';
    const value = obj ? obj.value : '5';
    const lastSync = obj ? (obj.last_sync || 'Never') : 'Never';

    row.innerHTML = `
        <div class="url-row-top">
            <input type="url" class="sync-url-input" placeholder="https://api.example.com/sync" value="${url}">
            <button class="delete-url-btn" title="Remove">✕</button>
        </div>
        <div class="url-row-bottom">
            <select class="frequency-select">
                <option value="interval" ${type === 'interval' ? 'selected' : ''}>Interval (Mins)</option>
                <option value="daily" ${type === 'daily' ? 'selected' : ''}>Daily (HH:mm)</option>
                <option value="weekly" ${type === 'weekly' ? 'selected' : ''}>Weekly (Day HH:mm)</option>
            </select>
            <input type="text" class="frequency-value-input" placeholder="Value (e.g. 5 or 14:00)" value="${value}">
            <span class="last-sync-badge">Last: ${lastSync}</span>
        </div>
    `;

    row.querySelector('.delete-url-btn').addEventListener('click', () => row.remove());
    urlListContainer.appendChild(row);
}

addUrlBtn.addEventListener('click', () => addUrlRow());
ipcRenderer.send('get-settings');
ipcRenderer.on('settings-data', (event, data) => {
    urlListContainer.innerHTML = '';
    const urls = data.urls || [];
    if (urls.length === 0) addUrlRow();
    else urls.forEach(obj => addUrlRow(obj));
});

saveBtn.addEventListener('click', () => {
    const rows = document.querySelectorAll('.url-row');
    const urls = Array.from(rows).map(row => {
        const url = row.querySelector('.sync-url-input').value.trim();
        if (!url) return null;
        return {
            url: url,
            type: row.querySelector('.frequency-select').value,
            value: row.querySelector('.frequency-value-input').value.trim(),
            last_sync: row.querySelector('.last-sync-badge').textContent.replace('Last: ', '') === 'Never' ? null : row.querySelector('.last-sync-badge').textContent.replace('Last: ', '')
        };
    }).filter(u => u !== null);
    ipcRenderer.send('save-settings', { urls });
});

ipcRenderer.on('settings-saved', () => {
    saveMsg.textContent = 'Configuration saved!';
    saveMsg.style.opacity = '1';
    setTimeout(() => saveMsg.style.opacity = '0', 3000);
});

ipcRenderer.on('history-data', (event, data) => {
    historyList.innerHTML = '';
    if (!data || data.length === 0) {
        historyList.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 20px;">No sync history found.</td></tr>';
        return;
    }
    data.forEach(entry => {
        const row = document.createElement('tr');
        const statusClass = entry.status === 200 || entry.status === 'Success' ? 'status-success' : 'status-failed';
        row.innerHTML = `
            <td>${entry.timestamp}</td>
            <td><span class="status-tag ${statusClass}">${entry.message}</span></td>
            <td>${entry.duration}</td>
            <td title="${entry.url}">${shortenUrl(entry.url)}</td>
        `;
        historyList.appendChild(row);
    });
});

function shortenUrl(url) {
    if (!url) return '';
    try {
        const u = new URL(url);
        return u.hostname + (u.pathname.length > 10 ? u.pathname.substring(0, 10) + '...' : u.pathname);
    } catch {
        return url.length > 20 ? url.substring(0, 20) + '...' : url;
    }
}

minimizeBtn.addEventListener('click', () => ipcRenderer.send('minimize-window'));
closeBtn.addEventListener('click', () => ipcRenderer.send('close-window'));
setInterval(() => {
    const historyPanel = document.getElementById('history-panel');
    if (historyPanel && historyPanel.classList.contains('active')) ipcRenderer.send('get-history');
}, 5000);
