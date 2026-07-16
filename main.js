const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");

const { launchAccount } = require("./chrome");

const ACCOUNT_FILE = path.join(__dirname, "accounts.json");

let win;

function loadAccounts() {
    if (!fs.existsSync(ACCOUNT_FILE)) {
        fs.writeFileSync(ACCOUNT_FILE, JSON.stringify([], null, 2));
    }

    return JSON.parse(fs.readFileSync(ACCOUNT_FILE, "utf8"));
}

function saveAccounts(accounts) {
    fs.writeFileSync(
        ACCOUNT_FILE,
        JSON.stringify(accounts, null, 2)
    );
}

function createWindow() {

    win = new BrowserWindow({

        width: 1280,
        height: 840,
        minWidth: 1024,
        minHeight: 720,
        title: "Whatserino",
        frame: false,
        titleBarStyle: "hidden",
        transparent: false,
        backgroundColor: "#050816",

        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }

    });

    win.removeMenu();

    win.loadFile("index.html");
}

ipcMain.handle("accounts:list", () => {

    return loadAccounts();

});

ipcMain.handle("accounts:create", (_, name) => {

    const accounts = loadAccounts();

    const account = {

        id: Date.now().toString(),

        name,

        profile: name,

        running: false,

        created: Date.now()

    };

    accounts.push(account);

    saveAccounts(accounts);

    return accounts;

});

ipcMain.handle("accounts:rename", (_, id, newName) => {

    const accounts = loadAccounts();

    const account = accounts.find(a => a.id === id);

    if (account) {

        account.name = newName;

        saveAccounts(accounts);

    }

    return accounts;

});

ipcMain.handle("accounts:delete", (_, id) => {

    const accounts = loadAccounts().filter(a => a.id !== id);

    saveAccounts(accounts);

    return accounts;

});

ipcMain.handle("accounts:launch", (_, id) => {

    const accounts = loadAccounts();

    const account = accounts.find(a => a.id === id);

    if (!account) return false;

    launchAccount(account.profile);

    account.running = true;

    saveAccounts(accounts);

    return true;

});

ipcMain.handle("accounts:open-folder", (_, id) => {

    const accounts = loadAccounts();
    const account = accounts.find(a => a.id === id);

    if (!account) return false;

    const profilePath = path.join(__dirname, "profiles", account.profile);

    shell.openPath(profilePath);

    return true;

});

ipcMain.handle("window-controls:minimize", () => {
    if (win && !win.isDestroyed()) {
        win.minimize();
    }
    return true;
});

ipcMain.handle("window-controls:maximize", () => {
    if (!win || win.isDestroyed()) {
        return false;
    }

    if (win.isMaximized()) {
        win.unmaximize();
        return false;
    }

    win.maximize();
    return true;
});

ipcMain.handle("window-controls:close", () => {
    if (win && !win.isDestroyed()) {
        win.close();
    }
    return true;
});

ipcMain.handle("window-controls:is-maximized", () => {
    return Boolean(win && !win.isDestroyed() && win.isMaximized());
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {

    if (process.platform !== "darwin") {

        app.quit();

    }

});