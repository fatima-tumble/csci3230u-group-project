## Team Name
Team Wander

## Live URL
https://csci3230u-group-project-six.vercel.app/

## Tiktok Style Video 
https://youtube.com/shorts/KXE6kuPx0ls?feature=share

## Topic and Candidate API 
We plan to build an application focusing on food spots such as restaurants, cafes, and fast food chains.

For this purpose, we are considering the OpenTripMap API which hosts a collection of food-related categories for various locations.  

## Members and Roles
- Fatima Nawaz, Project Lead - layout, responsive shell, repo and board upkeep
- Vincent Wong, UI Developer - search and interactions, overall polish
- Julian Cruzet, Discovery Developer - categories, tags, browsing history
- Brian Chan, Content Developer - detail page, distance and hours, directions
- Matthew Wong, Integration Developer - OpenTripMap wiring, map components, secondary API

## Development

Copy `.env.example` to `.env` and fill in a free [OpenTripMap API key](https://opentripmap.io/product). The home and results pages work without it; the detail page needs it to load place info.

```bash
cp .env.example .env
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

## Sources 
These sources were used for Milestone 4; further details can be found in `geolocation-research.md`
1. **MDN - Geolocation API**: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API

2. **MDN - Geolocation: getCurrentPosition() method**: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition

3. **MDN - Geolocation: watchPosition() method**: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition

4. **GeeksforGeeks - HTML Geolocation getCurrentPosition() Method**: https://www.geeksforgeeks.org/html/html-geolocation-getcurrentposition-method/
