const compactLayout = matchMedia("(max-width: 1100px)");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

function setMenuOpen(open) {
  const menuButton = document.querySelector(".mobile-menu-button");
  const mobileNav = document.querySelector("#mobile-nav");
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute("aria-expanded", String(open));
  mobileNav.hidden = !open;
  if (open) document.querySelector(".language-picker")?.removeAttribute("open");
}

compactLayout.addEventListener("change", () => setMenuOpen(false));
document.addEventListener("focusin", (event) => {
  const menu = document.querySelector("#mobile-nav:not([hidden])");
  if (menu && !event.target.closest(".fixed-header")) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  const menu = document.querySelector("#mobile-nav:not([hidden])");
  if (event.key === "Escape" && menu) {
    setMenuOpen(false);
    document.querySelector(".mobile-menu-button").focus();
  }
});
document.addEventListener("click", (event) => {
  if (event.target.closest(".mobile-menu-button")) setMenuOpen(document.querySelector("#mobile-nav").hidden);
  else if (!event.target.closest(".fixed-header")) setMenuOpen(false);
});

const { gsap, ScrollTrigger, ScrollSmoother, SplitText } = window;
let smoother;
let motion;
let focusingAnchor = false;
const introFinished = window.watertechIntro;

if (gsap && ScrollTrigger) gsap.registerPlugin(...[ScrollTrigger, ScrollSmoother, SplitText].filter(Boolean));

introFinished?.then(() => {
  ScrollTrigger?.refresh();
});

const revealCards = [
  '[data-name="Três soluções"] > a',
  '[data-name="Linhas na loja oficial"] > a',
  '[data-name="Galeria de resultados"] > a',
  '[data-name="Linha de cases"] > a',
  '[data-name^="Case em destaque ·"]',
  '[data-name="Índice das áreas"] > a',
  '[data-name="Aplicações e produtos"] > div',
  '[data-name="Etapas"] > div',
  '[data-name="Indicadores"] > [data-name="Interno / Indicador"]',
  '[data-name="Indicadores do case"] [data-name="Indicadores"] > div',
  '[data-name="Canais"] > div',
  '[data-name="Fotos"] > div',
  '[data-name="Desafio, solução e resultados"] > div',
  '[data-name="Lista de valores"] > *',
  '[data-name="Setores produtivos"] [data-name^="Segmentos "] > *',
  '[data-name="Marca e quatro grupos"] > div',
  '[data-name="Fotografia e perfil"] > [data-name^="Fotografia"]',
  '[data-name="Fotografia e compromisso"] > [data-name^="Fotografia"]',
  '[data-name="Onde estamos"] > [data-name^="Mapa"]',
  '[data-name="Fotos"] > img',
  ".operations-carousel",
  ".quality-records > li",
  ".faq-list > details",
  ".policy-inventory > div",
].join(", ");

const revealHeadings = "[data-reveal], [data-reveal-hero], h1, h2, h3, h4, [role=heading]";
const revealBody = ".page-section p, .policy-body p";
const motionExcluded = "form, details, .operation-slide, [hidden], [aria-hidden=true]";
const textControls = "a, button, input, select, textarea, [tabindex], [aria-hidden=true]";

function observeReveals(content) {
  const pending = new Map();
  const visible = new Set();
  const header = document.querySelector(".fixed-header");
  let ready = false;
  let ticking = false;

  function syncTicker() {
    const needed = ready && visible.size > 0;
    if (needed === ticking) return;
    ticking = needed;
    if (needed) gsap.ticker.add(update);
    else gsap.ticker.remove(update);
  }

  function finish(element) {
    pending.delete(element);
    visible.delete(element);
    observer.unobserve(element);
  }

  function update() {
    const height = window.innerHeight;
    const headerBottom = header?.getBoundingClientRect().bottom || 0;
    // The smooth scroll can still be moving after the native scrollbar reaches the end.
    const atPageEnd = content.getBoundingClientRect().bottom <= height + 2;
    const positions = [...visible].map((element) => [element, element.getBoundingClientRect()]);

    for (const [element, rect] of positions) {
      if (rect.top >= height || rect.bottom <= headerBottom) continue;
      const { animation, offset } = pending.get(element);
      const start = height * (0.96 - (compactLayout.matches ? 0 : offset));
      const end = height * 0.7;
      const progress = gsap.utils.clamp(0, 1, (start - rect.top) / (start - end));

      // Use the position rendered by ScrollSmoother, not the native scroll target.
      if ((window.scrollY < 2 && rect.top <= start) || (atPageEnd && progress < 1)) {
        finish(element);
        animation.play();
      } else if (progress > animation.totalProgress()) {
        animation.totalProgress(progress);
        if (progress === 1) finish(element);
      }
    }
    syncTicker();
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && pending.has(target)) visible.add(target);
      else visible.delete(target);
    }
    syncTicker();
  });

  return {
    add(element, targets, from, { offset = 0, to } = {}) {
      const options = { ease: "power2.out", paused: true };
      const animation = to
        ? gsap.fromTo(targets, from, { ...options, ...to, immediateRender: true })
        : gsap.from(targets, { ...options, ...from });
      pending.set(element, { animation, offset });
      observer.observe(element);
    },
    start() {
      ready = true;
      syncTicker();
    },
    disconnect() {
      ready = false;
      syncTicker();
      observer.disconnect();
    },
  };
}

