# Architecture Overview – Lead Generator Extension

**Last updated**: September 30, 2026

High-level overview of how the **Lead Generator** browser extension (Chrome, Edge, Firefox) is structured, for developers and maintainers.

## 1. Overview

The extension extracts structured lead data (name, surname, job position, LinkedIn link, company, etc.) from:

- LinkedIn Sales Navigator lead pages (`https://www.linkedin.com/sales/lead/*`)
- Public LinkedIn profile pages (`https://www.linkedin.com/in/*`)
- LinkedIn company pages (`https://www.linkedin.com/company/*`)

It runs **only within LinkedIn domains**. Because content scripts cannot make cross-origin requests, all external network calls go through a secure backend (Cloudflare Worker).

The UI opens as a **floating panel** injected over the LinkedIn page — not a browser popup — toggled by a draggable launcher icon that the extension places on the page itself, only on Sales Navigator lead and people-search pages and public profile pages (company pages are still scraped, just never through a visible panel; see §2.1 and §11).

The codebase splits into two execution environments:

- **Content scripts** – injected into LinkedIn pages to extract DOM data, and (see §2.1) to host the floating panel itself
- **Panel UI scripts** – handle user interaction, state, and external requests; loaded inside an iframe (see §2.2)

## 2. Key Components

### 2.1 Content Scripts (`src/content-scripts/`)

Injected into the LinkedIn page hosts listed above; extract DOM data and return it via Chrome messaging. They never make external network requests.

