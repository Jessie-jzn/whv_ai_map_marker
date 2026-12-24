// Google Maps 页面注入脚本
// ----------------------------------------------------------------------------
// 这些函数会被 chrome.scripting.executeScript({ func: ... }) 序列化到目标
// tab 的页面上下文里执行，所以：
//   * 不能引用本模块外的任何符号（包括 import 的东西）；
//   * 不能闭包带变量；
//   * 所有依赖必须通过参数传进来（比如多语言文案 lang、目标列表名）。
// 任何对这两个函数的修改，需要严格遵守上述自洽要求。
// ----------------------------------------------------------------------------

/**
 * 处理单个邮编的"搜索 → 打开保存菜单 → 选中目标列表 → 关闭菜单"流程。
 * @returns {Promise<{status: "marked"|"skipped"|"failed", reason?: string}>}
 *   marked  : 成功新增到目标列表
 *   skipped : 该邮编已经在目标列表里，或已是 saved 状态
 *   failed  : 任何流程异常（含找不到列表）
 *
 * 注意：因为 Google Maps 没有官方 API，本流程依赖具体的 DOM 选择器和
 * `aria-label`。Google 改版时这里可能要跟着改。
 */
export async function markSinglePostcode(postcode, lang, targetListName) {
  function waitUntil(predicate, timeout = 7000, interval = 100) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      (function check() {
        let value;
        try {
          value = predicate();
        } catch (error) {
          reject(error);
          return;
        }
        if (value) return resolve(value);
        if (Date.now() - start >= timeout) {
          return reject(new Error("wait_timeout"));
        }
        setTimeout(check, interval);
      })();
    });
  }

  function waitFor(selector, timeout = 5000) {
    return waitUntil(() => document.querySelector(selector), timeout).catch(
      (error) => {
        if (error?.message !== "wait_timeout") throw error;
        throw new Error(lang.waitElementTimeout.replace("%s", selector));
      }
    );
  }

  const code = String(postcode).padStart(4, "0");
  if (!/^\d{4}$/.test(code)) return { status: "failed", reason: "invalid_postcode" };
  const matches = new RegExp("(^|[^0-9])" + code + "([^0-9]|$)");
  const itemSelector = 'div[role="menuitemradio"]';
  const visible = node => node && node.getClientRects().length > 0;
  const menuItems = () => Array.from(document.querySelectorAll(itemSelector)).filter(visible);
  const saveSelector = ['保存','Save','已保存','Saved']
    .map(label => 'button[aria-label="' + label + '"]').join(",");
  function currentButton() {
    for (const panel of document.querySelectorAll('[role="main"]')) {
      const heading = panel.querySelector("h1");
      if (!visible(heading) || !matches.test(heading.textContent)) continue;
      const button = panel.querySelector(saveSelector);
      if (visible(button) && !button.disabled) return button;
    }
    return null;
  }

  let opener;
  const result = { status: "failed" };
  try {
    if (menuItems().length) return { ...result, menuBlocked: true };
    const input = await waitFor('input[name="q"]');
    input.value = lang.postcodePlaceholder.replace("%s", code);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const search = await waitFor('button[aria-label="搜索"], button[aria-label="Search"]');
    search.click();

    // The search field changes before the result. Only trust the detail heading.
    opener = await waitUntil(currentButton, 10000);
    opener.click();
    await waitUntil(() => menuItems().length, 7000);
    const normalize = value => value.replace(/\s+/g, " ").trim();
    const targets = [targetListName].flat().map(normalize).filter(Boolean);
    const findItem = () => targets.map(name =>
      menuItems().find(item => normalize(item.textContent) === name)
    ).find(Boolean);
    const item = findItem();
    if (!item) return Object.assign(result, { reason: "target_list_not_found" });
    if (currentButton() !== opener) throw new Error("place_changed");
    if (item.getAttribute("aria-checked") === "true") {
      return Object.assign(result, { status: "skipped", reason: "already_in_list" });
    }
    if (item.getAttribute("aria-checked") !== "false") throw new Error("unknown_list_state");
    item.click();
    await waitUntil(() => findItem()?.getAttribute("aria-checked") === "true", 5000);
    result.status = "marked";
  } catch (error) {
    result.reason = error.message;
  } finally {
    if (opener && menuItems().length) {
      const first = menuItems()[0];
      first.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      try {
        await waitUntil(() => !menuItems().length, 500);
      } catch {
        if (visible(opener) && menuItems().includes(first)) opener.click();
        try {
          await waitUntil(() => !menuItems().length, 1000);
        } catch {
          result.menuBlocked = true;
          result.status = "failed";
        }
      }
    }
  }
  return result;
}
