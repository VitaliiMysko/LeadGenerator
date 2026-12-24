# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [3.8.3] - 2026-12-24

### Changed

- **Emails for long names**: for names of four or more words, common in Latin America (e.g. `Juan Sebastian Arbelaez Gomez`, `Reginaldo Pereira De Souza`), **Generate** now first tries the first name with each of the last two surnames (`juan.gomez`, `juan.arbelaez`, `jgomez`, `jarbelaez`), skipping joining words like `de` and `dos`. Previously it tried only the full name joined by dots and the first name alone

### Fixed

- **Remembered companies**: opening a company that is already among the 10 remembered ones now moves it to the top of the list, so the companies you keep coming back to stay remembered. Previously a company was forgotten 10 new companies after it was first loaded, however often it was used since
- **Missing current positions**: **Actual Experience** now lists every current position, including ones LinkedIn shows below an ended position. Previously the list stopped at the first ended position, so some current companies were missing

## [3.8.2] - 2026-11-27

### Fixed

- **Emoji in names**: **Extract** no longer copies emoji from a LinkedIn name into the **Name** and **Surname** fields (e.g. `Schimmel 🔥` becomes `Schimmel`), whether or not transliteration is on

## [3.8.1] - 2026-11-19

### Fixed

- **Company size pasted into Excel**: in the tab-separated **Get** output, the company size is now written as text (`="2-10"`), so Excel and Google Sheets show it as is instead of turning ranges like `2-10` and `11-50` into dates

## [3.8.0] - 2026-11-10

### Added

- **Company size, members and website saved with leads**: each saved lead now also keeps the selected company's size (e.g. `51-200`, `10001+`), number of LinkedIn members (e.g. `75045`) and website domain (e.g. `acme.com`, including a manually edited one), like the company id. A value that isn't known when the lead is saved stays empty
- **Get company size, Get company members and Get company website settings**: new **Leads data** toggles, off by default, that make **Get** copy these values as extra columns after the company id, in that order (`companySize`, `companyMembers` and `companyWebsite` fields in JSON)
- **What's new**: after an update, the on-page icon shows a blue dot and the panel a **What's new** button next to the version. It opens a short list of the changes in every version, with the ones not seen yet expanded and marked **New**; closing it hides the dot and the button on every tab. Clicking the version number shows the same history at any time. A fresh install shows no marker

### Changed

- **Store company id renamed to Get company id**: the toggle only decides whether **Get** copies the company id, which is always saved with the lead, so it is now named after the button. It starts off again after the update; turn it back on if it was on
- **Privacy policy**: the privacy policy is now published as a standalone web page, links to Leads Automate's privacy policy, and gives a contact email for privacy questions

### Fixed

- **Console error on repeated Extract**: running **Extract** again on the same LinkedIn page no longer logs an "Identifier 'waitForElementWithTimeout' has already been declared" error to the browser console

## [3.7.1] - 2026-11-09

### Fixed

- **Leads Automate from the Chrome Web Store**: Leads Automate installed from the Chrome Web Store can now run **Extract**, **Generate** and **Save** and open the panel, as its unpacked copy and its Firefox version already could. As before, only Leads Automate is answered

## [3.7.0] - 2026-11-09

### Added

- **Copy column names setting**: a new **Leads data** toggle that controls whether leads copied by **Get** in tab-separated format start with the row of column names. It is on by default, so nothing changes unless it is turned off; turn it off to paste leads under rows already in a spreadsheet. The JSON format is unaffected
- **Leads Automate in Firefox**: Leads Automate can now run **Extract**, **Generate** and **Save** and open the panel in Firefox too, as it already could in Chrome and Edge. As before, only Leads Automate is answered

## [3.6.1] - 2026-11-05

### Changed

