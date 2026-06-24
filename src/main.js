import { app, BrowserWindow, session } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';

if (started) {
  app.quit();
}

app.commandLine.appendSwitch(
  "enable-features",
  "WebRTCPipeWireCapturer"
);

app.commandLine.appendSwitch(
  "enable-media-stream"
);

app.commandLine.appendSwitch(
  "autoplay-policy",
  "no-user-gesture-required"
);

const createWindow = () => {

  const mainWindow = new BrowserWindow({
    fullscreen: true,
    kiosk: true,
    frame: false,

    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),

      // needed for mic APIs
      nodeIntegration: false,
      contextIsolation: true,
    },
  });


  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(
        __dirname,
        `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`
      )
    );
  }

  // mainWindow.webContents.openDevTools();
};


app.whenReady().then(() => {

  session.defaultSession.setPermissionRequestHandler(
    (webContents, permission, callback) => {

      console.log("Permission requested:", permission);

      if (
        permission === "media" ||
        permission === "audioCapture" ||
        permission === "audioOutput"
      ) {
        callback(true);
      } else {
        callback(false);
      }

    }
  );


  createWindow();


  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

});


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});