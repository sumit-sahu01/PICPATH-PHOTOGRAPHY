import mongoose from "mongoose";
import { z } from "zod";
const { Schema, model } = mongoose;
const owner = {
  type: Schema.Types.ObjectId,
  ref: "User",
  required: true,
  index: true,
};
export const User = model(
  "User",
  new Schema(
    {
      email: { type: String, unique: true, required: true },
      hash: { type: String, required: true, select: false },
      version: { type: Number, default: 0 },
      rev: { type: Number, default: 0 },
      state: { type: Schema.Types.Mixed, required: true },
    },
    { timestamps: true },
  ),
);
export const Session = model(
  "Session",
  new Schema(
    {
      owner,
      version: Number,
      digest: String,
      expires: { type: Date, expires: 0 },
    },
    { timestamps: true },
  ),
);
export const Photo = model(
  "Photo",
  new Schema({ _id: String, owner, size: Number }, { timestamps: true }),
);
const str = z.string().max(3000),
  name = z.string().trim().min(1).max(150),
  list = z.array(name).max(1000);
const src = z.string().regex(/^\/api\/photos\/[a-f0-9-]{36}$/);
export const profile = z.object({
  name,
  username: name,
  title: str,
  bio: str,
  location: str,
  avatar: src.or(z.literal("")).nullish(),
  avatarId: str.nullish(),
  interests: list,
});
const plan = z.object({
  id: z.uuid(),
  name,
  destination: name,
  destinationId: name,
  state: str,
  city: str,
  country: str,
  category: str,
  date: name,
  notes: str,
  complete: z.boolean(),
  photo: str,
  checklist: z.array(z.object({ text: name, done: z.boolean() })).max(200),
});
export const workspace = z.object({
  profile,
  theme: z.enum(["light", "dark"]),
  savedLocations: list,
  recentLocations: list,
  favoritePoses: list,
  savedIdeas: list,
  favorites: list,
  collections: list,
  gallery: z.array(
    z.object({
      id: z.uuid(),
      name,
      collection: str,
      src,
      favorite: z.boolean(),
    }),
  ),
  plans: z.array(plan),
  activity: z
    .array(
      z.object({
        id: z.uuid(),
        text: str,
        detail: str.optional(),
        photo: str.optional(),
        time: z.number(),
      }),
    )
    .max(40),
  settings: z.object({ notifications: z.boolean(), private: z.boolean() }),
});
export function empty(name, email) {
  return {
    profile: {
      name,
      username: email.split("@")[0],
      title: "Photography Enthusiast",
      location: "Jaipur",
      bio: "",
      avatar: "",
      interests: [],
    },
    theme: "light",
    savedLocations: [],
    recentLocations: [],
    favoritePoses: [],
    savedIdeas: [],
    favorites: [],
    gallery: [],
    collections: [],
    plans: [],
    activity: [],
    settings: { notifications: true, private: true },
  };
}
