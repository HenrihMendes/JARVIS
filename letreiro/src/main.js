import "@fontsource/anton/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const WA = "5566996164419";

if (!reduced) document.documentElement.classList.add("js-anim");

/* ---------- rolagem suave ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const el = id.length > 1 && $(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -70, duration: 1.3 });
    })
  );
}

/* ---------- topo ---------- */
const top = $("[data-top]");
let lastY = 0;
addEventListener(
  "scroll",
  () => {
    const y = scrollY;
    top.classList.toggle("is-solid", y > 40);
    top.classList.toggle("is-hidden", y > 500 && y > lastY + 4);
    if (y < lastY - 4) top.classList.remove("is-hidden");
    lastY = y;
  },
  { passive: true }
);

/* ---------- letreiro em CSS acende ---------- */
const sign = $("[data-sign]");
const spans = $$("span", sign);
function igniteCSS() {
  if (reduced) return sign.classList.add("is-on");
  spans.forEach((s, i) => {
    const t0 = 250 + i * 140 + Math.random() * 120;
    const seq = [0, 70, 130, 220, 300].map((d) => t0 + d + Math.random() * 40);
    seq.forEach((t, k) => setTimeout(() => s.classList.toggle("on", k % 2 === 0), t));
    setTimeout(() => s.classList.add("on"), t0 + 420);
  });
}
igniteCSS();

/* ---------- letreiro inclina com o dedo / mouse ---------- */
const hero = $(".hero");
setTimeout(() => hero.classList.add("is-lit"), reduced ? 0 : 1500);
if (!reduced) {
  const rx = gsap.quickTo(sign, "rotationX", { duration: 0.9, ease: "power3" });
  const ry = gsap.quickTo(sign, "rotationY", { duration: 0.9, ease: "power3" });
  if (fine) {
    addEventListener("pointermove", (e) => {
      ry((e.clientX / innerWidth - 0.5) * 18);
      rx(-(e.clientY / innerHeight - 0.5) * 10);
    }, { passive: true });
  } else {
    gsap.fromTo(sign, { rotationX: -3 }, { rotationX: 4, duration: 4.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.fromTo(sign, { rotationY: -7 }, { rotationY: 7, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }
  gsap.to(sign, { yPercent: -30, opacity: 0.25, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
}

/* ---------- abertura entra ---------- */
if (!reduced) {
  gsap.from(".hero__copy > *", { y: 34, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: 0.5 });
  gsap.to(".hero__copy", {
    yPercent: -18,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}

/* ---------- manifesto: palavra por palavra acende ---------- */
const words = $("[data-words]");
if (words) {
  const hot = /^(letreiro|aceso|procurando,?|comparando|decidindo)$/i;
  words.innerHTML = words.textContent
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="w${hot.test(w) ? " hot" : ""}">${w}</span>`)
    .join(" ");
  const ws = $$(".w", words);
  if (reduced) ws.forEach((w) => w.classList.add("on"));
  else
    ScrollTrigger.create({
      trigger: words,
      start: "top 80%",
      end: "bottom 45%",
      scrub: true,
      onUpdate: (st) => {
        const n = Math.round(st.progress * ws.length);
        ws.forEach((w, i) => w.classList.toggle("on", i < n));
      },
    });
}

/* ---------- busca no Google ---------- */
const typed = $("[data-typed]");
const QUERY = "salão de beleza em sinop";
const you = $("[data-you]");
const miss = $("[data-miss]");
const res = $$("[data-res]");
if (reduced) {
  typed.textContent = QUERY;
  miss.style.display = "none";
} else {
  const st = { n: 0 };
  const tl = gsap.timeline({
    scrollTrigger: { trigger: "[data-busca]", start: "top top", end: "+=1600", scrub: 0.6, pin: true, anticipatePin: 1 },
  });
  tl.to(st, {
    n: QUERY.length,
    duration: 1.4,
    ease: "none",
    onUpdate: () => (typed.textContent = QUERY.slice(0, Math.round(st.n))),
  })
    .from(res, { y: 24, opacity: 0, stagger: 0.25, duration: 0.6 }, ">")
    .from(miss, { y: 16, opacity: 0, duration: 0.5 }, ">0.1")
    .to({}, { duration: 0.8 })
    .to(miss, { opacity: 0, height: 0, marginTop: 0, padding: 0, duration: 0.5 })
    .set(you, { display: "block" })
    .fromTo(you, { opacity: 0, y: -20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(1.6)" })
    .to(res, { opacity: 0.55, duration: 0.5 }, "<")
    .fromTo(".res__tap", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35 })
    .to(".res__acts span:first-child", { scale: 0.92, duration: 0.15, yoyo: true, repeat: 1 })
    .to(".res__tap", { opacity: 0, scale: 0.6, duration: 0.3 })
    .to({}, { duration: 0.6 });
}

/* ---------- trabalhos: a tela rola dentro do celular ---------- */
$$("[data-case]").forEach((c) => {
  const screen = $(".case__screen", c);
  const img = $("img", c);
  if (reduced) return;
  gsap.from(c, { y: 70, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 88%" } });
  gsap.to(img, {
    y: () => -(img.offsetHeight - screen.offsetHeight),
    ease: "none",
    scrollTrigger: { trigger: c, start: "top 75%", end: "bottom 10%", scrub: 0.8, invalidateOnRefresh: true },
  });
});
addEventListener("load", () => ScrollTrigger.refresh());

/* ---------- entradas ---------- */
if (!reduced) {
  $$(".h2, .sub, .launch, .plans__care, .quem__text, .final__title").forEach((el) =>
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } })
  );
  ScrollTrigger.batch("[data-plan], [data-step], .promises li, .faq details", {
    start: "top 90%",
    onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1 }),
    once: true,
  });
  gsap.from(".quem__photo img", {
    scale: 1.18,
    ease: "none",
    scrollTrigger: { trigger: ".quem__photo", start: "top bottom", end: "bottom top", scrub: true },
  });
}

/* ---------- botões com ímã ---------- */
if (fine && !reduced) {
  $$("[data-magnet]").forEach((b) => {
    const xTo = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener("pointerleave", () => (xTo(0), yTo(0)));
  });
}

/* ---------- 3 perguntas → WhatsApp ---------- */
const quiz = $("[data-quiz]");
if (quiz) {
  const steps = $$(".quiz__step", quiz);
  const ans = {};
  let i = 0;
  const show = (n) => {
    i = n;
    steps.forEach((s, k) => s.classList.toggle("is-on", k === n));
    const focusable = $("button, a", steps[n]);
    if (focusable && document.activeElement && quiz.contains(document.activeElement)) focusable.focus({ preventScroll: true });
  };
  quiz.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.matches("[data-back]")) return show(Math.max(0, i - 1));
    if (b.matches("[data-restart]")) return show(0);
    if (!b.dataset.v) return;
    ans[steps[i].dataset.q] = b.dataset.v;
    if (steps[i + 1].dataset.q === "fim") {
      const msg = `Olá, Pedro! Vi o site da LETREIRO. Meu negócio é de ${ans.negocio} e quero ${ans.tipo}. Prazo: ${ans.prazo}.`;
      $("[data-msg]", quiz).textContent = msg;
      $("[data-wa-final]", quiz).href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    }
    show(i + 1);
  });
}

/* ---------- WhatsApp flutuante some perto do formulário ---------- */
const float = $(".wa-float");
const projeto = $("#projeto");
if (float && projeto && "IntersectionObserver" in window) {
  new IntersectionObserver(([en]) => float.classList.toggle("is-away", en.isIntersecting), { threshold: 0.2 }).observe(projeto);
}
