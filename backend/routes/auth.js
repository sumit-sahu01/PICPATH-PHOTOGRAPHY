import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import { protect } from "../middleware/protect.js";
import {
  issue,
  verifyRefresh,
  digest,
  clear,
  payload,
  fail,
} from "../utils/session.js";
import { z } from "zod";
import { User, Session, empty, profile } from "../models/index.js";
const password = z
  .string()
  .min(10)
  .refine((s) => Buffer.byteLength(s) <= 72 && !!s.trim());
const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password,
});
const limiter = rateLimit({
  windowMs: 600000,
  limit: 30,
  message: { error: "Too many attempts. Try again later." },
});
export const auth = Router();
auth.post(["/auth/signup", "/auth/login"], limiter, async (req, res) => {
  const signup = req.path.endsWith("signup");
  const { email, password: pass } = credentials.parse(req.body);
  let user;
  if (signup) {
    const name = profile.shape.name.parse(req.body.name);
    if (pass !== req.body.confirmPassword) fail(400, "Passwords do not match");
    user = await User.create({
      email,
      hash: await bcrypt.hash(pass, 12),
      state: empty(name, email),
    });
    res.status(201);
  } else {
    user = await User.findOne({ email }).select("+hash");
    if (!user || !(await bcrypt.compare(pass, user.hash)))
      fail(401, "Incorrect email or password");
  }
  await issue(
    res,
    user,
    new Session({ owner: user.id, version: user.version }),
  );
});
auth.post("/auth/refresh", async (req, res) => {
  const t = req.cookies.refresh,
    { sub, sid, v } = verifyRefresh(t);
  const u = await User.findOne({ _id: sub, version: v });
  if (!u) fail(401, "Session expired");
  await issue(res, u, { id: sid }, t);
});
auth.post("/auth/logout", async (req, res) => {
  if (req.cookies.refresh)
    await Session.deleteOne({ digest: digest(req.cookies.refresh) });
  clear(res);
  res.json({ ok: true });
});
auth.get(
  "/auth/session",
  (req, res, next) => (req.cookies.refresh ? next() : res.json(null)),
  protect,
  (req, res) => res.json(payload(req.user)),
);
auth.get("/auth/me", protect, (req, res) => res.json(payload(req.user)));
auth.get("/users/profile", protect, (req, res) =>
  res.json(req.user.state.profile),
);
auth.patch("/users/profile", protect, async (req, res) => {
  const patch = profile
    .omit({ avatar: true })
    .partial()
    .strict()
    .parse(req.body);
  const u = await User.findOneAndUpdate(
    { _id: req.user.id, rev: req.user.rev },
    {
      $set: { "state.profile": { ...req.user.state.profile, ...patch } },
      $inc: { rev: 1 },
    },
    { returnDocument: "after" },
  );
  if (!u) fail(409, "Reload and retry");
  res.json(u.state.profile);
});
auth.patch("/users/change-password", limiter, protect, async (req, res) => {
  const u = await User.findById(req.user.id).select("+hash");
  if (
    !(await bcrypt.compare(password.parse(req.body?.currentPassword), u.hash))
  )
    fail(403, "Incorrect current password");
  const hash = await bcrypt.hash(password.parse(req.body.password), 12);
  if (
    !(
      await User.updateOne(
        { _id: u.id, hash: u.hash },
        { hash, $inc: { version: 1 } },
      )
    ).matchedCount
  )
    fail(409, "Retry");
  await Session.deleteMany({ owner: u.id, version: u.version });
  clear(res);
  res.json({ ok: true });
});
