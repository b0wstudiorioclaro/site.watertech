(() => {
  const language = window.watertechLanguage;
  let dialog;
  let opener;
  let pending;
  let cookieChoice = null;
  const siteFolder = new URL(".", location.href).href;
  const choiceKey = "watertech-cookie-choice:" + siteFolder;
  const notice = document.createElement("section");
  notice.className = "cookie-notice";
  notice.hidden = true;
  notice.setAttribute("aria-labelledby", "cookie-notice-title");
  notice.innerHTML = `
    <div class="cookie-notice-heading">
      <img src="assets/a7712432d972b353.svg" alt="" width="28" height="24">
      <h2 id="cookie-notice-title">Cookies e privacidade</h2>
    </div>
    <p>Usamos registros locais para a navegação e para lembrar sua escolha. Atualmente, o site não usa cookies opcionais.</p>
    <div class="cookie-notice-links">
      <a class="privacy-link" href="politica-de-cookies.html" data-policy-document>Política de Cookies</a>
      <button class="privacy-link" type="button" data-cookie-settings>Gerenciar cookies</button>
    </div>
    <div class="cookie-notice-actions">
      <button class="privacy-action" type="button" data-cookie-choice="reject">Recusar</button>
      <button class="privacy-action" type="button" data-cookie-choice="accept">Aceitar</button>
    </div>`;
  function updateNotice() {
    notice.hidden = cookieChoice === "accept" || cookieChoice === "reject";
  }

  try {
    cookieChoice = localStorage.getItem(choiceKey);
    localStorage.removeItem("watertech-cookie-notice:" + siteFolder);
  } catch {
    // The notice remains dismissible when storage is unavailable.
  }
  notice.querySelectorAll("[data-cookie-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      cookieChoice = button.dataset.cookieChoice;
      try {
        localStorage.setItem(choiceKey, cookieChoice);
      } catch {
        // Keep the choice in memory for in-site navigation.
      }
      updateNotice();
    });
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== choiceKey && event.key !== null) return;
    cookieChoice = event.newValue;
    updateNotice();
  });
  language?.translate(notice);
  document.body.append(notice);
  if (window.watertechIntro) window.watertechIntro.then(updateNotice);
  else updateNotice();

  function openDialog(title, body, trigger) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "privacy-dialog";
      dialog.setAttribute("aria-labelledby", "privacy-dialog-title");
      dialog.innerHTML = `
        <header class="privacy-dialog-header">
          <h2 id="privacy-dialog-title" tabindex="-1"></h2>
          <form method="dialog"><button class="privacy-action" type="submit">Fechar</button></form>
        </header>
        <div class="privacy-dialog-body"></div>`;
      dialog.addEventListener("close", () => {
        document.documentElement.classList.remove("privacy-dialog-open");
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      });
      language?.translate(dialog);
      document.body.append(dialog);
    }

    if (!dialog.open) opener = trigger;
    const heading = dialog.querySelector("h2");
    const content = dialog.querySelector(".privacy-dialog-body");
    heading.textContent = language?.text(title) ?? title;
    content.replaceChildren(body);
    language?.translate(content);
    if (!dialog.open) {
      document.documentElement.classList.add("privacy-dialog-open");
      dialog.showModal();
    }
    content.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }

  function openSettings(trigger) {
    const template = document.createElement("template");
    template.innerHTML = `
      <p>Esta versão do site não usa cookies opcionais. O navegador mantém registros locais da abertura animada, da navegação e da sua escolha no aviso.</p>
      <p data-current-cookie-choice></p>
      <p><a href="politica-de-cookies.html" data-policy-document>Consultar a Política de Cookies</a></p>
      <div class="privacy-settings-actions">
        <button class="privacy-action" type="button" data-clear-intro>Limpar o registro da abertura nesta aba</button>
        <button class="privacy-action" type="button" data-reset-notice>Alterar escolha</button>
      </div>
      <p class="privacy-status" role="status"></p>`;
    const content = template.content;
    const choiceMessage = { accept: "Sua escolha atual é aceitar.", reject: "Sua escolha atual é recusar." };
    content.querySelector("[data-current-cookie-choice]").textContent = Object.hasOwn(choiceMessage, cookieChoice)
      ? choiceMessage[cookieChoice] : "Você ainda não registrou uma escolha.";
    const status = content.querySelector("[role=status]");
    content.querySelector("[data-clear-intro]").addEventListener("click", () => {
      try {
        sessionStorage.removeItem("watertech-intro:" + siteFolder);
        status.textContent = language?.text("O registro da abertura foi limpo nesta aba.") ?? "O registro da abertura foi limpo nesta aba.";
      } catch {
        status.textContent = language?.text("O navegador não disponibilizou o armazenamento desta aba.") ?? "O navegador não disponibilizou o armazenamento desta aba.";
      }
    });
    const resetNotice = content.querySelector("[data-reset-notice]");
    resetNotice.hidden = !notice.hidden;
    resetNotice.addEventListener("click", () => {
      cookieChoice = null;
      try {
        localStorage.removeItem(choiceKey);
      } catch {
        // Reset the dismissal in memory as well.
      }
      updateNotice();
      opener = notice.querySelector("[data-cookie-choice]");
      dialog.close();
    });
    openDialog("Gerenciar cookies", content, trigger);
  }

  async function openPolicy(link) {
    const request = new AbortController();
    pending = request;
    try {
      const response = await fetch(link.href, { signal: request.signal });
      if (!response.ok) throw new Error("Política indisponível");
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const article = page.querySelector(".policy-body");
      const title = page.querySelector("h1");
      if (!article || !title) throw new Error("Política indisponível");
      article.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
      const permalink = document.createElement("a");
      permalink.className = "privacy-permalink";
      permalink.href = link.href;
      permalink.textContent = "Abrir a versão em página";
      article.prepend(permalink);
      if (!request.signal.aborted) openDialog(title.textContent, article, link);
    } catch {
      if (!request.signal.aborted) location.assign(link.href);
    }
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest("[data-cookie-settings], a[data-policy-document]");
    if (!trigger || typeof window.HTMLDialogElement?.prototype.showModal !== "function") return;
    if (trigger.matches("a[data-policy-document]") && (!/^https?:$/.test(location.protocol) || trigger.origin !== location.origin)) return;
    event.preventDefault();
    pending?.abort();
    if (trigger.hasAttribute("data-cookie-settings")) openSettings(trigger);
    else openPolicy(trigger);
  });
})();