- **New logo**: the white "L" on a blue tile is replaced by a person framed by viewfinder corners, showing that the extension captures a lead's details from the page. It appears on the on-page launcher, in the browser's extensions list and in the store listing
- **Clearer tab selector**: while the Actual experience / Filters / Settings list is open, the content of the right section is blurred and dimmed, so the list no longer blends into the information under it. Clicking the blurred area just closes the list. The list itself now appears smoothly on a white card, and the current tab is highlighted in blue
- **Column names in the tab-separated export**: the leads copied by **Get** in tab-separated format now start with a header row naming each column (Name, Surname, Job position, Link, Email, Company name, Country, Industry, and Company id / Has open jobs when those settings are on), in the same order as the columns. The JSON format is unchanged

### Fixed

- **Link always holds the public LinkedIn profile**: on Sales Navigator, the **Link** field could be filled with the person's Sales Navigator page (`linkedin.com/sales/lead/...`) or another unrelated link instead of their public profile. It now only ever holds the public profile URL (`linkedin.com/in/...`), in one consistent form without extra parameters or sub-pages, and stays empty if the public profile can't be found

## [3.6.0] - 2026-11-03

### Added

- **Leads Automate can run Extract, Generate and Save**: the Leads Automate extension can now run the panel's **Extract**, **Generate** (email) and **Save** for the person it opened in Sales Navigator people search, exactly as if the buttons were clicked, and is told the outcome (the extracted person and website, the email found, saved or already saved). When the panel isn't open on that tab, Leads Automate opens it, as a click on the Lead generator icon does. It works in Chrome and Edge, and only for Leads Automate: no other extension or web page can open the panel or run these actions

### Changed

- **New website status icon**: the green or red dot next to a company's website is replaced by a small badge on the website icon: a green check means the website responds, a red exclamation mark means it doesn't or the domain is invalid. Hovering over the website icon shows a tooltip explaining the status
- **Privacy policy updated**: it now describes the Leads Automate companion extension (what it can request and what Lead generator returns to it, only inside the browser), Extract on Sales Navigator people search, the optional company id and open jobs fields, the cache of recently fetched companies, the newer settings, and that the browser may sync preferences and filters across your own browsers when sync is on (saved leads never are)

### Fixed

- **Company details now load for every position at the same company**: when a person holds several current positions at one company and LinkedIn links the company on only some of them, the positions without a link showed no website, industry, size or other details, even after another position had loaded them. Such a position now uses the link of a position with the same company name, so it gets the same details, company id and LinkedIn button. When positions with that name link to different companies, nothing changes

## [3.5.0] - 2026-10-21

### Added

- **Store has open jobs setting**: a new **Leads data** toggle that records whether a lead's company currently has any open job positions on its LinkedIn Jobs tab. An optional list of job title keywords, entered as tags under the toggle, narrows this to positions whose title contains one of the words (ignoring letter case); with no keywords, any open position counts. Changing the keywords applies to leads saved afterwards without checking LinkedIn again. When enabled, the check runs once per company alongside its other details and is remembered with them, so selecting the same company again reuses the result; **Refresh company data** (↻) checks again. The result is saved with the lead and added by **Get** as an extra last column (`true` / `false`, or a `hasOpenJobs` field in JSON). Leads saved while the setting is off have an empty value

### Changed

- **Selecting a different person in Sales Navigator people search now clears the panel**: the previous person's fields and companies are removed as soon as another search result is opened, even while the panel is closed, ready for the next **Extract**. Closing the result's side panel keeps the data. **Extract** also always starts from an empty panel. Saved leads, filters and settings are unaffected
- **In Sales Navigator people search, Extract now starts on the company the person was found under**: the company shown with the person in the search results (next to their job title), or above the results when they all belong to one company, is selected in the Actual Experience tab and its details load right away, even when it isn't the first one listed. If the company appears several times, the first is selected. When it isn't among the person's current positions, or is hidden by a filter, the first visible company is selected as before

### Fixed

- **Filters and company details no longer mix up people in people search**: company details still loading for the previously selected person could be filled into the next person's fields, so changed filters only seemed to apply after a second **Extract**
- **Companies without open jobs are no longer checked again for every lead**: an empty Jobs tab ("No jobs right now") wasn't recognized as "no open jobs". The check was never remembered, so selecting any person from that company opened a background tab again and kept all its details in "Loading" until the check finished. Such companies are now recorded as having no open jobs (`false`)

