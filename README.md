# CampusSprint

A browser-only prototype that turns assignments and available study time into a realistic two-week schedule, exposes work that cannot fit before deadlines, and exports Hong Kong time calendar entries.

## Run

Open `dist/index.html` or run `node serve.cjs`, then visit http://127.0.0.1:4173. No packages, API keys, accounts or build step are required. A localhost or HTTPS origin is recommended for browser UUID support and consistent storage behavior. Run `node check.cjs` for scheduling verification.

## Demo

Click **Load demo** for fictional assignments. Add a 20-hour assignment due on the plan's start date to see an honest capacity warning. Increase availability, mark work complete, and export a calendar.

## Architecture

- `dist/index.html`: accessible form controls and page structure.
- `dist/styles.css`: responsive visual layout; no third-party fonts or assets.
- `dist/planner.js`: pure scheduling and calendar functions.
- `dist/app.js`: form handling, localStorage persistence, safe text rendering, and downloads.
- `check.cjs`: assertions covering capacity, deadlines, priority, midnight limits, completion and timezone behavior.

Scheduling sorts by due date, then priority, and allocates 30- or 60-minute blocks within each day's budget. A 5-minute gap consumes capacity between blocks. All allocations stop at midnight. Due dates are treated as end-of-day dates in Hong Kong. This is a greedy heuristic, not an optimal solver. Deadline warnings describe only the selected 14-day horizon. Estimates come from users; no academic outcome is promised.

## Prototype boundaries

Availability repeats for weekdays/weekends. Fixed classes, exceptions, assignment editing, multi-device synchronization, billing, and LMS integrations are not implemented. Remove and re-add an assignment to update its estimate. Data stays in localStorage in the current browser/origin; hosting request metadata follows the host's policies. Calendar files expose assignment names to whatever calendar service the user imports them into. A plan start date in the past can generate past blocks; choose an appropriate start date.

## Contribution disclosure

AI tools generated the initial implementation, design, test code, and submission draft at the user's request. The user has not yet reviewed or demonstrated the code. No customer research, adoption, revenue, or personal development history is claimed. Demo assignments are fictional.

## Business hypothesis

The free planner is a proposed acquisition channel. A possible future paid version would offer calendar conflict checking and synchronized planning, with optional university licenses. Proposed prices and demand are hypotheses, not validated metrics. No paid services or billing exist in this prototype.

## Live browser demo

Open https://vivaankandhari.github.io/campussprint/ to run the actual app. Published and browser interactions checked on 18 October 2026. The repository retains the complete source and local run instructions.
