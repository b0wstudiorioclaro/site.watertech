(() => {
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const navigation = performance.getEntriesByType("navigation")[0];
  if (motionPreference.matches || navigation?.type === "back_forward") return;

  const siteFolder = new URL(".", location.href).href;
  const storageKey = "watertech-intro:" + siteFolder;

  try {
    if (navigation?.type !== "reload") {
      if (sessionStorage.getItem(storageKey)) return;
      if (document.referrer && new URL(".", document.referrer).href === siteFolder) return;
    }
    sessionStorage.setItem(storageKey, "1");
  } catch {
    // The intro also works when storage is unavailable.
  }

  const overlay = document.createElement("div");
  overlay.className = "site-preloader";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <div class="preloader-logo">
      <div class="preloader-symbol">
        <img src="assets/a7712432d972b353.svg" alt="" width="44" height="35">
        <span class="preloader-symbol-texture"></span>
      </div>
      <div class="preloader-wordmark">
        <img src="assets/d1a585cb085adb98.svg" alt="" width="138" height="37">
      </div>
    </div>`;

  document.documentElement.classList.add("preloader-active");
  window.watertechIntro = new Promise((resolve) => {
    function finish() {
      clearTimeout(timeout);
      motionPreference.removeEventListener("change", onMotionChange);
      document.removeEventListener("keydown", onKeyboard, true);
      overlay.remove();
      document.documentElement.classList.remove("preloader-active");
      resolve();
    }

    function onMotionChange(event) {
      if (event.matches) finish();
    }

    function onKeyboard(event) {
      if (event.key === "Tab" || event.key === "Escape") finish();
    }

    const timeout = setTimeout(finish, 2150);
    overlay.addEventListener("animationend", (event) => {
      if (event.target === overlay && event.animationName === "preloader-exit") finish();
    });
    motionPreference.addEventListener("change", onMotionChange);
    document.addEventListener("keydown", onKeyboard, true);
    document.body.append(overlay);
  });
})();
