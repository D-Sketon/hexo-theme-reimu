(() => {
  const config = window.REIMU_SEARCH_CONFIG;
  if (!config) return;

  const popup = _$(".popup");
  const popupTrigger = _$(".popup-trigger");
  const popupClose = _$(".popup-btn-close");
  if (!popup) return;

  let engineLoaded = false;
  let enginePromise = null;
  let keydownHandler = null;

  const loadEngine = () => {
    if (engineLoaded) return Promise.resolve();
    if (enginePromise) return enginePromise;
    enginePromise = (async () => {
      if (config.type === "algolia") {
        await loadScriptOnce(config.algolia.src, config.algolia.integrity);
        await loadScriptOnce(
          config.instantsearch.src,
          config.instantsearch.integrity
        );
      }
      await loadScriptOnce(config.script);
      engineLoaded = true;
    })().catch((error) => {
      enginePromise = null;
      throw error;
    });
    return enginePromise;
  };

  const closePopup = () => {
    popup.classList.remove("show");
    _$("#mask")?.classList.add("hide");
    if (_$("#container")) _$("#container").style.marginRight = "";
    if (_$("#header-nav")) _$("#header-nav").style.marginRight = "";
    document.body.style.overflow = "";
    if (keydownHandler) {
      document.removeEventListener("keydown", keydownHandler);
      keydownHandler = null;
    }
    _$("#nav-search-btn")?.focus();
  };
  popup.__closePopup = closePopup;

  const openPopup = () => {
    const scrollWidth = window.innerWidth - document.documentElement.offsetWidth;
    _$("#container").style.marginRight = scrollWidth + "px";
    _$("#header-nav").style.marginRight = scrollWidth + "px";
    popup.classList.add("show");
    _$("#mask").classList.remove("hide");
    document.body.style.overflow = "hidden";
    setTimeout(() => {
      _$("#reimu-search-input input")?.focus();
    }, 100);

    if (keydownHandler) {
      document.removeEventListener("keydown", keydownHandler);
    }
    keydownHandler = (e) => {
      const focusables = popup.querySelectorAll("input, [href]");
      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];
      if (e.key === "Escape") {
        closePopup();
      } else if (e.key === "Tab" && focusables.length) {
        if (e.shiftKey && document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable?.focus();
        } else if (!e.shiftKey && document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable?.focus();
        }
      }
    };
    document.addEventListener("keydown", keydownHandler);

    loadEngine()
      .then(() => {
        setTimeout(() => {
          if (popup.classList.contains("show")) {
            _$("#reimu-search-input input")?.focus();
          }
        }, 50);
      })
      .catch((error) => console.error(error));
  };

  popupTrigger?.off("click").on("click", (event) => {
    event.stopPropagation();
    openPopup();
  });

  popupClose?.off("click").on("click", () => {
    popup.__closePopup?.();
  });
})();
