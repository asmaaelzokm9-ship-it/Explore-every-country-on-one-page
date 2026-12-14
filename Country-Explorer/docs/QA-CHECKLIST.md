# QA checklist

Everything below was run against the final ZIP, on a clean extraction, in Chrome at 1440x900 and
in a 390x844 phone viewport. The screenshots in `screenshots/` are from those runs.

## Automated checks (35 checks, all passing)

| Area | What was checked |
|---|---|
| Data load | Page loads the live API and shows 217 countries and 7 regions; 24 cards on the first page |
| Search | `egy` returns Egypt only; the results line names the search |
| Empty state | `zzzzqqq` shows the empty panel with the searched word and a Clear filters button |
| Clear | Clear filters restores the full list and empties the field |
| Validation | Empty submit shows a friendly message and sets `aria-invalid`; a one-letter search is rejected |
| Region filter | Europe & Central Asia shows 58 countries, all from that region |
| Sorting | Population sort puts the largest first |
| Paging | Show more goes from 24 to 48 cards |
| Details | Panel opens, six facts, flag loaded with alt text "Flag of Egypt, Arab Rep.", source link present |
| Compare | Eight-row table, five differing rows highlighted, both names in the header, both flags loaded |
| Compare validation | The same country twice is rejected with a message |
| Favourites | Three stars add three items; footer and counter update |
| Notes | A note is saved and survives a reload |
| Drag | Pointer drag moves the first item to the end and the new order is saved |
| Persistence | After a reload the list, the order, the note and the star state all match |
| Removal | Removing one favourite leaves two |
| Error state | With the API blocked, the error panel appears with a retry button and no cards |
| Retry | Pressing Try again recovers the list |
| Responsive | No horizontal overflow at 390 px; mobile details, compare and favourites render correctly |
| Console | No console errors and no page errors on desktop or mobile |

## What you should re-check on your own laptop

1. Double-click `index.html` and confirm the data appears within a few seconds.
2. Resize the window from full screen down to phone width and watch the layout change.
3. Turn the Wi-Fi off, reload, and confirm you get the error panel and a working Try again.
4. Add a favourite, close the browser completely, reopen the page, and confirm it is still there.
5. Open the page in a second browser (Edge or Firefox) once.

## Screenshots included

| File | What it shows |
|---|---|
| `01-desktop-hero.png` | Home screen with the live counts |
| `02-desktop-search.png` | Search results for "egy" |
| `03-empty-state.png` | No results, with the clear button |
| `04-validation.png` | The validation message under the search bar |
| `05-desktop-region.png` | Region filter applied |
| `06-desktop-details.png` | A full country profile |
| `07-desktop-compare.png` | The comparison table with differences highlighted |
| `08-desktop-favourites.png` | The editable favourites list with a note |
| `09-error-state.png` | The error state when the API cannot be reached |
| `10-mobile-hero.png` | Home screen at 390 px |
| `11-mobile-search.png` | Search on a phone |
| `12-mobile-details.png` | Details on a phone |
| `13-mobile-compare.png` | The comparison table on a phone |
| `14-mobile-favourites.png` | Favourites on a phone |
