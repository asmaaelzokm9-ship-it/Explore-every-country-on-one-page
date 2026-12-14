# Rubric map - where each requirement lives

Use this when you prepare the demo, or when the instructor asks "show me where you did that".

## R1 - Structure and semantic HTML

| What the brief asks | Where |
|---|---|
| At least three clearly separated sections | `index.html`: `#explore`, `#details`, `#compare`, `#favourites` |
| Navigation menu with at least one in-page link | `<nav class="site-nav">` with `href="#explore"`, `#details`, `#compare`, `#favourites`, plus the brand link to `#top` |
| At least one list | The country grid is a `<ul>` of `<li>` cards; the favourites list is a `<ul>`; the details facts are a `<dl>` |
| At least one table | The comparison table: `<table>` with `<caption>`, `<thead>`, `<tbody>` and `<th scope="col">` |
| Images with meaningful alt text, `figure`/`figcaption` | `js/render.js` → `flagImage()` sets `alt = "Flag of <country>"`; the card flag is a `<figure>`; the details flag is a `<figure>` with a `<figcaption>` |

**Say this:** "The page has four sections and a sticky navigation bar with in-page links. The
cards are a list, the comparison is a real table with a caption, and every flag is an image with
alt text built from the country name."

## R2 - CSS layout, theme and responsiveness

| What the brief asks | Where |
|---|---|
| External stylesheet | `css/styles.css`, linked in `<head>` |
| Consistent colour and typography theme | `:root` tokens at the top of the file (`--ink`, `--accent`, `--gold`, `--font-display`, `--font-body`) |
| Flex for the main layouts | `.header-inner`, `.hero-inner`, `.search-form`, `.card-grid`, `.country-card`, `.details-panel`, `.facts`, `.favourites-list` |
| Works on desktop and mobile | `@media (max-width: 900px)` and `@media (max-width: 620px)` |

**Say this:** "Every colour and font is a variable at the top of the stylesheet, so the theme is
changed in one place. The layouts are flex containers, and two breakpoints turn the cards into a
single column and the comparison table into a narrow three-column table on a phone."

## R3 - JavaScript and the DOM

| What the brief asks | Where |
|---|---|
| External script loaded with `defer` | The six `<script defer src="js/...">` tags at the end of `index.html` |
| Create, update and remove elements | `js/render.js` (`createElement`, `textContent`, `appendChild`), `js/main.js` (`elements.grid.textContent = ''` to clear, `insertBefore` while dragging) |
| Event listeners | `js/main.js` → `bindEvents()`: `submit`, `change`, `input`, `click`, `pointerdown`, `pointermove`, `pointerup` |
| `classList` to change appearance | `is-active` on stars and nav links, `is-invalid` on the search field, `is-different` on table rows, `is-dragging` while dragging |
| `let` and `const`, `===` | Used everywhere; there is no `var` and no `==` in the project |

**Say this:** "Nothing is built with `innerHTML`. Cards, rows and list items are created with
`createElement` and filled with `textContent`, so a country name can never inject markup."

## R4 - Forms and input validation

| What the brief asks | Where |
|---|---|
| At least one form | The search form and the compare form |
| Constraint validation attributes | `required`, `minlength="2"`, `maxlength="40"`, `type="search"` on the search input; `required` on both compare selects |
| JavaScript checks with clear messages | `js/validation.js` → `checkSearch()` reads `input.validity` and returns a readable sentence; `checkCompare()` rejects an empty or identical pair |
| Friendly messages on the page | `#search-error` and `#compare-error`, both `role="alert"` |

**Say this:** "The browser already knows the field is required and at least two characters long.
We read its validity report and write our own sentence, because the built-in bubble disappears
and the message is not friendly enough."

## R5 - Events, transitions and animation

| What the brief asks | Where |
|---|---|
| At least one CSS transition | Card hover lift and flag zoom, button hover, input focus ring, nav pill, `.favourite-item` |
| At least one `@keyframes` animation | `spin` (loading spinner), `shimmer` (skeleton cards), `fade-up` (cards and list items), `pop` (star) |
| Pointer events for extra credit | `js/main.js` → `onPointerDown`, `onPointerMove`, `onPointerUp` with `setPointerCapture`, used for drag to reorder favourites; `touch-action: none` on the handle |

**Say this:** "The drag handle uses pointer events, so the same code reorders the list with a
mouse, a finger on a phone, or a pen. It also respects `prefers-reduced-motion`."

## R6 - API integration and error handling

| What the brief asks | Where |
|---|---|
| `fetch` with Promises or `async/await` | `js/api.js` → `getJson()` uses `async/await` with `AbortController` for a 15 second timeout |
| At least one GET with query parameters | `buildUrl()` + `URLSearchParams`: `?format=json&per_page=400` and `?format=json&per_page=400&mrnev=1` |
| Render the results dynamically | `js/render.js` → `countryCards()`, `details()`, `comparison()`, `favourites()` |
| Loading state | `#status-loading`: spinner and six skeleton cards |
| Error state | `#status-error` with the message and a *Try again* button; `loadData()` catches the error |
| Empty results | `#status-empty` with the searched word and a *Clear filters* button |

**Say this:** "Two requests, both GET with query parameters. If the country request fails we show
the error panel and a retry button. If only the population request fails, the list still works and
we show a small notice instead of breaking the page."

## R7 - Code quality and documentation

- Every function has a short comment saying what it does and why.
- Names say what they are: `fetchCountryRows`, `applyFilters`, `renderNextPage`, `updateFavouriteIndicators`.
- Files are split by responsibility: `config`, `api`, `validation`, `favourites`, `render`, `main`.
- This README, plus `ARABIC-GUIDE.md`, `DEMO-SCRIPT.md`, `API-NOTES.md` and `QA-CHECKLIST.md`.

## Demo and individual Q&A

The rubric says marks may differ between members depending on the answers. Use
`DEMO-SCRIPT.md`: it assigns one part of the code to each member and lists the questions each
person should be ready for.
