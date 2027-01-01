(() => {
var getRealPath = (pathname = window.location.pathname, desc = false) => {
  const names = pathname.split("/").filter((name) => {
    name = name.trim();
    return name.length > 0 && name !== "/" && name !== "index.html";
  });
  if (desc) {
    return names[0] || "/";
  } else {
    return names[names.length - 1] || "/";
  }
};

var scrollIntoViewAndWait = (element) => {
  return new Promise((resolve) => {
    if ("onscrollend" in window) {
      document.addEventListener("scrollend", resolve, { once: true });
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    } else {
      element.scrollIntoView({ block: "center", inline: "center" });
      resolve();
    }
  });
};

var scrollToHashTarget = (hash = window.location.hash) => {
  if (!hash || hash === "#") return;

  let targetId = hash.slice(1);
  try {
    targetId = decodeURIComponent(targetId);
  } catch (error) {
    console.warn(`[anchor] invalid hash "${hash}"`, error);
  }

  if (!targetId) return;

  const target = document.getElementById(targetId);
  if (!target) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  target.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "center",
  });
};

requestAnimationFrame(() => {
  scrollToHashTarget();
});


// anchor
const anchorIcon = window.REIMU_CONFIG.anchor_icon;
const defaultAnchorIcon = window.REIMU_CONFIG.icon_font ? "&#xe635;" : "&#xf292;";
_$$(
  ".article-entry h1>a:first-of-type, .article-entry h2>a:first-of-type, .article-entry h3>a:first-of-type, .article-entry h4>a:first-of-type, .article-entry h5>a:first-of-type, .article-entry h6>a:first-of-type"
).forEach((element) => {
  element.innerHTML = anchorIcon
    ? `&#x${anchorIcon};`
    : anchorIcon === false
    ? ""
    : defaultAnchorIcon;
});

// lightbox
_$$(".article-entry img").forEach((element) => {
  if (
    element.parentElement.classList.contains("friend-icon") ||
    element.parentElement.tagName === "A" ||
    element.classList.contains("no-lightbox")
  )
    return;
  const a = document.createElement("a");
  a.href = element.src;
  if (element.naturalWidth || element.naturalHeight) {
    a.dataset.pswpWidth = element.naturalWidth;
    a.dataset.pswpHeight = element.naturalHeight;
  } else {
    console.warn(
      "Image naturalWidth and naturalHeight cannot be obtained right now, fallback to onload."
    );
    element.onload = () => {
      a.dataset.pswpWidth = element.naturalWidth;
      a.dataset.pswpHeight = element.naturalHeight;
    };
  }
  a.target = "_blank";
  a.classList.add("article-gallery-item");
  element.replaceWith(a);
  a.appendChild(element);
});

// table wrap
_$$(".article-entry table").forEach((element) => {
  if (element.closest("figure.highlight")) return;
  const wrapper = document.createElement("div");
  wrapper.classList.add("table-wrapper");
  element.before(wrapper);
  wrapper.appendChild(element);
});

// wrap details content for old @reimujs/hexo-renderer-markdown-it-plus
_$$(".article-entry details.custom-block").forEach((element) => {
  if (element.querySelector(".detail-content")) return;
  const summary = element.querySelector("summary");
  if (!summary) return;
  const detailContent = document.createElement("div");
  detailContent.classList.add("detail-content");

  const range = document.createRange();
  range.setStartAfter(summary);
  range.setEndAfter(element.lastChild);
  detailContent.appendChild(range.extractContents());

  element.appendChild(detailContent);
});

// Mobile nav
var isMobileNavAnim = false;

_$("#main-nav-toggle")
  .off("click")
  .on("click", () => {
    if (isMobileNavAnim) return;
    isMobileNavAnim = true;
    document.body.classList.toggle("mobile-nav-on");
    _$("#mask").classList.remove("hide");
    setTimeout(() => {
      isMobileNavAnim = false;
    }, 300);
  });

_$("#mask")
  ?.off("click")
  .on("click", () => {
    if (isMobileNavAnim || !document.body.classList.contains("mobile-nav-on"))
      return;
    document.body.classList.remove("mobile-nav-on");
    _$("#mask").classList.add("hide");
  });

const setSidebarMode = (showToc) => {
  _$$(".sidebar-toc-btn").forEach((element) =>
    element.classList.toggle("current", showToc)
  );
  _$$(".sidebar-common-btn").forEach((element) =>
    element.classList.toggle("current", !showToc)
  );
  _$$(".sidebar-toc-sidebar").forEach((element) =>
    element.classList.toggle("hidden", !showToc)
  );
  _$$(".sidebar-common-sidebar").forEach((element) =>
    element.classList.toggle("hidden", showToc)
  );
};

