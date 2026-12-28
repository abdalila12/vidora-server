
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 10000;

// الصفحة الرئيسية
app.get("/", (req, res) => {
    res.json({
        app: "Vidora",
        status: "online",
        message: "Vidora server is running"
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

// معالجة رابط فيديو مباشر
app.post("/api/download", (req, res) => {
    const { url } = req.body || {};

    if (!url) {
        return res.status(400).json({
            success: false,
            message: "Please provide a video URL"
        });
    }

    let video;

    try {
        video = new URL(url);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid URL"
        });
    }

    if (video.protocol !== "https:" &&
        video.protocol !== "http:") {
        return res.status(400).json({
            success: false,
            message: "Invalid video URL"
        });
    }

    const allowedFormats = [
        ".mp4",
        ".webm",
        ".mov"
    ];

    const isVideo = allowedFormats.some(format =>
        video.pathname.toLowerCase().endsWith(format)
    );

    if (!isVideo) {
        return res.status(400).json({
            success: false,
            message: "This is not a direct video link. Please use an authorized MP4, WEBM or MOV link."
        });
    }

    res.json({
        success: true,
        downloadUrl: video.href,
        message: "Video link is ready"
    });
});

// تشغيل الخادم
app.listen(PORT, () => {
    console.log("Vidora server running on port " + PORT);
});
