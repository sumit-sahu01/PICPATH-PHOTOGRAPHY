import { User, Session } from "../models/index.js";
import { fail, verifyAccess } from "../utils/session.js";
export async function protect(req, res, next) {
  const { sub, sid, v } = verifyAccess(req.cookies.access);
  if (
    !(await Session.exists({
      _id: sid,
      owner: sub,
      expires: { $gt: new Date() },
    }))
  )
    fail(401, "Session expired");
  req.user = await User.findOne({ _id: sub, version: v });
  if (!req.user) fail(401, "Session expired");
  next();
}
