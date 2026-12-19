let asyncCss;
/**
 * {% tagRoulette [tags] [icon] %}
 */
const { escapeHTML } = require("hexo-util");

hexo.extend.tag.register("tagRoulette", (args) => {
  if (!asyncCss) {
    asyncCss = hexo.extend.helper.get("asyncCss").bind(hexo);
  }
  const inputTags =
    args[0] || "点击按钮抽取标签,标签轮盘,带有模糊效果,好想睡觉";
  const tags = String(inputTags)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const icon = args[1] || "🕹️";
  const tagsAttr = escapeHTML(tags.join(","));

  return `
<div class="roll" data-tags="${tagsAttr}">
    <div class="roll-button">${escapeHTML(icon)}</div>
    <div class="roll-tags"><span class="ready removing"></span></div>
</div>
${asyncCss("css/tag-roulette")}
  `;
});
