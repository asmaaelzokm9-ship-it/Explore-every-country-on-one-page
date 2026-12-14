# Country Explorer

An interactive web application that explores every country in the World Bank Open Data list:
search by name, filter by region, open a full country profile, compare two countries in a table,
and keep an editable favourites list. Built with plain HTML, CSS and JavaScript only, with no
frameworks, no build step and no API key.

Course: Web Programming - Course Project (Dr. Rasha Montaser).
Project idea: **Idea 1 - Country Explorer**, from Section 4 of the project description.

---

## 1. Team members

> **Fill this table in before you submit.** The names below are placeholders, and the
> contribution column describes the part of the code each role owns. Change the names to your
> real team, and adjust each row so it matches what that person actually built and can explain.
> The rubric marks each member separately during the demo, so an honest table protects you.

| # | Member | Contribution | Main files |
|---|--------|--------------|------------|
| 1 | `[Member 1 - full name]` | Project setup, page structure and semantic HTML, navigation, README | `index.html` |
| 2 | `[Member 2 - full name]` | Layout, colour and typography theme, responsive design, transitions and animations | `css/styles.css` |
| 3 | `[Member 3 - full name]` | Web API integration: `fetch`, `async/await`, query parameters, loading / error / empty states | `js/config.js`, `js/api.js` |
| 4 | `[Member 4 - full name]` | DOM rendering, country cards, details panel, comparison table, events | `js/render.js`, `js/main.js` |
| 5 | `[Member 5 - full name]` | Form validation, favourites list, `localStorage`, drag to reorder with pointer events | `js/validation.js`, `js/favourites.js` |

If your team has four people, merge roles 4 and 5 and say so here.

## 2. The idea and the main features

**Country Explorer** answers a simple question: what is this country like, and how does it
compare with another one?

- **Search by name** - a validated search form (2 to 40 characters) that matches the country
  name or its capital city.
- **Filter by region** - the seven World Bank regions, for example *Europe & Central Asia*.
- **Sort** by name, by population (high to low) or by region.
- **Country details** - flag, capital city, region, income level, population, coordinates and
  country codes, with a link to the World Bank record.
- **Compare two countries** - a real HTML table, with rows that differ highlighted.
- **Editable favourites** - add with the star, write a note of up to 60 characters, drag the
  handle to reorder, remove one or remove all. Everything is saved in the browser, so it is
  still there after a reload.
- **Loading, error and empty states** - a spinner and skeleton cards while the data loads, a
  friendly message and a *Try again* button when the request fails, and a clear message when
  nothing matches the search.
- **Responsive** - the same page on a 1440 px laptop and a 390 px phone screen.

## 3. The API used

**World Bank Open Data API** - <https://api.worldbank.org/v2>

- No key, no sign-up, CORS enabled, so the page works when you open the file directly.
- Country list: `GET https://api.worldbank.org/v2/country?format=json&per_page=400`
- Population: `GET https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=400&mrnev=1`
  (`mrnev=1` returns the most recent non-empty value, so one request covers every country)
- Flags: <https://flagcdn.com> (`https://flagcdn.com/w640/eg.png`), a free flag CDN.

**Why not REST Countries?** The project description lists REST Countries for this idea, but
that API was retired. Version 3.1 now answers with a deprecation error, and the current version
(v5) needs a free account and an API key, and blocks `localhost` origins by default. Details and
exact evidence are in [`docs/API-NOTES.md`](docs/API-NOTES.md), including how to switch to REST
Countries v5 if your instructor insists on it.

## 4. How to run the project

Nothing to install. No Node, no npm, no build step.

1. Unzip the folder. You should see `index.html`, `css/`, `js/`, `assets/` and `docs/`.
2. Double-click **`index.html`**. It opens in your browser (Chrome, Edge or Firefox).
3. Wait a second or two while the country data loads. The hero shows *217 countries* and
   *7 regions* when it is ready.

The page needs an internet connection, because the country data and the flags come from the web.

If your browser refuses to run it from a file, run a tiny local server instead:

```
cd Country-Explorer
python -m http.server 8000
```

then open <http://localhost:8000> in your browser.

A longer, beginner-friendly guide in Egyptian Arabic is in
[`docs/ARABIC-GUIDE.md`](docs/ARABIC-GUIDE.md).

## 5. Files and folders

```
Country-Explorer/
  index.html                 the page: header, four sections, footer
  css/styles.css             all styling, theme, flex layouts, responsive rules, animations
  js/config.js               API addresses and settings
  js/api.js                  fetch, query parameters, turning rows into country objects
  js/validation.js           friendly messages for the search and compare forms
  js/favourites.js           the favourites list and localStorage
  js/render.js               building cards, the details panel, the table and the list
  js/main.js                 page state, events, loading / error / empty handling
  assets/favicon.svg         the small globe icon in the browser tab
  docs/ARABIC-GUIDE.md       how to run it, in Egyptian Arabic
  docs/RUBRIC-MAP.md         which requirement is met where, with demo talking points
  docs/DEMO-SCRIPT.md        a five-minute demo plan and likely questions
  docs/API-NOTES.md          why the API choice changed, with evidence and the alternative
  docs/QA-CHECKLIST.md       what was tested, and what to re-check on your own laptop
  screenshots/               real screenshots of every screen and state
```

## 6. How the requirements are met

| Requirement | Where |
|---|---|
| R1 Structure and semantic HTML | `index.html`: header with navigation and in-page links, four `<section>`s, `<figure>`/`<figcaption>` for flags, lists, a real `<table>` with `<caption>` |
| R2 Styling and layout | `css/styles.css`: one external stylesheet, colour and typography tokens, flex layouts, breakpoints at 900 px and 620 px |
| R3 JavaScript and the DOM | external scripts loaded with `defer`; elements created, updated and removed with `createElement`/`textContent`; `addEventListener`; `classList`; only `let`/`const` and `===` |
| R4 Forms and validation | search form with `required`, `minlength`, `maxlength` and `type="search"`, plus `js/validation.js` for readable messages; the compare form rejects an empty or identical pair |
| R5 Events and animation | CSS transitions on cards, buttons and inputs; `@keyframes` for the spinner, the skeleton shimmer, the card fade-in and the star pop; pointer events for drag to reorder |
| R6 API integration | `js/api.js`: `fetch` with `async/await`, two GET requests with query parameters, results rendered dynamically, plus loading, error and empty states |
| R7 Code quality and README | comments on every function, consistent naming and indentation, this README, and the rubric map in `docs/` |

`docs/RUBRIC-MAP.md` gives the exact functions and the sentence to say for each one.

## 7. What each member should be able to explain

Each person should be able to open their own file and explain it line by line. The demo plan in
`docs/DEMO-SCRIPT.md` assigns one part of the code to each member and lists the questions most
likely to come up, with short answers.

## 8. Honest limits

- Search and region filtering run in the browser over the list that was already downloaded. The
  two API requests carry the query parameters; the filters then work on that result, so typing
  feels instant and does not spend requests.
- The country names are the World Bank's own names, so you will see *Egypt, Arab Rep.* and
  *Korea, Rep.* rather than the short forms.
- Population is the latest value the World Bank publishes (2025 in this data), and a few small
  territories have no capital city in the source, which the page shows as *Not listed*.
- The app needs internet access. Without it you get the error state and a *Try again* button,
  which is the intended behaviour, not a crash.
- Favourites are stored in this browser only, on this computer. They are not an account.

## 9. Academic integrity

The code was written for this project and is explained in the comments and in the docs. No
framework, library or copied project is used: HTML, CSS and JavaScript only. Every member should
be able to explain the part listed against their name in Section 1.
