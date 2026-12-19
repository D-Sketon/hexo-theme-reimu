let asyncCss;
/**
 * {% gallery %}
 * ![alt](url)
 * ![alt](url)
 * {% endgallery %}
 */
const getAttribute = (tag, name) => {
  const match = tag.match(
    new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")
  );
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
};

const createGalleryItem = (imgTag) => {
  const src = getAttribute(imgTag, "src");
  if (!src) return "";
  return `<div class="photo-item"><a class="article-gallery-item" href="${src}" target="_blank" rel="noopener" data-pswp-width="800" data-pswp-height="600">${imgTag}</a></div>`;
};

hexo.extend.tag.register(
  "gallery",
  function (_args, content) {
    if (!asyncCss) {
      asyncCss = hexo.extend.helper.get("asyncCss").bind(hexo);
    }
    const html = hexo.render.renderSync({ text: content, engine: "markdown" });
    const imageTags = html.match(/<img\b[^>]*>/gi) || [];
    const galleryItems = imageTags.map(createGalleryItem).join("");

    return `<div class="gallery-wall">${galleryItems}</div>
${asyncCss("css/gallery")}
`;
  },
  { ends: true }
);
