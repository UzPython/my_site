const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const finePointer = window.matchMedia("(pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================
   2. Yozuv effekti (typing)
   ========================================= */
const phrases = [
  "pip install muvaffaqiyat",
  "python manage.py runserver",
  "uvicorn main:app --reload",
  "Zamonaviy saytlar yarataman 🌐",
  "Saytlarning ichki qismini qilaman 🌐",
  "Telegram botlar yarataman 🤖",
  "Kanalimga qo'shiling! 🚀",
];
const typedEl = $("#typed");
let pIndex = 0, cIndex = 0, deleting = false;

function typeLoop() {
  const current = phrases[pIndex];
  typedEl.textContent = current.slice(0, cIndex);
  if (!deleting && cIndex < current.length) {
    cIndex++;
    setTimeout(typeLoop, 70);
  } else if (!deleting) {
    deleting = true;
    setTimeout(typeLoop, 1600);
  } else if (cIndex > 0) {
    cIndex--;
    setTimeout(typeLoop, 35);
  } else {
    deleting = false;
    pIndex = (pIndex + 1) % phrases.length;
    setTimeout(typeLoop, 300);
  }
}

/* =========================================
   3. Harflar aralashish effekti (scramble)
   ========================================= */
const GLYPHS = "!<>-_\\/[]{}=+*^?#$%&01";
function scramble(el, to, duration = 700) {
  const from = el.textContent;
  const len = Math.max(from.length, to.length);
  const start = performance.now();
  return new Promise((resolve) => {
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      let out = "";
      for (let i = 0; i < len; i++) {
        const settle = i / len;
        if (t >= settle * 0.7 + 0.3) out += to[i] || "";
        else if (t > settle * 0.5) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        else out += from[i] || "";
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(frame);
      else { el.textContent = to; resolve(); }
    }
    requestAnimationFrame(frame);
  });
}

const swapWords = ["Backend", "Python", "Django", "FastAPI", "Bot"];
const swapEl = $("#word-swap");
let swapIndex = 0;
function swapLoop() {
  if (reduceMotion) return;
  swapIndex = (swapIndex + 1) % swapWords.length;
  scramble(swapEl, swapWords[swapIndex], 800).then(() => setTimeout(swapLoop, 2200));
}

/* =========================================
   4. Navbar, scroll indikatori, tepaga tugma
   ========================================= */
const nav = $(".nav");
const burger = $(".burger");
const navLinks = $(".nav-links");
const progress = $("#progress");
const toTop = $("#to-top");

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  nav.classList.toggle("scrolled", y > 30);
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  toTop.classList.toggle("show", y > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

burger.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
});
$$("a", navLinks).forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", false);
  })
);

/* =========================================
   5. Scroll'da paydo bo'lish + raqamlar
   ========================================= */
function countUp(el) {
  const target = +el.dataset.count;
  const start = performance.now();
  const duration = 1400;
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("visible");
      setTimeout(() => el.classList.add("done"), 1100);
      $$("[data-count]", el).forEach(countUp);
      $$("[data-scramble]", el).forEach((s) => {
        if (!reduceMotion) scramble(s, s.dataset.text, 900);
      });
      observer.unobserve(el);
    });
  },
  { threshold: 0.15 }
);
$$("[data-scramble]").forEach((s) => (s.dataset.text = s.textContent));
$$(".reveal").forEach((el) => observer.observe(el));

/* =========================================
   6. Zarrachalar foni (canvas)
   ========================================= */
const canvas = $("#bg-canvas");
const ctx = canvas.getContext("2d");
const mouse = { x: -9999, y: -9999 };
let particles = [];
let W = 0, H = 0;
const DPR = Math.min(window.devicePixelRatio || 1, 2);

