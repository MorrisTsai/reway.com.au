// Member API client shared by the account page and the PR tools.
export const API = (["127.0.0.1", "localhost"].includes(location.hostname) ? "http://127.0.0.1:9971" : "https://api.reway.com.au") + "/api/member";
export const KEY = "reway-member-session";

export const session = {
  get() { try { return localStorage.getItem(KEY); } catch { return this.value; } },
  set(value) { this.value = value; try { value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY); } catch { /* storage blocked: this page only */ } },
};

export async function call(path, body, signal) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (session.get()) headers.Authorization = "Bearer " + session.get();
  let response, data;
  try {
    response = await fetch(API + path, { method: body ? "POST" : "GET", headers, body: body && JSON.stringify(body), credentials: "omit", cache: "no-store", signal: signal || AbortSignal.timeout(30000) });
    data = await response.json();
  } catch {
    throw new Error("暂时无法连接会员服务，请稍后再试或通过微信联系我们。");
  }
  if (!response.ok) throw Object.assign(new Error(data.error || "操作未完成，请稍后再试。"), { status: response.status, data });
  return data;
}