_$$(".sidebar-toc-btn").forEach((element) => {
  element.off("click").on("click", function () {
    if (this.classList.contains("current")) return;
    setSidebarMode(true);
  });
});

_$$(".sidebar-common-btn").forEach((element) => {
  element.off("click").on("click", function () {
    if (this.classList.contains("current")) return;
    setSidebarMode(false);
  });
});

(() => {
  const rootRealPath = getRealPath(window.location.pathname);
  _$$(".sidebar-menu-link-wrap").forEach((link) => {
    let linkPath = link.querySelector("a").getAttribute("href");
    if (linkPath && getRealPath(linkPath) === rootRealPath) {
      link.classList.add("link-active");
    }
  });
})();

// native lazy loading
_$$(".article-entry img").forEach((element) => {
  element.setAttribute("loading", "lazy");
  element.setAttribute("decoding", "async");
  element.setAttribute("fetchpriority", "low");
});

// mark lazy images as loaded for fade-in animations
_$$("img[loading='lazy']").forEach((element) => {
  const markLoaded = () => element.classList.add("lazyloaded");
  if (element.complete) {
    markLoaded();
    return;
  }
  if (element.dataset.lazyBound) return;
  element.dataset.lazyBound = "true";
  element.addEventListener("load", markLoaded, { once: true });
  element.addEventListener("error", markLoaded, { once: true });
});

// photoswipe: load css and modules only on first image click
(() => {
  const config = window.REIMU_CONFIG.photoswipe;
  if (!config?.css || !config.lightbox || !config.core) return;

  if (window.__reimuPhotoSwipeCleanup) {
    window.__reimuPhotoSwipeCleanup();
  }

  let disposed = false;
  let instances = null;
  let loading = null;
  let lightboxPromise = null;
  let corePromise = null;

  const load = () => {
    if (instances) return Promise.resolve(instances);
    if (loading) return loading;
    loading = (async () => {
      await loadStyleOnce(config.css.src, config.css.integrity);
      if (!lightboxPromise) {
        lightboxPromise = safeImport(
          config.lightbox.src,
          config.lightbox.integrity
        );
      }
      if (!corePromise) {
        corePromise = safeImport(config.core.src, config.core.integrity);
      }
      const [lightboxModule] = await Promise.all([
        lightboxPromise,
        corePromise,
      ]);
      const PhotoSwipeLightbox = lightboxModule.default;
      if (disposed) return null;
      const result = {};
      for (const selector of [".article-entry", ".article-gallery"]) {
        if (_$$(`${selector} a.article-gallery-item`).length) {
          const lightbox = new PhotoSwipeLightbox({
            gallery: selector,
            children: "a.article-gallery-item",
            pswpModule: () => corePromise,
          });
          lightbox.init();
          result[selector] = lightbox;
        }
      }
      instances = result;
      return result;
    })().catch((error) => {
      loading = null;
      lightboxPromise = null;
      corePromise = null;
      throw error;
    });
    return loading;
  };

  const onClick = async (event) => {
    if (instances) return;
    const anchor = event.target.closest?.("a.article-gallery-item");
    if (!anchor) return;

    let selector = null;
    let gallery = null;
    if (anchor.closest(".article-entry")) {
      selector = ".article-entry";
      gallery = anchor.closest(".article-entry");
    } else if (anchor.closest(".article-gallery")) {
      selector = ".article-gallery";
      gallery = anchor.closest(".article-gallery");
    }
    if (!gallery || !selector) return;

    event.preventDefault();
    try {
      const loaded = await load();
      if (disposed || !anchor.isConnected || !loaded) return;
      const lightbox = loaded[selector];
      if (!lightbox) return;
      const children = [...gallery.querySelectorAll("a.article-gallery-item")];
      const index = children.indexOf(anchor);
      if (index < 0) return;
      lightbox.loadAndOpen(
        index,
        { gallery },
        event.clientX || event.clientY
          ? { x: event.clientX, y: event.clientY }
          : null
      );
    } catch (error) {
      console.error(error);
      if (anchor.href) {
        const fallback = document.createElement("a");
        fallback.href = anchor.href;
        fallback.target = anchor.target || "_blank";
        fallback.rel = "noopener noreferrer";
        fallback.click();
      }
    }
  };

  const cleanup = () => {
    disposed = true;
    document.removeEventListener("click", onClick);
    window.removeEventListener("pjax:send", cleanup);
    if (instances) {
      Object.values(instances).forEach((lightbox) => {
        try {
          lightbox.destroy();
        } catch {}
      });
      instances = null;
    }
    loading = null;
    if (window.__reimuPhotoSwipeCleanup === cleanup) {
      delete window.__reimuPhotoSwipeCleanup;
    }
  };

  document.addEventListener("click", onClick);
  window.addEventListener("pjax:send", cleanup);
  window.__reimuPhotoSwipeCleanup = cleanup;
})();