- `sales-navigator-pages/lead/` and `linkedin-pages/lead/` each hold a `lead.js` (personal data) and `lead-experience.js` (job experience) pair, one per page type. Both share the same name-cleanup logic — Unicode-letter-aware, so it handles any script or diacritic, and dropping emoji by Unicode property (`src/utils/name-symbols.js`) — via one shared module, since content scripts can't `import`/`export` and instead expose shared logic on a `window` namespace.
- The public-profile variant adapts to that page's differences: no stable heading class for the name (lookup is scoped to the main content area to avoid the page's own navigation headings), the profile URL doubles as the `Link` field, and there's no hover-tooltip company data (filled in later by the normal company-page scrape).
- The `Link` field only ever holds the person's public profile URL, in one canonical form (`https://www.linkedin.com/in/<id>/`), via a shared helper in `src/utils/profile-url.js`; it's left empty rather than filled with any other URL. On Sales Navigator pages the public link is usually rendered only inside the lead's "…" actions menu, so when the page has none, extraction opens that menu and waits for a public profile link to appear — identified by its URL, not by the menu's markup or item order — then closes it.
- Both profile page types expose equivalent markup for the concise Experience section and the full "all experience" page, so one parser handles both. Every current position is collected, not just a leading run: LinkedIn doesn't order entries strictly newest-first (an ended position can sit between current ones), so ended entries are skipped rather than ending the scan — on Sales Navigator too. Whenever the concise list has a "Show all" link, the panel triggers a second background-tab fetch of the full page (see §2.2) and treats that as authoritative. The public profile renders its Experience section lazily (only once scrolled near the viewport), so if it's not in the DOM yet, extraction scrolls the page down until it appears, then restores the scroll position. The "Show all" link is matched by its href containing `/details/experience`, since LinkedIn appends query parameters to it. Experience items are taken as the top-level items of their section at any depth, since the details page wraps them more deeply than the profile's short section. Sections are found by their `data-testid` in Chrome/Edge; Firefox is served the same markup without any `data-testid`, so there the Experience section is found structurally (the section holding the "Show all" link, else the first whose items link to companies), and the details page's list is its `<main>`.
- The company-page scraper locates fields (Website, Industry, Company size, Headquarters) by matching their visible label text rather than by CSS selector, since LinkedIn hashes its class names per build — matching on label text is the only strategy that survives LinkedIn's frequent markup changes. Labels follow the language set in the user's LinkedIn profile (a URL locale parameter doesn't override it), so `common/company-labels.js` holds them for every LinkedIn interface language; the page's language is detected from the labels present and only its labels — and its "associated members" wording — are matched. A language with an unknown or mistranslated label yields empty fields, fixed by adding the variant there. The size value itself is parsed from its numbers only (any digit script, thousands separator or range separator), relying on LinkedIn's fixed size buckets — a lone number can only be the open-ended top bucket.
- On people search, Extract also reports the company the selected lead was found under (`sales-navigator-pages/search/`): the company in the lead's result row, or — when the results all belong to one company and rows omit it — the one shown above them. Elements are found by their `data-anonymize` attributes; the lead's row is the one whose name matches the side panel's heading, and the side panel is told apart from the results structurally (the outermost ancestor of its heading that doesn't contain the results). The panel then selects the first matching company card (by company id, else name) before filters pick a fallback, so its details load first.
- Language-dependent wording is otherwise avoided: on both public-profile and Sales Navigator pages, a position counts as current when its date range's end holds no year (it holds a localized "Present" word instead), via a shared helper in `src/utils/experience-period.js`.
- `panel/floating-panel.js` is the one exception to "injected on demand" (see §10): it's statically registered alongside `common/constants.js` so it's loaded on every LinkedIn page. On supported pages it places a fixed-position **launcher** (the extension logo in a round button) on the page; a click toggles a fixed-position `<iframe src="chrome-extension://.../index.html">` (the panel UI, §2.2) opened beside the launcher and clamped to the viewport. The iframe document is created once and only shown/hidden afterwards, never recreated. It's created with `allow="clipboard-write"`: as a cross-origin iframe it can't use the Clipboard API (the **Get** button, click-to-copy) unless the embedder delegates it. The launcher is draggable via pointer events (pointer capture keeps the drag alive over the iframe; a small movement threshold separates a drag from a click), an open panel follows it, and its position persists in `chrome.storage.local`. In a development install (loaded unpacked in Chrome/Edge or as a temporary add-on in Firefox) the launcher logo is greyscale and the panel shows "(dev)" after the version, marking it apart from a store install. The install type comes from `chrome.management.getSelf()`, asked of the background worker because neither content scripts nor the panel framed in Firefox can call it.
- The same script detects LinkedIn's in-page (SPA) navigation — via the Navigation API's `currententrychange` event, with URL polling as a fallback. On navigation it shows/hides the launcher (and panel) for the new page, and if the panel is open and the new page is a lead/profile page it posts a message telling the panel to reset its displayed fields. People-search pages show the launcher but never reset on navigation, since their URL changes with every filter or results page. Instead, a selected result opens in a side panel with no navigation at all, so while on people search a throttled `MutationObserver` watches the lead's name heading (a data attribute shared with the lead page, so language-independent) and sends the same reset when a different lead appears — even with the panel hidden, so reopening it never shows the previous lead. The heading disappearing (side panel closed) is not a change.

### 2.2 Panel UI & Background Worker (`src/scripts/`)

The panel (`index.html` + `src/scripts/`, loaded inside the iframe described in §2.1) owns all user interaction, rendering, state, and **direct `fetch` calls** to the Cloudflare Worker backend — as an extension page, the iframe has the extension's `host_permissions`-based fetch privileges, which content scripts lack. As defense-in-depth on top of the manifest's `web_accessible_resources` restriction (the actual, browser-enforced gate limiting who can load this page at all), `index.html` starts hidden and only reveals itself after a `postMessage` handshake from the content script that created it (`src/scripts/panel-embedding-guard.js`).

`src/scripts/workers/background.js` is used **only** for Chrome APIs that require background context (`tabs`, `scripting`) — opening a hidden background tab, injecting content scripts into it, and returning results to the panel. This powers two flows sharing one task-tracking model: scraping a company's LinkedIn page, and fetching a public profile's full experience page. HTTP requests are deliberately kept out of the background script: an MV3 service worker can be terminated mid-request, which would surface as a silent `null` response to the panel.

