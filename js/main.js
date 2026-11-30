/* ============================================================
   Portfolio terminal — lógica
   Contenido en /data/<idioma>/*.json; textos de interfaz en I18N.
   ============================================================ */
(() => {
  "use strict";

  const $term = document.querySelector(".term");
  const $out = document.getElementById("output");
  const $form = document.getElementById("prompt-form");
  const $cmd = document.getElementById("cmd");
  const $nav = document.getElementById("quick-nav");
  const $theme = document.getElementById("theme-toggle");
  const $lang = document.getElementById("lang-toggle");
  const $cmdToggle = document.getElementById("cmd-toggle");
  const mobileMQ = window.matchMedia("(max-width: 640px)");
  const canFocusCmd = () => !mobileMQ.matches || $term.classList.contains("is-cmd-open");

  const DATA_FILES = ["profile", "skills", "projects", "experience"];
  const LANGS = ["es", "en"];
  const cache = {};          // datos ya descargados por idioma
  let data = {};
  let lang = "es";
  let activeNav = null;
  const history = [];
  let histIdx = 0;

  /* ---------- Textos de interfaz ---------- */
  const I18N = {
    es: {
      metaDescription: "Portfolio personal de Aaron Pereira con estilo terminal.",
      splashLabel: "Cargando portfolio",
      splashSkip: "pulsa cualquier tecla",
      termLabel: "Terminal del portfolio",
      themeLabel: "Invertir colores",
      cmdToggle: "Mostrar u ocultar terminal",
      langSwitch: "Switch to English",
      navLabel: "Comandos rápidos",
      inputLabel: "Escribe un comando",
      inputPlaceholder: "escribe 'help'",
      cmd: {
        help: "muestra esta ayuda",
        whoami: "quién soy",
        skills: "tecnologías y nivel",
        projects: "proyectos destacados",
        experience: "experiencia y formación",
        contact: "dónde encontrarme",
        neofetch: "resumen del sistema",
        lang: "cambia el idioma (es / en)",
        theme: "invierte blanco/negro",
        clear: "limpia la pantalla",
      },
      helpTitle: "comandos disponibles",
      status: "Estado",
      languages: "Idiomas",
      name: "nombre",
      role: "rol",
      location: "ubicación",
      projectsCount: "proyectos",
      theme: "tema",
      themeLight: "claro",
      themeDark: "oscuro",
      notFound: "comando no encontrado",
      tryHelp: " — prueba 'help'",
      langNow: "idioma: español",
      langUsage: "uso: lang es | lang en",
      sudo: "aaron no está en el archivo sudoers. Este incidente será reportado.",
      welcome: "Bienvenido. Escribe 'help' o usa los atajos de arriba.",
      welcomeMobile: "Usa los botones de arriba para explorar. Pulsa >_ si quieres usar la terminal.",
      hints: "Tab autocompleta · ↑/↓ historial · Ctrl+L limpia",
      loadError: "error: no se pudieron cargar los datos JSON",
      loadHint: "¿Abriste index.html con doble clic? fetch() necesita un servidor local (ver README).",
      footer: "© 2026 Aaron Pereira · Todos los derechos reservados.",
    },
    en: {
      metaDescription: "Aaron Pereira's terminal-style personal portfolio.",
      splashLabel: "Loading portfolio",
      splashSkip: "press any key",
      termLabel: "Portfolio terminal",
      themeLabel: "Invert colors",
      cmdToggle: "Toggle terminal input",
      langSwitch: "Cambiar a español",
      navLabel: "Quick commands",
      inputLabel: "Type a command",
      inputPlaceholder: "type 'help'",
      cmd: {
        help: "show this help",
        whoami: "who I am",
        skills: "technologies and level",
        projects: "featured projects",
        experience: "experience and education",
        contact: "where to find me",
        neofetch: "system summary",
        lang: "switch language (es / en)",
        theme: "invert black/white",
        clear: "clear the screen",
      },
      helpTitle: "available commands",
      status: "Status",
      languages: "Languages",
      name: "name",
      role: "role",
      location: "location",
      projectsCount: "projects",
      theme: "theme",
      themeLight: "light",
      themeDark: "dark",
      notFound: "command not found",
      tryHelp: " — try 'help'",
      langNow: "language: english",
      langUsage: "usage: lang es | lang en",
      sudo: "aaron is not in the sudoers file. This incident will be reported.",
      welcome: "Welcome. Type 'help' or use the shortcuts above.",
      welcomeMobile: "Use the buttons above to explore. Tap >_ to open the terminal.",
      hints: "Tab autocompletes · ↑/↓ history · Ctrl+L clears",
      loadError: "error: could not load the JSON data",
      loadHint: "Did you open index.html by double-clicking? fetch() needs a local server (see README).",
      footer: "© 2026 Aaron Pereira · All rights reserved.",
    },
  };
  const t = (key) => I18N[lang][key];

  /* ---------- Logo ASCII (fuente "ANSI Shadow") ---------- */
  const GLYPHS = {
    A: [" █████╗ ", "██╔══██╗", "███████║", "██╔══██║", "██║  ██║", "╚═╝  ╚═╝"],
    R: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔══██╗", "██║  ██║", "╚═╝  ╚═╝"],
    O: [" ██████╗ ", "██╔═══██╗", "██║   ██║", "██║   ██║", "╚██████╔╝", " ╚═════╝ "],
    N: ["███╗   ██╗", "████╗  ██║", "██╔██╗ ██║", "██║╚██╗██║", "██║ ╚████║", "╚═╝  ╚═══╝"],
    P: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔═══╝ ", "██║     ", "╚═╝     "],
    E: ["███████╗", "██╔════╝", "█████╗  ", "██╔══╝  ", "███████╗", "╚══════╝"],
    I: ["██╗", "██║", "██║", "██║", "██║", "╚═╝"],
  };
  const bigText = (word) =>
    GLYPHS.A.map((_, row) => [...word].map((ch) => GLYPHS[ch][row]).join("")).join("\n");
  const LOGO = `${bigText("AARON")}\n\n${bigText("PEREIRA")}`;

  /* ---------- Máquina de escribir (frases en data/<idioma>/profile.json → taglines) ---------- */
  function typewriter(target, phrases) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, len = 0, deleting = false;

    function tick() {
      if (!target.isConnected) return;            // se borró con `clear` o cambio de idioma: paramos
      const phrase = phrases[i];
      if (reduced) {
        target.textContent = phrase;
        i = (i + 1) % phrases.length;
        return setTimeout(tick, 2500);
      }
      len += deleting ? -1 : 1;
      target.textContent = phrase.slice(0, len);

      let delay = deleting ? 35 : 75;
      if (!deleting && len === phrase.length) { deleting = true; delay = 1800; }
      else if (deleting && len === 0) { deleting = false; i = (i + 1) % phrases.length; delay = 400; }
      setTimeout(tick, delay);
    }
    tick();
  }

  /* ---------- Utilidad DOM (sin innerHTML → sin inyección desde el JSON) ---------- */
  function h(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else node.setAttribute(k, v);
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  const link = (url, text) =>
    h("a", { href: url, target: url.startsWith("mailto:") ? null : "_blank", rel: "noopener" }, text);

  const CONTACT_ICONS = {
    github: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8",
    linkedin: "M1.146 0C.513 0 0 .526 0 1.175v13.65C0 15.474.513 16 1.146 16h13.708c.633 0 1.146-.526 1.146-1.175V1.175C16 .526 15.487 0 14.854 0zM4.943 13.694H2.542V6.169h2.401zm-1.2-8.544c-.837 0-1.358-.554-1.358-1.248 0-.709.52-1.248 1.342-1.248S4.96 3.193 4.976 3.902c0 .694-.521 1.248-1.233 1.248m10.02 8.544h-2.4V9.669c0-.998-.357-1.678-1.25-1.678-.682 0-1.088.459-1.266.903-.065.158-.082.379-.082.6v4.2h-2.4s.032-6.816 0-7.525h2.4v1.066c.319-.492.89-1.193 2.164-1.193 1.58 0 2.764 1.032 2.764 3.252z",
    email: "M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z",
    download: "M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708z",
  };

  function contactIcon(label) {
    const d = CONTACT_ICONS[(label || "").toLowerCase()];
    if (!d) return null;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "term-icon");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", d);
    svg.append(path);
    return svg;
  }

  function print(...nodes) {
    const block = h("div", { class: "block" }, nodes);
    $out.append(block);
    $out.scrollTop = $out.scrollHeight;
    return block;
  }

  function echo(input) {
    print(
      h("div", { class: "line cmd-echo" },
        h("span", { class: "p-user" }, "aaron@portfolio"), ":",
        h("span", { class: "p-path" }, "~"), "$ ", input)
    );
  }

  const title = (txt) => h("div", { class: "section-title" }, txt);

  /* ---------- Comandos (los nombres no se traducen, como en una terminal real) ---------- */
  const commands = {
    help: {
      run() {
        const dl = h("dl", { class: "kv mb-0" });
        for (const [name, c] of Object.entries(commands)) {
          if (c.hidden) continue;
          dl.append(h("dt", {}, name), h("dd", {}, t("cmd")[name]));
        }
        return [title(t("helpTitle")), dl];
      },
    },

    whoami: {
      nav: true,
      run() {
        const p = data.profile;
        return [
          title("whoami"),
          h("div", { class: "line strong" }, p.name),
          h("div", { class: "line muted mb-2" }, `${p.role} · ${p.location}`),
          h("div", { class: "line mb-2" }, p.summary),
          h("dl", { class: "kv mb-0" },
            h("dt", {}, t("status")), h("dd", {}, p.status),
            h("dt", {}, t("languages")), h("dd", {}, p.languages.join(" · "))),
        ];
      },
    },

    skills: {
      nav: true,
      run() {
        const row = h("div", { class: "row g-3" });
        for (const g of data.skills) {
          const col = h("div", { class: "col-12 col-md-4" },
            h("div", { class: "muted mb-1" }, `[${g.group}]`));
          for (const s of g.items) {
            col.append(
              h("div", { class: "d-flex justify-content-between" },
                h("span", {}, s.name), h("span", { class: "dim" }, `${s.level}%`)),
              h("div", { class: "bar mb-2", "aria-hidden": "true" },
                h("b", { style: `width:${s.level}%` }))
            );
          }
          row.append(col);
        }
        return [title("skills"), row];
      },
    },

    projects: {
      nav: true,
      run() {
        const row = h("div", { class: "row g-3" });
        for (const p of data.projects) {
          const links = [];
          if (p.repo) links.push(link(p.repo, "repo"));
          if (p.demo) links.push(link(p.demo, "web / demo"));
          row.append(h("div", { class: "col-12 col-md-6" },
            h("article", { class: "card-term" },
              h("div", { class: "d-flex flex-wrap justify-content-between align-items-baseline gap-2" },
                h("span", { class: "strong" }, `~/projects/${p.name}`),
                p.period ? h("span", { class: "dim" }, `[${p.period}]`) : null),
              h("div", { class: "my-1" }, p.description),
              h("div", {}, p.stack.map((s) => h("span", { class: "tag" }, s))),
              p.tools && p.tools.length
                ? h("div", { class: "mt-1" }, p.tools.map((tool) => h("span", { class: "tag tag-tool" }, tool)))
                : null,
              p.note ? h("div", { class: "mt-2 dim small-note" }, p.note) : null,
              links.length ? h("div", { class: "mt-2 d-flex gap-3" }, links) : null)));
        }
        return [title("projects"), row];
      },
    },

    experience: {
      nav: true,
      run() {
        const groups = new Map();
        for (const e of data.experience) {
          const sec = e.section || "experience";
          if (!groups.has(sec)) groups.set(sec, []);
          groups.get(sec).push(e);
        }
        const out = [];
        let first = true;
        for (const [sec, list] of groups) {
          const heading = title(sec);
          if (!first) heading.classList.add("mt-3");
          first = false;
          out.push(heading);
          for (const e of list) {
            out.push(h("div", { class: "mb-2" },
              e.title ? h("div", {},
                e.period ? h("span", { class: "dim" }, `[${e.period}] `) : null,
                h("span", { class: "strong" }, e.title),
                e.place ? h("span", { class: "muted" }, ` @ ${e.place}`) : null) : null,
              (e.points || []).map((pt) => h("div", { class: "line ps-3" }, h("span", { class: "dim" }, "└─ "), pt))));
          }
        }
        return out;
      },
    },

    contact: {
      nav: true,
      run() {
        const dl = h("dl", { class: "kv mb-0" });
        for (const c of data.profile.contact) {
          dl.append(
            h("dt", {}, c.label),
            h("dd", { class: "contact-item" }, contactIcon(c.label), link(c.url, c.value))
          );
        }
        const resumes = (data.profile.resumes || []).map((r) =>
          h("a", { class: "btn-term", href: r.file, download: r.filename },
            contactIcon("download"), r.label)
        );
        return [
          title("contact"),
          dl,
          resumes.length ? h("div", { class: "mt-3 d-flex flex-wrap gap-2" }, resumes) : null,
        ];
      },
    },

    neofetch: {
      run() {
        const p = data.profile;
        return h("div", { class: "row g-3 g-lg-5 align-items-center" },
          h("div", { class: "col-12 col-lg-auto" },
            h("pre", { class: "ascii mb-0", role: "img", "aria-label": p.name }, LOGO)),
          h("div", { class: "col" },
            h("div", { class: "strong" }, `aaron@portfolio`),
            h("div", { class: "dim" }, "───────────────"),
            h("dl", { class: "kv mb-0" },
              h("dt", {}, t("name")), h("dd", {}, p.name),
              h("dt", {}, t("role")), h("dd", {}, p.role),
              h("dt", {}, t("location")), h("dd", {}, p.location),
              h("dt", {}, t("projectsCount")), h("dd", {}, String(data.projects.length)),
              h("dt", {}, "shell"), h("dd", {}, "specctro-sh 1.0"))));
      },
    },

    lang: {
      run(args) {
        const target = (args[0] || "").toLowerCase();
        if (!target) return h("div", { class: "muted" }, `${t("langNow")} · ${t("langUsage")}`);
        if (!LANGS.includes(target)) return h("div", { class: "err" }, t("langUsage"));
        setLang(target);
        return null;
      },
    },

    theme: {
      run() { toggleTheme(); return h("div", { class: "muted" }, `${t("theme")}: ${currentTheme()}`); },
    },

    clear: { run() { $out.replaceChildren(); setActiveNav(null); return null; } },

    /* Ocultos / easter eggs */
    ls: { hidden: true, run: () => h("div", {}, "whoami  skills  projects  experience  contact") },
    date: { hidden: true, run: () => h("div", {}, new Date().toLocaleString(lang)) },
    sudo: { hidden: true, run: () => h("div", { class: "err" }, t("sudo")) },
    echo: { hidden: true, run: (args) => h("div", { class: "line" }, args.join(" ")) },
  };

  // Alias (incluye atajos en español)
  const aliases = {
    about: "whoami", cv: "experience", "?": "help", cls: "clear",
    ayuda: "help", proyectos: "projects", experiencia: "experience", contacto: "contact",
    idioma: "lang", language: "lang",
  };

  function run(raw) {
    const input = raw.trim();
    echo(input);
    if (!input) return;

    history.push(input);
    histIdx = history.length;

    const [name, ...args] = input.split(/\s+/);
    const key = aliases[name.toLowerCase()] || name.toLowerCase();
    const cmd = commands[key];

    if (!cmd) {
      print(h("div", {},
        h("span", { class: "err" }, `${name}: ${t("notFound")}`),
        h("span", { class: "muted" }, t("tryHelp"))));
      return;
    }
    const result = cmd.run(args);
    if (result) print(result);
  }

  /* ---------- Tema ---------- */
  const currentTheme = () => document.documentElement.dataset.theme === "light" ? t("themeLight") : t("themeDark");
  function toggleTheme() {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", root.dataset.theme); } catch { /* sin storage */ }
  }
  try { const s = localStorage.getItem("theme"); if (s) document.documentElement.dataset.theme = s; } catch { /* sin storage */ }
  $theme.addEventListener("click", () => { toggleTheme(); if (canFocusCmd()) $cmd.focus(); });

  /* ---------- Terminal opcional en móvil ---------- */
  if ($cmdToggle) {
    $cmdToggle.addEventListener("click", () => {
      const open = $term.classList.toggle("is-cmd-open");
      $cmdToggle.classList.toggle("is-active", open);
      $cmdToggle.setAttribute("aria-expanded", String(open));
      if (open) $cmd.focus();
      else $cmd.blur();
    });
  }

  /* ---------- Idioma ---------- */
  function detectLang() {
    try {
      const saved = localStorage.getItem("lang");
      if (LANGS.includes(saved)) return saved;
    } catch { /* sin storage */ }
    return (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
  }

  // Textos fijos del HTML marcados con data-i18n / data-i18n-<atributo>
  function applyStaticTexts() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    for (const attr of ["aria-label", "placeholder", "content"]) {
      const dataKey = "i18n" + attr.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
      document.querySelectorAll(`[data-i18n-${attr}]`).forEach((el) => {
        el.setAttribute(attr, t(el.dataset[dataKey]));
      });
    }
    $lang.querySelectorAll("[data-lang]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.lang === lang);
    });
  }

  async function loadData(l) {
    if (cache[l]) return cache[l];
    const results = await Promise.all(
      DATA_FILES.map((f) => fetch(`data/${l}/${f}.json`).then((r) => {
        if (!r.ok) throw new Error(`${l}/${f}.json → HTTP ${r.status}`);
        return r.json();
      })));
    cache[l] = Object.fromEntries(DATA_FILES.map((f, i) => [f, results[i]]));
    return cache[l];
  }

  async function setLang(l) {
    const prevSection = activeNav;
    const prevScroll = $out.scrollTop;
    lang = l;
    try { localStorage.setItem("lang", l); } catch { /* sin storage */ }
    applyStaticTexts();
    try {
      data = await loadData(l);
    } catch (err) {
      print(
        h("div", { class: "err" }, t("loadError")),
        h("div", { class: "muted" }, String(err.message || err)),
        h("div", { class: "muted" }, t("loadHint")));
      return;
    }
    intro();
    if (prevSection && commands[prevSection]) {
      echo(prevSection);
      const res = commands[prevSection].run([]);
      if (res) print(res);
      setActiveNav(prevSection);
      $out.scrollTop = prevScroll;
    }
  }

  $lang.addEventListener("click", () => {
    setLang(lang === "es" ? "en" : "es");
    if (canFocusCmd()) $cmd.focus();
  });

  /* ---------- Entrada ---------- */
  $form.addEventListener("submit", (e) => {
    e.preventDefault();
    run($cmd.value);
    $cmd.value = "";
  });

  $cmd.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      $cmd.value = history[histIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      histIdx = Math.min(history.length, histIdx + 1);
      $cmd.value = history[histIdx] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const v = $cmd.value.trim().toLowerCase();
      if (!v) return;
      const matches = Object.keys(commands).filter((c) => !commands[c].hidden && c.startsWith(v));
      if (matches.length === 1) $cmd.value = matches[0];
      else if (matches.length > 1) print(h("div", { class: "muted" }, matches.join("  ")));
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      $out.replaceChildren();
      setActiveNav(null);
    }
  });

  // Clic en cualquier parte de la terminal enfoca el input (solo si está visible)
  $term.addEventListener("click", (e) => {
    if (!canFocusCmd()) return;
    if (e.target.closest("a, button") || window.getSelection().toString()) return;
    $cmd.focus();
  });

  /* ---------- Atajos ---------- */
  function setActiveNav(active) {
    activeNav = active || null;
    $nav.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nav === activeNav);
    });
  }

  for (const [name, c] of Object.entries(commands)) {
    if (!c.nav) continue;
    const btn = h("button", { class: "chip", type: "button", "data-nav": name }, name);
    btn.addEventListener("click", () => {
      $out.querySelectorAll(":scope > :not([data-intro])").forEach((el) => el.remove());
      run(name);
      setActiveNav(name);
      if (mobileMQ.matches) {
        const firstSection = $out.querySelector(":scope > :not([data-intro])");
        if (firstSection) firstSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (canFocusCmd()) $cmd.focus();
    });
    $nav.append(btn);
  }

  /* ---------- Pantalla inicial de la terminal ---------- */
  function intro() {
    $out.replaceChildren();
    setActiveNav(null);
    print(commands.neofetch.run()).dataset.intro = "1";

    const typed = h("span", { class: "typed" });
    print(h("div", { class: "hero", "aria-live": "off" },
      h("span", { class: "hero-prompt", "aria-hidden": "true" }, "> "), typed)).dataset.intro = "1";
    typewriter(typed, data.profile.taglines);

    print(
      h("div", { class: "muted welcome-desktop" }, t("welcome")),
      h("div", { class: "muted welcome-mobile" }, t("welcomeMobile")),
      h("div", { class: "dim hints-desktop" }, t("hints"))).dataset.intro = "1";
  }

  /* ---------- Pantalla de arranque (solo la primera vez en cada sesión) ---------- */
  const SPLASH_MS = 2900;
  const $splash = document.getElementById("splash");

  if (document.documentElement.classList.contains("no-splash")) {
    $splash.remove();
  } else {
    const $logo = $splash.querySelector(".splash-logo");
    if ($logo) {
      const text = $logo.textContent || "";
      $logo.setAttribute("aria-label", text);
      $logo.replaceChildren(
        ...[...text].map((ch, i) =>
          h("span", { class: "splash-char", style: `--i:${i}`, "aria-hidden": "true" }, ch === " " ? "\u00A0" : ch)
        )
      );
    }

    const $dots = $splash.querySelector(".splash-dots");
    let dotCount = 0;
    const dotsTimer = setInterval(() => {
      if (!$dots.isConnected) return clearInterval(dotsTimer);
      dotCount = (dotCount + 1) % 4;
      $dots.textContent = ".".repeat(dotCount);
    }, 250);

    const hideSplash = () => {
      if ($splash.classList.contains("is-out")) return;
      $splash.classList.add("is-out");
      $splash.addEventListener("transitionend", () => $splash.remove(), { once: true });
      setTimeout(() => $splash.remove(), 600);    // por si no hay transición
      document.removeEventListener("keydown", onSplashKey, true);
      try { sessionStorage.setItem("splashSeen", "1"); } catch { /* sin storage */ }
      if (canFocusCmd()) requestAnimationFrame(() => $cmd.focus());
    };
    const onSplashKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      hideSplash();
    };
    $splash.addEventListener("click", hideSplash);
    document.addEventListener("keydown", onSplashKey, true);
    setTimeout(hideSplash, SPLASH_MS);
  }

  setLang(detectLang());
})();
