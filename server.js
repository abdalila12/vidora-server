const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 10000;

// الصفحة الرئيسية
app.get("/", (req, res) => {
    res.json({
        app: "Vidora",
        status: "online",
        message: "Welcome to Vidora API"
    });
});

// فحص الخادم
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        server: "Vidora",
        status: "running"
    });
});

// استقبال روابط الفيديو
app.post("/api/download", (req, res) => {

    const { url, platform } = req.body;

    if (!url || !platform) {
        return res.status(400).json({
            success: false,
            message: "Please provide URL and platform"
        });
    }

    const domains = {
        tiktok: ["tiktok.com"],
        instagram: ["instagram.com"],
        facebook: ["facebook.com", "fb.watch"]
    };

    const allowed = domains[platform.toLowerCase()];

    if (!allowed) {
        return res.status(400).json({
            success: false,
            message: "Unsupported platform"
        });
    }

    let parsed;

    try {
        parsed = new URL(url);
    } catch {
        return res.status(400).json({
            success: false,
            message: "Invalid URL"
        });
    }

    const valid = allowed.some(domain =>
        parsed.hostname === domain ||
        parsed.hostname.endsWith("." + domain)
    );

    if (!valid || parsed.protocol !== "https:") {
        return res.status(400).json({
            success: false,
            message: "Invalid platform URL"
        });
    }

    return res.status(501).json({
        success: false,
        platform: platform,
        message: "Download integration is not configured yet."
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log("Vidora server running on port " + PORT);
});