## [3.4.1] - 2026-10-05

### Changed

- **The Country field now only accepts a country from the list**: focusing it opens a searchable dropdown of countries, the same list used by the Filters tab's location filter. Typing narrows the list, and clicking an option or pressing Enter picks it. A value that isn't an existing country is reverted when leaving the field, and Escape cancels the edit. Exact names in any letter case are accepted and corrected to the listed spelling, and the field can still be cleared
- **The development-build marker is now detected automatically**: the greyscale on-page icon and "(dev)" after the version in the panel now appear whenever the extension is loaded unpacked (Chrome, Edge) or as a temporary add-on (Firefox), instead of depending on a manual setting in the manifest that had to be cleared before each release. This also removes the "unexpected property" warning Firefox showed when loading the extension, and the marker now works in Firefox too

### Removed

- **The company-name link in the Actual Experience tab**: company names in the accordion headers no longer open the company's LinkedIn page, since the LinkedIn button next to the Company name field already does this. Clicking a company row still selects and expands it

### Fixed

- **A generated email is no longer reused for a different person at the same company**: an email found earlier was filled in for any lead whose company had the same website. It is now reused only when the name and surname also match; after the name or surname changes, the email is not filled in automatically and **Generate** runs the search again. A matching email found earlier is now also filled in for the first company selected after **Extract**, not only when switching companies
- **No more host permission warning when loading the extension in Firefox**: the backend's host access entry was written without a path, so Firefox ignored it and reported an error on load
- **Company details are now found in every LinkedIn interface language**: website, industry, company size and headquarters were previously only read when LinkedIn was in English or Ukrainian, and came back empty in any other language (e.g. Polish). The member count was only read in English and is now read in every language too
- **Company size is now read correctly in every LinkedIn language**: sizes written with dots or spaces as thousands separators (e.g. `5.001–10.000`, `5 001 – 10 000`) were shown truncated as `001-10`, and sizes written with other range separators, local digits, or as "More than 10,001" showed as `unknown`
- **Only current positions are listed when LinkedIn isn't in English**: on public profile pages, past positions were also listed, because the date range was recognized only in English
- **Sales Navigator lead pages now work in every Sales Navigator language**: with an interface language other than English, Extract found no current positions and showed no results, and the lead's LinkedIn profile link was not retrieved

## [3.4.0] - 2026-09-29

### Changed

- **The extension now opens as a floating panel from an icon on the page, instead of a browser popup**: on Sales Navigator lead and people-search pages and on public profile pages, a round Lead Generator icon is shown on the page itself. Clicking it opens the tool as a panel next to the icon, floating over the LinkedIn page, rather than a popup that closes as soon as you click elsewhere. Click the icon again, or the panel's new **×** button, to close the panel, leaving just the icon. The panel stays open when you switch to another browser tab and back, and each tab keeps its own independent panel and in-progress (unsaved) data
- **The on-page icon can be dragged anywhere on the page**; an open panel follows it, and the icon's position is remembered across pages and browser restarts
- **The extension is now only available on Sales Navigator lead pages, Sales Navigator people-search pages, and public profile pages**: previously the popup could be opened on any LinkedIn page. Browsing or paging through search results keeps whatever is shown in the panel. Company pages are unaffected functionally — company details are still fetched automatically in the background when expanding a company
- **Navigating to a different lead or profile page while the panel is open now clears the displayed fields**, matching what a freshly opened popup showed before — saved leads, filters, and settings are unaffected
- **The LinkedIn button next to the Company name field now switches to the company page it opens**, instead of opening it in a background tab; company names in the Actual Experience tab also open in a new tab
- **The development-build marker moved to the on-page icon**: in a local build, the on-page icon is shown in greyscale
- **Panel buttons now use the same Roboto font as the rest of the panel**, in semi-bold, so button text looks the same in every browser

### Removed

- **The browser toolbar button**: the extension is now opened only from the icon on the LinkedIn page
- **The `activeTab` permission**, which is no longer needed without a toolbar button

### Fixed

