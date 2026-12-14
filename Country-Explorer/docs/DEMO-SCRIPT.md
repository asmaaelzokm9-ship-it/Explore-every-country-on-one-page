# Five-minute demo plan

The demo is five minutes plus questions, and every member answers questions about their own part.
Rehearse it once on the laptop you will present from, with the page already open.

## Before you start (30 seconds, not counted)

1. Open `index.html` in the browser and wait for *217 countries* to appear.
2. Keep the ZIP unzipped on the desktop, so you can show the folder if asked.
3. Have this file open on a phone or a second window, in case you lose your place.

## The five minutes

| Time | Who | What to do and say |
|---|---|---|
| 0:00 - 0:40 | Member 1 | Open on the home screen. "Country Explorer uses the World Bank Open Data API to show 217 countries in 7 regions. The page has four sections, and the menu links jump between them." Click **Explore** in the menu to show the in-page link. |
| 0:40 - 1:30 | Member 4 | Type `egy` and press Search. "The form checks the input, then the list is rebuilt from the data we already loaded." Point at the results line. Clear the search, change **Region** to *Europe & Central Asia*, then change **Sort by** to *Population*. |
| 1:30 - 2:15 | Member 4 | Press **Details** on a country. "This panel is created from the country object: flag with alt text, capital, region, income level, population, coordinates and codes. The source link goes to the World Bank record." |
| 2:15 - 3:00 | Member 3 | Open the browser's Network tab (F12). Press **Compare** with two countries chosen. "Two GET requests: the country list with `format` and `per_page`, and the population indicator with `mrnev=1`, which gives the newest value per country in one request. Rows that differ are highlighted." |
| 3:00 - 3:45 | Member 5 | Add three countries with the star, type a note, drag the handle to reorder, then refresh the page. "Favourites are saved in `localStorage`. The drag uses pointer events, so it works with a mouse and with a finger." |
| 3:45 - 4:20 | Member 3 | Turn the network off (DevTools → Network → Offline) and press **Try again**. "This is the error state: a message and a retry button, not a broken page." Turn it back on, press Try again, and let the list come back. |
| 4:20 - 4:50 | Member 2 | Shrink the window to phone width, or open DevTools device mode at 390 px. "Two breakpoints: the cards become one column, the search bar stacks, and the comparison table still fits without a sideways scroll." |
| 4:50 - 5:00 | Member 1 | "Plain HTML, CSS and JavaScript, no frameworks, no key, and every part of the code is in the ZIP." |

## Questions you should be ready for

**"Why did you not use REST Countries?"** (Member 3)
The version in the project description is retired: v3.1 now returns a deprecation error, and v5
requires a free key and blocks `localhost` by default. We documented it in `docs/API-NOTES.md` and
used the World Bank API, which needs no key and allows browser requests.

**"What happens if the API is down?"** (Member 3)
`getJson()` throws, `loadData()` catches it, and the page shows `#status-error` with a message and
a *Try again* button. If only the population request fails, we show a notice and keep the list.

**"Why `textContent` and not `innerHTML`?"** (Member 4)
`innerHTML` would let text from the API run as markup. `textContent` treats it as text, so a
country name can never inject HTML or a script.

**"What does `defer` do?"** (Member 1)
It downloads the scripts in parallel with the page but runs them in order after the HTML is
parsed, so `document.getElementById` finds every element.

**"How does the search work?"** (Member 4)
`applyFilters()` filters the loaded array by name or capital and by region, sorts it, resets the
page counter and rebuilds the grid 24 cards at a time. *Show more* appends the next 24.

**"Where is the data stored?"** (Member 5)
Only the favourites are stored, in `localStorage` under `country-explorer.favourites.v1`, as an
array of `{ id, note }`. The country data is fetched fresh on every load.

**"What is `classList` doing here?"** (Member 4)
It switches the star's `is-active` class, the invalid state on the search field, `is-different` on
comparison rows and `is-dragging` while a favourite is being dragged.

**"Why does the compare form reject the same country twice?"** (Member 5)
`checkCompare()` in `validation.js` returns a message when both selects hold the same value, and
the table is hidden until the pair is valid.

**"Which part did you write?"** (everyone)
Answer with your own file from the table in `README.md`, and open it.

## If something goes wrong during the demo

- **No data appears:** check the Wi-Fi, press *Try again*, and if it still fails say: "This is the
  error state working as designed", then show the screenshots in `screenshots/`.
- **Flags do not load:** continue; every other field still works, and the alt text is visible.
- **You forget a file:** the README section *Files and folders* says what each one does.
