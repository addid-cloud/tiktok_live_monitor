import axios from "axios";
import { TikTokLiveConnection, WebcastEvent } from "tiktok-live-connector";

let connection = null;
let isRunning = false;
let mainWindowRef = null;

// IP ESP32
const espUrl = "http://192.168.1.7";

// Target gift diamonds untuk trigger
const coinTargets = [1, 10, 20, 30, 99, 199, 299, 500, 1000];

let triggeredTargets = new Set();

// Username TikTok dari frontend
let tiktokUsername = "";

export function initServer(mainWindow) {
    mainWindowRef = mainWindow;
}

export async function startServer(username) {
    if (isRunning) {
        logMessage("⚠ Server sudah berjalan");
        return;
    }

    if (!username || username.trim() === "") {
        logMessage("❌ Username TikTok tidak valid");
        return;
    }

    tiktokUsername = username.trim();
    logMessage(`👤 Menggunakan username TikTok: ${tiktokUsername}`);

    connection = new TikTokLiveConnection(tiktokUsername);

    connection.connect()
        .then(state => {
            logMessage(`✅ Connected to roomId ${state.roomId}`);
            isRunning = true;
            updateStatus("Running");
        })
        .catch(err => {
            logMessage(`❌ Failed to connect: ${err}`);
            updateStatus("Error");

            if (err.name === "UserOfflineError") {
                logMessage("🔄 User offline, coba lagi 15 detik...");
                setTimeout(() => startServer(tiktokUsername), 15000);
            }
        });

    connection.on(WebcastEvent.GIFT, async (data) => {
        console.log("📦 Full gift data:", data); // log semua gift

        const giftName = data.giftDetails?.describe || "unknown";
        const giftId = data.giftId || 0;
        const diamonds = parseInt(data.giftDetails?.diamondCount || 0, 10);
        const userName = data.user?.uniqueId || "unknown";
        const repeatEnd = data.repeatEnd;

        if (repeatEnd) {
            logMessage(`🎁 ${userName} sent gift "${giftName}" (ID: ${giftId}) worth ${diamonds} diamonds`);

            // Cari target tertinggi yang masih <= diamondCount
            const target = coinTargets.slice().reverse().find(t => diamonds >= t);

            if (target && !triggeredTargets.has(target)) {
                triggeredTargets.add(target);
                try {
                    await axios.get(`${espUrl}/trigger?coins=${target}`);
                    logMessage(`⚡ Trigger ESP32 untuk gift >= ${target} diamonds`);
                } catch (err) {
                    logMessage(`❌ Error sending to ESP32: ${err.message}`);
                }
            }
        }
    });

    connection.on(WebcastEvent.CHAT, (data) => {
        logMessage(`💬 ${data.uniqueId}: ${data.comment}`);
    });

    connection.on("streamEnd", () => {
        logMessage("📴 Live telah berakhir");
        stopServer();
    });
}

export function stopServer() {
    if (connection) {
        connection.disconnect();
        logMessage("🛑 Server dihentikan");
    }
    isRunning = false;
    updateStatus("Stopped");
    triggeredTargets.clear();
}

function logMessage(msg) {
    console.log(msg);
    if (mainWindowRef) {
        mainWindowRef.webContents.send("server-log", msg);
    }
}

function updateStatus(status) {
    if (mainWindowRef) {
        mainWindowRef.webContents.send("server-status", status);
    }
}