function mountMotion(page) {
  if (!gsap || !ScrollTrigger) return;
  motion = gsap.matchMedia();
  motion.add({ animate: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1101px)" }, (context) => {
    if (!context.conditions.animate) return;
    if (context.conditions.desktop) {
      smoother = ScrollSmoother?.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 0.8,
        smoothTouch: 0,
        onFocusIn: () => !focusingAnchor,
      });
    }

    const reveals = typeof IntersectionObserver === "function" ? observeReveals(page.parentElement) : null;
    const splits = [];
    let mounted = true;
    context.add("mountReveals", () => {
      if (!reveals) return;

      const cardsPerRow = new Map();
      page.querySelectorAll(revealCards).forEach((card) => {
        if (card.parentElement.closest(revealCards)) return;
        const index = cardsPerRow.get(card.parentElement) || 0;
        cardsPerRow.set(card.parentElement, index + 1);
        const offset = Math.min(index, 3) * 0.03;
        reveals.add(card, card, { opacity: 0.28, y: "+=30", duration: 0.85 }, { offset });
      });

      page.querySelectorAll(revealHeadings).forEach((heading) => {
        if (!heading.textContent.trim() || heading.closest(motionExcluded) || heading.parentElement.closest(revealHeadings)) return;
        const hero = heading.hasAttribute("data-reveal-hero");
        if (!SplitText || heading.querySelector(textControls)) {
          reveals.add(heading, heading, { opacity: 0.25, y: "+=14", filter: "blur(4px)", duration: 0.8 });
          return;
        }
        const split = SplitText.create(heading, {
          type: hero ? "words,chars" : "words",
          tag: "span",
          wordsClass: "reveal-word",
          charsClass: "reveal-char",
          aria: "auto",
        });
        splits.push(split);
        if (hero) {
          reveals.add(heading, split.chars, {
            opacity: 0, yPercent: 108, rotationX: -65, filter: "blur(12px)",
            transformOrigin: "center bottom", transformPerspective: 700,
          }, {
            to: {
              opacity: 1, yPercent: 0, rotationX: 0, filter: "blur(0px)",
              duration: 0.88, ease: "power4.out",
              stagger: { amount: Math.min((split.chars.length - 1) * 0.028, 0.88) },
              clearProps: "transform,transformOrigin,opacity,filter",
            },
          });
        } else {
          revealWords(heading, split.words, 0.065);
        }
      });

      page.querySelectorAll(revealBody).forEach((text) => {
        if (!text.textContent.trim() || text.closest(`${motionExcluded}, ${revealHeadings}, ${revealCards}`)) return;
        const lead = text.closest(".page-hero");
        if (lead || !SplitText || text.querySelector(textControls) || text.textContent.trim().split(/\s+/).length > 32) {
          reveals.add(text, text, { opacity: 0.36, y: "+=16", filter: "blur(3px)", duration: 0.8 });
          return;
        }
        const split = SplitText.create(text, { type: "words", tag: "span", wordsClass: "reveal-word", aria: "none" });
        splits.push(split);
        revealWords(text, split.words, 0.03);
      });

      function revealWords(element, words, spacing) {
        reveals.add(element, words, { opacity: 0, yPercent: -72, filter: "blur(8px)" }, {
          to: {
            ease: "none",
            keyframes: [
              { opacity: 0.62, yPercent: 8, filter: "blur(4px)", duration: 0.32, ease: "none" },
              { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 0.36, ease: "power2.out", clearProps: "transform,opacity,filter" },
            ],
            stagger: { amount: Math.min((words.length - 1) * spacing, 0.75) },
          },
        });
      }

      ScrollTrigger.refresh();
      Promise.resolve(introFinished).then(() => {
        if (mounted) reveals.start();
      });
    });

    if (document.fonts.status === "loaded") context.mountReveals();
    else document.fonts.ready.then(() => {
      if (mounted) context.mountReveals();
    });

    return () => {
      mounted = false;
      reveals?.disconnect();
      splits.forEach((split) => split.revert());
      smoother?.kill();
      smoother = undefined;
    };
  });
}

