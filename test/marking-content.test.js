import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { markSinglePostcode } from "../build/src/marking/content.js";

const originalDocument = globalThis.document;

const originalSetTimeout = globalThis.setTimeout;

const lang = {
  waitElementTimeout: "Timed out waiting for %s",
  skipPostcode: "Skip %s",
  postcodeAlreadySaved: "Already saved %s",
  postcodeMarked: "Marked %s",
  postcodeMarkFailed: "Failed %s",
  postcodePlaceholder: "Postcode: %s, Australia",
};

afterEach(() => {
  globalThis.document = originalDocument;
  delete globalThis.KeyboardEvent;
  globalThis.setTimeout = originalSetTimeout;
});

function installMapsDom({
  saveLabel = "Save",
  rewrittenQuery = "",
  targetLabel = "Target WHV",
} = {}) {
  let menuOpen = false;
  const visible = { getClientRects: () => [1] };
  const heading = { ...visible, textContent: "NSW 2832" };
  const panel = { querySelector: selector => selector === "h1" ? heading : saveButton };
  const input = {
    value: "",
    dispatchEvent() {},
  };
  const targetItem = {
    ...visible,
    dispatchEvent() { menuOpen = false; },
    textContent: targetLabel,
    checked: false,
    getAttribute(name) {
      return name === "aria-checked" ? String(this.checked) : null;
    },
    click() {
      this.checked = true;
    },
  };
  const otherItem = {
    ...visible,
    dispatchEvent() { menuOpen = false; },
    textContent: "WHV Archive",
    getAttribute(name) {
      return name === "aria-checked" ? "false" : null;
    },
    click() {},
  };
  const saveButton = {
    ...visible,
    textContent: saveLabel,
    getAttribute(name) {
      return name === "aria-label" ? saveLabel : null;
    },
    click() {
      menuOpen = true;
    },
  };
  const searchButton = {
    click() {
      if (rewrittenQuery) input.value = rewrittenQuery;
    },
  };

  globalThis.KeyboardEvent = class KeyboardEvent {};
  globalThis.setTimeout = (callback) => {
    callback();
    return 1;
  };
  globalThis.document = {
    querySelector(selector) {
      if (selector === 'input[name="q"]') return input;
      if (selector.includes('aria-label="搜索"')) return searchButton;
      if (selector === 'div[role="menuitemradio"]') {
        return menuOpen ? otherItem : null;
      }
      if (
        selector.includes('aria-label="保存"') ||
        selector.includes('aria-label="Save"') ||
        selector.includes('aria-label="Saved"')
      ) {
        return saveButton;
      }
      return null;
    },
    querySelectorAll(selector) {
      if (selector === '[role="main"]') return [panel];
      if (selector === 'div[role="menuitemradio"]' && menuOpen) {
        return [otherItem, targetItem];
      }
      return [];
    },
  };

  return { targetItem, heading, isOpen: () => menuOpen };
}

test("a place saved elsewhere is added to the requested list", async () => {
  const { targetItem } = installMapsDom({ saveLabel: "Saved" });

  const result = await markSinglePostcode(2832, lang, "Target WHV");

  assert.deepEqual(result, { status: "marked" });
  assert.equal(targetItem.getAttribute("aria-checked"), "true");
});

test("a list-name substring is not accepted", async () => {
  const { isOpen } = installMapsDom({ saveLabel: "Save" });

  const result = await markSinglePostcode(2832, lang, "WHV");

  assert.deepEqual(result, {
    status: "failed",
    reason: "target_list_not_found",
  });
  assert.equal(isOpen(), false);
});

test("the previous default list name remains a fallback", async () => {
  const legacyName = "🦘澳洲WHV农场/肉场/建筑类集签列表";
  const { targetItem } = installMapsDom({
    saveLabel: "Save",
    targetLabel: legacyName,
  });

  const result = await markSinglePostcode(2832, lang, [
    "澳洲 WHV 集签列表",
    legacyName,
  ]);

  assert.deepEqual(result, { status: "marked" });
  assert.equal(targetItem.getAttribute("aria-checked"), "true");
});

test("a normalized Maps search value does not invalidate the new result", async () => {
  installMapsDom({ rewrittenQuery: "2832 New South Wales, Australia" });

  const result = await markSinglePostcode(2832, lang, "Target WHV");

  assert.deepEqual(result, { status: "marked" });
});

test("never saves the old result while Maps is changing places", async () => {
  const { heading, targetItem, isOpen } = installMapsDom();
  globalThis.setTimeout = callback => {
    assert.equal(targetItem.checked, false);
    heading.textContent = "QLD 4670";
    callback();
  };
  assert.equal((await markSinglePostcode("4670", lang, "Target WHV")).status, "marked");
  assert.equal(heading.textContent, "QLD 4670");
  assert.equal(isOpen(), false);
});

test("wrong postcode times out without touching the list", async t => {
  const { targetItem } = installMapsDom();
  let time = 0;
  t.mock.method(Date, "now", () => time += 2000);
  assert.equal((await markSinglePostcode("0283", lang, "Target WHV")).status, "failed");
  assert.equal(targetItem.checked, false);
});