- **The extension can now be installed and used in Firefox (128+)**: Firefox previously refused to install it. The on-page icon, the floating panel and all of its actions — Extract, email validation and generation, job title translation, company details and website checks, and the company LinkedIn button — now work in Firefox as they do in Chrome, and the panel's layout matches Chrome (text size, field spacing, email-field buttons)
- **Public profile pages with many positions only showed the first few**: following a LinkedIn change to the "Show all" experience link, the full experience list was no longer fetched. It is again, in all browsers
- **Extract on a public profile page could return only the name, surname and link**, with no job position or company: LinkedIn now loads the Experience section only once it's scrolled into view. Extract now scrolls the page to load it when needed, then returns to where you were
- **The "Loading" indicator disappeared too early on profiles with many positions**, leaving the Actual Experience tab blank while the full experience list was still being fetched. It now stays until the list is shown

## [3.3.10] - 2026-08-31

### Added

- **Extraction from public LinkedIn profile pages**: the "Extract" button now also works on a regular `linkedin.com/in/...` profile page, not just a Sales Navigator lead page. Personal data and the actual (current) experience list are extracted the same way as on Sales Navigator wherever the public page's DOM allows it:
  - `Link` is simply the current page's own URL, since no dropdown lookup is needed
  - Company hover-tooltip data (location/industry/size/revenue) isn't available on this page, so it's left empty and filled in the normal way once a company is expanded — no functional loss
  - If the visible Experience section shows a "Show all" link and the current-position scan runs to the end of that truncated list without finding a past position, the extension automatically fetches the profile's full `/details/experience/` list from a hidden background tab (mirroring the existing company-page-scrape flow) so no current position is missed
  - Clicking Extract on a page that's neither a Sales Navigator lead page nor a public profile page now shows an alert instead of silently doing nothing
- **Any other `linkedin.com` page now falls back to the Sales Navigator extraction logic**: previously only Sales Navigator lead pages were recognized as extractable and every other LinkedIn page (company pages, feed, etc.) showed the "not a supported page" alert. Every `linkedin.com` page other than a public profile is now treated as a Sales Navigator lead page and extracted best-effort. The alert is now reserved for pages outside the `linkedin.com` domain entirely
- **Export format setting**: new "Export format" segmented toggle in the Settings tab's "Leads data" block, letting the "Get" button copy saved leads as either tab-separated text (default, unchanged behavior) or a JSON array of lead objects. Saved immediately on change
- **More recognized company status suffixes**: added "DOO", "d.o.o", "A.Ş", "Shpk", "sh.p.k", "d.d.", "s.r.l", "sl", and "a.m.b.a" to the list of legal-form suffixes stripped from extracted company names
- **Company location filter now supports any country worldwide**, not just European ones: `src/constants/countries.js` now exports `COUNTRIES` (previously `EUROPEAN_COUNTRIES`) with a full worldwide list, used by the Company Location filter and the "Country by default" setting

### Changed

- **Max saved leads hard cap lowered from 9999 to 999**: the "Max saved leads" setting's upper bound is now 999, matching its 3-digit input field. Existing values above 999 are accepted as-is until the user changes the setting, at which point the new cap is enforced

### Fixed

- **Company details (website, industry, company size, headquarters, associated members) could no longer be fetched from LinkedIn company pages**, following a LinkedIn layout change to that section. Extraction now works again

## [3.3.9] - 2026-08-14

### Added

