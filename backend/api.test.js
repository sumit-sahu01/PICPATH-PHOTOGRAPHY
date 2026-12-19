import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { User } from "./models/index.js";
process.env.UPLOAD_DIR = "backend/uploads/test";
process.env.ACCESS_TOKEN_EXPIRY = "5s";
const { app } = await import("./app.js");
const uri = process.env.TEST_URI;
assert.equal(new URL(uri).pathname, "/picpath_test");
const a = request.agent(app),
  b = request.agent(app);
const password = randomUUID(),
  fields = {
    name: "Test",
    email: randomUUID() + "@example.com",
    password,
    confirmPassword: password,
  };
const send = (client, path, body = {}, method = "post") =>
  client[method]("/api/" + path)
    .set("X-PicPath", "1")
    .send(body);
let user, other, photo, refresh;
before(async () => {
  await mongoose.connect(uri);
  await User.init();
});
after(async () => {
  await mongoose.disconnect();
});
test("health", () => request(app).get("/api/health").expect(200));
test("private routes", () => a.get("/api/workspace").expect(401));
test("csrf", () => a.post("/api/auth/signup").send(fields).expect(403));
for (const [key, value] of Object.entries({
  email: "bad",
  password: "weak",
  confirmPassword: "bad",
  name: " ",
}))
  test("reject " + key, () =>
    send(a, "auth/signup", { ...fields, [key]: value }).expect(400),
  );
test("signup", async () => {
  const r = await send(a, "auth/signup", fields).expect(201);
  user = r.body;
  assert(!JSON.stringify(user).includes(password));
  assert(r.headers["set-cookie"].every((c) => c.includes("HttpOnly")));
});
test("duplicate", () =>
  send(a, "auth/signup", {
    ...fields,
    email: fields.email.toUpperCase(),
  }).expect(409));
test("wrong password", () =>
  send(a, "auth/login", { ...fields, password: randomUUID() }).expect(401));
test("unknown email", () =>
  send(a, "auth/login", {
    ...fields,
    email: randomUUID() + "@example.com",
  }).expect(401));
test("second account", async () => {
  other = (
    await send(b, "auth/signup", {
      ...fields,
      email: randomUUID() + "@example.com",
    }).expect(201)
  ).body;
});
test("bad upload", () =>
  a
    .post("/api/photos")
    .set("X-PicPath", "1")
    .attach("photo", Buffer.from("bad"), "x.jpg")
    .expect(400));
test("upload", async () => {
  const bytes = await sharp({
    create: { width: 10, height: 10, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
  photo = (
    await a
      .post("/api/photos")
      .set("X-PicPath", "1")
      .attach("photo", bytes, "x.png")
      .expect(201)
  ).body.src;
  await a.get(photo).expect(200);
});
test("photo isolation", async () => {
  await b.get(photo).expect(404);
  await send(b, photo.slice(5), {}, "delete").expect(404);
  await b.get("/api/photos/bad").expect(400);
});
const put = () => send(a, "workspace", user, "put");
test("save workspace", async () => {
  Object.assign(user.state, {
    gallery: [
      {
        id: randomUUID(),
        src: photo,
        name: "Test",
        collection: "A",
        favorite: false,
      },
    ],
    collections: ["A"],
    favoritePoses: ["pose1"],
    savedLocations: ["jaipur-rajasthan"],
    plans: [
      {
        id: randomUUID(),
        name: "Shoot",
        destination: "Jaipur",
        destinationId: "jaipur-rajasthan",
        state: "Rajasthan",
        country: "India",
        city: "Jaipur",
        date: "2027-01-01",
        category: "Travel",
        notes: "",
        photo: "lake",
        complete: false,
        checklist: [{ text: "Lens", done: false }],
      },
    ],
  });
  user = (await put().expect(200)).body;
  assert.deepEqual((await User.findById(user.id)).state, user.state);
});
test("workspace isolation", async () => {
  await send(b, "workspace", user, "put").expect(403);
  assert.deepEqual((await b.get("/api/workspace")).body.state, other.state);
  await send(b, "workspace", { ...user, id: other.id, rev: 0 }, "put").expect(
    400,
  );
});
test("edit checklist and rename", async () => {
  user.state.plans[0].checklist[0].done = true;
  user.state.collections = ["B"];
  user.state.gallery[0].collection = "B";
  const r = await put().expect(200);
  await put().expect(409);
  user = r.body;
});
test("remove favourites and read back saved edits", async () => {
  user.state.favoritePoses = [];
  user.state.savedLocations = [];
  user = (await put().expect(200)).body;
  const saved = (await a.get("/api/workspace").expect(200)).body.state;
  assert.deepEqual(saved.favoritePoses, []);
  assert.deepEqual(saved.savedLocations, []);
  assert.deepEqual(saved.collections, ["B"]);
  assert.equal(saved.plans[0].checklist[0].done, true);
});
test("delete and unlink", async () => {
  Object.assign(user.state, { collections: [], gallery: [], plans: [] });
  await put().expect(200);
  const saved = (await a.get("/api/workspace").expect(200)).body.state;
  assert.deepEqual(saved.plans, []);
  assert.deepEqual(saved.collections, []);
  await a.get(photo).expect(404);
});
test("profile", async () => {
  await send(a, "users/profile", { name: "Changed" }, "patch").expect(200);
  assert.equal((await a.get("/api/users/profile")).body.name, "Changed");
});
test("login", async () => {
  const r = await send(a, "auth/login", fields).expect(200);
  refresh = r.headers["set-cookie"][1].split(";")[0];
});
test("expiry and rotation", async () => {
  await new Promise((r) => setTimeout(r, 5500));
  await a.get("/api/auth/me").expect(401);
  await send(a, "auth/refresh").expect(200);
  await send(request(app), "auth/refresh").set("Cookie", refresh).expect(401);
});
test("password change", async () => {
  await send(
    a,
    "users/change-password",
    { currentPassword: randomUUID(), password },
    "patch",
  ).expect(403);
  fields.password = randomUUID();
  await send(
    a,
    "users/change-password",
    { currentPassword: password, password: fields.password },
    "patch",
  ).expect(200);
  await a.get("/api/auth/me").expect(401);
  await send(a, "auth/login", fields).expect(200);
});
test("logout", async () => {
  await send(a, "auth/logout").expect(200);
  await a.get("/api/auth/me").expect(401);
});
test("disconnected health", async () => {
  await mongoose.disconnect();
  await a.get("/api/health").expect(503);
});