**Firefox difference:** Firefox gives an extension page framed inside a web page only the content-script API subset (`runtime`, `storage`, …), not `tabs` or `scripting`. The panel therefore makes its tab calls (find its own tab, inject the extraction scripts, message them, open a tab) through `src/scripts/services/tab-bridge.js`. In Chrome it calls the APIs directly; in Firefox it relays each call to the background worker as a `tabBridge:*` message, and the worker performs it, identifying the panel's tab from the message sender. Firefox also loads that framed page as unprivileged web content and aborts its network requests, so Worker requests go through `src/scripts/services/worker-client.js`: direct `fetch` in Chrome, and in Firefox a `workerFetch` message to the background page, which accepts only the Worker's origin. That is the one HTTP request the background makes, and only in Firefox, where the background is an event page, so the service-worker termination risk above doesn't apply. `storage` and `runtime` messaging work directly in both browsers. The Worker URL is a constant in `src/constants/config.js` and `background.js`; a test keeps both in sync with its `host_permissions` entry, which must include a path (`/*`) — Firefox rejects a path-less match pattern. The manifest declares the background under both `service_worker` (Chrome) and `scripts` (Firefox, which runs it as an event page); each browser ignores the other key.

**Companion API:** the panel answers `runtime.onMessageExternal` requests from the Leads Automate extension (`ping`, `extract`, `generateEmails`, `save`), running the same functions as the Extract, Generate and Save buttons and replying with their outcome; `extract` replies once the selected company's details have loaded. Only extension ids in `COMPANION_EXTENSION_IDS` are answered (Leads Automate's Chrome Web Store id, its unpacked Chrome id, pinned by its manifest `key`, and its Firefox add-on id), and only by the panel of the tab the request names, one action at a time. Since only an open panel answers, the background worker answers one more request, `openPanel`, from the same ids (its own copy of the list, kept in sync by a test): it relays it with `tabs.sendMessage` to that tab's floating-panel content script, which opens the panel as a launcher click does (only on pages where the launcher is shown) and replies whether it's shown. Web pages can't send such messages, so `externally_connectable` isn't declared (Firefox warns on that key). Firefox's framed panel has no `onMessageExternal`, so there the background page relays the other requests too: each panel connects a `runtime.Port` to it (accepted only from the panel page framed in a tab, which identifies the tab), and the background passes each request from an allowed id to the port of the tab it names, waiting briefly for that panel to connect, and returns the panel's reply. The panel checks and runs it as in Chrome. When Firefox unloads the idle event page, the ports close and the panels connect again, which starts it. Chrome and Edge never relay: their panels answer directly.

**Edge:** Chromium-based, so it takes exactly the Chrome paths: the framed panel has full APIs and fetches the Worker directly, and there is no Edge-specific code. It loads the manifest with both background keys and uses `service_worker`.

The panel's CSS avoids relying on browser defaults that differ: the base font size (Chrome gives extension pages 75%, Firefox 16px) and input line-height are set explicitly. The right-hand scroll area's styled scrollbar uses `::-webkit-scrollbar`, which Firefox doesn't render, so Firefox shows its native scrollbar there.

**What's new:** release notes are a static list in `src/constants/release-notes.js`, separate from `CHANGELOG.md`, which isn't packaged and is written in more detail. `chrome.storage.local` records the version whose notes were last closed. Any other value marks both the launcher (read by the floating-panel content script, which can't import the panel's modules, so it repeats the key) and the panel, and `storage.onChanged` clears the mark on every tab at once. Only `runtime.onInstalled` can tell a fresh install from an update, so on install the background records the installed version as seen. A test requires an entry for the manifest version, which makes a release PR without notes fail.

The left-panel Country field is a searchable single-select restricted to the shared country list (the one the location filter uses). It wraps the existing text input rather than replacing it, so extraction, reset, and save code keep reading and writing the input's value directly.

Each hidden-tab request is tracked per panel session (a random id generated once per iframe document). One iframe document exists per tab (created once, then only shown/hidden), so this gives per-tab independence. A two-stage timeout (a shorter one starting once the page reports load complete, a longer fallback from tab creation) accounts for LinkedIn's single-page-app needing time to render after the initial page load.

