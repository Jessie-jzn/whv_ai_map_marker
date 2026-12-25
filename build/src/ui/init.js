import {
  SPONSOR_WHV_URL,
  WHV_COPILOT_URL,
} from "../config.js";
import {
  langPack,
  loadUiLocalePref,
  saveUiLocalePref,
  syncLangPack,
  resolvedUiLocale,
  getUiLocalePref,
} from "../i18n.js";
import {
  normalizeListName,
  parsePostcodesInput,
  formatPostcodeForSearch,
} from "../eligibility/postcodes.js";
import { getMatchedEligibility } from "../eligibility/rules.js";
import {
  isMarking,
  setPaused,
} from "../marking/state.js";
import {
  runMarking,
  getCustomListName,
  saveCustomListName,
  getPostcodesByCategoryId,
} from "../marking/runner.js";
/**
 * UI 初始化总入口。
 * 由 popup.js 在 DOMContentLoaded 时调用。
 */
export async function initPopup() {
  try {
    // 通过 ?ctx=side 区分：manifest 中只有 side_panel.default_path 携带该 query。
    // 切到侧栏视图时移除 max-width 约束。
    const isSidePanel =
      new URLSearchParams(location.search).get("ctx") === "side";
    if (isSidePanel) {
      document.body.classList.add("is-side-panel");
    }

    await loadUiLocalePref();
    localStorage.removeItem("aiLlmCache");
    localStorage.removeItem("activeWorkspaceTab");

    // -- 一次性抓取所有要用到的 DOM 元素 -----------------------------------
    const batchResult = document.getElementById("batchEligibilityResult");
    const quickCategory = document.getElementById("quickCategory");
    const quickMarkButton = document.getElementById("quickMarkButton");
    const categoryGuide = document.getElementById("categoryGuide");
    const pauseButton = document.getElementById("pauseButton");
    const resumeButton = document.getElementById("resumeButton");
    const copyIcon = document.getElementById("copyIcon");
    const eligibilityInput = document.getElementById("eligibilityPostcode");
    const eligibilityResult = document.getElementById("eligibilityResult");
    const postcodesInput = document.getElementById("postcodes");
    const uiLocaleSelect = document.getElementById("uiLocale");

    // -- 渲染逻辑（不绑定事件，只是把当前数据画到 DOM 上）------------------

    /** 单个邮编资格校验结果区域。 */
    const renderEligibility = () => {
      const raw = eligibilityInput.value.trim();
      if (!raw) {
        eligibilityResult.textContent = "";
        return;
      }
      if (!/^\d{4}$/.test(raw)) {
        eligibilityResult.textContent = langPack.eligibilityInvalid;
        return;
      }
      const postcode = parseInt(raw, 10);
      const matched = getMatchedEligibility(postcode);
      if (!matched.length) {
        eligibilityResult.textContent = langPack.eligibilityNoMatch;
        return;
      }

      const rules = document.createElement("div");
      rules.id = "ruleDetail";
      rules.hidden = true;
      const chips = matched.map(item => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.textContent = langPack.shortCategories[item.id] || item.label;
        chip.setAttribute("aria-controls", rules.id);
        chip.setAttribute("aria-expanded", "false");
        chip.addEventListener("click", () => {
          const expand = chip.getAttribute("aria-expanded") !== "true";
          for (const other of chips) {
            other.setAttribute("aria-expanded", String(expand && other === chip));
          }
          rules.hidden = !expand;
          rules.textContent = expand
            ? `${item.label}\n${langPack.eligibilityFrom} ${item.from}`
            : "";
        });
        return chip;
      });
      eligibilityResult.replaceChildren(...chips, rules);
    };

    /** 批量邮编输入框下方的统计与"命中 / 未命中"摘要。 */
    const renderBatchEligibility = () => {
      const raw = postcodesInput.value.trim();
      if (!raw) {
        batchResult.textContent = "";
        return;
      }

      const list = parsePostcodesInput(raw);
      if (!list.length) {
        batchResult.textContent = langPack.batchNoValid;
        return;
      }

      const matchedItems = [];
      const unmatched = [];
      list.forEach((postcode) => {
        const matched = getMatchedEligibility(postcode);
        const displayPostcode = formatPostcodeForSearch(postcode);
        if (!matched.length) {
          unmatched.push(displayPostcode);
          return;
        }
        matchedItems.push({
          postcode: displayPostcode,
          categories: matched.map((item) => item.label),
        });
      });

      const statLine = langPack.batchSummaryStats
        .replace("%s", String(list.length))
        .replace("%s", String(matchedItems.length))
        .replace("%s", String(unmatched.length));

      const lines = [langPack.batchSummaryTitle, statLine, ""];
      // 命中条目太多时，UI 只显示前 80 个，剩下的用 "... +N" 折叠
      matchedItems.slice(0, 80).forEach((item) => {
        lines.push(
          `${langPack.batchHitLabel} ${item.postcode} -> ${item.categories.join(", ")}`
        );
      });
      if (matchedItems.length > 80) {
        lines.push(`... +${matchedItems.length - 80}`);
      }
      if (unmatched.length) {
        lines.push("");
        lines.push(`${langPack.batchUnmatchedLabel} ${unmatched.join(", ")}`);
      }

      batchResult.textContent = lines.join("\n");
    };

    /** "一键按类别"下拉切换时，更新右侧的"该类别可计入的工作类型"说明。 */
    const renderCategoryGuide = () => {
      const categoryId = quickCategory.value;
      const map = {
        remote: langPack.categoryGuideRemote,
        northern: langPack.categoryGuideNorthern,
        regional: langPack.categoryGuideRegional,
        bushfire: langPack.categoryGuideBushfire,
        natural: langPack.categoryGuideNatural,
      };
      const body = map[categoryId] || langPack.categoryGuideDefault;
      categoryGuide.textContent = `${langPack.categoryGuidePrefix}\n${body}`;
    };

    /**
     * 把类别下拉的 <option> 用当前语言重建一遍。
     * 切语言时调用——HTML 里这些 option 写的是空字符串，全靠这个函数填充。
     */
    function rebuildQuickCategoryOptions() {
      const saved = quickCategory.value;
      const quickCategories = [
        { id: "remote", label: langPack.eligibilityRuleRemote },
        { id: "northern", label: langPack.eligibilityRuleNorthern },
        { id: "regional", label: langPack.eligibilityRuleRegional },
        { id: "bushfire", label: langPack.eligibilityRuleBushfire },
        { id: "natural", label: langPack.eligibilityRuleNatural },
      ];
      const ids = new Set(quickCategories.map((c) => c.id));
      quickCategory.innerHTML = quickCategories
        .map((item) => `<option value="${item.id}">${item.label}</option>`)
        .join("");
      if (ids.has(saved)) quickCategory.value = saved;
    }

    function applyLocalizedStrings() {
      syncLangPack();

      document.getElementById("title").textContent = langPack.title;
      document.getElementById("langLabel").textContent = langPack.langLabel;
      const openSideBtn = document.getElementById("openInSidePanel");
      if (openSideBtn) openSideBtn.textContent = langPack.openInSidePanel;
      if (uiLocaleSelect) {
        const opts = uiLocaleSelect.options;
        if (opts[0]) opts[0].textContent = langPack.langOptionAuto;
        if (opts[1]) opts[1].textContent = langPack.langOptionZh;
        if (opts[2]) opts[2].textContent = langPack.langOptionEn;
        uiLocaleSelect.value = getUiLocalePref();
      }

      for (const id of ["sectionListTitle", "listBindingDescription", "sectionQuickTitle",
        "confirmList", "sectionManualTitle", "sectionEligibilityTitle", "eligibilityNote"]) {
        document.getElementById(id).textContent = langPack[id];
      }
      document.getElementById("markButton").textContent = langPack.button;
      postcodesInput.placeholder = langPack.placeholder;
      copyIcon.textContent = langPack.copyIcon;
      copyIcon.title = langPack.copyIconTitle;
      eligibilityInput.placeholder = langPack.eligibilityPlaceholder;
      quickMarkButton.textContent = langPack.quickActionButton;
      pauseButton.textContent = langPack.pauseButton;
      resumeButton.textContent = langPack.resumeButton;
      document.getElementById("sponsorButton").textContent =
        langPack.sponsorButton;
      document.getElementById("whvCopilotButton").textContent =
        langPack.sponsorCopilotButton;

      rebuildQuickCategoryOptions();
      renderCategoryGuide();

      document.documentElement.lang =
        resolvedUiLocale() === "zh" ? "zh" : "en";
      document.title = langPack.title;

      renderBatchEligibility();
      renderEligibility();
    }

    // -- 首次渲染 ---------------------------------------------------------
    applyLocalizedStrings();

    // -- 事件绑定 ---------------------------------------------------------

    uiLocaleSelect.addEventListener("change", async (e) => {
      await saveUiLocalePref(e.target.value);
      applyLocalizedStrings();
    });

    const customListInput = document.getElementById("customListName");
    const settings = document.getElementById("listSettings");
    const preview = document.getElementById("listPreview");
    const savedName = await getCustomListName();
    customListInput.value = savedName || langPack.defaultListName;
    preview.textContent = customListInput.value;
    settings.open = !savedName;

    function confirmList() {
      const name = normalizeListName(customListInput.value) || langPack.defaultListName;
      customListInput.value = name;
      preview.textContent = name;
      settings.open = false;
      return saveCustomListName(name);
    }
    document.getElementById("confirmList").addEventListener("click", confirmList);
    customListInput.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing) confirmList();
    });
    customListInput.addEventListener("input", () => {
      preview.textContent = normalizeListName(customListInput.value) || langPack.defaultListName;
      return saveCustomListName(customListInput.value);
    });
    async function mark(input) {
      if (input && settings.open) await confirmList();
      await runMarking(input);
    }
    // 点击 📋 把列表名拷到剪贴板
    copyIcon.addEventListener("click", async () => {
      try {
        const listName = document.getElementById("customListName").value;
        await navigator.clipboard.writeText(listName);

        copyIcon.textContent = langPack.copied;
        setTimeout(() => {
          copyIcon.textContent = langPack.copyIcon;
        }, 1500);
      } catch (err) {
        alert(`${langPack.errorPrefix} ${err.message || err}`);
      }
    });

    // 单邮编校验输入框：只允许数字，输入时实时校验
    eligibilityInput.addEventListener("input", () => {
      eligibilityInput.value = eligibilityInput.value.replace(/[^\d]/g, "");
      renderEligibility();
    });

    postcodesInput.addEventListener("input", renderBatchEligibility);

    // "一键按类别"按钮：先把该类别的全部邮编填到手动输入框，再触发 runMarking
    quickMarkButton.addEventListener("click", async () => {
      const categoryId = quickCategory.value;
      const postcodes = getPostcodesByCategoryId(categoryId);
      if (!postcodes.length) {
        alert(langPack.quickActionNoData);
        return;
      }

      // 邮编多的时候提示一下用户，避免不知情就跑了几百次
      if (postcodes.length > 300) {
        const confirmed = window.confirm(
          langPack.quickActionTooMany.replace("%s", String(postcodes.length))
        );
        if (!confirmed) return;
      }

      postcodesInput.value = postcodes.join(", ");
      renderBatchEligibility();
      await mark(postcodesInput.value.trim());
    });

    pauseButton.addEventListener("click", () => {
      if (!isMarking()) return;
      setPaused(true);
      pauseButton.style.display = "none";
      resumeButton.style.display = "block";
      const status = document.getElementById("status");
      status.textContent = langPack.pausedStatus;
      status.className = "status paused";
      status.style.display = "block";
    });

    resumeButton.addEventListener("click", () => {
      if (!isMarking()) return;
      setPaused(false);
      resumeButton.style.display = "none";
      pauseButton.style.display = "block";
      const status = document.getElementById("status");
      status.textContent = langPack.processingStatus;
      status.className = "status processing";
      status.style.display = "block";
    });

    quickCategory.addEventListener("change", renderCategoryGuide);
    document.getElementById("sponsorButton").href = SPONSOR_WHV_URL;
    document.getElementById("whvCopilotButton").href = WHV_COPILOT_URL;

    // 把当前 popup 切到 Chrome 侧栏视图
    const openSidePanelBtn = document.getElementById("openInSidePanel");
    if (openSidePanelBtn) {
      openSidePanelBtn.addEventListener("click", async () => {
        try {
          if (!chrome.sidePanel?.open) {
            alert(langPack.sidePanelOpenFailed);
            return;
          }
          const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true,
          });
          if (!tab?.windowId) {
            alert(langPack.sidePanelOpenFailed);
            return;
          }
          // 优先用 windowId，这样侧栏在当前窗口持久打开；tabId 则只在该 tab 显示
          await chrome.sidePanel.open({ windowId: tab.windowId });
          window.close();
        } catch (err) {
          console.warn("sidePanel.open failed:", err);
          alert(langPack.sidePanelOpenFailed);
        }
      });
    }

    // 主"标注到地图"按钮：从手动输入框读邮编 -> 调 runMarking
    document
      .getElementById("markButton")
      .addEventListener("click", async () => {
        const postcodeInput = document
          .getElementById("postcodes")
          .value.trim();
        await mark(postcodeInput);
      });

  } catch (error) {
    console.error(langPack.initFailed, error);
  }
}
