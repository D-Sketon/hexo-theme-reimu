hexo.extend.filter.register("stylus:renderer", (style) => {
  const themeConfig = hexo.theme.config;
  // google font families
  const familiesEnabled = themeConfig.font?.enable;
  const articleFamilies = (themeConfig.font?.article ?? [])
    .map((i) => `'${i}'`)
    .join(",");
  const codeFamilies = (themeConfig.font?.code ?? [])
    .map((i) => `'${i}'`)
    .join(",");
  // local font families
  const localArticleFamilies = (themeConfig.local_font?.article ?? [])
    .map((i) => `'${i}'`)
    .join(",");
  const localCodeFamilies = (themeConfig.local_font?.code ?? [])
    .map((i) => `'${i}'`)
    .join(",");
  // custom font families
  const customFamiliesEnabled = themeConfig.custom_font?.enable;
  const customArticleFamilies = (themeConfig.custom_font?.article ?? [])
    .map((i) => `'${i.name}'`)
    .join(",");
  const customCodeFamilies = (themeConfig.custom_font?.code ?? [])
    .map((i) => `'${i.name}'`)
    .join(",");
  // giscus iframe needs its own font stylesheet imports.
  const fontDisplay = "&display=swap";
  const fontStyles = ":400,400italic,700,700italic";
  const giscusGoogleFamilies = (
    themeConfig.font?.enable
      ? [
          ...(themeConfig.font?.article ?? []),
          ...(themeConfig.font?.code ?? []),
        ]
      : []
  )
    .filter((item) => item)
    .map((item) => item + fontStyles)
    .join("|");
  const giscusGoogleFontCss = giscusGoogleFamilies
    ? `https://fonts.googleapis.com/css?family=${giscusGoogleFamilies}${fontDisplay}`
    : "";
  const giscusCustomFontCss = (
    themeConfig.custom_font?.enable
      ? [
          ...(themeConfig.custom_font?.article ?? []).map((item) => item.css),
          ...(themeConfig.custom_font?.code ?? []).map((item) => item.css),
        ]
      : []
  ).filter((item, index, array) => item && array.indexOf(item) === index);

  // sponsor and article_copyright
  let postHasSponsor = false;
  let postHasCopyright = false;
  hexo.locals.get("posts").forEach((post) => {
    if (post.sponsor) {
      postHasSponsor = true;
    }
    if (post.copyright) {
      postHasCopyright = true;
    }
  });
  if (!postHasSponsor || !postHasCopyright) {
    hexo.locals.get("pages").forEach((page) => {
      if (page.sponsor) {
        postHasSponsor = true;
      }
      if (page.copyright) {
        postHasCopyright = true;
      }
    });
  }
  postHasSponsor = postHasSponsor || themeConfig.sponsor.enable;
  postHasCopyright = postHasCopyright || themeConfig.article_copyright.enable;

  // sidebar
  let postHasSidebar = false;
  hexo.locals.get("posts").forEach((post) => {
    if (post.sidebar) {
      postHasSidebar = true;
    }
  });

  // widgets
  const widgetConfig = themeConfig.widgets;
  const siteHasWidget = Array.isArray(widgetConfig) && widgetConfig.length > 0;

  // social keys
  const socialKeys = Object.keys(themeConfig.social || {});
  const shareKeys = themeConfig.share || [];

  // custom icons
  const footerIcon = themeConfig.footer.icon.url || "../images/taichi.png";
  const sponsorIcon = themeConfig.sponsor.icon.url || "../images/taichi.png";
  const topIcon = themeConfig.top.icon.url || "../images/taichi.png";

  // reimu_cursor
  // just for compatible
  const cursor = themeConfig.reimu_cursor;
  let cursorEnabled = true;
  let cursorDefault = "../images/cursor/reimu-cursor-default.png";
  let cursorPointer = "../images/cursor/reimu-cursor-pointer.png";
  let cursorText = "../images/cursor/reimu-cursor-text.png";
  if (typeof cursor === "boolean") {
    // old config
    cursorEnabled = cursor;
  } else if (typeof cursor === "object") {
    // new config
    cursorEnabled = cursor.enable;
    cursorDefault = cursor.cursor.default || cursorDefault;
    cursorPointer = cursor.cursor.pointer || cursorPointer;
    cursorText = cursor.cursor.text || cursorText;
  }
  // Internal theme token
  const internalTheme = themeConfig.internal_theme || {};
  const { light = {}, dark = {} } = internalTheme;

  // comments
  const hasValine =
    themeConfig.valine?.enable &&
    themeConfig.valine?.appId &&
    themeConfig.valine?.appKey;
  const hasWaline = themeConfig.waline?.enable && themeConfig.waline?.serverURL;
  const hasGitalk =
    themeConfig.gitalk?.enable &&
    themeConfig.gitalk?.clientID &&
    themeConfig.gitalk?.clientSecret;
  const hasGiscus = themeConfig.giscus?.enable;
  const hasUtterances =
    themeConfig.utterances?.enable && themeConfig.utterances?.repo;
  const definitions = {
    "article-families":
      articleFamilies.length && familiesEnabled ? articleFamilies + "," : "",
    "code-families":
      codeFamilies.length && familiesEnabled ? codeFamilies + "," : "",
    "local-article-families": localArticleFamilies.length
      ? localArticleFamilies
      : "-apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    "local-code-families": localCodeFamilies.length
      ? localCodeFamilies
      : "Menlo, Monaco, Consolas, monospace",
    "custom-article-families":
      customArticleFamilies.length && customFamiliesEnabled
        ? customArticleFamilies + ","
        : "",
    "custom-code-families":
      customCodeFamilies.length && customFamiliesEnabled
        ? customCodeFamilies + ","
        : "",
    "giscus-google-font-css": giscusGoogleFontCss,
    "giscus-custom-font-css-count": giscusCustomFontCss.length,
    "post-has-sponsor": postHasSponsor,
    "post-has-copyright": postHasCopyright,
    "post-has-sidebar": postHasSidebar,
    "site-has-widget": siteHasWidget,
    "site-has-share": shareKeys.length > 0,
    "social-keys": socialKeys,
    "share-keys": shareKeys,
    "footer-icon": footerIcon,
    "sponsor-icon": sponsorIcon,
    "top-icon": topIcon,
    "cursor-enabled": cursorEnabled,
    "cursor-default": cursorDefault,
    "cursor-pointer": cursorPointer,
    "cursor-text": cursorText,
  };

  const lightTokens = {
    "--red-0": "#ff0000",
    "--red-1": "#ff5252",
    "--red-2": "#ff7c7c",
    "--red-3": "#ffafaf",
    "--red-4": "#ffd0d0",
    "--red-5": "#ffecec",
    "--red-5-5": "#fff3f3",
    "--red-6": "#fff7f7",
    "--color-red-6-shadow": "rgba(255, 78, 78, 0.6)",
    "--color-red-3-shadow": "rgba(255, 78, 78, 0.3)",
    "--highlight-nav": "#f5f5f5",
    "--highlight-scrollbar": "#d6d6d6",
    "--highlight-background": "#fdfdfd",
    "--highlight-selection": "#e9e9e988",
    "--highlight-foreground": "#24292e",
    "--highlight-comment": "#7d7d7d",
    "--highlight-red": "#d73a49",
    "--highlight-orange": "#e36209",
    "--highlight-green": "#22863a",
    "--highlight-aqua": "#005cc5",
    "--highlight-blue": "#032f62",
    "--highlight-purple": "#6f42c1",
    "--highlight-deletion": "#b31d28",
    "--highlight-deletion-bg": "#ffeef0",
    "--highlight-addition": "#22863a",
    "--highlight-addition-bg": "#f0fff4",
  };

  const darkTokens = {
    "--red-4": "rgba(255, 208, 208, 0.5)",
    "--red-5": "rgba(255,228,228,0.15)",
    "--red-5-5": "rgba(255,236,236,0.05)",
    "--red-6": "rgba(255, 243, 243, 0.2)",
    "--highlight-nav": "#222830",
    "--highlight-scrollbar": "#454d59",
    "--highlight-background": "#1e2027",
    "--highlight-selection": "#51515155",
    "--highlight-foreground": "#c9d1d9",
    "--highlight-comment": "#8b949e",
    "--highlight-red": "#ff7b72",
    "--highlight-orange": "#ffa657",
    "--highlight-green": "#7ee787",
    "--highlight-aqua": "#a5d6ff",
    "--highlight-blue": "#79c0ff",
    "--highlight-purple": "#d2a8ff",
    "--highlight-deletion": "#ffa198",
    "--highlight-deletion-bg": "#490202",
    "--highlight-addition": "#7ee787",
    "--highlight-addition-bg": "#04260f",
  };

  Object.entries(definitions).forEach(([name, value]) => {
    style.define(name, value);
  });

  const defineTokens = (prefix, tokens, configured) => {
    Object.entries(tokens).forEach(([name, fallback]) => {
      style.define(`${prefix}-${name.slice(2)}`, configured[name] || fallback);
    });
  };
  defineTokens("light", lightTokens, light);
  defineTokens("dark", darkTokens, dark);

  style
    .define("has-valine", hasValine)
    .define("has-waline", hasWaline)
    .define("has-gitalk", hasGitalk)
    .define("has-giscus", hasGiscus)
    .define("has-utterances", hasUtterances);

  giscusCustomFontCss.forEach((cssUrl, index) => {
    style.define(`giscus-custom-font-css-${index}`, cssUrl);
  });
});
