# WHV Postcode Marker for Australia · Subclass 462

<p align="center">
  <img src="build/images/icon_128.png" alt="WHV Postcode Marker" width="96" />
</p>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

Planning specified work in Australia on a Work and Holiday visa (subclass 462)? Check which regional categories match a postcode, then save locations in batches to a Google Maps list.

> Always verify postcode eligibility and visa policy with the latest information from the [Australian Department of Home Affairs](https://immi.homeaffairs.gov.au/). This extension supports planning only and does not provide legal or migration advice.

## v1.6.3

- Compact sunset theme, expandable postcode categories and collapsible Google Maps list settings.
- Corrected the WHV guides link and localized the extension name and description.

## v1.6.2

- Check postcodes, connect a list and start a batch on one page. Expand **Mark by category** for work guidance.
- The extension checks the postcode in the place heading before saving. Unconfirmed places count as failed.
- The popup and side panel share one marking lock. A batch stops if the save menu stays open.
- Removed the AI advisor and its network permissions. The update clears previous AI settings, API keys, inputs and cached responses.

## Features

- **Postcode tools**: Accept comma-separated values and ranges while preserving four-digit postcodes such as `0872`.
- **Google Maps list connection**: Save places to a user-created list by matching its exact name.
- **Eligibility checks**: Inspect one postcode or review category matches for a batch.
- **Category marking**: Fill postcodes for Remote, Northern, Regional, and other supported categories.
- **Popup and side panel**: Use a compact popup or keep the extension open in Chrome's side panel.
- **English and Chinese UI**: Follow the browser language or select a language manually.

## Installation

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/egeghnbaaahclfjphpniikndflooileg). For local development:

```bash
git clone git@github.com:Jessie-jzn/whv_ai_map_marker.git
cd whv_ai_map_marker
npm test
```

Open `chrome://extensions/`, enable **Developer mode**, choose **Load unpacked**, and select the repository's `build/` directory.

## Usage

1. Sign in to [Google Maps](https://www.google.com/maps).
2. Open **Saved → Lists → New list** and create a list, for example, `Australia WHV List`.
3. Enter the exact same name under **Google Maps list** in the extension.
4. Enter postcodes or choose an eligibility category, then start marking.

The extension checks the visible save menu for the name you entered. It does not import your lists. Keep the popup or side panel open until the batch finishes.

## Performance and reliability

- Waits for real Google Maps UI state instead of relying only on fixed delays.
- Provides marking progress, pause/resume controls, and duplicate-run protection.

## Privacy

The browser stores your list name and language preference locally. When marking, the extension searches Google Maps for each postcode and matches your list name in the save menu. The links at the bottom open external guides and the rules assistant.

## Development

```bash
npm test
npm test --prefix worker
```

```text
build/
├── popup.html             Popup and side-panel page
├── animal-theme.css       Lightweight Animal Island theme
├── background.js          Extension background logic
└── src/
    ├── eligibility/       Postcode parsing and eligibility rules
    ├── marking/           Google Maps marking workflow
    └── ui/                Popup and side panel
worker/                    Legacy proxy for older versions
test/                      Node.js tests
```

## Support

- [Jessie's WHV guides](https://www.jessieonroad.com/zh/whv/)
- [Australia WHV 462 eligibility & rules assistant](https://www.jessieonroad.com/whv-ai-copilot/)
- Issues and pull requests are welcome.
- License: [MIT](https://choosealicense.com/licenses/mit/)

The extension is free and contains no in-app ads or tracking. Donations are optional and support ongoing maintenance.

<table>
  <tr>
    <th>WeChat</th>
    <th>Alipay</th>
  </tr>
  <tr>
    <td><img src="build/images/donate-qr.jpg" alt="WeChat donation QR code" width="220" /></td>
    <td><img src="build/images/donate-zfb.jpg" alt="Alipay donation QR code" width="220" /></td>
  </tr>
</table>