function resizeCanvas() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const count = Math.min(90, Math.floor((W * H) / 16000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 1.6 + 0.6,
    c: Math.random() < 0.5 ? "255,212,59" : "75,139,255",
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, W, H);
  const LINK = 130;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;

    // sichqonchadan qochish
    const dxm = p.x - mouse.x, dym = p.y - mouse.y;
    const dm = Math.hypot(dxm, dym);
    if (dm < 120) {
      p.x += (dxm / dm) * 1.2;
      p.y += (dym / dm) * 1.2;
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.c},0.8)`;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(${p.c},${0.18 * (1 - d / LINK)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
    if (dm < 200) {
      ctx.strokeStyle = `rgba(255,212,59,${0.35 * (1 - dm / 200)})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(mouse.x, mouse.y);
      ctx.stroke();
    }
  }
  if (!document.hidden) requestAnimationFrame(drawParticles);
}

if (!reduceMotion) {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) requestAnimationFrame(drawParticles);
  });
  requestAnimationFrame(drawParticles);
}

/* =========================================
   7. Kursor, nur, 3D egilish, magnit tugmalar
   ========================================= */
if (finePointer && !reduceMotion) {
  const glow = $(".cursor-glow");
  const dot = $(".cursor-dot");
  const ring = $(".cursor-ring");
  let rx = 0, ry = 0, mx = 0, my = 0;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    mouse.x = mx;
    mouse.y = my;
    document.body.classList.add("has-cursor");
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    glow.style.left = mx + "px";
    glow.style.top = my + "px";
  });
  document.addEventListener("mouseleave", () => {
    document.body.classList.remove("has-cursor");
    mouse.x = mouse.y = -9999;
  });

  (function ringLoop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(ringLoop);
  })();

  document.addEventListener("mouseover", (e) => {
    const hit = e.target.closest("a, button, .tilt, input");
    document.body.classList.toggle("cursor-hover", !!hit);
  });

  $$(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg)`;
      card.style.setProperty("--mx", x * 100 + "%");
      card.style.setProperty("--my", y * 100 + "%");
    });
    card.addEventListener("mouseleave", () => (card.style.transform = ""));
  });

  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener("mouseleave", () => (btn.style.transform = ""));
  });
}

/* =========================================
   8. Toast va nusxa olish
   ========================================= */
const toast = $("#toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  showToast(`✓ ${text} nusxalandi!`);
}
$("#copy-btn").addEventListener("click", (e) => copyText(e.currentTarget.dataset.copy));

/* =========================================
   9. Jonli terminal
   ========================================= */
const LINKS = {
  telegram: "https://t.me/python_dasturlash_2026",
  instagram: "https://www.instagram.com/whiskerai.lab/reels/",
  github: "https://github.com/UzPython",
  contact: "https://t.me/uzbpython212",
};
const term = $("#live-term");
const termBody = $("#term-body");
const termOut = $("#term-output");
const termForm = $("#term-form");
const termInput = $("#term-input");
const cmdHistory = [];
let histPos = 0;

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;

const jokes = [
  "Nega dasturchilar qorong'ida ishlaydi? — Chunki light mode xatolarni ko'paytiradi 🌚",
  "Bugni tuzatdim → 3 ta yangi bug paydo bo'ldi. Bu ham o'sish 📈",
  "\"Mening kompyuterimda ishlayapti\" — Docker'ning tug'ilish sababi 🐳",
  "Python dasturchi ilonni ko'rsa: 'import snake' deydi 🐍",
  "99 ta bug kodda... bittasini tuzatdim... 127 ta bug kodda 🐛",
  "Juma kuni deploy qilma. Hech qachon. ☠️",
];

const commands = {
  help: () => [
    `<span class="t-yellow">Mavjud buyruqlar:</span>`,
    `  <span class="t-green">whoami</span>      — men kimman`,
    `  <span class="t-green">about</span>       — men haqimda`,
    `  <span class="t-green">skills</span>      — ko'nikmalarim`,
    `  <span class="t-green">telegram</span>    — Telegram kanalimni ochish`,
    `  <span class="t-green">instagram</span>   — Instagram sahifamni ochish`,
    `  <span class="t-green">github</span>      — GitHub profilimni ochish`,
    `  <span class="t-green">contact</span>     — menga yozish`,
    `  <span class="t-green">copy</span>        — username'ni nusxalash`,
    `  <span class="t-green">joke</span>        — dasturchilar hazili`,
    `  <span class="t-green">python</span>      — kichik sirpriz`,
    `  <span class="t-green">date</span>        — bugungi sana`,
    `  <span class="t-green">echo</span> [matn] — matnni qaytarish`,
    `  <span class="t-green">clear</span>       — ekranni tozalash`,
  ],
  whoami: () => [`<span class="t-yellow">@backenddasturchi</span> — Python backend dasturchi 🐍`, "Saytlarning ichki qismi va Telegram botlar — mening ishim."],
  about: () => [
    "Men Python backend dasturchiman.",
    "Saytlarning ichki qismini (backend) qilaman: server, API, ma'lumotlar bazasi.",
    "Telegram botlar ham yarataman 🤖",
    `Telegram kanalimda Python'ni noldan o'rgataman → ${link(LINKS.telegram, "@python_dasturlash_2026")}`,
  ],
  skills: () => {
    const bar = (name, n) =>
      `  ${name.padEnd(12)} <span class="t-yellow">${"█".repeat(n)}</span><span class="t-muted">${"░".repeat(20 - n)}</span> ${n * 5}%`;
    return [bar("Python", 19), bar("Django", 17), bar("FastAPI", 16), bar("Aiogram", 18), bar("PostgreSQL", 15), bar("Docker", 13)];
  },
  telegram: () => {
    window.open(LINKS.telegram, "_blank", "noopener");
    return [`<span class="t-green">✓</span> Telegram kanal ochilmoqda... ${link(LINKS.telegram, "t.me/python_dasturlash_2026")}`];
  },
  instagram: () => {
    window.open(LINKS.instagram, "_blank", "noopener");
    return [`<span class="t-green">✓</span> Instagram Reels ochilmoqda... ${link(LINKS.instagram, "@whiskerai.lab")}`];
  },
  github: () => {
    window.open(LINKS.github, "_blank", "noopener");
    return [`<span class="t-green">✓</span> GitHub ochilmoqda... ${link(LINKS.github, "github.com/UzPython")}`];
  },
  contact: () => {
    window.open(LINKS.contact, "_blank", "noopener");
    return [`<span class="t-green">✓</span> Telegram'da yozing: ${link(LINKS.contact, "@backenddasturchi")}`];
  },
  copy: () => {
    copyText("@backenddasturchi");
    return [`<span class="t-green">✓</span> @backenddasturchi nusxalandi`];
  },
  joke: () => [`<span class="t-pink">${jokes[(Math.random() * jokes.length) | 0]}</span>`],
  python: () => [
    `<span class="t-muted">&gt;&gt;&gt;</span> import this`,
    `<span class="t-yellow">Beautiful is better than ugly.</span>`,
    `<span class="t-yellow">Simple is better than complex.</span>`,
    `<span class="t-yellow">Readability counts.</span>`,
    `<span class="t-muted"># Go'zal kod — oddiy kod 💛</span>`,
  ],
  date: () => [new Date().toLocaleString("uz-UZ")],
  ls: () => [`<span class="t-host">loyihalar/</span>  <span class="t-host">botlar/</span>  men.py  kanal.txt  instagram.txt  github.txt`],
  sudo: () => [`<span class="t-red">Ruxsat yo'q:</span> bu yerda faqat @backenddasturchi sudo qila oladi 😎`],
  salom: () => [`Va alaykum assalom! 👋 <span class="t-muted">help</span> deb yozib ko'ring.`],
  hello: () => commands.salom(),
  exit: () => [`Chiqish yo'q — kod yozishda davom etamiz 🚀`],
};