- **Configurable saved leads limit**: new "Max saved leads" numeric field in the Settings tab's "Leads data" block, replacing the previous hardcoded 99-item cap. Accepts digits only, up to 9999. Saved automatically on blur when valid
- **Automatic trimming on limit decrease**: lowering the limit below the current number of saved leads prompts for confirmation; if confirmed, the oldest leads (first added) are removed to fit the new limit, otherwise the change is discarded
- **Persistent company data cache**: the last 10 companies whose details were successfully fetched from their LinkedIn page are now remembered locally on your device. Reopening the popup (or revisiting a recently seen company) reuses the cached details instead of re-opening a background tab and re-scraping the company page. The refresh button (↻) still forces a live re-fetch and clears that company's cached entry
- **Company name fallback for the cache**: when the currently selected company has no LinkedIn link (and therefore no company id), the cache is now also searched by company name, so previously fetched details can still be reused
- **Cache stays in sync with manual website edits**: editing a company's website inline now updates that company's cached entry (matched by company id, or by name when no id is available) so the corrected website is reused on future lookups instead of the stale one
- **Pasted website URLs are converted to domain view**: saving the website field now converts a pasted full URL (e.g. `https://www.example.com/about?ref=123`) into its bare domain (`example.com`) whenever that's possible, instead of rejecting it as an invalid domain
- **More recognized company status suffixes**: added Finnish "Oy"/"Oyj" and "Ky" to the list of legal-form suffixes stripped from extracted company names

### Fixed

- **Refresh button required two clicks to actually re-fetch**: clicking it once could still return the stale cached data instead of fetching fresh details. The first click now always triggers a live re-fetch
- **"No website found" placeholder no longer needs to be manually deleted**: clicking the edit icon when the website shows the "No website found" placeholder now clears it automatically, so the user can type the real domain straight away instead of deleting the placeholder text first
- **Names and surnames with certain diacritic letters were extracted incomplete** (e.g. Romanian "Ș" was dropped). Name cleanup now recognizes any Unicode letter, so names and surnames in any script or with any diacritic are extracted in full
- **Trailing accented letters were dropped during automatic transliteration** (e.g. "Miha Kampuš" was populated as "Miha Kampu"). This has been corrected

## [3.3.8] - 2026-07-10

### Added

- **Store company id setting**: new "Leads data" settings block with a "Store company id" toggle
- **Company id** field: derived from the active company's LinkedIn link and saved with each lead; appended as the last column when copying saved leads to the clipboard, if the setting is enabled

## [3.3.7] - 2026-06-10

### Added

- **Unit test suite**: Jest-based tests covering pure business logic
- **GitHub Actions CI pipeline** (`.github/workflows/test.yml`): unit tests run automatically on every push to `master` and on every pull request targeting `master`
- **Branch protection rule** on `master`: merging is blocked until the `test` CI check passes

### Changed

- **CSS refactoring**: split `main.css` (795 lines) into six focused stylesheets

### Fixed

- **Loading website animation**: dots now appear directly after the text without a gap
- **Background company data fetching**: support parallel usage across multiple browser windows

## [3.3.6] - 2026-06-10

### Added

- **Clean button confirmation**: clicking Clean now shows a custom in-page confirmation dialog (OK / Cancel) before clearing saved leads
- Translation is now routed through the Cloudflare Worker backend using a server-side Google API key; `chrome.identity` and OAuth2 are no longer required
- **Microsoft Edge support**
- **Firefox support**

### Changed

- **Clean button** is now disabled when there are no saved leads (counter equals 0)

## [3.3.5] - 2026-05-29

### Improved

- The quality and reliability of the application by the complex refactoring

## [3.3.4] - 2026-05-25

### Added

- **Get button counter** briefly scales up when the counter changes (Save or Clean), providing visual feedback that the count updated. The animation does not play on initial load
- **Members field** shows the associated members count next to company size, extracted from the LinkedIn company page
- **Country by default** setting: when enabled, a country picker appears in Settings; the selected country is used as a fallback when a company's location cannot be mapped to a known country

### Changed

- **LinkedIn button** now opens the official LinkedIn company page instead of the Sales Navigator company page, in a background tab so the user stays on the current page
- **Company data** is now fetched exclusively from the official LinkedIn company page; the `sales/company/*` host permission has been removed
- **Website Icon** is disabled by default and becomes clickable only when a valid website is confirmed
- **Loading text** is now displayed in a lighter color across all loading states

### Fixed

- **Save button** is now enabled automatically after lead data is populated via extraction or company-details fetch, without requiring a manual field edit to trigger it
- **Generate Emails button** is now enabled after the user manually edits the website domain, including when the original value was "No website found"
- **Website Icon** link updates correctly after a manual domain edit
- **Website validation** runs automatically after saving a domain edit; invalid-pattern domains show a warning and a red circle without a backend call