function focusSection(section) {
  if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
  focusingAnchor = true;
  section.focus({ preventScroll: true });
  focusingAnchor = false;
}

function scrollToSection(section, animate = !reduceMotion.matches) {
  const headerHeight = document.querySelector(".fixed-header")?.getBoundingClientRect().height || 0;
  if (smoother) {
    const top = section.getBoundingClientRect().top + smoother.scrollTop();
    smoother.scrollTo(Math.max(0, top - headerHeight - 16), animate);
  } else {
    const top = section.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: animate ? "smooth" : "instant" });
  }
}

function syncHeroVideo() {
  const video = document.querySelector("[data-hero-video]");
  if (!video) return;
  if (!reduceMotion.matches && !document.hidden) {
    video.muted = true;
    video.play().catch(() => {
      // The poster stays visible if the browser blocks playback.
    });
  } else {
    video.pause();
  }
}

reduceMotion.addEventListener("change", syncHeroVideo);
document.addEventListener("visibilitychange", syncHeroVideo);

function mountContactForm(form) {
  const text = window.watertechLanguage?.text || (value => value);
  const errors = form.querySelector(".form-errors");
  const fields = [...form.querySelectorAll(".contact-input")];
  const status = form.querySelector('[role="status"]');
  form.noValidate = true;

  function validate(field) {
    const telephone = field.type === "tel" && field.value.trim() && field.value.replace(/\D/g, "").length < 8;
    if (telephone) field.setCustomValidity(text("Informe um telefone válido, incluindo o DDD quando aplicável."));
    else field.setCustomValidity("");
    const empty = field.required && !field.value.trim();
    field.toggleAttribute("data-invalid", empty || !field.validity.valid);
    if (field.hasAttribute("data-invalid")) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
    return !field.hasAttribute("data-invalid");
  }

  function showErrors(invalid) {
    errors.hidden = invalid.length === 0;
    errors.textContent = invalid.map(field => {
      const label = field.labels?.[0]?.textContent.replace(/\s*\*$/, "").trim();
      if (!field.value.trim()) return text("Preencha o campo {label}.").replace("{label}", () => label);
      if (field.validity.typeMismatch && field.type === "email") return text("Informe um endereço de e-mail válido.");
      return label + ". " + field.validationMessage;
    }).join(" ");
    fields.forEach(field => {
      if (invalid.includes(field)) field.setAttribute("aria-describedby", errors.id);
      else field.removeAttribute("aria-describedby");
    });
  }

  form.addEventListener("input", ({ target }) => {
    if (!fields.includes(target) || errors.hidden) return;
    validate(target);
    showErrors(fields.filter(field => field.hasAttribute("data-invalid")));
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    showErrors(invalid);
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = new FormData(form);
    const subject = "Solicitação WaterTech de " + data.get("empresa");
    const message = [
      "Nome: " + data.get("nome"),
      "Empresa: " + data.get("empresa"),
      "E-mail: " + data.get("email"),
      "Telefone / WhatsApp: " + data.get("telefone"),
      "Área de interesse: " + data.get("area"),
    ];
    if (data.get("consentimento") === "sim") message.push("Autorização para contato sobre esta solicitação: sim.");
    message.push("", data.get("mensagem"));
    status.textContent = text("Confirme o envio no seu aplicativo de e-mail.");
    window.location.href = form.getAttribute("action") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message.join("\n"));
  });
}

