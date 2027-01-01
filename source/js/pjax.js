async function loadScripts(scripts) {
  for (const script of scripts) {
    const src = script.getAttribute("src");
    const scriptElement = document.createElement("script");
    if (script.type) scriptElement.type = script.type;
    if (src) {
      scriptElement.src = script.src;
      if (script.integrity) scriptElement.integrity = script.integrity;
      if (script.crossOrigin) scriptElement.crossOrigin = script.crossOrigin;
    } else {
      scriptElement.text = script.text;
    }
    try {
      await new Promise((resolve, reject) => {
        if (src) {
          scriptElement.onload = resolve;
          scriptElement.onerror = reject;
        }
        document.head.appendChild(scriptElement);
        if (!src) resolve();
      });
    } catch (error) {
      console.error(`Failed to load script: ${src || "inline script"}`, error);
    }
  }
}

if (window.Pjax) {
  Pjax.prototype.getElements = function () {
    const i18nLanguages = window.REIMU_CONFIG.i18n_languages;
    const basePathname = new URL(window.REIMU_CONFIG.base).pathname.replace(
      /\/?$/,
      "/",
    );
    const currentUrl = window.location.href;
    const currentPathname = new URL(currentUrl).pathname.replace(
      basePathname,
      "",
    );
    const getLangIndex = (pathname) =>
      i18nLanguages.findIndex((lang) => pathname.startsWith(lang));
    const currentLang = i18nLanguages ? getLangIndex(currentPathname) : 0;
    const pjaxLinks = [];

    for (const aLink of document.querySelectorAll("a[href]")) {
      const aLinkHref = aLink.getAttribute("href");
      if (
        aLink.target === "_blank" ||
        aLink.rel?.includes("noopener") ||
        /^(mailto|tel|javascript|data|vbscript):/.test(aLinkHref)
      ) {
        continue;
      }
      if (!i18nLanguages) {
        pjaxLinks.push(aLink);
        continue;
      }

      const absolutePathname = new URL(aLinkHref, currentUrl).pathname.replace(
        basePathname,
        "",
      );
      if (
        !absolutePathname ||
        !currentPathname ||
        currentLang === getLangIndex(absolutePathname)
      ) {
        pjaxLinks.push(aLink);
      }
    }
    return pjaxLinks;
  };
}

const classSwitch = function (oldEl, newEl) {
  oldEl.className = newEl.className;
  this.onSwitch();
};

const scriptSwitch = (useInnerHTML) =>
  function (oldEl, newEl) {
    loadScripts([...newEl.querySelectorAll("script")]);
    if (useInnerHTML) {
      oldEl.innerHTML = newEl.innerHTML;
    } else {
      oldEl.outerHTML = newEl.outerHTML;
    }
    this.onSwitch();
  };

window.Pjax &&
  new window.Pjax({
    selectors: [
      "#header>img",
      "#header>picture",
      "head title",
      "#header-title",
      "#subtitle-wrap",
      "#main",
      "#content",
      ".sidebar-widget",
      ".sidebar-wrapper",
      ".sidebar-wrapper-container",
      "#mobile-nav",
      "#lazy-script",
      "#i18n-nav",
    ],
    switches: {
      ".sidebar-wrapper-container": classSwitch,
      "#content": classSwitch,
      "#header-title": Pjax.switches.outerHTML,
      "#subtitle-wrap": Pjax.switches.outerHTML,
      "#main": scriptSwitch(false),
      "#mobile-nav": Pjax.switches.outerHTML,
      "#lazy-script": scriptSwitch(true),
    },
    cacheBust: false,
  });

window.addEventListener("pjax:success", () => {
  _$$("script[data-pjax]").forEach((element) => {
    const {
      src,
      onload,
      crossOrigin,
      integrity,
      className,
      id,
      type,
    } = element;
    const script = document.createElement("script");
    id && (script.id = id);
    className && (script.className = className);
    type && (script.type = type);
    script.dataset.pjax = "";
    onload && (script.onload = onload);
    integrity && (script.integrity = integrity);
    crossOrigin && (script.crossOrigin = crossOrigin);
    if (src) {
      script.src = src;
      script.async = false;
    } else {
      script.textContent = element.textContent;
    }
    element.replaceWith(script);
  });
});

window.addEventListener("pjax:complete", () => {
  _$("#header-nav")?.classList.remove("header-nav-hidden");
  const mode =
    window.localStorage.getItem("dark_mode") ||
    document.documentElement.getAttribute("data-theme-mode") ||
    "auto";
  document.body.dispatchEvent(
    new CustomEvent("reimu:theme-set", {
      detail: {
        isDark:
          mode === "true" ||
          (mode === "auto" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches),
        mode,
      },
    }),
  );
  // destroy waline
  if (window.walineInstance) {
    window.walineInstance.destroy();
    window.walineInstance = null;
  }
});

window.addEventListener("pjax:send", () => {
  // destroy panZoom
  if (window.__panZoomList) {
    window.__panZoomList.forEach((panZoom) => panZoom.destroy());
    window.__panZoomList = [];
  }
});

if (window.startLoading) window.addEventListener("pjax:send", startLoading);
if (window.endLoading) window.addEventListener("pjax:complete", endLoading);
if (window.aosInit) window.addEventListener("pjax:success", aosInit);
