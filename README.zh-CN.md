# 澳洲 WHV 462 集签地图助手 · 邮编查询与批量标注

<p align="center">
  <img src="build/images/icon_128.png" alt="WHV 集签地图助手" width="96" />
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

面向澳洲打工度假签证（WHV）的 Chrome 扩展。可在本地查询邮编匹配的区域类别，并把地点批量保存到 Google 地图列表。

> 邮编资格与签证政策请以 [Australian Department of Home Affairs](https://immi.homeaffairs.gov.au/) 最新信息为准。本扩展只用于辅助规划，不构成法律或签证建议。

## v1.6.3 更新内容

- 采用日落配色，邮编类别可按需展开，Google 地图列表设置可折叠。
- 修复 WHV 攻略链接，新增中英文扩展名称和摘要。

## v1.6.2 更新内容

- 在同一页查询邮编、绑定列表和批量标注。展开“按类别标注”可查看各类工作说明。
- 保存前核对地点标题中的邮编。若无法确认地点，会跳过本次保存并计为失败。
- 弹窗和侧边栏共用任务锁。保存菜单无法关闭时，批量任务会停止。
- 移除插件内的 AI 推荐及相关网络权限。升级时清理旧版 AI 设置、密钥、输入和缓存。

## 主要功能

- **邮编工具**：支持逗号、顿号和范围输入，保留 `0872` 等四位邮编格式。
- **Google 地图列表绑定**：通过完全一致的列表名称，把地点保存到用户手动创建的列表。
- **资格校验**：查询单个邮编，或查看批量邮编命中的区域类别。
- **按类别标注**：快速填充 Remote、Northern、Regional 等类别邮编。
- **弹窗与侧边栏**：既可快速打开弹窗，也可常驻 Chrome 侧边栏。
- **中英界面**：可跟随浏览器语言，或手动切换中文和英文。

## 安装

[从 Chrome 网上应用店安装](https://chromewebstore.google.com/detail/egeghnbaaahclfjphpniikndflooileg)。开发者可在本地加载：

```bash
git clone git@github.com:Jessie-jzn/whv_ai_map_marker.git
cd whv_ai_map_marker
npm test
```

然后打开 `chrome://extensions/`，开启 **开发者模式**，点击 **加载已解压的扩展程序**，选择项目中的 `build/` 目录。

## 使用方法

1. 登录 [Google 地图](https://www.google.com/maps)。
2. 进入 **已保存 → 列表 → 新建列表**，创建一个保存列表，例如“澳洲 WHV 集签列表”。
3. 在扩展的“Google 地图列表”中填写完全相同的列表名称。
4. 输入邮编或选择资格类别，然后点击标注按钮。

扩展会在保存菜单中匹配你填写的名称，不会导入列表。标注期间请保持弹窗或侧边栏打开。

## 性能与可靠性

- 等待 Google 地图实际界面状态，减少固定延时造成的空等。
- 标注过程包含进度、暂停、恢复和重复执行保护。

## 隐私

列表名称和语言偏好保存在浏览器本地。标注时，扩展将邮编填入 Google 地图搜索框，并在保存菜单中匹配列表名称。点击底部链接可访问外部攻略和规则助手。

## 开发与测试

```bash
npm test
npm test --prefix worker
```

```text
build/
├── popup.html             扩展弹窗与侧边栏页面
├── animal-theme.css       轻量动物岛风格主题
├── background.js          扩展后台逻辑
└── src/
    ├── eligibility/       邮编解析与资格规则
    ├── marking/           Google 地图标注流程
    └── ui/                弹窗与侧边栏
worker/                    旧版本使用的代理服务
test/                      Node.js 测试
```

## 支持作者

- [Jessie 的 WHV 专题页](https://www.jessieonroad.com/zh/whv/)
- [澳大利亚 WHV 462 集签查询与规则助手](https://www.jessieonroad.com/whv-ai-copilot/)
- 欢迎提交 Issue 和 Pull Request。
- 许可证：[MIT](https://choosealicense.com/licenses/mit/)

本扩展免费使用，无应用内广告和追踪。打赏完全自愿，用于支持持续维护。

<table>
  <tr>
    <th>微信</th>
    <th>支付宝</th>
  </tr>
  <tr>
    <td><img src="build/images/donate-qr.jpg" alt="微信收款二维码" width="220" /></td>
    <td><img src="build/images/donate-zfb.jpg" alt="支付宝收款二维码" width="220" /></td>
  </tr>
</table>
