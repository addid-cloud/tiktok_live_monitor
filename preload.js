const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
    startServer: (username) => ipcRenderer.send("start-server", username),
    stopServer: () => ipcRenderer.send("stop-server"),
    onLog: (callback) => ipcRenderer.on("server-log", (_, msg) => callback(msg)),
    onStatusChange: (callback) => ipcRenderer.on("server-status", (_, status) => callback(status))
});
