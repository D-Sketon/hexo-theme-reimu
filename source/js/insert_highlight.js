(() => {
  _$$("pre").forEach((element) => {
    const parent = element.parentNode;
    if (!parent.classList.contains("gutter")) {
      const div = document.createElement("div");
      div.className = "code-area";
      parent.replaceChild(div, element);
      div.appendChild(element);
    }
  });

  const codeFigcaption = `
  <div class="code-figcaption">
    <div class="code-left-wrap">
      <div class="code-decoration"></div>
      <div class="code-lang"></div>
    </div>
    <div class="code-right-wrap">
      <div class="code-copy icon-copy"></div>
      <div class="icon-chevron-down code-expand"></div>
    </div>
  </div>`;
  const reimuConfig = window.REIMU_CONFIG?.code_block || {};
  const expandThreshold = reimuConfig.expand;

  _$$("figure.highlight").forEach((element) => {
    if (!element.querySelector(".code-figcaption")) {
      element.insertAdjacentHTML("afterbegin", codeFigcaption);
    }
    if (expandThreshold !== undefined) {
      if (
        expandThreshold === false ||
        (typeof expandThreshold === "number" &&
          element.querySelectorAll("td.code .line").length > expandThreshold)
      ) {
        element.classList.add("code-closed");
        // force rerender element to refresh AOS
        element.style.display = "none";
        void element.offsetWidth;
        element.style.display = "";
      }
    }
    // 代码语言
    const codeLanguage = element.className.split(" ")[1];
    if (codeLanguage) {
      const langName = codeLanguage
        .replace("line-numbers", "")
        .replace("language-", "")
        .trim()
        .toUpperCase();

      const langElement = element.querySelector(".code-lang");
      if (langElement) langElement.innerText = langName;
    }
  });

  // 代码收缩
  _$$(".code-expand").forEach((element) => {
    element.off("click").on("click", () => {
      element.closest("figure")?.classList.toggle("code-closed");
    });
  });

  const tips = window.REIMU_CONFIG?.clipboard_tips || {};

  // 获取本地化文本
  const getLocalizedText = (config, defaultText) => {
    if (typeof config === "string") return config;
    if (typeof config === "object") {
      const lang = document.documentElement.lang.toLowerCase();
      const key = Object.keys(config).find((k) => k.toLowerCase() === lang);
      if (key && config[key]) return config[key];
    }
    return defaultText;
  };

  const fallbackCopy = (value) => {
    const isRTL = document.documentElement.getAttribute("dir") === "rtl";
    const fakeElement = document.createElement("textarea");
    // Prevent zooming on iOS
    fakeElement.style.fontSize = "12pt";
    fakeElement.style.border = "0";
    fakeElement.style.padding = "0";
    fakeElement.style.margin = "0";
    fakeElement.style.position = "absolute";
    fakeElement.style[isRTL ? "right" : "left"] = "-9999px";
    fakeElement.style.top = `${window.pageYOffset || document.documentElement.scrollTop}px`;
    fakeElement.setAttribute("readonly", "");
    fakeElement.value = value;
    document.body.appendChild(fakeElement);

    fakeElement.select();
    fakeElement.setSelectionRange(0, fakeElement.value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    fakeElement.remove();
    return copied;
  };

  const copyText = async (value) => {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        // fall through to fallback
      }
    }
    return fallbackCopy(value);
  };

  const showCopyTip = (trigger, success) => {
    const icon = success ? "icon-check" : "icon-times";
    trigger.classList.add(icon);
    trigger.classList.remove("icon-copy");
    const tipText = success
      ? getLocalizedText(tips.success, "Copy successfully (*^▽^*)")
      : getLocalizedText(tips.fail, "Copy failed (ﾟ⊿ﾟ)ﾂ");
    const tooltip = _$("#copy-tooltip");
    tooltip.innerText = tipText;
    tooltip.style.opacity = 1;
    setTimeout(() => {
      tooltip.style.opacity = 0;
      trigger.classList.add("icon-copy");
      trigger.classList.remove(icon);
    }, 1000);
  };

  // 代码复制
  _$$(".code-copy").forEach((element) => {
    element.off("click").on("click", async () => {
      const codeElement =
        element.parentNode.parentNode.parentNode.querySelector("td.code");
      let selectedText = codeElement?.innerText || "";

      if (
        tips.copyright?.enable &&
        selectedText.length >= tips.copyright?.count
      ) {
        selectedText += "\n\n" + (tips.copyright?.content ?? "");
      }

      const copied = selectedText ? await copyText(selectedText) : false;
      showCopyTip(element, copied);
      if (copied) {
        element.focus({ preventScroll: true });
        window.getSelection()?.removeAllRanges();
      }
    });
  });

  // Since we add code-closed class to the figure element, we need to refresh AOS
  window.AOS?.refresh();
})();