function printLines(lines) {
  lines.forEach((l) => {
    const div = document.createElement("div");
    div.className = "term-line";
    div.innerHTML = l;
    termOut.appendChild(div);
  });
  termBody.scrollTop = termBody.scrollHeight;
}

function runCommand(raw) {
  const input = raw.trim();
  printLines([
    `<span class="t-user">uzbpython212</span><span class="t-muted">@</span><span class="t-host">server</span><span class="t-muted">:~$</span> ${esc(input)}`,
  ]);
  if (!input) return;
  cmdHistory.push(input);
  histPos = cmdHistory.length;

  const [cmd, ...args] = input.split(/\s+/);
  const name = cmd.toLowerCase();

  if (name === "clear") { termOut.innerHTML = ""; return; }
  if (name === "echo") { printLines([esc(args.join(" "))]); return; }
  if (name === "cat") {
    printLines([args[0] === "men.py" ? `<span class="t-green">print("Salom, men @backenddasturchi!")</span>` : `<span class="t-red">cat:</span> ${esc(args[0] || "")}: fayl topilmadi`]);
    return;
  }
  if (commands[name]) printLines(commands[name]());
  else printLines([`<span class="t-red">buyruq topilmadi:</span> ${esc(cmd)} — <span class="t-muted">help</span> deb yozing`]);
}

