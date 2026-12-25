import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initPopup } from "../build/src/ui/init.js";
import { runMarking } from "../build/src/marking/runner.js";

const html = readFileSync(new URL("../build/popup.html", import.meta.url), "utf8");
function popup() {
  const nodes = new Map([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, {
    replaceChildren(...children) { this.children = children; },
    value: "", style: {}, options: [{}, {}, {}],
    addEventListener(name, callback) { this[name] = callback; },
  }]));
  globalThis.document = {
    createElement: () => ({
      setAttribute(key, value) { this[key] = value; },
      getAttribute(key) { return this[key]; },
      addEventListener(event, callback) { this[event] = callback; },
    }),
    getElementById: id => nodes.get(id), documentElement: {} };
  globalThis.location = { search: "" };
  globalThis.localStorage = { removeItem() {}, getItem() {}, setItem() {} };
  return id => nodes.get(id);
}

test("both languages support postcode checks with no AI setup", async () => {
  const get = popup();
  await initPopup();
  for (const value of ["zh", "en"]) {
    await get("uiLocale").change({ target: { value } });
    assert.equal(document.documentElement.lang, value);
    get("eligibilityPostcode").value = "2832";
    get("eligibilityPostcode").input();
    const chips = get("eligibilityResult").children;
    const rule = chips.at(-1);
    assert.equal(rule.hidden, true);
    chips[0].click();
    assert.equal(rule.hidden, false);
    chips.find(chip => chip.textContent.includes("Regional")).click();
    assert.equal(chips[0]["aria-expanded"], "false");
    assert.match(rule.textContent, /Regional/);
    chips.find(chip => chip.textContent.includes("Regional")).click();
    assert.equal(rule.hidden, true);
    assert.ok(get("whvCopilotButton").textContent.includes("462"));
    assert.equal(typeof get("markButton").click, "function");
  }
});

test("a busy extension lock rejects the second batch before any Maps action", async () => {
  const get = popup();
  Object.defineProperty(navigator, "locks", { configurable: true, value: {
    request: async (id, options, callback) => {
      assert.equal(options.ifAvailable, true);
      return callback(null);
    },
  }});
  await runMarking("0872");
  assert.match(get("status").textContent, /running|progress|marking/i);
  delete navigator.locks;
});

test("list setup stays open until confirmed and restores the selected list", async () => {
  const get = popup();
  const values = new Map();
  localStorage.getItem = key => values.get(key);
  localStorage.setItem = (key, value) => values.set(key, value);
  await initPopup();
  assert.equal(get("listSettings").open, true);
  get("customListName").value = "  Road trip  ";
  await get("confirmList").click();
  assert.equal(get("listSettings").open, false);
  await initPopup();
  assert.equal(get("listSettings").open, false);
  assert.equal(get("listPreview").textContent, "Road trip");
});