## [3.3.3] - 2026-05-15

### Added

- **Refresh button** (↻) in the company header of the Actual Experience tab re-fetches website, location, industry, and size from scratch
- **LinkedIn button** next to the Company name field opens the selected company's LinkedIn page in a new browser tab; the button is disabled (and shown in gray) when the selected company has no LinkedIn link
- **Development mode indicator**: extension toolbar icon is rendered in greyscale in the local environment, making it easy to distinguish a local development build from production at a glance
- **Remember field order** setting: when enabled, the left-panel field order is saved to storage after each drag-and-drop reorder and automatically restored the next time the extension is opened

### Changed

- **Save button** no longer requires the Email field to be filled; any lead with at least one non-empty field can be saved. When email is present it must be unique; when email is empty, all other fields must differ from every already-saved entry
- Replaced radio buttons in the Actual Experience tab with a clickable accordion
- Redesigned the company details section
- Left-panel data fields now use the same label style as the Actual Experience company details: small uppercase label above each input

### Improved

- The application was redesigned to avoid hard-coded values
- **Generate Emails** button is now disabled by default, when no company is active or available (filtered out), and when the active company has no website; enabled only when a valid website is detected
- **Validate Email** button is now disabled by default; enabled reactively as soon as the email field contains a valid email address
- **Get** button now copies leads in the current left-panel field order; if the user has reordered fields via drag-and-drop, the clipboard output reflects that order

### Fixed

- Drag-and-drop reordering now works when dropping anywhere on a field block (label, input, buttons), not just on the narrow gaps between child elements

## [3.3.2] - 2026-05-06

### Added

- **Save button** — saves current left-panel lead data to local storage; prevents duplicate entries by email
- **Get button** — copies all saved leads to the clipboard in tab-separated format (spreadsheet-friendly); shows live item count in label
- **Clean button** — removes all saved leads from local storage and resets the counter
- "No results" message in the Actual Experience tab when no data was extracted or all companies are hidden by active filters
- Left panel fields (job position, company name, country, industry, email) are cleared when "No results" is shown and restored from the first visible company when results return

### Fixed

- First visible company is now automatically selected when the previously checked radio is hidden by an active filter
- Background company detail fetch is now skipped for companies hidden by active filters at extraction time

### Changed

- Renamed "Get" button to "Extract" across UI, source files, and documentation
- Extract and Save buttons are now displayed side by side in a single row
- Get and Clean buttons are displayed side by side in a second row below the divider

### Removed

- **Copy button** is removed

## [3.3.1] - 2026-04-28

### Added

- New **Filters tab** in the right panel
- Multi-select filtering system based on:
  - Company headquarters location
  - Company size
- Tag-based selection UI:
  - Selected values are displayed as removable tags
  - Ability to remove selections individually
- Search functionality within dropdown for faster option discovery
- Extended list of supported locations:
  - Full list of European countries added for filtering
- Persistent filter state using Chrome Storage

### Changed

- Improved interaction between UI and state via subscribe/notify pattern

### Improved

- Better scalability for adding new filter types in the future
- Refactored background communication layer:
  - Added timeout handling and improved message reliability
  - Better handling of concurrent requests

## [3.3.0] - 2026-04-09

### Added

- Tab-based UI system in the right panel to improve navigation and scalability
- Dropdown tab selector for switching between functional views without layout reflows
- "Actual Experience" tab (default) with existing experience-related functionality
- "Settings" tab for managing extension behavior
- Persistent user preferences using Chrome Storage API
- Ability to enable or disable drag-and-drop field reordering via Settings
- Ability to enable or disable transliteration of personal names via Settings
- Support for non-Latin characters (e.g., Cyrillic) in name and surname fields
- "Company size" field of the selected company in the actual experience tab

### Changed

- Updated personal data handling logic:
  - Name and surname fields now preserve original values (including non-Latin characters)
  - Transliteration is re-applied dynamically after manual edits of name and surname fields, based on user settings