### 2.3 Filters (`src/scripts/containers/filters/`, `src/scripts/store/filter-store.js`)

Client-side, AND-combined filtering (location, size) over already-extracted company data — no additional DOM queries or network calls. Powered by a small pub/sub store (`state`/`subscribe`/`notify`); UI components subscribe and re-render reactively. Filter state persists via Chrome Storage and restores on load.

```mermaid
flowchart LR
    UI[Filter UI] --> Store[Filter Store]
    Store --> Notify[notify]
    Notify --> UIUpdate[UI Re-render]
    UIUpdate --> FilteredData[Filtered Company List]
```

### 2.4 Backend (Cloudflare Worker)

Fronts every external call so no secret ever reaches the client:

- Email validation (Emailable API)
- Website availability checks
- Job title translation (Google Cloud Translation API, server-side key)

### 2.5 Styles (`src/styles/`)

Split by domain (layout, buttons, form fields, company card, tabs, filters) rather than one global stylesheet.

### 2.6 UI Architecture

Lightweight SPA-like panel: a static left panel (core fields and actions) and a dynamic right panel switched via a dropdown tab selector (Actual Experience, Filters, Settings). Tab contents all stay mounted and are shown/hidden rather than re-rendered, avoiding unnecessary DOM churn in the constrained (400×500px) panel environment.

The Actual Experience tab renders companies as an accordion (one expanded at a time). Company detail lookups (website, location, industry, size, members) are expensive — they require opening a hidden background tab and scraping the company's page — so results are cached at two levels:

1. An in-memory, panel-lifetime cache, keyed by company link (or name when no link is available). Before the list is rendered, a position without a link takes the link of a same-named position in the list (when that name maps to exactly one link), so several roles at one company resolve to a single company entry.
2. A **persistent cache** of the most recently used companies in `chrome.storage.local`, so results also survive across panel toggles. It is least-recently-used: a hit at either level moves the company to the front, and a new company evicts the one at the end. A company with no LinkedIn link falls back to a name-based lookup so previously-fetched details can still be reused. Manual edits to a company's website keep the cached entry in sync. The refresh button clears both cache levels — awaited, to avoid a race where a stale entry is read back before the removal completes — before forcing a live re-fetch.

When the **Store has open jobs** setting is on, whether the company has open jobs is checked in a second hidden-tab task on the company's Jobs tab, detected by the presence of job-posting links rather than any label text. No posting links on a loaded company page (an empty Jobs tab) means "no open jobs"; "loaded" is judged by the page's heading or its links to other company pages, not by any text. The result stays unknown (and is retried next time) only when the page didn't load as a company page at all, e.g. a sign-in redirect. The task returns the titles of the listed postings rather than a yes/no answer, and those titles are stored in the same cache entry; the lead's `true` / `false` value is derived from them against the user's job title keywords only when the lead is saved, so editing the keywords never invalidates the cache. Titles are cached so it is checked once per company (or again after a refresh); an entry cached before the setting was turned on gets the check the next time it's requested.

```mermaid
flowchart LR
    Request[Company details requested] --> MemCache{In-memory hit?}
    MemCache -- yes --> Return[Return cached details]
    MemCache -- no --> PersistCache{Persistent cache hit?}
    PersistCache -- yes --> Return
    PersistCache -- no --> Fetch[Fetch via hidden background tab]
    Fetch -- success --> Save[Save to persistent cache] --> Return
    Fetch -- failure --> Return
```

Generated-email results are cached separately, in memory only for the panel's lifetime, keyed by website domain together with the lead's first name and surname — never by domain alone, since a result found for one person must not be offered for another at the same company.

### 2.7 Persistence Strategy

- `chrome.storage.sync` — user preferences and UI settings, field order, filter state
- `chrome.storage.local` — saved leads, the persistent company-details cache, and the last version whose release notes were seen

No server-side persistence; all stored data stays on the user's device.

## 3. Technologies Used

