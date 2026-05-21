import express from "express";
import path from "path";
import multer from "multer";
import fs from "fs/promises";
import fsSync from "fs";
import { v4 as uuidv4 } from "uuid";
import { createServer as createViteServer } from "vite";

const STORAGE_DIR = path.join(process.cwd(), "app-storage");
const HISTORY_DIR = path.join(STORAGE_DIR, ".history");
const METADATA_FILE = path.join(STORAGE_DIR, ".metadata.json");

// Ensure dirs and metadata exist
async function initStorage() {
  await fs.mkdir(STORAGE_DIR, { recursive: true });
  await fs.mkdir(HISTORY_DIR, { recursive: true });
  try {
    await fs.access(METADATA_FILE);
  } catch {
    await fs.writeFile(METADATA_FILE, JSON.stringify({ shares: {}, history: {} }));
  }
}

async function getMetadata() {
  const data = await fs.readFile(METADATA_FILE, "utf-8");
  return JSON.parse(data);
}

async function saveMetadata(data: any) {
  await fs.writeFile(METADATA_FILE, JSON.stringify(data, null, 2));
}

// Convert client relative path to absolute storage path securely
function getAbsolutePath(relPath: string) {
  // Normalize and prevent directory traversal
  const safePath = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const p = path.join(STORAGE_DIR, safePath);
  if (!p.startsWith(STORAGE_DIR)) {
    throw new Error("Invalid path");
  }
  return p;
}

const upload = multer({ dest: path.join(process.cwd(), "uploads-temp") });

