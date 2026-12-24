(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const FALLBACK_IMG = "public/fallback.svg";
  const SHOT = new URLSearchParams(location.search).has("shot");
  if (SHOT) {
    const s = document.createElement("style");
    s.textContent = "html{scroll-behavior:auto!important}*,*::before,*::after{animation:none!important;transition:none!important}.mv-rev,.hero-copy .lead,.hero-copy .role,.hero-cta,.hero-meta{opacity:1!important;translate:0 0!important}.hero-name .mask span,.mask-w i{translate:0 0!important;opacity:1!important}.lens{display:none!important}@media(min-width:1100px){html.shot .hero,html.shot .hero-stage{min-height:880px!important;height:880px!important}}";
    document.head.appendChild(s);
    document.documentElement.classList.add("shot");
  }

  const loader = $("#loader");
  const ready = () => document.body.classList.add("ready");
  if (loader) {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = SHOT || reduceMotion;
    if (!seen) {
      try {
        seen = localStorage.getItem("pd-intro-seen") === "1";
      } catch {}
    }
    const done = () => {
      if (loader.classList.contains("out")) return;
      loader.classList.add("out");
      ready();
      document.removeEventListener("keydown", onKey);
      setTimeout(() => loader.remove(), 1000);
    };
    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        done();
      }
    };
    if (seen) {
      loader.remove();
      ready();
    } else {
      try {
        localStorage.setItem("pd-intro-seen", "1");
      } catch {}
      const counter = $(".count", loader);
      const skipBtn = $("#loaderSkip");
      const t0 = performance.now();
      const DUR = 2200;
      const tick = (t) => {
        if (!counter.isConnected || loader.classList.contains("out")) return;
        const p = Math.min(1, (t - t0) / DUR);
        counter.textContent = String(Math.max(1, 3 - Math.floor(p * 3)));
        if (p < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
      loader.addEventListener("click", done);
      document.addEventListener("keydown", onKey);
      setTimeout(() => skipBtn?.focus({ preventScroll: true }), 60);
      setTimeout(done, 3800);
    }
  } else ready();

  const root = document.documentElement;
  const header = $("#head");
  let lastY = scrollY;
  const themeBoxes = () => $$(".paper, .dark, .hero, footer.wide-foot");
  let boxes = themeBoxes();
  addEventListener("resize", () => (boxes = themeBoxes()));
  const setTheme = () => {
    if (!header) return;
    let theme = root.dataset.mode === "night" ? "dark" : "light";
    if (root.dataset.mode !== "night") {
      for (const b of boxes) {
        const r = b.getBoundingClientRect();
        if (r.bottom > 96 && r.top <= 96) {
          theme = b.classList.contains("paper") || b.id === "hero" ? "light" : "dark";
          break;
        }
      }
    }
    if (header.dataset.theme !== theme) header.dataset.theme = theme;
  };
  document.addEventListener("scroll", () => {
    const y = scrollY;
    if (header) header.classList.toggle("hide", y > 140 && y > lastY);
    lastY = y;
    requestAnimationFrame(setTheme);
  }, { passive: true });
  setTheme();

  // --- Thème jour / nuit choisi par le visiteur ---
  const THEME_KEY = "pd-theme";
  const themeBtn = $("#themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const swatches = $$(".swatch");
  const savedTheme = () => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  };
  const saveTheme = (value) => {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {}
  };
  const paintHero = (night) => {
    const heroEl = $("#hero");
    if (!heroEl) return;
    const backdrop = night ? "#171311" : "#e6ded1";
    heroEl.style.setProperty("--bd", backdrop);
    heroEl.style.setProperty("--n1", night ? "#f1ece4" : "#141210");
    heroEl.style.setProperty("--n2", night ? "#ff5a3c" : "#ff5b2e");
    heroEl.classList.toggle("dark", night);
    swatches.forEach((swatch) => {
      swatch.setAttribute("aria-pressed", String(swatch.dataset.backdrop === backdrop));
    });
  };
  const applyMode = (next, persist) => {
    const night = next === "night";
    root.dataset.mode = night ? "night" : "day";
    if (persist) saveTheme(root.dataset.mode);
    if (themeMeta) themeMeta.setAttribute("content", night ? "#171311" : "#f1ece4");
    if (themeBtn) {
      const label = night ? "Passer en mode jour" : "Passer en mode nuit";
      themeBtn.setAttribute("aria-pressed", String(night));
      themeBtn.setAttribute("aria-label", label);
      themeBtn.setAttribute("title", label);
    }
    paintHero(night);
    setTheme();
  };
  let mode = root.dataset.mode === "night" ? "night" : "day";
  applyMode(mode, false);
  themeBtn?.addEventListener("click", () => {
    mode = mode === "night" ? "day" : "night";
    applyMode(mode, true);
  });
  scheme.addEventListener?.("change", (e) => {
    if (savedTheme()) return;
    mode = e.matches ? "night" : "day";
    applyMode(mode, false);
  });
  addEventListener("storage", (e) => {
    if (e.key !== THEME_KEY) return;
    mode = e.newValue === "night" ? "night" : "day";
    applyMode(mode, false);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.16 });
  $$(".mv-rev").forEach((el) => io.observe(el));

  const splitWords = (el) => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    const accents = (el.dataset.accent || "").split(",").filter(Boolean).map(Number);
    text.split(/\s+/).forEach((w, i) => {
      const mask = document.createElement("span");
      mask.className = "mask-w";
      const inner = document.createElement("i");
      inner.textContent = w;
      if (accents.includes(i)) {
        inner.classList.add("hl");
        inner.style.setProperty("--wd", `calc(${i * 0.05}s + .15s)`);
      } else {
        inner.style.setProperty("--wd", i * 0.05 + "s");
      }
      mask.appendChild(inner);
      el.appendChild(mask);
      el.appendChild(document.createTextNode(" "));
    });
    const last = el.lastChild;
    if (last && last.nodeType === 3 && last.textContent.trim() === "") last.remove();
  };
  $$("h2[data-words]").forEach(splitWords);
  const hdIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        hdIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 });
  $$("h2[data-words]").forEach((el) => hdIO.observe(el));
  if (SHOT) {
    $$(".mv-rev, h2[data-words]").forEach((el) => el.classList.add("in"));
    if (location.hash) setTimeout(() => $(location.hash)?.scrollIntoView({ block: "start" }), 120);
  }

  // --- Lien actif dans la navigation ---
  const navLinks = $$("#mainNav a[href^='#']");
  if (navLinks.length) {
    const bySection = new Map();
    navLinks.forEach((a) => {
      const section = document.querySelector(a.getAttribute("href"));
      if (section) bySection.set(section, a);
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute("aria-current"));
        bySection.get(e.target)?.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    bySection.forEach((_, section) => spy.observe(section));
  }

  const hero = $("#hero");
  const heroName = $("#heroName");
  if (hero) {
    hero.addEventListener("pointerenter", () => hero.classList.add("lit"));
    hero.addEventListener("pointerleave", () => hero.classList.remove("lit"));
    hero.addEventListener("pointermove", (e) => {
      hero.style.setProperty("--mx", e.clientX + "px");
      hero.style.setProperty("--my", e.clientY + "px");
    });
    if (heroName) {
      let nx = 0;
      const applyPar = () => {
        heroName.style.translate = `calc(-50% + ${nx * -14}px) ${Math.max(0, scrollY) * 0.22}px`;
      };
      hero.addEventListener("pointermove", (e) => {
        nx = (e.clientX / innerWidth - 0.5) * 2;
        applyPar();
      });
      applyPar();
      addEventListener("scroll", applyPar, { passive: true });
    }
  }

  const lightbox = $("#lightbox");
  function flash() {
    if (!lightbox) return;
    const fx = document.createElement("div");
    fx.style.cssText = "position:fixed;inset:0;background:#fff;z-index:190;opacity:0;transition:opacity .18s;pointer-events:none";
    document.body.appendChild(fx);
    requestAnimationFrame(() => {
      fx.style.opacity = "0.6";
      setTimeout(() => {
        fx.style.opacity = "0";
        setTimeout(() => fx.remove(), 260);
      }, 60);
    });
  }

  $$(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      $$(".swatch").forEach((s) => s.setAttribute("aria-pressed", "false"));
      sw.setAttribute("aria-pressed", "true");
      hero.style.setProperty("--bd", sw.dataset.backdrop);
      if (sw.dataset.n1) hero.style.setProperty("--n1", sw.dataset.n1);
      if (sw.dataset.n2) hero.style.setProperty("--n2", sw.dataset.n2);
      hero.classList.toggle("dark", sw.dataset.invert === "1");
      flash();
    });
  });

  const strip = $("#filmstrip");
  const shot = $("#workShot");
  const shotImg = $("#shotImg");
  const projects = [
    {
      frame: "01A",
      title: "BEZOK BTP SARL",
      kind: "Web · BTP",
      role: "Développeur full-stack",
      client: "BEZOK BTP",
      year: "2026",
      tags: ["Next.js 16", "TypeScript", "Supabase", "PostgreSQL", "Zod"],
      need: "Refondre le site d'une entreprise de BTP à Abidjan pour présenter ses activités et recevoir des demandes de devis.",
      done: "Site vitrine, demande de devis guidée et administration sécurisée : PostgreSQL avec RLS, authentification, journal des connexions et Turnstile. Déploiement sur Vercel.",
      shot: "public/bezok-shot.webp",
      thumb: "public/bezok-thumb.webp",
      alt: "Aperçu du site BEZOK BTP SARL",
      url: "https://bezok-btp.vercel.app/"
    },
    {
      frame: "02A",
      title: "Northline Commercial",
      kind: "Web · Commercial",
      role: "Front-end",
      client: "Northline",
      year: "2026",
      tags: ["React", "Tailwind", "Vite", "Responsive"],
      need: "Présenter les espaces immobiliers d'entreprise et faciliter la prise de contact.",
      done: "Site vitrine bilingue, responsive et rapide, qui met les espaces et la prise de contact en avant.",
      shot: "public/northline-shot.webp",
      thumb: "public/northline-thumb.webp",
      alt: "Aperçu du site Northline Commercial",
      url: "https://northline-commercial-umber.vercel.app/"
    },
    {
      frame: "03A",
      title: "ZeroRang",
      kind: "Web · Application",
      role: "Développeur web",
      client: "ZeroRang",
      year: "2026",
      tags: ["React", "Vite", "Supabase", "Netlify"],
      need: "Digitaliser les inscriptions et le suivi de scolarité.",
      done: "Application web avec dossier parent en ligne, traitement des inscriptions côté école, paiements et suivi public du dossier.",
      shot: "public/zerorang-shot.webp",
      thumb: "public/zerorang-thumb.webp",
      alt: "Aperçu de l'application ZeroRang",
      url: "https://zerorang.netlify.app/"
    },
    {
      frame: "04A",
      title: "Groupe Scolaire Farandole",
      kind: "Web · Établissement scolaire",
      role: "Développeur web",
      client: "Groupe Scolaire Farandole",
      year: "2026",
      tags: ["Next.js", "Tailwind", "Prisma", "PostgreSQL"],
      need: "Réaliser le site complet d'un groupe scolaire à Abidjan.",
      done: "Visite virtuelle 360°, Web Radio des élèves, inscriptions en ligne avec suivi du dossier et administration sécurisée.",
      shot: "public/farandole-shot.webp",
      thumb: "public/farandole-thumb.webp",
      alt: "Aperçu du site du Groupe Scolaire Farandole",
      url: "https://farandoleci.vercel.app/"
    },
    {
      frame: "05A",
      title: "Groupe Scolaire Madeleine-Daniélou",
      kind: "Web · Établissement scolaire",
      role: "Développeur web",
      client: "GSMD Abidjan",
      year: "2026",
      tags: ["React 19", "Vite", "Supabase", "Express"],
      need: "Créer un site vitrine et un espace d'administration sécurisé pour l'établissement.",
      done: "Galerie intelligente, pré-inscription, suppression des données de test et alertes de sécurité interactives.",
      shot: "public/madeleine-shot.webp",
      thumb: "public/madeleine-thumb.webp",
      alt: "Aperçu du site du Groupe Scolaire Madeleine-Daniélou",
      url: "https://madeleinedanielou.vercel.app/"
    },
    {
      frame: "06A",
      title: "IPC Impact CTRL",
      kind: "Web · Agence digitale",
      role: "Développeur web",
      client: "IPC Impact CTRL",
      year: "2026",
      tags: ["HTML", "CSS", "JavaScript", "SEO", "Vercel"],
      need: "Présenter l'agence et ses expertises en ligne.",
      done: "Site vitrine avec sept expertises, pages services, cahier des charges en ligne et administration des contenus. Déployé sur impactctrl.com.",
      shot: "public/ipc-impact-shot.webp",
      thumb: "public/ipc-impact-thumb.webp",
      alt: "Aperçu du site IPC Impact CTRL",
      url: "https://impactctrl.com/"
    },
    {
      frame: "07A",
      title: "IPC Espace apprenant",
      kind: "Web · Application PWA",
      role: "Développeur front-end",
      client: "IPC Impact CTRL",
      year: "2026",
      tags: ["React 19", "TypeScript", "Vite", "Supabase", "PWA"],
      need: "Offrir aux apprenants un espace installable pour suivre leur parcours et déposer leurs livrables.",
      done: "Application web installable (PWA) : parcours, étapes, dépôt de livrables, échanges, administration et suivi de progression.",
      shot: "public/ipc-espace-shot.webp",
      thumb: "public/ipc-espace-thumb.webp",
      alt: "Aperçu de l'espace apprenant IPC Impact CTRL",
      url: "https://app.impactctrl.com/"
    },
    {
      frame: "08A",
      title: "AppGest CI",
      kind: "Web · Agence numérique",
      role: "Développeur web",
      client: "AppGest CI",
      year: "2026",
      tags: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3"],
      need: "Présenter les services d'une agence numérique à Abidjan et permettre à ses clients de commander en ligne.",
      done: "Site vitrine et espace client : catalogue, demandes de devis, commandes, reçus et administration sécurisée avec double authentification. Projet d'équipe.",
      shot: "public/appgest-shot.webp",
      thumb: "public/appgest-thumb.webp",
      alt: "Aperçu du site AppGest CI",
      url: "https://appgest-ci.infinityfree.io/"
    }
  ];

  const total = String(projects.length).padStart(2, "0");
  const projCount = $("#projCount");
  if (projCount) projCount.textContent = String(projects.length);
  const sheetNum = $("#sheetNum");
  if (sheetNum) sheetNum.innerHTML = `01<span class="counter-o"> / ${total}</span>`;

  let current = -1;
  if (strip && shot && projects.length) {
    strip.innerHTML = projects.map((p, i) => `
      <div class="strip-row${i === 0 ? " active" : ""}" role="button" aria-label="Sélectionner le projet ${p.title}" tabindex="0" data-i="${i}">
        <span class="lbl l">${p.frame}</span>
        <div class="strip-frame">
          <img src="${p.thumb}" alt="${p.title}" loading="lazy" decoding="async"
               onerror="this.onerror=null;this.src='${FALLBACK_IMG}'">
        </div>
        <span class="lbl r">PD 400TX ${i + 2}</span>
        <svg class="ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="50" cy="50" rx="45" ry="42" pathLength="100" />
        </svg>
      </div>`).join("");

    const rows = $$(".strip-row", strip);
    const updateTags = (p) => {
      const box = $("#metaTags");
      if (box) box.innerHTML = p.tags.map((t) => `<span class="pill">${t}</span>`).join("");
    };
    const select = (i) => {
      if (i === current) return;
      current = i;
      const p = projects[i];
      rows.forEach((r, k) => r.classList.toggle("active", k === i));
      const row = rows[i];
      if (row) {
        if (strip.scrollHeight > strip.clientHeight + 2) {
          strip.scrollTo({ top: Math.max(0, row.offsetTop - (strip.clientHeight - row.offsetHeight) / 2), behavior: "smooth" });
        }
        if (strip.scrollWidth > strip.clientWidth + 2) {
          strip.scrollTo({ left: Math.max(0, row.offsetLeft - (strip.clientWidth - row.offsetWidth) / 2), behavior: "smooth" });
        }
      }
      const img = new Image();
      img.onerror = () => swap(FALLBACK_IMG);
      img.onload = () => swap(p.shot);
      img.src = p.shot;
      function swap(src) {
        shotImg.classList.add("leaving");
        setTimeout(() => {
          shotImg.src = src;
          shotImg.alt = p.alt;
          shotImg.classList.remove("leaving");
          flash();
        }, 240);
      }
      $("#frameTag").textContent = p.frame;
      $("#tagInside").textContent = p.frame;
      $("#frameKind").textContent = p.kind;
      const workTitle = $("#workTitle");
      if (workTitle) workTitle.textContent = p.title;
      $("#metaNeed").textContent = p.need;
      $("#metaDone").textContent = p.done;
      $("#metaRole").textContent = p.role;
      $("#metaClient").textContent = p.client;
      $("#metaYear").textContent = p.year;
      const workLink = $("#workLink");
      if (workLink) {
        workLink.href = p.url;
        workLink.setAttribute("aria-label", `Ouvrir le site ${p.title} dans un nouvel onglet`);
      }
      updateTags(p);
      const counter = $("#sheetNum");
      counter.innerHTML = `${String(i + 1).padStart(2, "0")}<span class="counter-o"> / ${total}</span>`;
      counter.style.animation = "none";
      requestAnimationFrame(() => {
        counter.style.animation = "mvnum .6s var(--ease-spring)";
      });
    };
    rows.forEach((r, i) => {
      const go = () => select(+r.dataset.i);
      r.addEventListener("click", go);
      r.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        } else if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + projects.length) % projects.length;
          select(next);
          rows[next].focus();
        }
      });
    });
    const style = document.createElement("style");
    style.textContent = "@keyframes mvnum{0%{translate:0 40%;opacity:.2}100%{translate:0 0;opacity:1}}";
    document.head.appendChild(style);

    let fallbackTried = false;
    shotImg.addEventListener("error", () => {
      if (fallbackTried) return;
      fallbackTried = true;
      shotImg.src = FALLBACK_IMG;
      setTimeout(() => (fallbackTried = false), 800);
    });
  }

  const lens = $("#lens");
  if (lens && strip) {
    const hideLens = () => lens.classList.remove("on");
    strip.addEventListener("pointermove", (e) => {
      const img = e.target.closest(".strip-frame img");
      if (!img) return hideLens();
      const r = img.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return hideLens();
      const size = lens.offsetWidth || 160;
      const zoom = 2.35;
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      lens.style.backgroundSize = `${r.width * zoom}px ${r.height * zoom}px`;
      lens.style.backgroundPosition = `${-(x * zoom - size / 2)}px ${-(y * zoom - size / 2)}px`;
      lens.style.left = `${e.clientX}px`;
      lens.style.top = `${e.clientY}px`;
      lens.classList.add("on");
    });
    strip.addEventListener("pointerleave", hideLens);
    strip.addEventListener("scroll", hideLens, { passive: true });
  }

  if (shot && lightbox) {
    const closeBtn = $(".close", lightbox);
    let lastFocus = null;
    if ("inert" in lightbox) lightbox.inert = true;
    const openLB = () => {
      const p = projects[Math.max(0, current)];
      const lbImg = $("#lbImg");
      const probe = new Image();
      probe.onload = () => (lbImg.src = p.shot);
      probe.onerror = () => (lbImg.src = FALLBACK_IMG);
      probe.src = p.shot;
      lbImg.alt = p.alt;
      $("#lbTitle").textContent = p.title;
      $("#lbKind").textContent = `${p.kind} · ${p.year}`;
      const lbLink = $("#lbLink");
      if (lbLink) lbLink.href = p.url;
      lastFocus = document.activeElement;
      if ("inert" in lightbox) lightbox.inert = false;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeBtn?.focus();
    };
    const closeLB = () => {
      if (!lightbox.classList.contains("open")) return;
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      if ("inert" in lightbox) lightbox.inert = true;
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };
    shot.addEventListener("click", openLB);
    shot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLB();
      }
    });
    closeBtn?.addEventListener("click", closeLB);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLB();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") {
        closeLB();
        return;
      }
      if (e.key === "Tab") {
        const focusable = $$("a[href], button:not([disabled])", lightbox).filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  const magnetize = (el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      el.style.translate = `${x * 7}px ${y * 10}px`;
    });
    el.addEventListener("pointerleave", () => (el.style.translate = "0 0"));
    el.addEventListener("pointerdown", () => (el.style.scale = "0.96"));
    el.addEventListener("pointerup", () => (el.style.scale = "1"));
  };
  $$(".btn, .head-cta, .totop").forEach(magnetize);

  const copyBtn = $(".copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const txt = copyBtn.dataset.value;
      try {
        await navigator.clipboard.writeText(txt);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const old = copyBtn.textContent;
      copyBtn.textContent = "Copié";
      copyBtn.style.color = "var(--green)";
      setTimeout(() => {
        copyBtn.textContent = old;
        copyBtn.style.color = "";
      }, 1600);
    });
  }

  const clock = $$(".clock");
  if (clock.length) {
    const fmt = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Abidjan", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tickClock = () => (clock.forEach((c) => (c.textContent = fmt.format(new Date()).replace(",", ""))));
    tickClock();
    setInterval(tickClock, 1000);
  }

  const slate = $(".slate");
  const take = $("#take");
  if (slate && take) {
    let n = 1;
    const clapFn = () => {
      slate.classList.add("clap");
      setTimeout(() => slate.classList.remove("clap"), 280);
      n += 1;
      take.textContent = n;
    };
    slate.addEventListener("click", clapFn);
    slate.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        clapFn();
      }
    });
  }

  const menuBtn = $("#menuToggle");
  const nav = $("#mainNav");
  if (menuBtn && nav) {
    const setMenu = (open) => {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    };
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenu(!nav.classList.contains("open"));
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
    addEventListener("resize", () => {
      if (innerWidth > 1099) setMenu(false);
    });
  }

  const devisDialog = $("#devisDialog");
  if (devisDialog && typeof devisDialog.showModal === "function") {
    let devisTrigger = null;
    const openDevis = (trigger) => {
      devisTrigger = trigger || document.activeElement;
      if (!devisDialog.open) {
        devisDialog.showModal();
        root.classList.add("modal-open");
      }
    };
    const closeDevis = () => {
      if (devisDialog.open) devisDialog.close();
    };
    $$("[data-devis]").forEach((btn) => btn.addEventListener("click", () => openDevis(btn)));
    $$("[data-devis-close]", devisDialog).forEach((btn) => btn.addEventListener("click", closeDevis));
    devisDialog.addEventListener("click", (e) => {
      if (e.target !== devisDialog) return;
      const r = devisDialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDevis();
    });
    devisDialog.addEventListener("close", () => {
      root.classList.remove("modal-open");
      if (devisTrigger && typeof devisTrigger.focus === "function") devisTrigger.focus({ preventScroll: true });
    });
    $$("[data-devis-option]", devisDialog).forEach((link) => {
      link.addEventListener("click", () => setTimeout(closeDevis, 60));
    });
  } else {
    $$("[data-devis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        location.href = "mailto:patrickndri120@gmail.com?subject=Demande%20de%20devis%20%E2%80%94%20site%20web%20pour%20mon%20entreprise";
      });
    });
  }

  // Cercle photos (défilement au survol)
  const circle = $("#photoCircle");
  if (circle) {
    const items = Array.from(circle.querySelectorAll(".photo-circle-item"));
    let idx = 0;
    let timer = null;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      items.forEach((el, k) => el.classList.toggle("is-active", k === idx));
    };
    const play = () => {
      if (timer || items.length < 2) return;
      circle.classList.add("is-playing");
      timer = setInterval(() => show(idx + 1), 1200);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
      circle.classList.remove("is-playing");
    };
    circle.addEventListener("mouseenter", play);
    circle.addEventListener("mouseleave", stop);
    circle.addEventListener("focusin", play);
    circle.addEventListener("focusout", stop);
    circle.addEventListener("click", () => { show(idx + 1); play(); });
    circle.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); show(idx + 1); play(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); play(); }
    });
    show(0);
  }

  $("#totop")?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
})();
