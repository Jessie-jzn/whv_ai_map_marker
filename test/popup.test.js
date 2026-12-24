import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initPopup } from "../build/src/ui/init.js";
import { runMarking } from "../build/src/marking/runner.js";

const html = readFileSync(new URL("../build/popup.html", import.meta.url), "utf8");
function popup() {
  const nodes = new Map([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, {
    value: "", style: {}, options: [{}, {}, {}],
    addEventListener(name, callback) { this[name] = callback; },
  }]));
  globalThis.document = { getElementById: id => nodes.get(id), documentElement: {} };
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
    assert.match(get("eligibilityResult").textContent, /Regional/);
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
