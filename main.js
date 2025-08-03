import { app, BrowserWindow, screen, Menu, ipcMain, shell } from "electron";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import os from "os";
import fs from "fs";
import resizeImg from "resize-img";

const isDev = process.env.NODE_ENV !== "production";
const isMac = process.platform === "darwin";
const __dirname = dirname(fileURLToPath(import.meta.url));

let mainWindow;
let aboutWindow;

const createBrowserWindow = ({ title, file }) => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const win = new BrowserWindow({
    title,
    width: isDev ? 800 : width,
    height: isDev ? 600 : height,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: true,
      sandbox: false,
      preload: join(__dirname, "preload.js"),
    },
  });

  win.loadFile(join(__dirname, `renderer/${file}`));
  if (isDev) win.webContents.openDevTools();
  return win;
};

const createMainWindow = () => {
  mainWindow = createBrowserWindow({
    title: "Image Resizer",
    file: "index.html",
  });
};

const createAboutWindow = () => {
  if (aboutWindow) {
    aboutWindow.focus();
    return;
  }

  aboutWindow = createBrowserWindow({
    title: "About Image Resizer",
    file: "about.html",
  });

  aboutWindow.on("closed", () => {
    aboutWindow = null;
  });
};

const getAppMenu = () => [
  ...(isMac
    ? [
        {
          label: app.name,
          submenu: [
            {
              label: "About",
              click: createAboutWindow,
            },
          ],
        },
      ]
    : []),
  {
    role: "fileMenu",
  },
  ...(!isMac
    ? [
        {
          label: "Help",
          submenu: [
            {
              label: "About",
              click: createAboutWindow,
              accelerator: "CmdOrCtrl+W",
            },
          ],
        },
      ]
    : []),
];

const resizeImage = async ({ buffer, filename, height, width, dest }) => {
  try {
    const imageBuffer = Buffer.from(buffer);

    const resized = await resizeImg(imageBuffer, {
      width: +width,
      height: +height,
    });

    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }

    fs.writeFileSync(join(dest, filename), resized);
    mainWindow.webContents.send("image:done");
    shell.openPath(dest);
  } catch (err) {
    console.error("Image resize failed:", err);
  }
};

app.whenReady().then(() => {
  createMainWindow();
  Menu.setApplicationMenu(Menu.buildFromTemplate(getAppMenu()));

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

ipcMain.on("image:resize", (_, options) => {
  options.dest = join(os.homedir(), "imageResizer");
  resizeImage(options);
});

app.on("window-all-closed", () => {
  if (!isMac) app.quit();
});