- Refactored right panel into a dynamic, SPA-like interface using a show/hide tab model
- Improved UI structure by separating:
  - Static left panel (core data and actions)
  - Dynamic right panel (tabs and controls)
- Updated internal logic to support state-driven UI behavior
- Restricted extension execution scope to:
  - `https://www.linkedin.com/*`

### Improved

- Improved overall usability and flexibility of the extension interface
- Enhanced scalability for future features (e.g., filters, additional tabs)
- Cleaner and more maintainable UI architecture
- Improved scrolling behavior in the right panel:
  - Scroll is now isolated to tab content only
  - Left panel remains fixed and always visible
  - Added custom, minimal scrollbar styled to match the UI

### Fixed

- Prevented layout shift caused by scrollbar appearance/disappearance in the tab content area

## [3.2.5] - 2025-11-11

### Added

- New email templates

### Optimized

- Increase timeout for loading web pages in the background

## [3.2.4] - 2025-10-15

### Added

- Ability to read the complete list of a person’s current positions
- Email validation feature triggered manually via button

### Optimized

- Mechanism for modifying and normalizing company domains

### Fixed

- Minor inaccuracies in person name transliteration
- Small stylistic and UI inconsistencies

## [3.2.3] - 2025-07-04

### Added

- The ability to manually enter an email before identifying the company's domain

### Optimized

- Obtaining additional data about the company
- Validation of the company's websites
- Removal of excess information from the company name, job position, and person's first and last name

## [3.2.2] - 2025-06-13

### Added

- Field "Country" showing the location of the selected company
- Field "Industry" showing the industry of the selected company
- Ability to fetch company details directly from the official LinkedIn company page
- Option to manually edit the company website if needed

### Optimized

- Templates for generating person's email addresses
- Logic for retrieving the person's full name

### Changed

- Refactored project structure for better modularity and maintainability

## [3.2.1] - 2025-05-14

### Added

- Developed an email generation mechanism based on company website, first name, and last name
- Integrated a third-party email validation service (Emailable API) to ensure deliverability of generated emails
- Provided real-time user feedback indicating the result of email generation and validation
- Implemented a secure backend (Cloudflare Worker) to protect and manage API keys used for validation

## [3.1.2] - 2025-04-02

### Added

- Implemented a mechanism for generating a basic email address and copying it to the clipboard when clicking on a person's company website

### Optimized

- Improved the retrieval process for additional person-related data

### Fixed

- Corrected the mechanism for obtaining direct LinkedIn profile link

## [3.1.1] - 2025-03-03

### Added

- Validation check for company website availability
- Copy functionality for the company website when clicked
- Navigation to the company website when clicking the website icon

### Fixed

- Corrected display issues for company website links
- Converted email addresses to lowercase when copied via the "Copy" button

### Changed

- Removed special characters and images from company names
- Optimized the display mechanism for a person's experience list
- Updated UI to reflect all new improvements

## [3.1.0] - 2025-02-04

### Added

- Display of company website in profile details
- Support for additional company name abbreviations (e.g., "SA")
- Improved translation accuracy for better contextual results

### Changed

- Refined person name parsing by removing new prefixes (e.g., "prof"), special characters, and embedded pictures
- Updated UI design for better readability and consistency

## [3.0.0] - 2024-12-06

### Added

- Alternative profile search via LinkedIn Sales Navigator
- Support for Irish surname prefixes (e.g., "Mc", "Mac", "O'")
- Version display in the extension interface

### Changed

- Refined company name parsing by removing trailing company type details
- Improved display of current experience on LinkedIn profiles

### Optimized

- Restructured and streamlined core application logic

## [2.1.0] - 2024-11-22

### Added

- Transliteration mechanism implemented for the "Name" and "Surname" fields
- Included a LICENSE file to ensure open-source compliance
- Included a CHANGELOG.md file for describing new features and possibilities

### Changed

- Removed the "Dr" prefix from person names
- Simplified company names by excluding type abbreviations
- Enhanced documentation with updates to the README.md file

## [2.0.0] - 2024-11-13

### Added

- Initial release of the extension with core features