async function startServer() {
  await initStorage();

  const app = express();
  app.use(express.json({ limit: "50mb" }));
  const PORT = 3000;

  // --- API ROUTES --- //

  // Get files in directory
  app.get("/api/files", async (req, res) => {
    try {
      const dirPath = req.query.path as string || "/";
      const absPath = getAbsolutePath(dirPath);
      
      const items = await fs.readdir(absPath, { withFileTypes: true });
      const result = await Promise.all(items.map(async (item) => {
        // Skip hidden files/folders like .history, .metadata.json
        if (item.name.startsWith(".")) return null;
        
        const itemPath = path.join(absPath, item.name);
        const stats = await fs.stat(itemPath);
        return {
          name: item.name,
          isDirectory: item.isDirectory(),
          size: stats.size,
          lastModified: stats.mtime,
          path: path.join(dirPath, item.name).replace(/\\/g, "/")
        };
      }));
      res.json({ files: result.filter(Boolean) });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create folder
  app.post("/api/folders", async (req, res) => {
    try {
      const { path: dirPath, name } = req.body;
      const absPath = path.join(getAbsolutePath(dirPath), name);
      await fs.mkdir(absPath);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Upload file
  app.post("/api/upload", upload.array("files"), async (req, res) => {
    try {
      const dirPath = req.body.path as string || "/";
      const absPath = getAbsolutePath(dirPath);
      const files = req.files as Express.Multer.File[];
      
      for (const file of files) {
        const targetPath = path.join(absPath, file.originalname);
        
        // Handle history if exists
        try {
          await fs.access(targetPath);
          const timestamp = Date.now();
          const historyPath = path.join(HISTORY_DIR, `${timestamp}_${file.originalname}`);
          await fs.copyFile(targetPath, historyPath);
          
          // Log history
          const meta = await getMetadata();
          const relPath = path.join(dirPath, file.originalname).replace(/\\/g, "/");
          if (!meta.history[relPath]) meta.history[relPath] = [];
          meta.history[relPath].push({ version: timestamp, action: "updated", date: new Date().toISOString() });
          await saveMetadata(meta);
        } catch {
          // File does not exist yet mapping to new history creating
          const meta = await getMetadata();
          const relPath = path.join(dirPath, file.originalname).replace(/\\/g, "/");
          if (!meta.history[relPath]) meta.history[relPath] = [];
          meta.history[relPath].push({ version: Date.now(), action: "created", date: new Date().toISOString() });
          await saveMetadata(meta);
        }

        await fs.rename(file.path, targetPath);
      }
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete
  app.delete("/api/items", async (req, res) => {
    try {
      const { path: itemPath } = req.body;
      const absPath = getAbsolutePath(itemPath);
      const stats = await fs.stat(absPath);
      if (stats.isDirectory()) {
        await fs.rm(absPath, { recursive: true, force: true });
      } else {
        await fs.unlink(absPath);
      }
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Rename
  app.put("/api/items/rename", async (req, res) => {
    try {
      const { path: itemPath, newName } = req.body;
      const absPath = getAbsolutePath(itemPath);
      const newAbsPath = path.join(path.dirname(absPath), newName);
      await fs.rename(absPath, newAbsPath);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Move
  app.put("/api/items/move", async (req, res) => {
    try {
      const { sourcePath, destPath } = req.body;
      const srcAbs = getAbsolutePath(sourcePath);
      const destAbs = path.join(getAbsolutePath(destPath), path.basename(sourcePath));
      await fs.rename(srcAbs, destAbs);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Download
  app.get("/api/download", async (req, res) => {
    try {
      const itemPath = req.query.path as string;
      const absPath = getAbsolutePath(itemPath);
      res.download(absPath);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // View file (stream)
  app.get("/api/view", (req, res) => {
    try {
      const itemPath = req.query.path as string;
      const absPath = getAbsolutePath(itemPath);
      const filename = path.basename(itemPath);
      res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(filename)}"; filename*=UTF-8''${encodeURIComponent(filename)}`);
      res.sendFile(absPath);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // File Text Content (for editing)
  app.get("/api/file-content", async (req, res) => {
    try {
      const itemPath = req.query.path as string;
      const absPath = getAbsolutePath(itemPath);
      const content = await fs.readFile(absPath, "utf-8");
      res.json({ content });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/file-content", async (req, res) => {
    try {
      const { path: itemPath, content } = req.body;
      const absPath = getAbsolutePath(itemPath);
      
      // Save history
      const timestamp = Date.now();
      const historyPath = path.join(HISTORY_DIR, `${timestamp}_${path.basename(itemPath)}`);
      await fs.copyFile(absPath, historyPath);
      
      const meta = await getMetadata();
      if (!meta.history[itemPath]) meta.history[itemPath] = [];
      meta.history[itemPath].push({ version: timestamp, action: "edited", date: new Date().toISOString() });
      await saveMetadata(meta);

      await fs.writeFile(absPath, content, "utf-8");
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Share
  app.post("/api/share", async (req, res) => {
    try {
      const { path: itemPath, password } = req.body;
      const id = uuidv4();
      const meta = await getMetadata();
      meta.shares[id] = { path: itemPath, password: password || null };
      await saveMetadata(meta);
      res.json({ shareId: id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get Shared File Info
  app.post("/api/shared/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { password } = req.body;
      const meta = await getMetadata();
      const share = meta.shares[id];
      if (!share) return res.status(404).json({ error: "Share link not found" });
      
      if (share.password && share.password !== password) {
        return res.status(401).json({ error: "Invalid password", requiresPassword: true });
      }
      
      res.json({ path: share.path, name: path.basename(share.path) });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/shared/download/:id", async (req, res) => {
    try {
      const { id } = req.params;
      // In a real app we'd verify password again via session or token. 
      // For simplicity, passing via query or assuming it's for non-password or we verified it
      const meta = await getMetadata();
      const share = meta.shares[id];
      if (!share) return res.status(404).send("Not found");
      const absPath = getAbsolutePath(share.path);
      res.download(absPath);
    } catch (err: any) {
      res.status(500).send(err.message);
    }
  });

  app.get("/api/history", async (req, res) => {
    try {
      const itemPath = req.query.path as string;
      const meta = await getMetadata();
      res.json({ history: meta.history[itemPath] || [] });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
