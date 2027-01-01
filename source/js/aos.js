// simplify from https://github.com/michalsnik/aos
var __aosScrollHandler;
var __aosResizeHandler;
var __aosResizeObserver;

(() => {
  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  let options = {
    offset: 120,
    delay: 0,
    duration: 400,
    once: false,
    throttleDelay: 99,
    debounceDelay: 50,
  };
  let elements = [];
  let initialized = false;

  const collect = () => [..._$$("[data-aos]")].map((node) => ({ node }));

  const setState = (el, threshold) => {
    if (threshold > el.position) {
      el.node.classList.add("aos-animate");
    } else if (!options.once) {
      el.node.classList.remove("aos-animate");
    }
  };

  const handleScroll = () => {
    const threshold = window.innerHeight + window.scrollY;
    elements.forEach((el) => setState(el, threshold));
  };

  const prepare = () => {
    elements.forEach((el) => {
      el.node.classList.add("aos-init");
      let top = 0;
      for (let node = el.node; node; node = node.offsetParent) {
        top += node.offsetTop - (node.tagName !== "BODY" ? node.scrollTop : 0);
      }
      el.position = top + options.offset;
    });
  };

  const refresh = () => {
    if (!initialized) return;
    prepare();
    handleScroll();
    return elements;
  };

  const start = () => {
    initialized = true;
    refresh();
  };

  const refreshHard = () => {
    elements = collect();
    refresh();
  };

  const init = (opts) => {
    options = { ...options, ...opts };
    document.body.setAttribute("data-aos-easing", options.easing);
    document.body.setAttribute("data-aos-duration", options.duration);
    document.body.setAttribute("data-aos-delay", options.delay);

    elements = collect();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
      start();
    }

    if (__aosResizeHandler) {
      window.off("resize", __aosResizeHandler);
      window.off("orientationchange", __aosResizeHandler);
    }
    __aosResizeHandler = debounce(refresh, options.debounceDelay);
    window.on("resize", __aosResizeHandler);
    window.on("orientationchange", __aosResizeHandler);

    if (__aosScrollHandler) {
      window.off("scroll", __aosScrollHandler);
    }
    __aosScrollHandler = throttle(handleScroll, options.throttleDelay);
    window.on("scroll", __aosScrollHandler);

    if (window.ResizeObserver && _$("#main")) {
      __aosResizeObserver?.disconnect?.();
      __aosResizeObserver = new ResizeObserver(
        debounce(refresh, options.debounceDelay)
      );
      __aosResizeObserver.observe(_$("#main"));
    }

    return elements;
  };

  window.AOS = {
    init,
    refresh,
    refreshHard,
  };
})();
