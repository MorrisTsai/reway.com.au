import { session, call } from "./client.js";
import { lang, locale } from "../i18n/i18n.js";

const TITLES = { login: "会员登录", register: "注册会员", verify: "验证邮箱", forgot: "忘记密码", reset: "重置密码", member: "会员中心" };
const $ = (selector) => document.querySelector(selector);
const views = Object.keys(TITLES).map((id) => $("#" + id));
let pending = null; // Kept in memory only: the code ticket and what is needed to resend it.
let timer;
const toPractice = new URLSearchParams(location.search).get("next") === "practice"; // sent here by the practice page

function notice(text = "", error = false) {
  $("#notice").textContent = text;
  $("#notice").hidden = !text;
  $("#notice").classList.toggle("error", error);
}

function show(id) {
  for (const view of views) view.hidden = view.id !== id;
  $("#title").textContent = TITLES[id];
  $("#next-note").hidden = !toPractice || id === "member";
  for (const node of document.querySelectorAll(`#${id} .address`)) node.textContent = pending?.email || "";
  $(`#${id} input`)?.focus({ preventScroll: true });
  scrollTo(0, 0); // the hash matches a form id, so undo the browser's jump to it
}

function go(id) {
  if (location.hash === "#" + id) route(); else location.hash = id;
}

async function route() {
  notice();
  const id = location.hash.slice(1);
  if (session.get()) {
    try {
      const { email, tokens } = await call("/me");
      if (toPractice) { location.replace("/pte/practice/"); return; }
      show("member");
      $("#member .address").textContent = email;
      $("#tokens").textContent = tokens + " 个代币";
      await listReports();
      return;
    } catch (error) {
      if (error.status !== 401) { show("login"); notice(error.message, true); return; }
      session.set(null);
    }
  }
  if (["verify", "reset"].includes(id) && !pending) return show(id === "verify" ? "register" : "forgot");
  show(id in TITLES && id !== "member" ? id : "login");
}

async function listReports() {
  const { reports } = await call("/reports");
  $("#reports-note").textContent = reports.length ? "重看不用代币。最多保留最近 50 份。" : "还没有报告。完成评估后会自动保存在这里。";
  $("#reports").replaceChildren(...reports.map((report) => {
    const item = document.createElement("li"), link = document.createElement("a"), info = document.createElement("small"), remove = document.createElement("button");
    link.href = "/account/report.html#" + report.id;
    link.textContent = report.title;
    info.textContent = `${report.kind === "match" ? "资料评估" : "完整报告"} · ${new Date(report.createdAt).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}`;
    remove.type = "button";
    remove.className = "quiet";
    remove.textContent = "删除";
    remove.setAttribute("aria-label", "删除报告：" + report.title);
    remove.addEventListener("click", async () => {
      if (!confirm(`删除「${report.title}」？删除后无法恢复。`)) return;
      remove.disabled = true;
      try { await call("/reports/delete", { id: report.id }); await listReports(); }
      catch (error) { remove.disabled = false; notice(error.message, true); }
    });
    link.append(info);
    item.append(link, remove);
    return item;
  }));
}

function cooldown() {
  const end = Date.now() + 60000;
  clearInterval(timer);
  const tick = () => {
    const left = Math.ceil((end - Date.now()) / 1000);
    for (const button of document.querySelectorAll(".resend")) {
      button.disabled = left > 0;
      button.textContent = left > 0 ? `重新发送（${left}）` : "重新发送";
    }
    if (left <= 0) clearInterval(timer);
  };
  tick();
  timer = setInterval(tick, 1000);
}

async function requestCode(path, body) {
  const { ticket } = await call(path, body);
  pending = { path, body, ticket, email: body.email };
  cooldown();
}

function submit(id, run) {
  $("#" + id).addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target, button = form.querySelector("[type=submit]");
    if (button.disabled) return;
    button.disabled = true;
    notice();
    try { await run(Object.fromEntries(new FormData(form)), form); }
    catch (error) { notice(error.message, true); }
    finally { button.disabled = false; }
  });
}

function signedIn({ token }) {
  session.set(token);
  pending = null;
  for (const form of document.forms) form.reset();
  go("member");
}

submit("login", async ({ email, password }) => signedIn(await call("/login", { email, password })));
submit("register", async ({ email, password, consent }) => { await requestCode("/register", { email, password, consent: consent === "on", lang }); go("verify"); });
submit("verify", async ({ code }) => {
  const verified = await call("/verify", { ticket: pending.ticket, code });
  document.dispatchEvent(new Event("reway-verified"));
  signedIn(verified);
});
submit("forgot", async ({ email }) => { await requestCode("/request-reset", { email, lang }); go("reset"); });
submit("reset", async ({ code, password }, form) => {
  await call("/reset", { ticket: pending.ticket, code, password });
  pending = null;
  form.reset();
  history.replaceState(null, "", "#login");
  await route();
  notice("密码已重置，请用新密码登录。");
});
submit("delete", async ({ password }, form) => {
  await call("/delete", { password });
  session.set(null);
  form.reset();
  history.replaceState(null, "", "#login");
  await route();
  notice("账号已删除。");
});
for (const button of document.querySelectorAll(".resend")) button.addEventListener("click", async () => {
  button.disabled = true;
  notice();
  try { await requestCode(pending.path, pending.body); notice("验证码已重新发送，请使用最新一封邮件里的验证码。"); }
  catch (error) { button.disabled = false; notice(error.message, true); }
});
$("#logout").addEventListener("click", async () => {
  try { await call("/logout", {}); } catch { /* the local session is cleared either way */ }
  session.set(null);
  go("login");
});

const toggle = $(".menu-toggle");
toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String($(".site-nav").classList.toggle("is-open"))));
addEventListener("hashchange", route);
route();
