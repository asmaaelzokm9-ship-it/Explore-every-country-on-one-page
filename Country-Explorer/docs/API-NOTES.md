# API notes: why this project uses the World Bank API

The project description lists **REST Countries** for Idea 1. That API changed after the brief was
written, so the notes below record what was checked, on 14-15 December 2026, and what the project
does instead.

## What was checked

1. **The version in the brief no longer works.**
   `https://restcountries.com/v3.1/all?fields=name,region` answers `301` and redirects to a file
   that returns:

   ```json
   { "success": false,
     "errors": [{ "message": "This API version has been deprecated. Please visit
                   https://restcountries.com/docs/countries/legacy-api-deprecation to migrate to
                   our new version (v5).", "code": "countries.version_deprecated" }] }
   ```

   The same happens for `/v3.1/name/{name}` and `/v3.1/region/{region}`.

2. **The current version needs an account and a key.**
   The official docs (`https://restcountries.com/docs`) say: "Every endpoint requires an API key."
   The free plan allows 1,000 requests per month, which would be enough for a course project, but
   it adds a sign-up step and an email confirmation before the page can show anything.

3. **Browser requests are blocked by default.**
   The same docs say browser-side requests are blocked unless the key lists the page's hostname.
   A test request with `Origin: http://localhost:8000` and the public demo key returned `403`
   with `"Origin localhost is not allowed for this API key"`. So a student project opened from
   `localhost`, or from a file, would fail until the key is configured for that origin.

The course brief itself recommends APIs that need no key, and says a key must not be published.
For a project that must run on any laptop in five minutes, a keyless API is the safer choice.

## What the project uses instead

**World Bank Open Data API** - <https://api.worldbank.org/v2>

| Need | Request |
|---|---|
| Country list, region, capital, income level, coordinates | `GET /v2/country?format=json&per_page=400` |
| Population (latest value per country) | `GET /v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=400&mrnev=1` |
| Flags | `https://flagcdn.com/w640/{iso2}.png` (FlagCDN, free, no key) |

Checked on 14 December 2026: both requests answer `200` with `access-control-allow-origin: *`,
so they work from a page opened directly from disk as well as from a local server. The list
contains 296 rows, of which 79 are regional aggregates; the app keeps the 217 real countries.
Population uses indicator `SP.POP.TOTL` and returns the newest available year (2025 in this data).

What the World Bank does not provide: languages and currencies. The detail panel shows income
level, lending type and coordinates instead, and the README says so plainly.

## If your instructor insists on REST Countries

It is a fifteen-minute change, because the UI does not care where the objects come from.

1. Create a free account at <https://restcountries.com/sign-up> and copy the key.
2. In the dashboard (<https://restcountries.com/api-keys>) add `localhost` to the key's allowed
   hostnames.
3. Run the project from a local server, not by double-clicking the file, because a `file://` page
   sends no usable origin: `python -m http.server 8000`.
4. In `js/config.js` change the base address and add the key:

   ```js
   apiBase: 'https://api.restcountries.com',
   countriesPath: '/countries/v5',
   apiKey: 'YOUR_KEY_HERE'
   ```

5. In `js/api.js` send the key as a query parameter (`api-key`) or an `Authorization` header, and
   map the v5 field names (`names.common`, `capital`, `region`, `population`, `flags`) to the same
   country object the render functions already expect.

Keep the key out of any public repository, as the brief requires.

## Sources

- REST Countries deprecation notice: <https://restcountries.com/docs/countries/legacy-api-deprecation>
- REST Countries documentation (authentication, CORS, limits): <https://restcountries.com/docs>
- World Bank API documentation: <https://datahelpdesk.worldbank.org/knowledgebase/articles/898581>
- FlagCDN: <https://flagcdn.com/>
