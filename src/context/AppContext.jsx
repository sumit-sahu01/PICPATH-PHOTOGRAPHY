import React, { useEffect, useRef, useState } from "react";
import { initialState } from "../data/demo";
import { AppContext as Context } from "./store";
export { useApp } from "./store";
import { api, save, migrate, KEY } from "./api";
import { useNavigate } from "react-router-dom";
function guest() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || initialState();
  } catch {
    return initialState();
  }
}
export function AppProvider({ children }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [busy, setBusy] = useState(false);
  const account = useRef(null),
    timer = useRef(),
    pending = useRef([]),
    saving = useRef(false),
    message = useRef("");
  function show(text) {
    clearTimeout(timer.current);
    setToast(text);
    timer.current = setTimeout(() => setToast(""), 4500);
  }
  function notify(text) {
    if (pending.current.length || saving.current) message.current = text;
    else show(text);
  }
  function enter(user) {
    account.current = user;
    setModal(null);
    setData(user?.state || guest());
  }
  useEffect(() => {
    api("/auth/session")
      .then(enter)
      .catch((e) => {
        enter(null);
        if (e.status !== 401) show("Offline · using guest mode");
      });
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (data) document.documentElement.dataset.theme = data.theme;
  }, [data]);
  async function authenticate(mode, fields) {
    if (saving.current) return show("Wait for saving to finish");
    setBusy(true);
    try {
      let user = await api("/auth/" + mode, "POST", fields);
      if (mode === "logout") user = null;
      if (user)
        try {
          user = (await migrate(user)) || user;
        } catch (e) {
          show("Guest items retained: " + e.message);
        }
      enter(user);
      navigate("/", { replace: true });
    } catch (e) {
      show(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function change(fields) {
    try {
      await api("/users/change-password", "PATCH", fields);
      enter(null);
      navigate("/");
      show("Password changed. Sign in again when ready.");
    } catch (e) {
      show(e.message);
    }
  }
  function update(fn) {
    if (busy) return;
    pending.current.push(fn);
    if (saving.current) return;
    saving.current = true;
    queueMicrotask(async () => {
      let next = account.current?.state || guest();
      try {
        while (pending.current.length) {
          for (const op of pending.current.splice(0))
            next = typeof op === "function" ? op(next) : { ...next, ...op };
          if (account.current) {
            setToast("Saving…");
            account.current = await save(account.current, next);
            next = account.current.state;
          } else localStorage.setItem(KEY, JSON.stringify(next));
          setData(next);
        }
        show(message.current);
      } catch (e) {
        pending.current = [];
        if (e.status === 401) enter(null);
        show("Not saved. " + e.message);
      } finally {
        message.current = "";
        saving.current = false;
      }
    });
  }
  if (!data) return <div role="status">Opening PicPath…</div>;
  const log = (text, detail, photo) =>
    update((d) => ({
      ...d,
      activity: [
        { id: crypto.randomUUID(), text, detail, photo, time: Date.now() },
        ...d.activity,
      ].slice(0, 40),
    }));
  const exploreLocation = (id) =>
    update((d) => ({
      ...d,
      recentLocations: [
        id,
        ...(d.recentLocations || []).filter((x) => x !== id),
      ].slice(0, 8),
    }));
  const toggle = (key, id, label, photo) => {
    const adding = !data[key].includes(id);
    update((d) => ({
      ...d,
      [key]: adding
        ? [...new Set([...d[key], id])]
        : d[key].filter((x) => x !== id),
    }));
    if (adding && label) log("Added to favourites", label, photo);
    notify(adding ? "Saved to favourites" : "Removed from favourites");
  };
  return (
    <Context.Provider
      value={{
        data,
        update,
        modal,
        setModal,
        notify,
        log,
        toggle,
        authenticate,
        busy,
        change,
        registered: !!account.current,
        exploreLocation,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </Context.Provider>
  );
}
export function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (file?.size > 10485760) return reject(Error("Maximum size is 10 MB"));
    if (
      !file ||
      typeof file.type !== "string" ||
      !file.type.startsWith("image/")
    )
      return reject(new Error("Choose a valid image file."));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not open image."));
      img.onload = () => {
        if (!img.naturalWidth || !img.naturalHeight)
          return reject(new Error("Could not open image."));
        const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Could not process this image."));
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      if (typeof reader.result !== "string")
        return reject(new Error("Could not read image."));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
