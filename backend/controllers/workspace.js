import { User, Photo, workspace } from "../models/index.js";
import { fail, payload } from "../utils/session.js";
import { z } from "zod";
import fs from "node:fs/promises";
import path from "node:path";
export const dir = path.resolve(process.env.UPLOAD_DIR || "backend/uploads");
export const refs = (s) => [
  ...new Set(
    [...s.gallery.map((p) => p.src), s.profile.avatar]
      .filter(Boolean)
      .map((x) => x.split("/").pop()),
  ),
];
export async function remove(owner, id) {
  if (await Photo.findOneAndDelete({ _id: id, owner }))
    await fs.rm(path.join(dir, id), { force: true });
}
export async function saveWorkspace(req, res) {
  const { id, rev, state } = z
    .object({ id: z.string(), rev: z.int(), state: workspace })
    .parse(req.body);
  if (id !== req.user.id) fail(403, "Account changed");
  const ids = refs(state);
  if (
    (await Photo.countDocuments({ owner: id, _id: { $in: ids } })) !==
    ids.length
  )
    fail(400, "Unknown photo");
  const user = await User.findOneAndUpdate(
    { _id: id, rev, version: req.user.version },
    { $set: { state }, $inc: { rev: 1 } },
    { returnDocument: "after" },
  );
  if (!user) fail(409, "Workspace changed. Reload to continue.");
  for (const old of refs(req.user.state))
    if (!ids.includes(old))
      await remove(id, old).catch(() => console.error("Photo cleanup failed"));
  res.json(payload(user));
}
