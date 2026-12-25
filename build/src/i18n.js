// 国际化（i18n）模块
// ----------------------------------------------------------------------------
// 1. 维护一份完整的 zh / en 词条对照表（界面所有可见字符串都来自这里）。
// 2. 暴露 langPack（当前生效的语言包对象）和切换工具，给 UI 层使用。
// 3. UI 偏好持久化：优先存到 chrome.storage.local，回退到 localStorage。
//
// 重要：langPack 用「内部状态 + 同步函数」而非「在 import 时直接选定」，
// 因为切换语言时其它模块需要拿到最新的 langPack。所以这里改用一个
// getter 包装（getLangPack()）以及一个 currentLangPack 变量给老调用方使用。

const i18n = {
  zh: {
    confirmList: "完成",
    shortCategories: { remote: "偏远 / 极偏远", northern: "北澳", regional: "Regional 地区", bushfire: "山火地区", natural: "自然灾害地区" },
    menuBlocked: "请关闭地图上的保存菜单，然后重试。",
    listMissing: "未找到指定列表，请检查 Google 地图中的列表名称。",
    title: "WHV 集签地图助手",
    langLabel: "语言：",
    langOptionAuto: "跟随浏览器",
    langOptionZh: "简体中文",
    langOptionEn: "English",
    sectionListTitle: "Google 地图列表",
    listBindingDescription: "先在 Google 地图的“已保存”中新建列表，再填写完全相同的名称。",
    sectionQuickTitle: "按类别标注",
    sectionManualTitle: "批量标注",
    sectionEligibilityTitle: "邮编资格校验",
    copyIconTitle: "点击复制列表名",
    label: '请输入澳大利亚邮编（支持顿号、逗号及范围，例如"2832至2836"）：',
    button: "标注到 Google 地图",
    placeholder: "例如：2356、2386、2396、2832至2836、2899",
    inputPlaceholder: "请输入邮编",
    customListLabel: "Google 地图列表名称（需完全一致）：",
    defaultListName: "澳洲 WHV 集签列表",
    processingStatus: "正在处理...",
    completeStatus: "处理完成",
    useOnMapsError: "请在谷歌地图页面使用此扩展",
    noListsFound: "没有找到可用的列表",
    loadFailed: "加载用户列表失败:",
    initFailed: "初始化失败:",
    markFailed: "标注失败:",
    errorPrefix: "发生错误：",
    waitElementTimeout: "等待元素 %s 超时",
    skipPostcode: "未找到保存按钮，跳过邮编 %s",
    postcodeAlreadySaved: "邮编 %s 已经保存，跳过",
    postcodeMarked: "已标注邮编: %s",
    postcodeMarkFailed: "标注邮编 %s 失败:",
    postcodePlaceholder: "邮政编码: %s, Australia",
    copyIcon: "复制",
    copied: "已复制",
    eligibilityTitle: "邮编资格即时校验",
    eligibilityLabel: "输入单个邮编：",
    eligibilityPlaceholder: "例如：2832",
    eligibilityInvalid: "请输入 4 位澳洲邮编（例如 0872、2832）。",
    eligibilityNoMatch: "当前内置规则未命中该邮编。",
    eligibilityMatchedPrefix: "命中类别：",
    eligibilityFrom: "可计入起始：",
    eligibilityRuleRemote: "偏远/极偏远地区（Remote / Very Remote）",
    eligibilityRuleNorthern: "北澳地区（Northern Australia）",
    eligibilityRuleRegional: "澳洲偏远地区（Regional Australia）",
    eligibilityRuleBushfire: "山火声明地区（Bushfire declared areas）",
    eligibilityRuleNatural: "自然灾害声明地区（Natural disaster declared areas）",
    eligibilityFromRemote: "2021-06-22（旅游/酒店方向）",
    eligibilityFromNorthern: "当前政策期（需同时满足行业要求）",
    eligibilityFromRegional: "当前政策期（需同时满足行业要求）",
    eligibilityFromBushfire: "2019-07-31 之后（可含志愿）",
    eligibilityFromNatural: "2021-12-31 之后（申请通常需满足 2025-04-05 新规）",
    eligibilityNote:
      "仅供初筛，递签前请核对澳洲内政部最新清单。",
    batchSummaryTitle: "批量校验结果：",
    batchSummaryStats: "总邮编 %s 个；命中至少一类 %s 个；未命中 %s 个。",
    batchNoInput: "输入邮编后，会在这里显示批量资格摘要。",
    batchNoValid: "未识别到有效邮编，请检查输入格式。",
    batchUnmatchedLabel: "未命中：",
    batchHitLabel: "命中：",
    quickActionTitle: "按类别一键标注",
    quickActionButton: "一键填充并标注",
    quickActionTooMany: "该类别共有 %s 个邮编，预计执行较久，是否继续？",
    quickActionNoData: "当前类别没有可用邮编。",
    pauseButton: "暂停",
    resumeButton: "继续",
    pausedStatus: "已暂停，点击继续后恢复标注",
    runningLockStatus: "正在标注中，请勿重复点击",
    completeWithStats: "处理完成：成功 %s，已跳过 %s，失败 %s",
    categoryGuidePrefix: "该类别可计入的常见工作：",
    categoryGuideDefault: "请选择类别查看可计入行业与说明。",
    categoryGuideRemote:
      "• 旅游/酒店业（Tourism & Hospitality）\n  如：酒店前台、客房、餐厅、导游、旅游巴士司机等\n• 适用区域：Remote / Very Remote 指定邮编\n• 关键条件：旅游酒店方向一般按 2021-06-22 起的规则判断",
    categoryGuideNorthern:
      "• 旅游/酒店业\n• Plant & Animal（农牧种植/养殖相关）\n• Fishing & Pearling（渔业/珍珠）\n• Tree farming & felling（林业砍伐）\n• Construction（建筑）\n• 关键条件：必须是北澳指定邮编，且岗位本身属于可计入行业",
    categoryGuideRegional:
      "• Plant & Animal（农牧种植/养殖相关）\n• Construction（建筑）\n• 关键条件：需在 Regional 指定邮编，且工作内容符合行业定义",
    categoryGuideBushfire:
      "• 山火恢复相关工作（可带薪或志愿）\n  如：清理、围栏重建、动物救助、道路/桥梁/房屋修复等\n• 关键时间：2019-07-31 之后",
    categoryGuideNatural:
      "• 自然灾害恢复工作（可带薪或志愿）\n  如：灾后清理、拆除、修复、运输支持、协调支持、受灾动物照料等\n• 关键时间：2021-12-31 之后（申请通常按 2025-04-05 新规）",
    openInSidePanel: "在侧边栏打开",
    sidePanelOpenFailed: "侧边栏打开失败，可右键扩展图标并选择在侧边栏打开。",
    sponsorButton: "Jessie 的 WHV 攻略 ↗",
    sponsorCopilotButton: "WHV 462 规则助手 ↗",
  },
  en: {
    confirmList: "Done",
    shortCategories: { remote: "Remote", northern: "Northern", regional: "Regional", bushfire: "Bushfire", natural: "Natural disaster" },
    menuBlocked: "Close the Maps save menu and try again.",
    listMissing: "List not found. Check the exact list name in Google Maps.",
    title: "WHV Postcode Marker",
    langLabel: "Language:",
    langOptionAuto: "Match browser",
    langOptionZh: "简体中文",
    langOptionEn: "English",
    sectionListTitle: "Google Maps list",
    listBindingDescription: "Create a list in Google Maps under Saved, then enter its exact name here.",
    sectionQuickTitle: "Mark by category",
    sectionManualTitle: "Batch marking",
    sectionEligibilityTitle: "Postcode eligibility",
    copyIconTitle: "Click to copy list name",
    label:
      'Enter Australian postcodes (supports comma, Chinese list comma and range, e.g. "2832 to 2836"):',
    button: "Mark on Google Maps",
    placeholder: "e.g. 2356, 2386, 2396, 2832 to 2836, 2899",
    inputPlaceholder: "Please enter postcodes",
    customListLabel: "Google Maps list name (exact match):",
    defaultListName: "澳洲 WHV 集签列表",
    processingStatus: "Processing...",
    completeStatus: "Completed",
    useOnMapsError: "Please use this extension on a Google Maps page",
    noListsFound: "No available lists found",
    loadFailed: "Failed to load user lists:",
    initFailed: "Initialization failed:",
    markFailed: "Marking failed:",
    errorPrefix: "Error occurred: ",
    waitElementTimeout: "Waiting for element %s timed out",
    skipPostcode: "Save button not found, skipping postcode %s",
    postcodeAlreadySaved: "Postcode %s already saved, skipping",
    postcodeMarked: "Marked postcode: %s",
    postcodeMarkFailed: "Failed to mark postcode %s:",
    postcodePlaceholder: "Postcode: %s, Australia",
    copied: "Copied",
    copyIcon: "Copy",
    eligibilityTitle: "Instant postcode eligibility check",
    eligibilityLabel: "Enter one postcode:",
    eligibilityPlaceholder: "e.g. 2832",
    eligibilityInvalid: "Please enter a valid 4-digit Australian postcode (e.g. 0872, 2832).",
    eligibilityNoMatch: "No match found in the built-in rule set.",
    eligibilityMatchedPrefix: "Matched categories:",
    eligibilityFrom: "Countable from:",
    eligibilityRuleRemote: "Remote / Very Remote",
    eligibilityRuleNorthern: "Northern Australia",
    eligibilityRuleRegional: "Regional Australia",
    eligibilityRuleBushfire: "Bushfire declared areas",
    eligibilityRuleNatural: "Natural disaster declared areas",
    eligibilityFromRemote: "2021-06-22 (tourism & hospitality stream)",
    eligibilityFromNorthern: "Current policy period (industry requirement still applies)",
    eligibilityFromRegional: "Current policy period (industry requirement still applies)",
    eligibilityFromBushfire: "After 2019-07-31 (volunteer work may count)",
    eligibilityFromNatural:
      "After 2021-12-31 (applications generally follow 2025-04-05 settings)",
    eligibilityNote:
      "Check current rules with Home Affairs before applying.",
    batchSummaryTitle: "Batch eligibility summary:",
    batchSummaryStats:
      "Total %s postcodes; %s matched at least one category; %s unmatched.",
    batchNoInput: "Batch eligibility summary will appear here after you enter postcodes.",
    batchNoValid: "No valid postcode detected. Please check the input format.",
    batchUnmatchedLabel: "Unmatched:",
    batchHitLabel: "Matched:",
    quickActionTitle: "One-click mark by category",
    quickActionButton: "Fill and mark",
    quickActionTooMany:
      "This category has %s postcodes and may take a while. Continue?",
    quickActionNoData: "No postcodes available for this category.",
    pauseButton: "Pause",
    resumeButton: "Resume",
    pausedStatus: "Paused. Click Resume to continue.",
    runningLockStatus: "Marking in progress. Please avoid repeated clicks.",
    completeWithStats: "Done: success %s, skipped %s, failed %s",
    categoryGuidePrefix: "Common countable work in this category:",
    categoryGuideDefault: "Select a category to view eligible work guidance.",
    categoryGuideRemote:
      "• Tourism & hospitality\n  e.g. hotel guest service, housekeeping, restaurant work, tour guide, tour bus driver\n• Area requirement: specified postcodes in Remote / Very Remote Australia\n• Time note: tourism/hospitality stream is generally assessed under rules from 2021-06-22",
    categoryGuideNorthern:
      "• Tourism & hospitality\n• Plant & animal cultivation\n• Fishing & pearling\n• Tree farming & felling\n• Construction\n• Key requirement: work must be in eligible Northern Australia postcodes and fit an approved industry",
    categoryGuideRegional:
      "• Plant & animal cultivation\n• Construction\n• Key requirement: work must be in eligible Regional Australia postcodes and fit approved definitions",
    categoryGuideBushfire:
      "• Bushfire recovery work (paid or volunteer)\n  e.g. cleanup, fencing rebuild, wildlife care, road/bridge/building repair\n• Time requirement: after 2019-07-31",
    categoryGuideNatural:
      "• Natural disaster recovery work (paid or volunteer)\n  e.g. cleanup, demolition, repairs, transport support, coordination support, animal care\n• Time requirement: after 2021-12-31 (applications generally follow 2025-04-05 settings)",
    openInSidePanel: "Open in side panel",
    sidePanelOpenFailed: "Could not open the side panel. Right-click the extension icon and choose Open in side panel.",
    sponsorButton: "Jessie’s WHV guides ↗",
    sponsorCopilotButton: "WHV 462 rules ↗",
  },
};

