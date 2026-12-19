(() => {
  window.__reimuTagRouletteCleanups = window.__reimuTagRouletteCleanups || [];

  if (!window.__reimuTagRoulettePjaxBound) {
    window.__reimuTagRoulettePjaxBound = true;
    window.addEventListener("pjax:send", () => {
      const pending = window.__reimuTagRouletteCleanups || [];
      window.__reimuTagRouletteCleanups = [];
      pending.forEach((fn) => fn());
    });
  }

  const initRoulette = (roll) => {
    if (roll.dataset.tagRouletteInitialized !== undefined) return;

    const tagContainer = roll.querySelector(".roll-tags");
    const rollButton = roll.querySelector(".roll-button");
    if (!tagContainer) return;

    roll.dataset.tagRouletteInitialized = "true";

    const tagArray = (roll.dataset.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    let intervalId;
    let timeoutId;
    let settleId;
    let running = false;

    const clearTimers = () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (settleId !== undefined) window.clearTimeout(settleId);
      intervalId = undefined;
      timeoutId = undefined;
      settleId = undefined;
      running = false;
    };

    function rollTagRoulette() {
      if (running || !tagArray.length) return;
      running = true;
      tagContainer.replaceChildren();

      let spans = null;

      intervalId = window.setInterval(function () {
        const span = document.createElement("span");
        span.classList.add("ready", "blur");
        span.textContent =
          tagArray[Math.floor(Math.random() * tagArray.length)];
        tagContainer.appendChild(span);

        spans = tagContainer.querySelectorAll("span");
        spans.forEach((item) => item.classList.add("removing"));
      }, 200);

      timeoutId = window.setTimeout(function () {
        if (intervalId !== undefined) {
          window.clearInterval(intervalId);
          intervalId = undefined;
        }
        timeoutId = undefined;

        if (spans?.length) {
          for (let i = 0; i < spans.length - 1; i++) {
            tagContainer.removeChild(spans[i]);
          }
          settleId = window.setTimeout(function () {
            spans?.[spans.length - 1]?.classList.remove("blur");
            settleId = undefined;
            running = false;
          }, 100);
        } else {
          running = false;
        }
      }, 1000);
    }

    rollTagRoulette();

    const cleanup = () => {
      clearTimers();
      if (rollButton) {
        rollButton.removeEventListener("click", rollTagRoulette);
      }
      delete roll.dataset.tagRouletteInitialized;
    };
    window.__reimuTagRouletteCleanups.push(cleanup);

    if (rollButton) {
      rollButton.addEventListener("click", rollTagRoulette);
    }
  };

  const initRoulettes = () => {
    document.querySelectorAll(".roll").forEach(initRoulette);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRoulettes, { once: true });
  } else {
    initRoulettes();
  }
})();
