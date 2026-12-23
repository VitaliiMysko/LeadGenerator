# Lead Generator Extension

This extension is a straightforward tool for extracting data about individuals directly from LinkedIn Sales Navigator pages or public LinkedIn profile pages.

## Key Features

- **Modern, User-Friendly Interface**:

  The application features a simple, modern layout with intuitive functionality

- **Floating Panel**:

  On Sales Navigator lead and people-search pages, and on public profile pages, a round Lead Generator icon appears on the page itself. Click it to open the tool as a panel next to the icon, floating over the page; click it again (or the panel's **×** button) to close the panel, leaving just the icon. Drag the icon to move it anywhere on the page — the panel follows it, and the position is remembered. The panel stays open across tab switches until you close it. The extension has no browser toolbar button

- **Dynamic Tab Navigation**:

  The right panel uses a dropdown-based tab selector to keep the UI clean and scalable
  - Available tabs:
    - **Actual Experience** – displays extracted company experience data
    - **Filters** – allows filtering extracted company data
    - **Settings** – allows customization of extension behavior

- **Data Extraction**:
  - **"Extract" Button** (primary): Automatically populates all left-panel fields:
    - Name
    - Surname
    - Job Position
    - Link
    - Company Name
    - Country
    - Industry

    The "Email" field is not auto-filled.

- **Storage utility buttons**:
  - **"Save" Button** (primary): Saves the current left-panel lead to local storage. Disabled when all fields are empty or the configured limit is reached (99 by default, adjustable in Settings up to 999). When email is present it must be unique; when email is empty, all other fields must differ from every already-saved entry..
  - **"Get" Button** (progress bar): Copies all saved leads to the clipboard, in tab-separated format by default (paste directly into Excel or Google Sheets to populate rows; the first row holds the column names, as the panel's fields are named, unless **Copy column names** is turned off) or as a JSON array of lead objects, depending on the **Export format** setting. Column/field order matches the current left-panel field order. When **Get company id** is enabled in Settings, the company id is appended as an extra last field; when **Get company size** is enabled, the company size follows; when **Get company members** is enabled, the company's member count follows; when **Get company website** is enabled, the company's website domain follows; when **Store has open jobs** is enabled, the company's open-jobs flag follows as the last field. Fill level shows storage usage relative to the configured limit; hover to see exact count.
  - **"Clean" Button**: Removes all saved leads from local storage and resets the counter. Disabled when there are no saved leads. Shows a confirmation dialog before clearing.

## UI Structure

### Left Panel (Fixed)

- Always visible
- Contains:
- Core data fields
- Main actions (**Extract / Save / Get / Clean**)
- Fully editable inputs
- Supports drag-and-drop (configurable via Settings)
- Supports names transliteration (configurable via Settings)

### Right Panel (Dynamic)

- Controlled via dropdown tab selector; the tab content is blurred while the list is open
- Content updates dynamically without reloading the UI

## Tabs

### 1. Actual Experience (default)

Displays a list of companies associated with the profile as an interactive accordion

- Each row always shows: company **name** and **job position**
  - The company name is plain text; to open the company's LinkedIn page, select the row and use the LinkedIn button next to the **Company Name** field
- Clicking a row expands it and collapses any previously open entry; an arrow indicator reflects the expand state
- Shows **"No results"** if no data was extracted or all entries are hidden by active filters
- Expanded company details include:
  - Website (a badge on the website icon shows whether the website responds — hover it for details; click to copy a basic email address; click the edit icon to correct it inline — if it currently shows "No website found", that placeholder is cleared automatically as soon as editing starts). Pasting a full URL (e.g. `https://www.example.com/about?ref=123`) and saving automatically converts it to its bare domain (`example.com`) when possible
  - Industry
  - Location
  - Company size
  - Members (associated LinkedIn members count)

- Active company header includes a **Refresh button (↻)** to re-fetch company data on demand
  - Only visible for the currently active company
  - Spins while loading; blocked during in-flight requests to prevent double-fetching
  - Clears that company's cached entry, forcing a live re-fetch from LinkedIn

- **Persistent company data cache**: the 10 most recently used companies whose details were successfully fetched are remembered across popup sessions (keyed by company id), so revisiting a recently seen company reuses the cached data instead of opening a new background tab
  - Opening a company that is already remembered moves it to the top of the list, so the one left unused the longest is forgotten first
  - When the selected company has no LinkedIn link (and so no company id), the cache is looked up by company name instead
  - Editing a company's website inline updates that company's cached entry so the corrected value is reused afterward

- Selecting a company updates the left panel:
  - Job position
  - Company name
  - Country
  - Industry

### 2. Filters

Provides advanced filtering for extracted company data

### Supported Filters

- **Company location**
- **Company size**

### Behavior

- Multi-select dropdown
- Selected values are displayed as **removable tags**
- Removing a tag restores the option back to the dropdown
- Filters can be combined

### Persistence

- Filter selections are stored locally via Chrome `storage` and automatically restored on reload

### 3. Settings

Provides control over extension behavior

Available option:

- **Drag-and-drop Toggle**
  - Enable / disable reordering of fields in the left panel
  - State persisted via Chrome `storage`
- **Remember field order Toggle**
  - When enabled, saves the current field order to storage after each drag-and-drop reorder
  - Order is automatically restored the next time the extension is opened
  - State persisted via Chrome `storage`
- **Transliteration Toggle**
  - Enable / disable individual's names transliteration
  - State persisted via Chrome `storage`
- **Country by default Toggle**
  - When enabled, reveals a searchable country picker
  - The selected country is used as a fallback for the **Country** field when the company's location cannot be mapped to a known country
  - State and selected country persisted via Chrome `storage`

**Leads data** (separate settings block):

- **Get company id Toggle**
  - When enabled, the **Get** button appends the company id as an extra, last column when copying saved leads to the clipboard
  - State persisted via Chrome `storage`
- **Get company size Toggle** (off by default)
  - When enabled, the **Get** button appends the company size as an extra column (after the company id, if that is copied too)
  - State persisted via Chrome `storage`
- **Get company members Toggle** (off by default)
  - When enabled, the **Get** button appends the company's number of LinkedIn members as an extra column (after the company id and size, if those are copied too)
  - State persisted via Chrome `storage`
- **Get company website Toggle** (off by default)
  - When enabled, the **Get** button appends the company's website domain as an extra column (after the company id, size and members, if those are copied too)
  - State persisted via Chrome `storage`
- **Store has open jobs Toggle**
  - When enabled, checks whether the lead's company currently has any open job positions on its LinkedIn Jobs tab (`true` / `false`)
  - **Job title keywords** (shown under the toggle while it is on): tags typed and added with Enter or a comma, removed with × or Backspace. When set, only positions whose title contains one of the keywords (ignoring letter case) count; when empty, any open position counts. Only the positions listed on the company's Jobs tab are checked
  - The result is worked out against the current keywords when a lead is saved, so changing them needs no new check of LinkedIn
  - Checked once per company and remembered with its other cached details; **Refresh company data** (↻) checks again
  - The **Get** button appends the result as an extra, last column (after the company id, size, members and website, if those are stored too)
  - State persisted via Chrome `storage`
- **Max saved leads**
  - Numeric field controlling how many leads can be stored locally (1-999, default 99); only digits can be typed
  - Saved automatically when the field loses focus, if the value is valid
  - Lowering the limit below the current number of saved leads prompts for confirmation before removing the oldest saved leads (first added) to fit the new limit; declining the confirmation discards the change
  - State persisted via Chrome `storage`
- **Export format**
  - Segmented toggle controlling the format used by the **Get** button: **Tab-separated** (default) or **JSON**
  - Saved immediately on change
  - State persisted via Chrome `storage`
- **Copy column names Toggle**
  - When enabled (default), the tab-separated export starts with a row of column names; turn it off to copy only the lead rows, e.g. to append them under existing rows in a spreadsheet
  - Not used by the JSON format
  - State persisted via Chrome `storage`

## Data Fields

### Left Panel

- **Name** - individual's first name
- **Surname** - individual's last name
- **Job Position** - current role
- **Link** - the person's public LinkedIn profile URL (`linkedin.com/in/...`), also when extracted on Sales Navigator; left empty if it can't be found
- **Email** - working email address
- **Company Name** — current company; includes a LinkedIn button (🔗) that opens the company's LinkedIn page in a new tab; disabled and shown in gray when no link is available
- **Country** - company location; can only be set to a country from the searchable dropdown (the same list as the Filters tab's location filter)
- **Industry** - company indutry
- **Company id** - not shown as a visible field; derived from the numeric id in the company's LinkedIn link (e.g. `.../company/80894209` → `80894209`), empty string if it cannot be determined. Saved with the lead and included in the Get button's clipboard output (as a trailing column, or a `companyId` JSON field) only when **Get company id** is enabled in Settings
- **Company size** - not shown as a field; the selected company's size as shown in its card (e.g. `51-200`, `10001+`), empty string if it is unknown. Saved with the lead and included in the Get button's clipboard output (as a trailing column, or a `companySize` JSON field) only when **Get company size** is enabled in Settings. In the tab-separated output it is written as a text formula (`="2-10"`) so spreadsheets don't convert it to a date
- **Company members** - not shown as a field; the selected company's number of LinkedIn members as a plain number (e.g. `75045`), empty string if it is unknown. Saved with the lead and included in the Get button's clipboard output (as a trailing column, or a `companyMembers` JSON field) only when **Get company members** is enabled in Settings
- **Company website** - not shown as a field; the selected company's website domain as shown in its card, including a manual edit (e.g. `acme.com`), empty string if no valid website is shown. Saved with the lead and included in the Get button's clipboard output (as a trailing column, or a `companyWebsite` JSON field) only when **Get company website** is enabled in Settings
- **Open jobs** - not shown as a visible field; `true` if the company has open job positions on its LinkedIn Jobs tab (matching one of the **Job title keywords**, when any are set), `false` if not, empty string when **Store has open jobs** is disabled (or the check could not be completed). Saved with the lead and included in the Get button's clipboard output (as a trailing column, or a `hasOpenJobs` JSON field) only when **Store has open jobs** is enabled in Settings

All fields are editable before copying.

## Additional Functionalities

### Drag-and-drop Field Reordering

- Reorder fields in the left panel
- Controlled via Settings
- Field order can be persisted and restored on next open via the **Remember field order** setting

### Translation Service

- Translate job titles into English
- Uses Google Cloud Translation API via the Cloudflare Worker backend
- No Google account authentication required

### Transliteration

- Supports both **Latin and non-Latin (e.g., Cyrillic) names**
- Converts names into Latin characters when enabled
- Works:
  - After data extraction
  - After manual editing of fields
- Fully configurable via Settings

### Email Service

- Generate and validate email addresses
- Uses common patterns based on company domain
- Validation powered by secure backend via [Emailable API](https://emailable.com/)

Includes:

- Auto-generation + validation — button is enabled only when the active company has a detected website; disabled otherwise. A found email is reused only for the same website, name and surname; changing the name or surname runs the search again. A matching found email is filled in automatically when a company is selected, including the first one after Extract
- Manual validation via icon — button is enabled only when the email field contains a valid email address; disabled otherwise

### What's new

After an update, the on-page icon shows a blue dot and the panel shows a **What's new** button next to the version. It opens a short list of what changed in each version; closing it removes the dot and the button. Click the version number to browse the history at any time.

### Leads Automate

The companion [Leads Automate](https://github.com/VitaliiMysko/LeadsAutomate) extension can run **Extract**, **Generate** and **Save** for the person it opens in Sales Navigator people search, with the same result as clicking the buttons. It opens the panel on that tab itself when it's closed. Works in Chrome, Edge and Firefox.

## Network & Data Fetching Strategy

The extension runs only on `https://www.linkedin.com/*` and never talks to third-party services directly from the client. Sensitive operations (email validation via Emailable, website availability checks) are handled by a secure [Cloudflare Worker](https://developers.cloudflare.com/workers/) backend, so no API keys are ever exposed and no CORS issues arise.

## Development & Testing

### Prerequisites

Install dev dependencies (Jest) once after cloning:

```
npm install
```

### Running tests

```
npm test
```

Jest runs all files under `tests/`. The suite covers pure business logic only — no DOM, no Chrome APIs, no network calls.

### CI/CD

A GitHub Actions workflow (`.github/workflows/test.yml`) runs the full test suite and the Chrome Web Store documentation validator automatically on every push to `master` and on every pull request targeting `master`.

The `master` branch is protected: a PR cannot be merged until the `test` check passes. This is enforced via a classic branch protection rule in the repository settings.

Pushing to `prod` triggers the production release pipeline (`.github/workflows/release-chrome-web-store.yml`), which builds, packages, and publishes the extension to the Chrome Web Store. See [docs/release.md](docs/release.md) for the full process and required setup.

### Adding new tests

Pure logic (no DOM, no Chrome API, no `fetch`) belongs in `src/utils/` and should have a corresponding file in `tests/`. Logic that is tightly coupled to DOM or Chrome APIs is not unit-tested — verify it manually in the browser.

Modules whose only browser dependency is `chrome.storage` (no DOM, no `chrome.tabs`/`scripting`/`runtime`) can also be tested by mocking the storage wrapper with `jest.unstable_mockModule` before dynamically importing the module under test.

Pure helpers shared by content scripts are classic scripts in `src/utils/` (content scripts can't import ES modules); they're tested by evaluating the file against a stub `window` with Node's `vm` module.

## Changelog

For a detailed list of changes, see [CHANGELOG.md](./CHANGELOG.md) file.

## Browser Compatibility

| Browser | Support | Minimum version |
|---|---|---|
| Chrome | Full | any current |
| Microsoft Edge | Full | any current |
| Firefox | Full | 128.0 |
| Safari | Not supported | — |

The extension works with LinkedIn and Sales Navigator in any of their interface languages.

Microsoft Edge is built on Chromium and runs the extension exactly as Chrome does. It isn't published on the Microsoft Edge Add-ons store; Edge users install it from the Chrome Web Store (see below).

## Installation

### Chrome / Edge

#### Option 1: Install from the Chrome Web Store

1. Go to the [Lead Generator extension page on the Chrome Web Store](https://chromewebstore.google.com/detail/negmangnhbhanhajjpcjgecieghmdldm)
2. **Edge only:** if a banner asks, click **Allow extensions from other stores**, then confirm
3. Click **Add to Chrome**
4. Confirm permissions

> **Edge:** extensions from other stores keep working only while **Allow extensions from other stores** stays on (`edge://extensions/`). Updates still come from the Chrome Web Store.

#### Option 2: Install Locally from Source

1. Download or clone repository
2. Unzip if needed
3. Open `chrome://extensions/` (Edge: `edge://extensions/`)
4. Enable **Developer mode**
5. Click **Load unpacked**
6. Reload any LinkedIn tabs that were already open, so the on-page icon appears

> On a company-managed Chrome or Edge, IT policies can block **Developer mode**, extensions from other stores, or specific extensions. Company network filters can also block the extension's backend (`*.workers.dev`), which stops email validation, website checks and translation. In either case, contact your IT administrator.

### Firefox

#### Option 1: Install Temporarily (for development)

1. Download or clone repository
2. Open `about:debugging` in Firefox
3. Click **This Firefox**
4. Click **Load Temporary Add-on…**
5. Select `manifest.json` from the repository root
6. Reload any LinkedIn tabs that were already open, so the on-page icon appears

> Temporary add-ons are removed when Firefox is closed.

> If the on-page icon doesn't appear on LinkedIn, open `about:addons` → Lead generator → **Permissions** and make sure access to `www.linkedin.com` is allowed. Firefox lets users revoke site access, and the extension can't run on LinkedIn without it.

#### Option 2: Install Permanently (signed package)

The extension must be signed via [Firefox Add-ons (AMO)](https://addons.mozilla.org/) or Mozilla's self-distribution signing service before it can be installed permanently.

> **Note:** This extension is optimized for LinkedIn Sales Navigator pages and public LinkedIn profile pages. Some permissions may need to be granted to ensure full functionality

## Configuration

After installing the extension, configure it for optimal usage:

1. **Permissions**
   - Ensure access to `https://www.linkedin.com/*`
   - Required for data extraction

2. **Translation**
   - No authentication required — handled server-side via the Cloudflare Worker

3. **Settings (via Settings Tab)**
   - Enable / disable drag-and-drop
   - Enable / disable transliteration
   - Enable / disable storing the company id in the Get button's clipboard output (**Leads data** block)
   - Enable / disable copying the company size, number of members and website in the Get button's clipboard output (**Leads data** block)
   - Enable / disable checking and storing whether the company has open jobs, optionally only ones matching job title keywords (**Leads data** block)
   - Set the maximum number of leads that can be stored locally, 1-999 (**Leads data** block)
   - Choose the Get button's clipboard export format: tab-separated or JSON (**Leads data** block)
   - Preferences are stored locally via Chrome `storage`

4. **Filters**
   - Configure company filtering (location, size)
   - Preferences are stored locally via Chrome `storage`

5. **Email Features**
   - Email generation and validation is performed via secure backend
   - No data is stored

## Usage

1. Open a public LinkedIn profile page (`linkedin.com/in/...`) or a Sales Navigator lead page (`linkedin.com/sales/lead/...`), or select a person in Sales Navigator people search (`linkedin.com/sales/search/people`). In people search, selecting another person clears the panel, ready for the next **Extract**, and Extract starts on the company that person was found under (shown in their search result, or above the results)

2. Click the round Lead Generator icon shown on the page (only on these page types) to open the panel next to it. Click the icon again, or the panel's **×** button, to close it; it otherwise stays open across tab switches. Drag the icon to reposition it

3. Click **Extract**
   - Extracts available profile and company data
   - On a public profile page, if the visible Experience section has a "Show all" link, the full experience list is fetched automatically in the background before the fields are populated
   - LinkedIn only loads a public profile's Experience section once it's scrolled into view, so if you haven't scrolled to it yet, the page scrolls down briefly while extracting and then returns to where you were

4. Review and edit fields (optional)
   - All fields are fully editable

5. (Optional) Use Filters
   - Narrow down company data by location or size

6. (Optional) Use additional features:
   - Translate job title
   - Enable transliteration
   - Generate / validate email

7. Click **Save**
   - Saves current lead data locally

8. Click **Get**
   - Copies all saved leads in spreadsheet-ready format

9. (Optional) Click **Clean**
   - Removes all saved leads from local storage

## Permissions

The "Lead generator" extension requires certain permissions to function effectively and ensure smooth operation:

- **scripting** - inject scripts
- **tabs** - tab interaction
- **storage** - store user preferences, filter state, and user-saved lead data locally

### Host Permissions

- `https://www.linkedin.com/*` – extract data
- `https://lead-generator-backend-worker.vitalij-musko.workers.dev/*` – backend services

## Requirements

- A supported browser (Chrome, Edge, or Firefox — see [Browser Compatibility](#browser-compatibility))
- LinkedIn Sales Navigator access, or a LinkedIn account able to view public profile pages

## Privacy Policy

This extension does not track users or sell/share personal data. See [Privacy Policy](PRIVACY_POLICY.md) for full details on what data is collected and how it's handled.
