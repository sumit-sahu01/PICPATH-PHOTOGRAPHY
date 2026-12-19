import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookies from "cookie-parser";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ZodError, z } from "zod";
import { auth } from "./routes/auth.js";
import { protect } from "./middleware/protect.js";
import { payload, fail } from "./utils/session.js";
import { Photo } from "./models/index.js";
import { saveWorkspace, dir, refs, remove } from "./controllers/workspace.js";
const origin = process.env.FRONTEND_URL;
await fs.mkdir(dir, { recursive: true });
export const app = express();
app.use(
  helmet(),
  cors({ origin, credentials: true }),
  cookies(),
  (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    res.on("finish", () =>
      console.log(
        JSON.stringify({
          method: req.method,
          status: res.statusCode,
          route: req.route?.path,
        }),
      ),
    );
    if (
      req.method !== "GET" &&
      ((req.headers.origin && req.headers.origin !== origin) ||
        req.get("X-PicPath") !== "1")
    )
      fail(403, "Forbidden");
    next();
  },
  express.json({ limit: "1mb" }),
);
app.get("/api/health", (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ ok });
});
app.use(
  "/api",
  rateLimit({
    limit: 600,
    windowMs: 60000,
    message: { error: "Too many requests" },
  }),
  auth,
  protect,
);
app.get("/api/workspace", (req, res) => res.json(payload(req.user)));
app.put("/api/workspace", saveWorkspace);
const upload = multer({
  limits: {
    files: 1,
    fileSize: Number(process.env.MAX_FILE_SIZE_MB || 10) * 1048576,
    fields: 0,
  },
});
app.post(
  "/api/photos",
  rateLimit({ limit: 20, windowMs: 60000 }),
  upload.single("photo"),
  async (req, res) => {
    const f = req.file;
    if (!f || !["image/jpeg", "image/png", "image/webp"].includes(f.mimetype))
      fail(400, "Use JPEG, PNG or WebP");
    let bytes;
    try {
      const img = sharp(f.buffer, { limitInputPixels: 40000000 });
      if ("image/" + (await img.metadata()).format !== f.mimetype)
        throw Error();
      bytes = await img
        .rotate()
        .resize({
          width: 2400,
          height: 2400,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg()
        .toBuffer();
    } catch {
      fail(400, "Invalid photo");
    }
    const id = randomUUID();
    await fs.writeFile(path.join(dir, id), bytes, { flag: "wx" });
    try {
      await Photo.create({ _id: id, owner: req.user.id, size: bytes.length });
    } catch (e) {
      await fs.rm(path.join(dir, id), { force: true });
      throw e;
    }
    res.status(201).json({ src: "/api/photos/" + id });
  },
);
app.get("/api/photos/:id", async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  if (!(await Photo.exists({ _id: id, owner: req.user.id })))
    fail(404, "Photo not found");
  res.type("jpeg").sendFile(path.join(dir, id));
});
app.delete("/api/photos/:id", async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  if (refs(req.user.state).includes(id))
    fail(409, "Remove photo from workspace first");
  if (!(await Photo.exists({ _id: id, owner: req.user.id })))
    fail(404, "Photo not found");
  await remove(req.user.id, id);
  res.json({ ok: true });
});
app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((e, req, res, next) => {
  const status =
    e.publicStatus ||
    (e.code === 11000
      ? 409
      : e.status === 413 || e.code === "LIMIT_FILE_SIZE"
        ? 413
        : e instanceof ZodError ||
            e instanceof multer.MulterError ||
            e.status === 400
          ? 400
          : 500);
  res.status(status).json({
    error: e.publicStatus
      ? e.message
      : status === 409
        ? "Email already registered"
        : status === 413
          ? "Upload too large"
          : status === 400
            ? "Check your input: " +
              (e.issues?.[0]?.path.join(".") || "invalid request")
            : "Server unavailable",
  });
});
