"use client";
import { useState, useRef, useEffect } from "react";
import Product from "./Product";
const storageKey = "pulse-v1";
function useData(seed) {
  const inBrowser = useRef(false);
  const [data, set] = useState(seed);
  const queue = useRef(Promise.resolve());
  const [status, report] = useState("Loading…");
  useEffect(() => {
    let current = true;
    fetch("/api/state")
      .then(async (res) => {
        if (!res.ok) throw Error();
        inBrowser.current = res.headers.get("X-Demo-Storage") === "browser";
        const saved = inBrowser.current
          ? JSON.parse(localStorage.getItem(storageKey))
          : await res.json();
        if (current) {
          set(saved ?? seed);
          report("");
        }
      })
      .catch(() => {
        if (current) report("Unable to load. Refresh to retry.");
      });
    return () => {
      current = false;
    };
  }, []);
  function update(next) {
    if (status) return;
    set(next);
    queue.current = queue.current
      .then(async () => {
        let res = await fetch("/api/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        if (!res.ok) throw Error();
        if (inBrowser.current)
          localStorage.setItem(storageKey, JSON.stringify(next));
      })
      .catch(() => report("Save failed. Refresh to restore saved data."));
  }
  return [data, update, status];
}
function useSaved(seed) {
  const [data, update, status] = useData(seed);
  useEffect(() => {
    document.querySelector("[role=status]").textContent = status;
  }, [status]);
  return [data, update];
}
export default function Home() {
  return (
    <main>
      <div role="status" />
      <Product useData={useSaved} />
    </main>
  );
}
