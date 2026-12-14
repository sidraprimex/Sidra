// Normalise generated UI CSS, including arbitrary Tailwind values and stock
// utility colours. Preserve transparency, image URLs and semantic text labels.
const palette = {
  plum: [59, 30, 53], rose: [217, 167, 176],
  porcelain: [248, 244, 240], onyx: [28, 28, 28],
};
function same(a,b) { return a.every((n,i) => n === b[i]); }
function choose(rgb, prop) {
  const text = prop === "color" || prop === "fill" || prop === "stroke";
  if (same(rgb,palette.onyx)) return text ? palette.onyx : palette.plum;
  for (const [key,value] of Object.entries(palette)) if (key !== "onyx" && same(rgb,value)) return value;
  const max = Math.max(...rgb), min = Math.min(...rgb);
  const light = (rgb[0]*299 + rgb[1]*587 + rgb[2]*114)/1000;
  if (min >= 220 || light >= 225) return palette.porcelain;
  if (light < 85) return text && max-min < 12 ? palette.onyx : palette.plum;
  if (light >= 145) return palette.rose;
  return palette.plum;
}
function hex(rgb) { return rgb.map(n => n.toString(16).padStart(2,"0")).join(""); }
function normalizeColourValue(value, prop) {
  if (/url\s*\(/i.test(value)) return value;
  if (/background|shadow|gradient|--tw-gradient/i.test(prop)) value = value.replace(/--color-deep-onyx\b/g, "--color-deep-plum");
  return value.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?![0-9a-f])/gi, (whole, digits) => {
    const expanded = digits.length <= 4 ? [...digits].map(x=>x+x).join("") : digits;
    const rgb = [0,2,4].map(i=>parseInt(expanded.slice(i,i+2),16));
    return "#"+hex(choose(rgb,prop))+expanded.slice(6);
  }).replace(/(rgba?\(\s*)(\d{1,3})(\s*,\s*|\s+)(\d{1,3})(\s*,\s*|\s+)(\d{1,3})(?=\s*[,/)])/gi,(whole, prefix,r,sep1,g,sep2,b)=>{
    const rgb=[Number(r),Number(g),Number(b)];
    if(rgb.some(n=>n>255)) return whole;
    const next=choose(rgb,prop);
    return prefix+next[0]+sep1+next[1]+sep2+next[2];
  });
}
function plugin() {
  return { postcssPlugin:"sidra-brand-palette", OnceExit(root) {
    root.walkDecls(decl => {
      if (decl.prop.startsWith("--color-") || decl.prop === "content" || decl.prop === "src") return;
      if (!/color|background|border|shadow|outline|fill|stroke|gradient|--tw-/i.test(decl.prop)) return;
      decl.value=normalizeColourValue(decl.value,decl.prop);
    });
  }};
}
plugin.postcss = true;
plugin.normalizeColourValue = normalizeColourValue;
module.exports = plugin;
