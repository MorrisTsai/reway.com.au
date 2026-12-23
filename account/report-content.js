// A finished report as a plain JSON tree. Restoring builds elements one by one from a fixed
// list of tags, so stored content can never run as HTML or script.
const TAGS = new Set("div,section,article,p,h2,h3,h4,strong,b,em,i,small,span,ul,ol,li,dl,dt,dd,table,caption,thead,tbody,tfoot,tr,th,td,details,summary,blockquote,br,hr,a".split(","));

export function capture(node) {
  if (node.nodeType === 3) return node.data;
  const tag = node.nodeType === 1 ? node.localName : "";
  if (!TAGS.has(tag)) return null;
  const item = { t: tag };
  if (node.className) item.c = node.className;
  if (tag === "a") item.h = node.href;
  if (node.colSpan > 1) item.s = node.colSpan;
  const children = [...node.childNodes].map(capture).filter((child) => child !== null && child !== "");
  if (children.length) item.n = children;
  return item;
}

export function restore(item) {
  if (typeof item === "string") return document.createTextNode(item);
  if (!item || !TAGS.has(item.t)) return document.createTextNode("");
  const node = document.createElement(item.t);
  if (typeof item.c === "string") node.className = item.c;
  if (item.t === "a" && /^https:\/\//.test(item.h)) { node.href = item.h; node.target = "_blank"; node.rel = "noopener noreferrer"; }
  if (Number.isInteger(item.s)) node.colSpan = item.s;
  for (const child of Array.isArray(item.n) ? item.n : []) node.append(restore(child));
  return node;
}
