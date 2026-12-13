"use client";
import { useState } from "react";
import { AudioLines, Plus } from "lucide-react";
const seed = [
  320, 480, 170, 580, 420, 640, 390, 620, 770, 590, 820, 710, 990, 870,
].map((amount, i) => ({
  amount,
  name: ["Studio", "Basic", "Pro"][i % 3],
  day: 13 - i,
}));
export default function Pulse({ useData }) {
  const [sales, set] = useData(seed);
  const [days, range] = useState(14);
  const [open, toggle] = useState(false);
  const rows = sales.filter((s) => s.day < days);
  const sum = (r) => r.reduce((a, b) => a + b.amount, 0);
  const values = Array.from({ length: days }, (_, i) =>
    sum(rows.filter((r) => r.day === days - 1 - i)),
  );
  return (
    <section className="demo pulse">
      <header>
        <AudioLines /> Pulse <small> / Overview</small>
        <button onClick={() => toggle(!open)}>
          {open ? (
            "Cancel"
          ) : (
            <>
              <Plus size={16} /> Sale
            </>
          )}
        </button>
      </header>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            let f = new FormData(e.currentTarget);
            set([
              ...sales,
              { name: f.get("plan"), amount: Number(f.get("amount")), day: 0 },
            ]);
            toggle(false);
          }}
        >
          <select name="plan" aria-label="Plan">
            <option>Pro</option>
            <option>Studio</option>
            <option>Basic</option>
          </select>
          <input
            aria-label="Sale amount in dollars"
            name="amount"
            type="number"
            placeholder="USD"
            min="1"
            max="999999"
            required
          />
          <button>Record</button>
        </form>
      )}
      <div className="metrics">
        <div>
          Revenue<strong>${sum(rows).toLocaleString("en-US")}</strong>
        </div>
        <div>
          Orders<strong>{rows.length}</strong>
        </div>
        <select
          aria-label="Reporting period"
          value={days}
          onChange={(e) => range(+e.target.value)}
        >
          <option value="7">7 days</option>
          <option value="14">14 days</option>
        </select>
      </div>
      <div className="chart">
        {values.map((n, i) => (
          <div
            key={i}
            title={"$" + n}
            style={{ height: (100 * n) / Math.max(...values) + "%" }}
          />
        ))}
      </div>
      <footer>
        <span>{days - 1} days ago</span>Today
      </footer>
      <h3>Sales by plan</h3>
      {["Studio", "Pro", "Basic"].map((p) => (
        <footer key={p}>
          <span>{p}</span>$
          {sum(rows.filter((r) => r.name === p)).toLocaleString("en-US")}
        </footer>
      ))}
    </section>
  );
}
