(() => {
  const languages = {
    "pt-BR": { name: "Português (Brasil)", label: "PT", flag: "br", menu: "Selecionar idioma" },
    en: { name: "English", label: "EN", flag: "us", menu: "Select language" },
    es: { name: "Español", label: "ES", flag: "es", menu: "Seleccionar idioma" },
  };
  const url = new URL(location.href);
  const key = "watertech-language:" + new URL(".", url).href;
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* Storage is optional. */ }
  const explicitLanguage = url.searchParams.get("lang");
  const current = [explicitLanguage, saved].find(language => Object.hasOwn(languages, language)) || "pt-BR";
  const index = current === "en" ? 0 : 1;
  const excluded = "[translate=no], script, style, template, noscript, svg, code";
  const attributes = ["aria-label", "alt", "placeholder", "title", "aria-description"];

  function text(value) {
    if (current === "pt-BR" || !value?.trim()) return value;
    const normalized = value.trim().replace(/\s+/g, " ");
    const translations = window.watertechTranslations;
    if (!translations || !Object.hasOwn(translations, normalized)) return value;
    const translated = translations[normalized][index];
    if (!translated) return value;
    return value.replace(/\S(?:[\s\S]*\S)?/, () => translated);
  }

  function translate(root) {
    if (current === "pt-BR") return;
    for (const option of root.querySelectorAll("option:not([value])")) option.setAttribute("value", option.value);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement?.closest(excluded)) node.data = text(node.data);
    }
    for (const element of root.querySelectorAll(attributes.map(attribute => `[${attribute}]`).join(","))) {
      if (element.closest(excluded)) continue;
      for (const attribute of attributes) {
        if (element.hasAttribute(attribute)) element.setAttribute(attribute, text(element.getAttribute(attribute)));
      }
    }
  }

  function selectLanguage(language) {
    if (language === current) return;
    try { localStorage.setItem(key, language); } catch { /* The URL still selects the language. */ }
    url.searchParams.set("lang", language);
    location.replace(url.href);
  }

  if (explicitLanguage === current && saved !== current) {
    try { localStorage.setItem(key, current); } catch { /* The URL still selects the language. */ }
  }
  document.documentElement.lang = current;
  translate(document);
  window.watertechLanguage = { current, text, translate };

  const header = document.querySelector(".fixed-header");
  const brand = header?.querySelector('[data-name="Marca"]');
  const mobileButton = header?.querySelector(".mobile-menu-button");
  if (!brand || !mobileButton) return;

  const brandGroup = document.createElement("div");
  brandGroup.className = "header-brand";
  brand.before(brandGroup);
  brandGroup.append(brand);

  const active = languages[current];
  const picker = document.createElement("details");
  picker.className = "language-picker";
  picker.setAttribute("translate", "no");
  const summary = document.createElement("summary");
  summary.className = "language-trigger";
  summary.setAttribute("aria-label", `${active.menu} · ${active.name}`);
  summary.innerHTML = `<img alt="" width="20" height="14" src="assets/flag-${active.flag}.svg"><span>${active.label}</span>`;
  const options = document.createElement("ul");
  options.className = "language-options";
  for (const [language, option] of Object.entries(languages)) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.lang = language;
    button.setAttribute("aria-label", option.name);
    button.setAttribute("aria-pressed", String(language === current));
    button.innerHTML = `<img alt="" width="20" height="14" src="assets/flag-${option.flag}.svg"><span>${option.name}</span>`;
    button.addEventListener("click", () => {
      picker.open = false;
      summary.focus();
      selectLanguage(language);
    });
    item.append(button);
    options.append(item);
  }
  picker.append(summary, options);
  picker.addEventListener("toggle", () => {
    if (picker.open && mobileButton.getAttribute("aria-expanded") === "true") mobileButton.click();
  });

  const compact = matchMedia("(max-width: 1100px)");
  function placePicker() {
    picker.open = false;
    if (compact.matches) mobileButton.before(picker);
    else brandGroup.append(picker);
  }
  compact.addEventListener("change", placePicker);
  placePicker();

  picker.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !picker.open) return;
    event.stopPropagation();
    picker.open = false;
    summary.focus();
  });
  for (const eventName of ["pointerdown", "focusin"]) {
    document.addEventListener(eventName, (event) => {
      if (!picker.contains(event.target)) picker.open = false;
    });
  }
})();