- Vanilla JavaScript — no front-end framework
- WebExtensions API (Manifest V3) — background worker, clipboard, storage; compatible with Chrome, Edge (same code paths as Chrome), and Firefox 128+ (see §2.2 for the Firefox-specific differences)
- Cloudflare Workers — backend proxy for all external requests
- Google Cloud Translate API — via the Worker, server-side key

## 4. Third-Party Services

- **Emailable API** — email verification, accessed only via the Worker
- **Google Cloud Translate API** — optional job-title translation, accessed only via the Worker; no client-side authentication

## 5. Security & Privacy Considerations

- Lead data is never persisted automatically; it lives in panel memory/clipboard unless the user explicitly saves it
- No cookies are set or read; clipboard use is manual and temporary
- All secret keys (Translate, Emailable) live only in the Cloudflare Worker

See [PRIVACY_POLICY.md](../PRIVACY_POLICY.md) for the full policy.

## 6. Project Structure

```
src/
 ├── constants/          shared config, country/company-size lists, email templates
 ├── content-scripts/    DOM extraction, injected on demand (see §2.1)
 │    └── panel/         floating-panel.js - statically registered, see §2.1/§10
 ├── scripts/
 │    ├── components/    reusable UI components
 │    ├── containers/    feature wiring: data actions, experience tab, filters, navigation, settings, panel
 │    ├── features/      standalone UI features (drag-and-drop, inline website editor)
 │    ├── helper/        DOM helpers, general utilities
 │    ├── output/        toast/confirm UI primitives
 │    ├── services/      company data, email generation/validation, translation, transliteration
 │    ├── store/         pub/sub state (filters, max-leads limit, company cache)
 │    ├── utils/         chrome.storage wrapper
 │    ├── workers/       background.js (see §2.2)
 │    └── panel-embedding-guard.js  gates the panel page behind a postMessage handshake (see §2.2)
 ├── styles/             CSS split by domain (see §2.5)
 └── utils/              pure, unit-tested helper functions (see §7)
```

## 7. Testing & CI/CD

Jest covers pure business logic only — functions with no DOM, Chrome API, or `fetch` dependency, extracted into `src/utils/` (or, for `chrome.storage`-only modules, tested by mocking the storage wrapper). See `tests/` for the current suite. Content scripts, DOM manipulation, and `fetch`-based services are verified manually in the browser instead.

CI (`.github/workflows/test.yml`) runs the suite and the Chrome Web Store documentation validator on every push and PR targeting `master`; a passing `test` check is required before merge.

```mermaid
flowchart LR
    PR[Pull Request] --> CI[GitHub Actions: npm test]
    CI -- pass --> Merge[Merge allowed]
    CI -- fail --> Block[Merge blocked]
```

A push to `prod` triggers a separate deployment boundary — `.github/workflows/release-chrome-web-store.yml` — that builds the package, uploads it to the Chrome Web Store API v2, and publishes it once a reviewer approves the protected `production` GitHub Environment. Chrome Web Store credentials exist only in that environment's secrets, never in this repository or the Cloudflare Worker. See [docs/release.md](release.md) for the full pipeline.

```mermaid
flowchart LR
    ProdPush[Push to prod] --> Validate[Validate: tests + docs + version bump]
    Validate --> Build[Build & package]
    Build --> Upload[Upload to Chrome Web Store]
    Upload -- approval --> Publish[Publish]
```

## 8. Data Flow Summary

1. On a lead, profile, or people-search page, the always-loaded panel content script shows the on-page launcher icon; clicking it creates or toggles the floating panel iframe beside the icon.
2. Inside the panel, the user clicks **Extract**; the panel determines the active tab's page type and injects the matching content scripts (public profile vs. Sales-Navigator-style), showing an alert on an unrecognized (non-LinkedIn) page.
3. If a public profile's Experience section may be truncated, the full list is fetched from the profile's details page in a hidden background tab before display.
4. Extracted data is returned and rendered in the panel; company details are fetched (or read from cache) in the background as companies are expanded.
5. The user reviews/edits fields, optionally translates the job title, generates/validates an email, then saves and/or copies leads to the clipboard.
6. If the user navigates (within LinkedIn) to a different lead/profile page while the panel is open, or selects a different result on people search, the panel content script detects it and clears the panel's displayed fields, ready for the next Extract — saved leads and settings are untouched. Extract itself also starts with this reset. Each reset invalidates work still running for the previous lead: a pending Extract drops its result, and a company lookup finishing for a removed company card still fills the cache but no longer writes into the panel's fields.
7. No data is stored on any server; it exists only in memory, clipboard, or local Chrome Storage (only after an explicit Save).

