import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  X,
  Plus,
  Minus,
  Trash2,
  Check,
  Star,
  Flame,
  Timer,
  Leaf,
  ChefHat,
  Play,
  ArrowRight,
  Truck,
} from "lucide-react";
import Image from "next/image";
import { dishes, type Dish } from "./data";
import { assetPath } from "../asset-path";
type Panel = number | "" | "cart" | "checkout" | "done";
interface Store {
  items: number[];
  view: Panel;
  panel: (view: Panel) => void;
  add: (id: number, n?: number) => void;
  clear: () => void;
  message: string;
  notify: (s: string) => void;
}
export const useShop = create<Store>()(
  persist(
    (set) => ({
      items: dishes.map(() => 0),
      view: "",
      panel: (view) => set({ view }),
      message: "",
      notify: (message) => set({ message }),
      add: (id, n = 1) =>
        set((s) => ({
          items: s.items.map((v, i) => (i === id ? Math.max(0, v + n) : v)),
          message: s.view === "cart" ? "" : dishes[id].name + " added to cart",
        })),
      clear: () => set({ items: dishes.map(() => 0), view: "done" }),
    }),
    {
      name: "flame-fork-v1",
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
function Picture({ id }: { id: number }) {
  return (
    <Image
      className={id === 7 ? "mint" : undefined}
      src={assetPath(`/${id}.webp`)}
      alt={dishes[id].name}
      width={480}
      height={480}
      unoptimized
    />
  );
}
function Info({ dish: d }: { dish: Dish }) {
  return (
    <>
      <div className="meta">
        <span style={{ color: d.veg ? "#93de85" : "#ff9e77" }}>
          ● {d.veg ? "Veg" : "Non-veg"}
        </span>
        <span>
          <Flame size={15} />
          {["Mild", "Light", "Medium", "Hot"][d.heat]}
        </span>
        <span>
          <Star size={14} />
          {d.rating} (mock)
        </span>
      </div>
      <h3>{d.name}</h3>
      <p>{d.description}</p>
    </>
  );
}
type PlayDish = (id: number) => void;
function Card({ dish: d, play }: { dish: Dish; play: PlayDish }) {
  const { panel, add } = useShop();
  return (
    <article className="dish">
      <div className="dish-label">
        {d.category}
        {d.id < 5 && (
          <button
            onClick={() => play(d.id)}
            aria-label={"Watch preparation of " + d.name}
          >
            <Play size={14} fill="currentColor" /> Watch
          </button>
        )}
      </div>
      <button className="details" onClick={() => panel(d.id)}>
        <Picture id={d.id} />
        <Info dish={d} />
      </button>
      <div className="row">
        <strong>₹{d.price}</strong>
        <button className="outline" onClick={() => add(d.id)}>
          Add to cart <Plus size={16} />
        </button>
      </div>
    </article>
  );
}
const pairings = [
  [6, 7],
  [3, 4],
  [1, 6],
  [0, 5],
];
function Pairing() {
  const [index, select] = useState(0);
  const [main, side] = pairings[index].map((id) => dishes[id]);
  const { add, panel } = useShop();
  return (
    <aside className="pairing">
      <div className="duo" aria-hidden key={index}>
        <Picture id={main.id} />
        <Picture id={side.id} />
      </div>
      <div>
        <div className="tag">Kitchen pairings</div>
        <h3 aria-live="polite">
          {main.name} <em>+</em> {side.name}
        </h3>
        <button
          className="primary"
          onClick={() => {
            add(main.id);
            add(side.id);
            panel("cart");
          }}
        >
          Add both · ₹{main.price + side.price} <Plus size={16} />
        </button>
        <button
          className="next-pair"
          onClick={() => select((index + 1) % pairings.length)}
        >
          Next pairing <ArrowRight size={16} />
        </button>
      </div>
    </aside>
  );
}
function Quantity({
  qty,
  change,
}: {
  qty: number;
  change: (n: number) => void;
}) {
  return (
    <div className="qty">
      <button aria-label="Decrease" onClick={() => change(-1)}>
        <Minus />
      </button>
      {qty}
      <button aria-label="Increase" onClick={() => change(1)}>
        <Plus />
      </button>
    </div>
  );
}
function Modal({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      aria-label="Order details"
      ref={dialog}
      onCancel={() => useShop.getState().panel("")}
      onClick={(e) => {
        if (e.target === dialog.current) useShop.getState().panel("");
      }}
    >
      <div className="inner">
        <button
          className="close"
          aria-label="Close"
          onClick={() => useShop.getState().panel("")}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Order({ play }: { play: (id: number) => void }) {
  const { view, panel, items, clear, add } = useShop();
  const [qty, change] = useState(1),
    [order, set] = useState("");
  const total = items.reduce((sum, n, i) => sum + n * dishes[i].price, 0),
    fee = total >= 699 ? 0 : 49;
  if (typeof view === "number") {
    const d = dishes[view];
    return (
      <>
        <Picture id={view} />
        <Info dish={d} />
        <div className="row">
          <Quantity qty={qty} change={(n) => change(Math.max(1, qty + n))} />
          <b>₹{qty * d.price}</b>
        </div>
        <button
          className="primary"
          onClick={() => {
            add(view, qty);
            panel("cart");
          }}
        >
          Add to cart
        </button>
        {view < 5 && (
          <button className="outline" onClick={() => play(view)}>
            <Play size={16} />
            Watch preparation
          </button>
        )}
      </>
    );
  }
  if (view === "done")
    return (
      <>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <Check color="#ff6b00" size={68} />
        </motion.div>
        <h3>Demo complete</h3>
        <p>
          Demo reference {order}. No real order was placed or payment taken.
        </p>
        <button className="primary" onClick={() => panel("")}>
          Done
        </button>
      </>
    );
  const checkout = view === "checkout";
  return (
    <>
      <h3>{checkout ? "Demo checkout" : "Your cart"}</h3>
      {!total ? (
        <>
          <p>Your cart is empty.</p>
          <a className="primary" href="#menu" onClick={() => panel("")}>
            Explore menu
          </a>
        </>
      ) : (
        <>
          {dishes
            .filter((d) => items[d.id])
            .map(({ id, name, price }) => (
              <div className="row line" key={id}>
                <Picture id={id} />
                <div className="line-name">
                  {name} × {items[id]}
                  {!checkout && (
                    <Quantity qty={items[id]} change={(n) => add(id, n)} />
                  )}
                </div>
                ₹{price * items[id]}
                {!checkout && (
                  <button
                    aria-label={"Remove " + name}
                    onClick={() => add(id, -items[id])}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          <div className="delivery">
            <Truck size={18} />{" "}
            {fee
              ? `₹${699 - total} more for free demo delivery`
              : "Free demo delivery unlocked"}
            <progress
              max={699}
              value={Math.min(total, 699)}
              aria-label="Free delivery progress"
            />
          </div>
          <div className="row">
            Subtotal <b>₹{total}</b>
          </div>
          <div className="row">
            Demo delivery <b>₹{fee}</b>
          </div>
          <div className="row">
            Total <strong>₹{total + fee}</strong>
          </div>
          {checkout ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                set("FF-" + Date.now().toString().slice(-6));
                clear();
              }}
            >
              <label>
                Name
                <input required pattern=".*\S.*" autoComplete="name" />
              </label>
              <label>
                Phone
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  placeholder="10 digits"
                />
              </label>
              <label>
                Delivery address
                <input required pattern=".*\S.{4,}" minLength={6} />
              </label>
              <label>
                Delivery instructions
                <textarea />
              </label>
              <label>
                Payment method (demo)
                <select>
                  <option>Cash on delivery</option>
                  <option>UPI</option>
                  <option>Card</option>
                </select>
              </label>
              <button className="primary">Place Order · Demo</button>
              <button type="button" onClick={() => panel("cart")}>
                Return to cart
              </button>
            </form>
          ) : (
            <button className="primary" onClick={() => panel("checkout")}>
              Demo checkout →
            </button>
          )}
        </>
      )}
    </>
  );
}
function Menu({ play }: { play: PlayDish }) {
  const [q, search] = useState(""),
    [cat, filter] = useState("All"),
    [veg, diet] = useState("All diets"),
    [sort, by] = useState(0);
  const results = dishes
    .filter(
      (d) =>
        (cat === "All" || cat === d.category) &&
        (veg === "All diets" || d.veg === (veg === "Veg")) &&
        (d.name + " " + d.category + " " + d.description)
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => sort * (a.price - b.price));
  return (
    <section id="menu" className="block">
      <h2>Full menu</h2>
      <div className="filters">
        <input
          type="search"
          placeholder="Search dishes"
          aria-label="Search dishes"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Diet" onChange={(e) => diet(e.target.value)}>
          <option>All diets</option>
          <option>Veg</option>
          <option>Non-veg</option>
        </select>
        <select aria-label="Sort prices" onChange={(e) => by(+e.target.value)}>
          <option value="0">Featured</option>
          <option value="1">Price ↑</option>
          <option value="-1">Price ↓</option>
        </select>
      </div>
      <div className="chips">
        {["All", ...new Set(dishes.map((d) => d.category))].map((c) => (
          <button key={c} aria-pressed={cat === c} onClick={() => filter(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="cards">
        {results.map((d) => (
          <Card key={d.id} dish={d} play={play} />
        ))}
        {results.length === dishes.length && <Pairing />}
        {!results.length && <p>No matches. Try another filter.</p>}
      </div>
    </section>
  );
}
export function Storefront({ play }: { play: (id: number) => void }) {
  const { view, message, notify, panel } = useShop();
  const [saved, save] = useState(false);
  useEffect(() => {
    useShop.persist.rehydrate();
  }, []);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => notify(""), 2400);
      return () => clearTimeout(timer);
    }
  }, [message, notify]);
  return (
    <>
      <section className="block">
        <div className="tag">House favourites</div>
        <h2>Popular dishes</h2>
        <div className="cards">
          {dishes.slice(0, 3).map((d) => (
            <Card key={d.id} dish={d} play={play} />
          ))}
        </div>
      </section>
      <Menu play={play} />
      <section className="block split" id="offers">
        <div>
          <div className="tag">Special offers</div>
          <h2>Make it a feast</h2>
          <p>
            Smash Feast with fries and cola for ₹499. Free demo delivery on all
            carts from ₹699.
          </p>
          <button className="primary" onClick={() => panel(8)}>
            View combo ↗
          </button>
        </div>
        <Picture id={8} />
      </section>
      <section className="block">
        <h2>Why Flame & Fork?</h2>
        <div className="cards">
          {[
            <Leaf key="leaf" />,
            <ChefHat key="chef" />,
            <Timer key="timer" />,
          ].map((icon, i) => (
            <article key={i}>
              {icon}
              <h3>{["Fresh produce", "House sauces", "Made to order"][i]}</h3>
              <p>
                {
                  [
                    "Herbs picked and greens washed every morning.",
                    "From chilli glaze to mint mayo, mixed in small batches.",
                    "We start cooking when your ticket hits the kitchen.",
                  ][i]
                }
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="block split" id="ourstory">
        <Picture id={2} />
        <div>
          <div className="tag">Our story</div>
          <h2>One Mumbai kitchen</h2>
          <p>
            We started with a tiny griddle and a family biryani pot. Today, five
            cooks share the same counter, trading recipes and tasting each
            other’s specials before the first delivery goes out.
          </p>
        </div>
      </section>
      <section className="block">
        <div className="tag">Sample reviews</div>
        <h2>Kitchen love</h2>
        <div className="cards">
          {[
            "The burger had those crispy edges I always look for. — Tara",
            "I could smell the saffron before I opened the lid. — Kabir",
            "Save room for that chocolate centre. — Mira",
          ].map((r) => (
            <article key={r}>{r}</article>
          ))}
        </div>
      </section>
      <section className="block">
        <div className="tag">From our kitchen</div>
        <h2>Kitchen newsletter</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(true);
          }}
        >
          <input
            required
            type="email"
            placeholder="Your email"
            aria-label="Newsletter email"
          />
          <button className="primary">Subscribe</button>
          <p role="status">
            {saved
              ? "Demo signup complete. No email was sent."
              : "Demo signup for new dishes and offers."}
          </p>
        </form>
      </section>
      {view !== "" && (
        <Modal>
          <Order play={play} />
        </Modal>
      )}
      {message && view === "" && (
        <button className="toast" role="status" onClick={() => panel("cart")}>
          {message} · View →
        </button>
      )}
    </>
  );
}