function mountPage(page) {
  const video = page.querySelector("[data-hero-video]");
  if (video && introFinished) {
    introFinished.then(() => { if (video.isConnected) syncHeroVideo(); });
  } else if (video) {
    syncHeroVideo();
  }
  const faqEntries = [...page.querySelectorAll(".faq-item")];
  faqEntries.forEach((entry) => {
    entry.addEventListener("toggle", () => {
      if (entry.open) {
        faqEntries.forEach((other) => {
          if (other !== entry) other.open = false;
        });
      }
      ScrollTrigger?.refresh();
    });
  });

  page.querySelectorAll(".operations-carousel").forEach((carousel) => {
    const cards = [...carousel.querySelectorAll("[data-slide]")]
      .sort((first, second) => Number(first.dataset.slide) - Number(second.dataset.slide));
    const dots = [...carousel.querySelectorAll("[data-slide-index]")];
    let current = Number(carousel.dataset.activeSlide) || 0;
    let gesture;
    let swiped = false;

    let timer;
    let visible = false;
    let paused = false;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "rotation";
    carousel.querySelector('[data-name="Controles"]').append(toggle);
    function schedule() {
      clearTimeout(timer);
      toggle.hidden = reduceMotion.matches;
      if (visible && !paused && !gesture && !reduceMotion.matches && !document.hidden)
        timer = setTimeout(() => selectSlide(current + 1), 4000);
    }
    function pause(value) {
      paused = value;
      toggle.classList.toggle("play", paused);
      const labels = { en: ["Pause", "Play"], es: ["Pausar", "Reanudar"] };
      toggle.setAttribute("aria-label", (labels[document.documentElement.lang] || ["Pausar", "Retomar"])[Number(paused)]);
      schedule();
    }
    pause(false);
    toggle.onclick = () => pause(!paused);
    carousel.onfocusin = e => { if (e.target !== toggle && e.target.matches(":focus-visible")) pause(true); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(carousel);
    document.addEventListener("visibilitychange", schedule);
    reduceMotion.addEventListener("change", schedule);
    carousel.addEventListener("dispose", () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      reduceMotion.removeEventListener("change", schedule);
    });
    function selectSlide(index) {
      schedule();
      current = (index + cards.length) % cards.length;
      cards.forEach((card, cardIndex) => {
        const distance = (cardIndex - current + cards.length) % cards.length;
        const position = { 0: "current", 1: "next", [cards.length - 1]: "previous" }[distance] || "hidden";
        card.dataset.side = distance > cards.length / 2 ? "left" : "right";
        card.dataset.position = position;
        card.setAttribute("aria-hidden", String(position === "hidden"));
        if (card.matches("button")) card.tabIndex = -1;
      });
      dots.forEach((dot) => dot.setAttribute("aria-current", String(Number(dot.dataset.slideIndex) === current)));
    }

    carousel.addEventListener("pointerdown", (event) => {
      swiped = false;
      if (!event.isPrimary || event.pointerType !== "touch" || event.target.closest("[data-slide-index], [data-slide-step]")) return;
      clearTimeout(timer);
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    carousel.addEventListener("pointercancel", () => { gesture = undefined; schedule(); });
    carousel.addEventListener("pointerup", (event) => {
      if (gesture?.id !== event.pointerId) return;
      const distance = event.clientX - gesture.x;
      const vertical = event.clientY - gesture.y;
      gesture = undefined; schedule();
      if (Math.abs(distance) < Math.max(36, Math.abs(vertical) * 1.3)) return;
      swiped = true;
      selectSlide(current + (distance < 0 ? 1 : -1));
    });
    carousel.addEventListener("click", (event) => {
      const button = event.target.closest("[data-slide-index], [data-slide-step], [data-slide]");
      if (!button || (swiped && event.detail !== 0 && button.hasAttribute("data-slide"))) return;
      const { slideIndex, slideStep, slide } = button.dataset;
      selectSlide(slideStep ? current + Number(slideStep) : Number(slideIndex ?? slide));
    });
    carousel.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      selectSlide(current + (event.key === "ArrowRight" ? 1 : -1));
    });
    if (cards.length) selectSlide(current);
  });

  page.querySelectorAll("[data-contact-form]").forEach(mountContactForm);

  mountMotion(page);
}

mountPage(document.querySelector(".page-canvas"));

const pageContainer = document.querySelector("#smooth-content");
const fixedHeader = document.querySelector(".fixed-header");
const canLoadRoutes = /^https?:$/.test(location.protocol);
const scrollPositions = new Map();
let renderedUrl = new URL(location.href);
let entry = history.state?.watertechEntry || Date.now();
let routeRequest;
let pageTransition;

if (canLoadRoutes) {
  history.scrollRestoration = "manual";
  history.replaceState({ ...history.state, watertechEntry: entry }, "");
  scrollPositions.set(entry, window.scrollY);
  window.addEventListener("scroll", () => scrollPositions.set(entry, window.scrollY), { passive: true });
  window.addEventListener("popstate", ({ state }) => {
    const url = new URL(location.href);
    const destination = state?.watertechEntry;
    if (url.pathname === renderedUrl.pathname && url.search === renderedUrl.search) {
      routeRequest?.abort();
      entry = destination || entry;
      renderedUrl = url;
      restorePosition(url, scrollPositions.get(destination));
      return;
    }
    loadRoute(url, { destination, backOrForward: true });
  });
}

