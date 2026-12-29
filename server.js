
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 10000;

const platforms = {
  "tiktok.com": "TikTok",
  "instagram.com": "Instagram",
  "facebook.com": "Facebook",
  "fb.watch": "Facebook"
};

function getPlatform(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, "");

  for (const domain of Object.keys(platforms)) {
    if (host === domain || host.endsWith("." + domain)) {
      return platforms[domain];
    }
  }

  return null;
}

app.get("/", (req, res) => {
  res.json({
    app: "Vidora",
    status: "online",
    message: "Vidora server is running"
  });
});

app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    server: "Vidora",
    status: "running",
    version: "2.0"
  });
});

app.post("/api/download", async (req, res) => {
  const { url } = req.body || {};

  if (!url) {
    return res.status(400).json({
      success: false,
      message: "Please enter a video URL"
    });
  }

  let video;

  try {
    video = new URL(url);
  } catch {
    return res.status(400).json({
      success: false,
      message: "Invalid URL"
    });
  }

  if (!["http:", "https:"].includes(video.protocol)) {
    return res.status(400).json({
      success: false,
      message: "Invalid URL protocol"
    });
  }

  const platform = getPlatform(video.hostname);

  if (platform) {
    return res.json({
      success: true,
      platform,
      downloadable: false,
      openUrl: video.href,
      message:
        "Open the original video and use the platform's official download option if available."
    });
  }

  const allowedFormats = [".mp4", ".webm", ".mov"];

  const isDirectVideo = allowedFormats.some(format =>
    video.pathname.toLowerCase().endsWith(format)
  );

  if (isDirectVideo) {
    return res.json({
      success: true,
      platform: "Direct video",
      downloadable: true,
      downloadUrl: video.href,
      message: "Direct video link is ready"
    });
  }

  return res.status(400).json({
    success: false,
    message: "Unsupported video link"
  });
});

app.listen(PORT, () => {
  console.log("Vidora server running on port " + PORT);
});