// to top
(() => {
  const sidebarTop = _$(".sidebar-top");
  if (!sidebarTop) return;
  sidebarTop.style.transition = "all .3s";
  sidebarTop.off("click").on("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  const updateOpacity = () => {
    sidebarTop.style.opacity =
      document.documentElement.scrollTop < 10 ? 0 : 1;
  };
  updateOpacity();

  if (window.__reimuSidebarTopScrollHandler) {
    window.off("scroll", window.__reimuSidebarTopScrollHandler);
  }
  window.__reimuSidebarTopScrollHandler = updateOpacity;
  window.on("scroll", updateOpacity);
})();

// toc
const closeMobileNav = (delay = 0) => {
  if (isMobileNavAnim || !document.body.classList.contains("mobile-nav-on"))
    return;
  const close = () => {
    document.body.classList.remove("mobile-nav-on");
    _$("#mask").classList.add("hide");
  };
  if (delay) {
    setTimeout(close, delay);
  } else {
    close();
  }
};

_$$("#mobile-nav .toc li").forEach((element) => {
  element.off("click").on("click", () => closeMobileNav());
});

_$$("#mobile-nav .sidebar-menu-link-dummy").forEach((element) => {
  element.off("click").on("click", () => closeMobileNav(200));
});

function tocInit() {
  const sidebar = _$("#sidebar");
  if (!sidebar) return;
  const navItems =
    getComputedStyle(sidebar).display === "block"
      ? _$$("#sidebar .sidebar-toc-wrapper li")
      : _$$("#mobile-nav .sidebar-toc-wrapper li");
  if (!navItems.length) return;

  let activeLock = null;
  const getAnchorId = (link) =>
    decodeURI(link.getAttribute("href")).slice(1);

  const anchorScroll = (event, index) => {
    event.preventDefault();
    const target = document.getElementById(getAnchorId(event.currentTarget));
    if (!target) return;
    activeLock = index;
    scrollIntoViewAndWait(target).then(() => {
      activateNavByIndex(index);
      activeLock = null;
    });
  };

  const sections = [...navItems].map((element, index) => {
    const link = element.querySelector("a.toc-link");
    if (!link) return null;
    link.off("click").on("click", (e) => anchorScroll(e, index));
    const anchor = document.getElementById(getAnchorId(link));
    if (!anchor) return null;
    const alink = anchor.querySelector("a");
    alink?.off("click").on("click", (e) => anchorScroll(e, index));
    return anchor;
  });

  const activateNavByIndex = (index) => {
    const target = navItems[index];

    if (!target || target.classList.contains("current")) return;

    _$$(".sidebar-toc-wrapper .active").forEach((element) => {
      element.classList.remove("active", "current");
    });

    sections.forEach((element) => {
      element?.classList.remove("active");
    });

    target.classList.add("active", "current");
    sections[index]?.classList.add("active");

    let parent = target.parentNode;

    while (parent && !parent.matches(".sidebar-toc-sidebar")) {
      if (parent.matches("li")) {
        parent.classList.add("active");
        const parentLink = parent.querySelector("a.toc-link");
        if (parentLink) {
          const t = document.getElementById(getAnchorId(parentLink));
          if (t) {
            t.classList.add("active");
          }
        }
      }
      parent = parent.parentNode;
    }
    // Scrolling to center active TOC element if TOC content is taller than viewport.
    const tocSidebar = _$(".sidebar-toc-sidebar");
    const tocWrapper = _$(".sidebar-toc-wrapper");
    if (tocSidebar && !tocSidebar.classList.contains("hidden") && tocWrapper) {
      tocWrapper.scrollTo({
        top:
          tocWrapper.scrollTop + target.offsetTop - tocWrapper.offsetHeight / 2,
        behavior: "smooth",
      });
    }
  };

  const findIndex = (entries) => {
    let index = 0;
    let entry = entries[index];

    if (entry.boundingClientRect.top > 0) {
      index = sections.indexOf(entry.target);
      return index === 0 ? 0 : index - 1;
    }
    for (; index < entries.length; index++) {
      if (entries[index].boundingClientRect.top <= 0) {
        entry = entries[index];
      } else {
        return sections.indexOf(entry.target);
      }
    }
    return sections.indexOf(entry.target);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const index = findIndex(entries) + (window.diffY > 0 ? 1 : 0);
      if (activeLock === null) {
        activateNavByIndex(index);
      }
    },
    {
      rootMargin: "0px 0px -100% 0px",
      threshold: 0,
    }
  );

  sections.forEach((element) => {
    element && observer.observe(element);
  });
}