```mermaid
sequenceDiagram
    participant User
    participant PanelCS as Panel Content Script
    participant UI as Panel UI (iframe)
    participant CS as Extraction Content Script
    participant BG as Background
    participant API as Cloudflare Worker

    User->>PanelCS: Click on-page launcher icon
    PanelCS->>UI: Create/show iframe beside the icon
    UI->>CS: Request profile data
    CS-->>UI: Return extracted data
    UI->>API: Request (email validation / website check)
    API-->>UI: Response
    UI->>BG: Request (open company or profile-experience page)
    BG->>CS: Inject script
    CS-->>BG: Extracted data
    BG-->>UI: Result
    PanelCS->>UI: Reset notice (on SPA navigation)
```

## 9. Permissions Summary

```json
"permissions": ["scripting", "tabs", "storage"],
"host_permissions": [
  "https://www.linkedin.com/sales/lead/*",
  "https://www.linkedin.com/company/*",
  "https://www.linkedin.com/in/*",
  "https://lead-generator-backend-worker.vitalij-musko.workers.dev/*"
],
"content_scripts": [
  { "matches": ["https://www.linkedin.com/*"], "js": ["src/content-scripts/common/constants.js"] },
  { "matches": ["https://www.linkedin.com/*"], "js": ["src/content-scripts/panel/floating-panel.js"] }
],
"web_accessible_resources": [
  { "resources": ["index.html", "assets/icons/logo-32.png"], "matches": ["https://www.linkedin.com/*"] }
]
```

There is no toolbar `action`: the extension is opened only from the on-page launcher. `web_accessible_resources` is scoped to `linkedin.com` and covers the panel page plus the launcher's logo image, which the LinkedIn page itself loads.

## 10. Extensibility Notes

- New button/action logic → `containers/data/`; new standalone UI features → `features/`; new shared config → `constants/`
- New content scripts → `content-scripts/`, injected on demand — only a `host_permissions` entry is needed for a new page host, not a `content_scripts` registration. **Exception**: `panel/floating-panel.js` (see §2.1) is statically registered, since it must place the launcher icon on every supported page without any user action
- New filters → `filters/`, following the existing multi-select-component + `filter-store.js` pattern

## 11. Background Script Usage Strategy

The background service worker is used only when a Chrome API that needs background context (`tabs`, `scripting`, `runtime.onInstalled`) is actually required — never as a general-purpose network proxy. Direct `fetch` from the panel UI is preferred for external requests because `chrome.runtime.sendMessage` has implicit timeout/lifecycle constraints, and an MV3 service worker can be terminated mid-request — both of which can surface as a silent `null` response. The only exception is Firefox's Worker-request relay (§2.2), limited to the Worker's own origin.

Hidden-tab tasks (company-page scraping, profile-experience fetching) share one per-session tracking model, keyed by a random id generated once per panel iframe document, so parallel tabs don't interfere with each other and a new request for the same session cancels a stale in-flight tab. A two-tier timeout (a shorter one from page-load-complete, a longer fallback from tab creation) accounts for the LinkedIn SPA's post-load rendering time.
## 12. Related Documents

- [`README.md`](../README.md) – Installation and usage instructions
- [`PRIVACY_POLICY.md`](../PRIVACY_POLICY.md) – What data is collected and how it's handled
- [`CHANGELOG.md`](../CHANGELOG.md) – Version history
- [`release.md`](release.md) – Chrome Web Store CI/CD release pipeline
