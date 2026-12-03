const { app, BrowserWindow } = require('electron');

function createModule2Window() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'NeuroNest - Module 2: Manners',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.loadURL('http://127.0.0.1:5174/');
}

app.whenReady().then(() => {
  createModule2Window();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createModule2Window();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});