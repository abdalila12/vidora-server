const express = require("express");
const cors = require("cors");
const { spawn } = require("child_process");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 10000;

const allowedDomains = [
  "tiktok.com",
  "instagram.com",
  "facebook.com",
  "fb.watch"
];

function detectPlatform(host) {
  host = host.toLowerCase().replace(/^www\./, "");

  if (host === "tiktok.com" || host.endsWith(".tiktok.com"))
    return "TikTok";

  if (host === "instagram.com" || host.endsWith(".instagram.com"))
    return "Instagram";

  if (
    host === "facebook.com" ||
    host.endsWith(".facebook.com") ||
    host === "fb.watch"
  ) return "Facebook";

  return null;
}

app.get("/", (req, res) => {
  res.json({
    app: "Vidora",
    status: "online",
    message: "Vidora Downloader is ready"
  });
});

app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    server: "Vidora",
    downloader: "yt-dlp",
    status: "running"
  });
});

app.post("/api/download", (req, res) => {

  const { url } = req.body || {};

  if (!url) {
    return res.status(400).json({
      success: false,
      message: "Please enter a video URL"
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

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return res.status(400).json({
      success: false,
      message: "Invalid URL"
    });
  }

  const platform = detectPlatform(parsed.hostname);

  if (!platform) {
    return res.status(400).json({
      success: false,
      message: "Unsupported platform"
    });
  }

  res.setHeader("Content-Type", "application/octet-stream");

  res.setHeader(
    "Content-Disposition",
    'attachment; filename="vidora-video.mp4"'
  );

  const args = [
    "--no-playlist",
    "--no-warnings",
    "--quiet",
    "--format",
    "best[ext=mp4]/best",
    "--output",
    "-",
    parsed.href
  ];

  const downloader = spawn("yt-dlp", args);

  let errorOutput = "";
  let started = false;

  const timeout = setTimeout(() => {
    downloader.kill("SIGKILL");

    if (!res.headersSent) {
      res.status(504).json({
        success: false,
        message: "Download timed out"
      });
    } else {
      res.destroy();
    }
  }, 120000);

  downloader.stdout.on("data", chunk => {
    started = true;
    res.write(chunk);
  });

  downloader.stderr.on("data", chunk => {
    errorOutput += chunk.toString();
  });

  downloader.on("error", () => {
    clearTimeout(timeout);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Downloader is not installed on server"
      });
    } else {
      res.destroy();
    }
  });

  downloader.on("close", code => {
    clearTimeout(timeout);

    if (code !== 0 || !started) {
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Unable to download this video. It may be private or unsupported."
        });
      } else {
        res.destroy();
      }

      console.log(errorOutput);
      return;
    }

    res.end();
  });

  req.on("close", () => {
    if (!res.writableEnded) {
      downloader.kill("SIGTERM");
      clearTimeout(timeout);
    }
  });

});

app.listen(PORT, () => {
  console.log("Vidora Downloader running on port " + PORT);
});
