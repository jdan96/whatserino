const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {

    listAccounts: () =>
        ipcRenderer.invoke("accounts:list"),

    createAccount: (name) =>
        ipcRenderer.invoke("accounts:create", name),

    renameAccount: (id, newName) =>
        ipcRenderer.invoke("accounts:rename", id, newName),

    deleteAccount: (id) =>
        ipcRenderer.invoke("accounts:delete", id),

    launchAccount: (id) =>
        ipcRenderer.invoke("accounts:launch", id),

    openProfileFolder: (id) =>
        ipcRenderer.invoke("accounts:open-folder", id),

    windowControls: {
        minimize: () => ipcRenderer.invoke("window-controls:minimize"),
        maximize: () => ipcRenderer.invoke("window-controls:maximize"),
        close: () => ipcRenderer.invoke("window-controls:close"),
        isMaximized: () => ipcRenderer.invoke("window-controls:is-maximized")
    }

});