printLines([
  `<span class="t-yellow">backenddasturchi OS</span> <span class="t-muted">v2026.1 — Python 3.13</span>`,
  `Xush kelibsiz! Boshlash uchun <span class="t-green">help</span> deb yozing yoki pastdagi tugmalarni bosing.`,
  "",
]);

termForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runCommand(termInput.value);
  termInput.value = "";
});

termInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && cmdHistory.length) {
    e.preventDefault();
    histPos = Math.max(0, histPos - 1);
    termInput.value = cmdHistory[histPos];
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    histPos = Math.min(cmdHistory.length, histPos + 1);
    termInput.value = cmdHistory[histPos] || "";
  } else if (e.key === "Tab") {
    e.preventDefault();
    const v = termInput.value.toLowerCase();
    const match = Object.keys(commands).concat(["clear", "echo", "cat"]).find((c) => c.startsWith(v));
    if (v && match) termInput.value = match;
  }
});

termInput.addEventListener("focus", () => term.classList.add("focused"));
termInput.addEventListener("blur", () => term.classList.remove("focused"));
termBody.addEventListener("click", (e) => {
  if (!e.target.closest("a") && !window.getSelection().toString()) termInput.focus({ preventScroll: true });
});

$$(".term-chips button").forEach((b) =>
  b.addEventListener("click", () => {
    runCommand(b.dataset.cmd);
    if (finePointer) termInput.focus({ preventScroll: true });
  })
);

/* =========================================
   10. Yil
   ========================================= */
$("#year").textContent = new Date().getFullYear();

/* =========================================
   1. Yuklanish ekrani (sessiyada bir marta)
   ========================================= */
const loader = $("#loader");
function startSite() {
  loader.classList.add("hide");
  setTimeout(typeLoop, 400);
  setTimeout(swapLoop, 2500);
}

if (sessionStorage.getItem("booted") || reduceMotion) {
  loader.classList.add("hide");
  typeLoop();
  setTimeout(swapLoop, 2500);
} else {
  sessionStorage.setItem("booted", "1");
  const steps = [
    "import uzbpython212",
    "loading modules: django, fastapi, aiogram",
    "connecting to postgresql...",
    "starting server on :8000",
    "ready ✓",
  ];
  const txt = $("#loader-text"), fill = $("#loader-fill"), pct = $("#loader-pct");
  let p = 0;
  const timer = setInterval(() => {
    p = Math.min(100, p + Math.random() * 9 + 3);
    fill.style.width = p + "%";
    pct.textContent = Math.floor(p);
    txt.textContent = steps[Math.min(steps.length - 1, Math.floor((p / 100) * steps.length))];
    if (p >= 100) {
      clearInterval(timer);
      setTimeout(startSite, 350);
    }
  }, 70);
}