function findAnchor(hash) {
  return hash ? document.getElementById(hash.slice(1)) : null;
}

function restorePosition(url, savedPosition) {
  if (Number.isFinite(savedPosition)) {
    if (smoother) smoother.scrollTop(savedPosition);
    else window.scrollTo({ top: savedPosition, behavior: "instant" });
    return;
  }
  const section = findAnchor(url.hash);
  if (section) scrollToSection(section, false);
  else window.scrollTo({ top: 0, behavior: "instant" });
}

async function loadRoute(url, { destination, backOrForward = false } = {}) {
  routeRequest?.abort();
  pageTransition?.skipTransition();
  const request = new AbortController();
  routeRequest = request;

  try {
    const response = await fetch(url, { signal: request.signal });
    if (!response.ok) throw new Error("Falha ao carregar a página");

    const nextDocument = new DOMParser().parseFromString(await response.text(), "text/html");
    const nextPage = nextDocument.querySelector(".page-canvas");
    const nextHeader = nextDocument.querySelector(".fixed-header");
    if (!nextPage || !nextHeader) throw new Error("Página fora do site");
    if (request.signal.aborted) return;

    const commit = () => {
      if (request.signal.aborted) return;
      scrollPositions.set(entry, window.scrollY);
      pageContainer.querySelector("[data-hero-video]")?.pause();
      motion?.revert();
      document.title = window.watertechLanguage?.text(nextDocument.title) ?? nextDocument.title;
      document.body.className = nextDocument.body.className;
      const activeLinks = new Map(
        [...nextHeader.querySelectorAll("nav a[aria-current]")].map((link) => [
          link.getAttribute("href"),
          link.getAttribute("aria-current"),
        ])
      );
      fixedHeader.querySelectorAll("nav a").forEach((link) => {
        const active = activeLinks.get(link.getAttribute("href"));
        if (active) link.setAttribute("aria-current", active);
        else link.removeAttribute("aria-current");
      });
      pageContainer.querySelector(".operations-carousel")?.dispatchEvent(new Event("dispose"));
      pageContainer.replaceChildren(nextPage);
      window.watertechLanguage?.translate(nextPage);

      if (!backOrForward) {
        destination = Math.max(Date.now(), entry + 1);
        history.pushState({ watertechEntry: destination }, "", url);
      }
      entry = destination || Date.now();
      renderedUrl = url;
      if (!backOrForward) focusSection(nextPage);
      if (!backOrForward) window.scrollTo({ top: 0, behavior: "instant" });
      mountPage(nextPage);
      restorePosition(url, backOrForward ? scrollPositions.get(entry) : undefined);
      ScrollTrigger?.refresh();
    };

    if (!reduceMotion.matches && document.startViewTransition) {
      pageTransition = document.startViewTransition(commit);
      await pageTransition.finished;
    } else {
      commit();
      if (!reduceMotion.matches && gsap) gsap.fromTo(pageContainer, { opacity: 0.5 }, { opacity: 1, duration: 0.22, clearProps: "opacity" });
    }
  } catch (error) {
    if (request.signal.aborted) return;
    if (backOrForward) location.reload();
    else location.assign(url.href);
  }
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest("a[href]");
  if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
  const url = new URL(link.href);
  const samePage = url.pathname === renderedUrl.pathname && url.search === renderedUrl.search && url.origin === renderedUrl.origin;
  const section = samePage && findAnchor(url.hash);

  if (section) {
    event.preventDefault();
    routeRequest?.abort();
    pageTransition?.skipTransition();
    if (url.hash !== location.hash) {
      if (canLoadRoutes) {
        scrollPositions.set(entry, window.scrollY);
        entry = Math.max(Date.now(), entry + 1);
      }
      history.pushState({ watertechEntry: entry }, "", url);
    }
    renderedUrl = url;
    setMenuOpen(false);
    focusSection(section);
    scrollToSection(section);
  } else if (samePage && !url.hash) {
    event.preventDefault();
    routeRequest?.abort();
    pageTransition?.skipTransition();
    setMenuOpen(false);
    if (location.hash) history.replaceState(history.state, "", url);
    renderedUrl = url;
    const main = pageContainer.querySelector(".page-canvas");
    focusSection(main);
    if (smoother) smoother.scrollTo(0, !reduceMotion.matches);
    else window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "instant" : "smooth" });
  } else if (canLoadRoutes && url.origin === location.origin && url.pathname.endsWith(".html")) {
    event.preventDefault();
    setMenuOpen(false);
    loadRoute(url);
  }
});