// hexo-blog-encrypt
window
  .off("hexo-blog-decrypt")
  .on("hexo-blog-decrypt", tocInit)
  .on("hexo-blog-decrypt", () => {
    const script = document.createElement("script");
    script.src = "/js/insert_highlight.js";
    script.setAttribute("data-pjax", true);
    document.body.appendChild(script);
  });
tocInit();

_$(".sponsor-button")
  ?.off("click")
  .on("click", function () {
    this.classList.toggle("active");
    _$(".sponsor-tip")?.classList.toggle("active");
    _$(".sponsor-qr")?.classList.toggle("active");
  });

if (window.__reimuShareWeixinHandler) {
  document.off("click", window.__reimuShareWeixinHandler);
}
window.__reimuShareWeixinHandler = (e) => {
  if (e.target.closest(".share-icon.icon-weixin")) return;
  const sw = _$("#share-weixin");
  if (sw && sw.classList.contains("active")) {
    sw.classList.remove("active");
    sw.addEventListener(
      "transitionend",
      function handler() {
        sw.style.display = "none";
        sw.removeEventListener("transitionend", handler);
      },
      { once: true }
    );
  }
};
document.on("click", window.__reimuShareWeixinHandler);

_$(".share-icon.icon-weixin")
  ?.off("click")
  .on("click", function (e) {
    const iconPosition = this.getBoundingClientRect();
    const shareWeixin = this.querySelector("#share-weixin");

    if (iconPosition.x - 148 < 0) {
      shareWeixin.style.left = `-${iconPosition.x - 10}px`;
    } else if (iconPosition.x + 172 > window.innerWidth) {
      shareWeixin.style.left = `-${310 - window.innerWidth + iconPosition.x}px`;
    } else {
      shareWeixin.style.left = "-138px";
    }
    if (e.target === this) {
      const el = shareWeixin;
      if (!el) return;
      if (!el.classList.contains("active")) {
        el.style.display = "block";
        requestAnimationFrame(() => {
          el.classList.add("active");
        });
      } else {
        el.classList.remove("active");
        const onEnd = (ev) => {
          if (ev.propertyName === "opacity") {
            el.style.display = "none";
            el.removeEventListener("transitionend", onEnd);
          }
        };
        el.addEventListener("transitionend", onEnd);
      }
    }
    const canvas = shareWeixin.querySelector(".share-weixin-canvas");
    if (canvas.children.length) {
      return;
    }
    const post = window.REIMU_POST;
    const { cover, excerpt, description, title, stripContent, author } = post;
    const banner = shareWeixin.querySelector("#share-weixin-banner");
    banner.src = cover;
    shareWeixin.querySelector("#share-weixin-title").innerText = title;
    shareWeixin.querySelector("#share-weixin-desc").innerText =
      excerpt || description || stripContent;
    shareWeixin.querySelector("#share-weixin-author").innerText = "By: " + author;

    if (shareWeixin.dataset.loading === "true") return;
    shareWeixin.dataset.loading = "true";
    Promise.all([
      loadScriptOnce(
        shareWeixin.dataset.qrcodeSrc,
        shareWeixin.dataset.qrcodeIntegrity
      ),
      loadScriptOnce(
        shareWeixin.dataset.snapdomSrc,
        shareWeixin.dataset.snapdomIntegrity
      ),
    ])
      .then(() => {
        if (!shareWeixin.isConnected) return;
        shareWeixin.dataset.loading = "false";
        QRCode.toDataURL(post.url, function (error, dataUrl) {
          if (error) {
            console.error(error);
            return;
          }
          if (!shareWeixin.isConnected) return;
          shareWeixin.querySelector("#share-weixin-qr").src = dataUrl;
          const dom = shareWeixin.querySelector(".share-weixin-dom");
          snapdom
            .toPng(dom)
            .then((img) => {
              if (shareWeixin.isConnected) canvas.appendChild(img);
            })
            .catch(() => {
              // we assume that the error is caused by the browser's security policy
              // so we will remove the banner and try again
              banner.remove();
              snapdom
                .toPng(dom)
                .then((img) => {
                  if (shareWeixin.isConnected) canvas.appendChild(img);
                })
                .catch(() => {
                  console.error("Failed to generate weixin share image.");
                });
            });
        });
      })
      .catch((error) => {
        if (shareWeixin.isConnected) shareWeixin.dataset.loading = "false";
        console.error(error);
      });
  });

var imgElement = _$("#header > img");
if (imgElement?.src || imgElement?.style.background) {
  window.bannerElement = imgElement;
} else {
  window.bannerElement = _$("#header > picture img");
}

window.generateSchemeHandler?.();
})();
