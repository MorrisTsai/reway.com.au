import { call, session } from "./client.js";
import { locale } from "../i18n/i18n.js";
import { restore } from "./report-content.js";

const $ = (selector) => document.querySelector(selector);
const toggle = $(".menu-toggle");
toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String($(".site-nav").classList.toggle("is-open"))));
$("#print").addEventListener("click", () => {
  for (const node of document.querySelectorAll("#saved details")) node.open = true;
  print();
});

async function load() {
  $("#saved").replaceChildren();
  $("#print").hidden = true;
  $("#notice").textContent = "正在读取报告…";
  try {
    const id = location.hash.slice(1);
    if (!session.get()) throw new Error("请先在会员中心登录。");
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error("没有找到这份报告。");
    const report = await call("/reports/" + id);
    const content = JSON.parse(report.content);
    $("#title").textContent = report.title;
    $("#notice").textContent = `生成时间 ${new Date(report.createdAt).toLocaleString(locale)}。这是当时的结果，职业清单和规则可能已更新，申请前请核对最新官方要求。`;
    $("#saved").append(restore(content));
    $("#print").hidden = false;
  } catch (error) {
    $("#notice").textContent = error.message;
  }
}
addEventListener("hashchange", load);
load();
