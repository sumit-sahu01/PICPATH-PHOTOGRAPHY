import { Session } from "../models/index.js";
import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";
const {
  JWT_ACCESS_SECRET: A,
  JWT_REFRESH_SECRET: R,
  ACCESS_TOKEN_EXPIRY = "15m",
  REFRESH_TOKEN_EXPIRY = "7d",
} = process.env;
if (!A || !R || A === R || Math.min(A.length, R.length) < 32)
  throw Error("Configure distinct secrets");
export const fail = (status, message) => {
  throw Object.assign(new Error(message), { publicStatus: status });
};
export const digest = (t) => createHash("sha256").update(t).digest("hex");
const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api",
};
function verify(token, key) {
  try {
    return jwt.verify(token, key, { algorithms: ["HS256"] });
  } catch {
    fail(401, "Please sign in again");
  }
}
export const clear = (res) => {
  for (const k of ["access", "refresh"]) res.clearCookie(k, options);
};
export const payload = (u) => ({
  state: u.state,
  rev: u.rev,
  email: u.email,
  id: u.id,
});
export async function issue(res, user, session, old) {
  const claims = { sub: user.id, sid: session.id, v: user.version };
  const access = jwt.sign(claims, A, { expiresIn: ACCESS_TOKEN_EXPIRY });
  const refresh = jwt.sign(claims, R, {
    expiresIn: REFRESH_TOKEN_EXPIRY,
    jwtid: randomUUID(),
  });
  const expires = new Date(jwt.decode(refresh).exp * 1000);
  const changes = { digest: digest(refresh), expires };
  if (old) {
    if (
      !(
        await Session.updateOne(
          { _id: session.id, digest: digest(old) },
          changes,
        )
      ).matchedCount
    )
      fail(401, "Session expired");
  } else await Object.assign(session, changes).save();
  res
    .cookie("access", access, {
      ...options,
      expires: new Date(jwt.decode(access).exp * 1000),
    })
    .cookie("refresh", refresh, { ...options, expires })
    .json(payload(user));
}
export const verifyAccess = (token) => verify(token, A);
export const verifyRefresh = (token) => verify(token, R);
