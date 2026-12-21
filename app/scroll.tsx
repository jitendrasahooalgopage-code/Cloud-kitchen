import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export interface Stage {
  stage: RefObject<HTMLElement | null>;
  progress: RefObject<number>;
}
export function ScrollAnimationController({
  stage,
  progress,
  jump,
  set,
}: Stage & {
  jump: RefObject<(id: number) => void>;
  set: (step: number) => void;
}) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let prev = -1;
      const state = { p: 0 };
      const anim = gsap.to(state, {
        p: 4.999,
        ease: "none",
        onUpdate() {
          const p = (progress.current = state.p),
            i = Math.floor(p),
            t = p - i;
          const next =
            p < 0.055 ? -1 : i * 3 + (t < 0.41 ? 0 : t < 0.77 ? 1 : 2);
          if (next !== prev) {
            prev = next;
            set(next);
          }
        },
        scrollTrigger: {
          trigger: stage.current,
          start: "top top",
          end: () => "+=" + innerHeight * 10,
          pin: true,
          scrub: 0.32,
          invalidateOnRefresh: true,
        },
      });
      const st = anim.scrollTrigger!;
      let playback: gsap.core.Tween | undefined;
      const stop = () => playback?.kill();
      const events = ["wheel", "touchstart", "pointerdown", "keydown"];
      events.forEach((event) =>
        window.addEventListener(event, stop, { passive: true }),
      );
      jump.current = (i) => {
        stop();
        const position = { p: i + 0.09 };
        const seek = () => {
          window.scrollTo({
            top: st.start + ((st.end - st.start) * position.p) / 4.999,
            behavior: "instant",
          });
          ScrollTrigger.update();
          st.getTween()?.progress(1);
        };
        seek();
        playback = gsap.to(position, {
          p: i + 0.88,
          duration: 5,
          ease: "sine.inOut",
          onUpdate: seek,
        });
      };
      return () => {
        stop();
        events.forEach((event) => window.removeEventListener(event, stop));
      };
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      jump.current = (i) => {
        set(i * 3 + 2);
        window.scrollTo(0, 0);
      };
    });
    return () => mm.revert();
  }, [stage, progress, jump, set]);
  return null;
}
