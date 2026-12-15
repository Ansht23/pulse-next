"use client";
import { useState, useRef, useEffect } from "react";
import Product from "./Product";
const storageKey = "pulse-v1";
function useData(seed, notify) {
  const [data, set] = useState(seed);
  const local = useRef(false),
    pending = useRef(null),
    writing = useRef(false);
  useEffect(() => {
    let active = true;
    fetch("/api/state")
      .then(async (res) => {
        if (!res.ok) throw Error();
        local.current = res.headers.get("X-Demo-Storage") === "browser";
        const saved = local.current
          ? JSON.parse(localStorage.getItem(storageKey))
          : await res.json();
        if (active) {
          set(saved ?? seed);
          notify({ message: "" });
        }
      })
      .catch(() => {
        if (active)
          notify({
            message: "Unable to load.",
            blocked: true,
            retry: () => location.reload(),
          });
      });
    const guard = (e) => {
      if (pending.current !== null) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => {
      active = false;
      window.removeEventListener("beforeunload", guard);
    };
  }, []);
  async function flush() {
    if (writing.current) return;
    writing.current = true;
    notify({ message: "Saving…" });
    try {
      while (pending.current !== null) {
        const snapshot = pending.current;
        const body = JSON.stringify(snapshot);
        const res = await fetch("/api/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
        });
        if (!res.ok) throw Error();
        if (local.current) localStorage.setItem(storageKey, body);
        if (pending.current === snapshot) pending.current = null;
      }
      notify({ message: "Saved" });
    } catch {
      notify({
        message: "Changes unsaved. Retry before leaving.",
        retry: flush,
      });
    } finally {
      writing.current = false;
    }
  }
  return [
    data,
    (next) => {
      set(next);
      pending.current = next;
      void flush();
    },
  ];
}
export default function Home() {
  const [status, notify] = useState({ message: "Loading…", blocked: true });
  return (
    <main>
      <div role="status">
        {status.message}{" "}
        {status.retry && <button onClick={status.retry}>Retry</button>}
      </div>
      <div inert={!!status.blocked} aria-busy={!!status.blocked}>
        <Product useData={(seed) => useData(seed, notify)} />
      </div>
    </main>
  );
}
