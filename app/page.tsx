"use client";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  ShoppingBag,
  Mouse,
  X,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { dishes, labels } from "./data";
import dynamic from "next/dynamic";
import { useShop, Storefront } from "./storefront";
import { ScrollAnimationController } from "./scroll";
import { assetPath } from "../asset-path";
const FoodCanvas = dynamic(() => import("./canvas"), { ssr: false });
const links = ["Home", "Menu", "Our Story", "Offers", "Contact"];
function Brand() {
  return (
    <a className="brand" href="#home">
      FLAME <span>&amp;</span> FORK
    </a>
  );
}
export default function Home() {
  const [open, toggle] = useState(false),
    [step, set] = useState(-1);
  const stage = useRef<HTMLElement>(null),
    progress = useRef(0),
    jump = useRef<(i: number) => void>(() => {});
  const { items, panel, view } = useShop();
  const id = Math.max(0, Math.floor(step / 3)),
    hero = step < 0;
  const play = (i: number) => {
    panel("");
    jump.current(i);
  };
  return (
    <MotionConfig reducedMotion="user">
      <main id="home">
        <header>
          <Brand />
          <nav className={open ? "open" : ""}>
            {links.map((l) => (
              <a
                key={l}
                href={"#" + l.replace(" ", "").toLowerCase()}
                onClick={() => toggle(false)}
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="header-tools">
            <button
              className="cart"
              aria-label="Open cart"
              onClick={() => {
                toggle(false);
                panel("cart");
              }}
            >
              <ShoppingBag size={23} />
              <b>{items.reduce((a, b) => a + b, 0)}</b>
            </button>
            <button
              aria-label="Toggle navigation"
              aria-expanded={open}
              className="mobile"
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </header>
        <section ref={stage} className="stage">
          <ScrollAnimationController {...{ stage, progress, jump, set }} />
          <div className="visual" aria-hidden>
            <div
              className="photo"
              key={id}
              style={{ backgroundImage: `url("${assetPath(`/${id}.webp`)}")` }}
            />
            <FoodCanvas {...{ progress, id, stage }} />
          </div>
          <div className="copy" key={step}>
            {hero ? (
              <>
                <div className="tag">Premium cloud kitchen</div>
                <h1>
                  NOT JUST FOOD.
                  <br />
                  <em>AN EXPERIENCE.</em>
                </h1>
                <p>Freshly crafted. Boldly flavored. Delivered with love.</p>
                <div className="actions">
                  <a className="primary" href="#menu">
                    Explore Menu <ArrowUpRight size={19} />
                  </a>
                  <button className="outline" onClick={() => panel(0)}>
                    Order Now <ShoppingBag size={17} />
                  </button>
                </div>
              </>
            ) : (
              <FoodDetailsOverlay id={id} part={step % 3} />
            )}
          </div>
          <div className="controls">
            <div className="track" aria-hidden>
              {labels.map((name, i) => (
                <i key={name} className={i === id ? "current" : ""} />
              ))}
            </div>
            <button
              className="scroll"
              onClick={() =>
                hero
                  ? play(0)
                  : document.getElementById("menu")?.scrollIntoView()
              }
            >
              <Mouse size={23} />
              {hero ? "Scroll to explore" : "Skip to menu"}
            </button>
            <div className="choices">
              {labels.map((l, i) => (
                <button
                  key={i}
                  aria-label={"Prepare " + l}
                  aria-pressed={id === i}
                  onClick={() => play(i)}
                >
                  <i
                    style={{
                      backgroundImage: `url("${assetPath(`/${i}.webp`)}")`,
                    }}
                  />
                  {l}
                </button>
              ))}
            </div>
            <div className="arrows">
              <button
                aria-label="Previous dish"
                onClick={() => play((id + 4) % 5)}
              >
                <ChevronLeft />
              </button>
              <button aria-label="Next dish" onClick={() => play((id + 1) % 5)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </section>
        {items.some(Boolean) && view === "" && (
          <button className="floating" onClick={() => panel("cart")}>
            <ShoppingBag size={18} /> View cart ·{" "}
            {items.reduce((a, b) => a + b, 0)}
          </button>
        )}
        <Storefront play={play} />
        <footer id="contact">
          <Brand />
          <a href="mailto:hello@flameandfork.example">
            hello@flameandfork.example
          </a>
          <a href="#home">Back to top ↑</a>
        </footer>
      </main>
    </MotionConfig>
  );
}
const stages = [
  ["Stack the layers", "Melt the cheddar"],
  ["Stretch the dough", "Fire the crust"],
  ["Spice the rice", "Lift the lid"],
  ["Toss the penne", "Finish with basil"],
  ["Melt the chocolate", "Add the berries"],
];
function FoodDetailsOverlay({ id, part }: { id: number; part: number }) {
  const d = dishes[id],
    add = useShop((s) => s.add);
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div className="tag">
        0{id + 1} / 05 · {labels[id]}
      </div>
      <h2>{stages[id][part] ?? d.name}</h2>
      <p>{d.description}</p>
      <div className="actions">
        <button className="primary" onClick={() => add(id)}>
          Add to cart · ₹{d.price}
          <ArrowRight size={18} />
        </button>
        <a href="#menu">Menu ↗</a>
      </div>
    </motion.div>
  );
}
