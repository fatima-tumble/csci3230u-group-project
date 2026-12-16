# AI-USAGE.md

Per `ai-policy.md`, M1–M2 were AI-free. AI assistance is permitted from M3 onwards and
is logged below.

## Entry template (copy for each use)

### #N — <short title>

- **Date:** YYYY-MM-DD
- **Member:** <your name>
- **Tool / model:** <e.g. free-tier assistant> (free models only)
- **Files:** `app/...`
- **Prompt (verbatim):**

  ```
  <paste the exact prompt you gave the AI>
  ```

- **What it produced & what I changed:** <1–3 sentences>

---

## Log

<!-- Entries go below, newest last. -->

### #1 — Rate-limit for Nominatim/OpenTripMap calls

- **Date:** 2026-11-25
- **Member:** Vincent Wong
- **Tool / model:** ChatGPT (free)
- **Files:** `app/data/api.ts`, `app/routes/details.tsx`
- **Prompt (verbatim):**

  ```
  Can we add a buffer or something, why is this happening so often
  sometimes place not found happens. Might need to add a buffer there too (when clicking a location)
  ```

- **What it produced & what I changed:** Added an in-memory cache
  and a 3-attempt retry wrapper (300/800/1600ms) around the geocode
  and OpenTripMap calls, and swapped the details page onto the
  shared helper. I added a "Try again" button and tuned the backoff
  against Nominatim's 1-req/sec limit.

---

### #2 — Sorting on /results

- **Date:** 2026-11-25
- **Member:** Vincent Wong
- **Tool / model:** ChatGPT (free)
- **Files:** `app/routes/results.tsx`
- **Prompt (verbatim):**

  ```
  Can we work on adding sorting to the results page, things such as closest, furtherest, and alphabet.
  ```

- **What it produced & what I changed:** A four-option sort
  (closest / farthest / name A–Z / Z–A), a pure `sortPlaces()`
  helper, and a `<select>` next to the category chips with the
  key kept in `?sort=`. Later moved the helpers to
  `app/data/resultsParams.ts` so I could unit-test them.

---

### #3 — Random suggestions on home page

- **Date:** 2026-11-24
- **Member:** Vincent Wong
- **Tool / model:** ChatGPT (free)
- **Files:** `app/routes/home.tsx` (later refactored to `app/data/random.ts`)
- **Prompt (verbatim):**

  ```
  Let's work on a feature to have 3 random locations suggested on the homepage using our APIs.
  ```

- **What it produced & what I changed:** A `pickRandom()` and
  amount-time fetch that seeds from Toronto, shuffles, and renders
  3 cards through the existing `PlaceCard`. Later pulled
  `pickRandom` into its own file and added tests that stub
  `Math.random` for determinism.

---

### #4 — Bug fix

- **Date:** 2026-11-25
- **Member:** Julian Cruzet
- **Tool / model:** ChatGPT (free)
- **Files:** `app/routes/results.tsx`
- **Prompt (verbatim):**

  ```
  hey theres a bug, the sort helpers were declared twice in results.tsx, breaking the build. fix it please and leave it for me to review.
  ```

- **What it produced & what I changed:**

  ```
  It fixed the bug and the results page now loads properly.
  ```

---

### #5 — Nearby-search bug identification/fix

- **Date:** 2026-11-25
- **Member:** Fatima Nawaz
- **Tool / model:** ChatGPT (free)
- **Files:** `app/routes/results.tsx`
- **Prompt (verbatim):**

  ```
  Why aren't places being loaded according to my location? Clicking on the geolocation button returns the default Toronto results page.
  ```

- **What it produced & what I changed:**

  ```
  It identified that the coordinates weren't being preserved by the Results component. The setSearchParams() were updated to include the state which preserves user coordinates when search parameters are changed.
  
  Code:
  {
  replace: true,
  state: nearbyLocation.state,
  },
  ```

- ### #6 - Share API information and sample code
- **Date:** 2026-12-07
- **Member:** Brian Chan
- **Tool / model:** ChatGPT (free)
- **Files:** `src/routes/details.tsx`
- **Prompt (verbatim):**

  ```
  How do I use web share API
  How do I fix 'error' is of type 'unknown'. TypeScript
  ```

- **What it produced & what I changed:** 
  ```
  It produced sample code for the Web Share API. I looked at it for a reference on how to use Web Share API and then used it as a reference to 
  implement Web Share API for my own use with a button. I used it for a TypeScript error as well though I just removed the error in the catch
  statement instead to reduce the hassle.
  ```

- ### #7 - Geolocation Test Cases
- **Date:** 2026-12-16
- **Member:** Vincent Wong
- **Tool / model:** ChatGPT (free)
- **Files:** `app/hooks/useUserLocation.test.ts`
- **Prompt (verbatim):**

  ```
  Can we work on some test cases for our M4 feature, geolocation?
  ```

- **What it produced & what I changed:** 
  ```
  It produced some ways that we can test out the geolocation such as what happens in the good and bad path, when it loads for too long and idles.
  Ensuring that the coordinates are correct.
  ```


---
