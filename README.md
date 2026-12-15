# Heatwise Travel Compass

Build a polished, mobile-first MVP web application named HeatSense AI.

PRODUCT
HeatSense AI is an environmental health and heat-risk awareness companion. It helps people understand hot-weather conditions, check conditions at a destination before travelling, and take practical precautions. Tagline: "Know the Heat. Understand the Risk. Protect Yourself."

TARGET USERS
Students, commuters, outdoor workers and people spending time outdoors in Calabar, Nigeria, with support for searching other locations.

DESIGN
Create a premium, clear, modern health-tech interface. Use a warm off-white/light background, deep navy text, and restrained orange/amber accents to communicate heat. Use clean typography, generous whitespace, rounded cards, subtle borders/shadows, simple icons, and excellent mobile responsiveness. Avoid clutter, cartoon visuals, and excessive gradients. The app should feel credible and easy to use. Use a mobile bottom navigation on small screens and a compact sidebar/top navigation on desktop.

BUILD A FUNCTIONAL MVP, NOT JUST STATIC MOCKUPS. Implement these screens/sections:
1. Home dashboard: greeting, current location/weather, temperature, humidity, current heat-risk indicator, concise explanation, and clear next actions.
2. Destination Heat Check: prominent searchable location field. Users can search a destination such as "College of Nursing Sciences, UCTH, Calabar" while physically elsewhere. Resolve place names to coordinates and fetch weather for those coordinates. Show current conditions and hourly forecast around an optional arrival time, plus practical preparation advice.
3. Heat Insights: explain the environmental conditions and why the displayed risk category was assigned.
4. Preparation Checklist: user-checkable items such as drinking water, umbrella/sun protection, breathable clothing, and identifying a shaded/cool place. Persist completion in local storage. Show a "preparation progress" indicator, not a guarantee of safety.
5. Outdoor Exposure Tracker: start/pause/end a timed outdoor session, show elapsed time, and issue configurable break reminders while the session is active. Be explicit that the timer tracks session duration only; it cannot detect direct sun exposure or shade.
6. Hydration Tracker: allow users to log water intake with amount and time, show today's logged total and history, and provide configurable reminders. Do not prescribe a universal daily target; let users set their own reminder preference. Persist data locally.
7. AI Heat-Health Assistant: a simple chat-style interface with suggested questions and concise evidence-informed educational answers about heat exhaustion, heatstroke, dehydration, sunburn and prevention. If no AI API credentials are configured, implement a transparent curated FAQ/demo assistant with safe responses; do not pretend it is a live AI model. Include emergency guidance: suspected heatstroke (confusion, collapse, seizures, very high body temperature) is an emergency; seek emergency help and begin rapid cooling while arranging care. Never diagnose.
8. Heat Map: for MVP, provide a clearly labelled "sample/demo coverage" view or map/list of searched locations only if real data can be fetched. Do not fabricate live readings, hotspots, sensor coverage or cooler routes. Clearly distinguish fetched weather data from illustrative/sample content. If map implementation requires paid keys, use a useful location comparison/list view and label the full community sensor-powered heat map as coming later.

DATA AND IMPLEMENTATION
- Use Open-Meteo geocoding and forecast APIs (or another genuinely accessible no-key provider) for real location search, current temperature, relative humidity, apparent temperature and hourly forecast. Handle loading, empty results, API failures, and unavailable data gracefully. Show source/provider and last-updated time where possible.
- Use browser geolocation only after clear user permission; also allow manual location search. Do not assume location access.
- Make destination search independent of current GPS location.
- Implement a transparent, explainable heat-risk screening indicator using available environmental data. Do not claim it is a clinical assessment or official warning. Clearly state that temperature/humidity alone cannot fully represent personal heat exposure; risk also depends on sun, wind, exertion, clothing and individual vulnerability. Avoid unsupported or invented clinical thresholds. If thresholds are used, make them configurable and label the result as an indicative screening category, not a medical diagnosis.
- Never claim the phone measures body temperature or detects shade, umbrella use, or drinking automatically. Checklist and water intake are user-reported; exposure tracker is a timer.
- Persist checklist, hydration logs, preferences and sessions locally for this demo; no login required.
- Use accessible controls, good contrast, responsive layouts, clear empty/error states, and realistic sample copy.
- Include a small About / limitations section explaining what is live, what is user-entered, and what is a prototype/future feature.
- Do not add fake testimonials, fake statistics, or invented health claims.

PRIORITY
First deliver a cohesive working flow: dashboard -> search destination -> view fetched weather/heat insight -> checklist -> exposure/hydration tracking -> assistant. Make buttons and navigation functional. Use realistic, clearly labelled illustrative fallback data only when an API cannot be reached; never present fallback as live data.

Please build the initial version now, then report what is implemented, any limitations, and what still needs configuration/testing.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://heatwise-travel-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/be38fdaa-9647-42e4-a8a3-58022499f0fc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