// ----------------------------------------------------------------------------
// 当前语言状态
// ----------------------------------------------------------------------------
// uiLocalePref : 用户偏好（"auto" | "zh" | "en"），auto 时跟随浏览器
// langPack     : 当前生效的语言包对象。注意它是一个"稳定容器"——syncLangPack()
//                只会在原地清空再 assign 新词条，所以其它模块可以 import 一次
//                之后一直用 langPack.xxx 读最新文案。
// ----------------------------------------------------------------------------

let uiLocalePref = "auto";

/** 稳定对象引用，切换语言时只改它的属性、不替换引用。 */
export const langPack = {};

/** 浏览器语言是否以 zh 开头（用于 auto 模式判断默认语言）。 */
function browserLocaleIsZh() {
  return (navigator.language || navigator.userLanguage || "")
    .toLowerCase()
    .startsWith("zh");
}

/** 在当前 uiLocalePref 下计算应当生效的 locale 字符串（"zh" 或 "en"）。 */
export function resolvedUiLocale() {
  if (uiLocalePref === "zh" || uiLocalePref === "en") return uiLocalePref;
  return browserLocaleIsZh() ? "zh" : "en";
}

/** 把 langPack 重新填充为当前 locale 对应的词条（原地清空 + Object.assign）。 */
export function syncLangPack() {
  const next = resolvedUiLocale() === "zh" ? i18n.zh : i18n.en;
  for (const k of Object.keys(langPack)) delete langPack[k];
  Object.assign(langPack, next);
}

/** 直接读取当前偏好（"auto"|"zh"|"en"），UI 用于设置下拉菜单的选中项。 */
export function getUiLocalePref() {
  return uiLocalePref;
}

/**
 * 从存储里恢复 locale 偏好。
 * 优先用 chrome.storage.local，失败回退到 localStorage（开发态浏览器外预览也能跑）。
 */
export async function loadUiLocalePref() {
  try {
    const r = await chrome.storage.local.get("uiLocale");
    if (r.uiLocale === "zh" || r.uiLocale === "en" || r.uiLocale === "auto") {
      uiLocalePref = r.uiLocale;
    }
  } catch {
    const v = localStorage.getItem("uiLocale");
    if (v === "zh" || v === "en" || v === "auto") uiLocalePref = v;
  }
  syncLangPack();
}

/** 保存新的 locale 偏好（"auto"|"zh"|"en"），并立刻刷新 langPack。 */
export async function saveUiLocalePref(v) {
  uiLocalePref = v;
  syncLangPack();
  try {
    await chrome.storage.local.set({ uiLocale: v });
  } catch {
    localStorage.setItem("uiLocale", v);
  }
}

// 初始化时先调一次 sync，保证模块加载后立刻可读
syncLangPack();
