# VEX Emcee

A phone-first companion app for the emcee at a VEX Robotics tournament: the match list, live scoreboards and team stats, a couple of taps apart.

**[Live demo: vex-emcee.vercel.app](https://vex-emcee.vercel.app)** · runs on a made-up tournament, so there's nothing to sign up for

[![Front end checks](https://github.com/reece-berens/vex-emcee-app/actions/workflows/front-end.yml/badge.svg)](https://github.com/reece-berens/vex-emcee-app/actions/workflows/front-end.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<p>
	<img src="docs/readme/matches.webp" width="260" alt="Match list: scored matches with RED and BLUE alliance flags, scores and a W tag on the winner, then upcoming matches with times and a LIVE tag" />
	<img src="docs/readme/match.webp" width="260" alt="Match screen: a scoreboard card for Qualification Match 3, 94 to 11, then each red alliance team with highlights such as win rate and awards" />
	<img src="docs/readme/team.webp" width="260" alt="Team screen for 903Z, Kilowatt Kids: rank, record, win rate, ranking points, skills scores and points scored at this event" />
</p>

## Why it exists

Between matches, a tournament emcee has about a minute to introduce the next four teams. The useful facts (a team's record, its rank, its best skills run, how it did earlier in the season) are spread across several RobotEvents pages that aren't built for a phone. VEX Emcee pulls them into one screen per match, written as short lines an emcee can read out loud.

## Features

- **Match list** grouped into latest results, up next and earlier results, with scores, times and a LIVE tag on the match being played.
- **Match screen** with a scoreboard card and, for each team, highlights picked from its stats, plus this event's and this season's numbers.
- **Team screen** with rank, record, ranking points and skills for this event and the season so far. Prev and Next step through the teams.
- **Team search** by number or name.
- **Event finder** that filters by program and region, then registers the session for that event.
- **Demo mode** with 24 made-up teams and a 36-match qualification schedule, including scored, tied and in-progress matches.

## See it in action

<img src="docs/readme/flow.gif" width="320" alt="Picking the V5RC program and the Kansas V5RC Tournament on the home screen, opening the match list, scrolling, opening Qualification Match 3, then team 31170C's stats" />

The same match screen on a wider window:

<img src="docs/readme/match-desktop.webp" width="720" alt="Match screen at desktop width, with the red and blue alliances in two columns" />

## How it works

```mermaid
flowchart LR
    app["Next.js front end<br/>(Vercel)"] -->|HTTPS| gw["API Gateway"]
    gw --> api["API Lambdas<br/>(.NET 8)"]
    api --> db[("DynamoDB")]
    api -->|async invoke| build["BuildEventStats<br/>Lambda"]
    api -->|creates a schedule| sched["EventBridge<br/>Scheduler"]
    sched -->|every 2 minutes| refresh["ValidateCurrentEventStats<br/>Lambda"]
    build --> db
    refresh --> db
    build --> re["RobotEvents API v2"]
    refresh --> re
    api --> re
    ssm["SSM Parameter Store<br/>(RobotEvents token)"] -.-> api
```

1. The front end registers a session, then an event and division. Both are stored in DynamoDB.
2. Registering an event starts the **BuildEventStats** Lambda asynchronously. It loads the event's teams, matches, rankings, skills and awards from the RobotEvents API, then loads every other event those teams played this season, so each team has season stats as well as this event's.
3. It also creates an **EventBridge Scheduler** schedule that runs **ValidateCurrentEventStats** every 2 minutes for up to 12 hours. That refreshes matches, rankings and skills while the event is running, and deletes its own schedule once the event is finalized.
4. The match list, match, team list and team endpoints read the precomputed stats from DynamoDB, so the screens stay fast during an event.

The RobotEvents API token lives in SSM Parameter Store, not in the code.

### Demo mode

The organization the live API pulls data from has split from the one this project now supports, so the public site runs in demo mode. The front end swaps its data source for a built-in sample tournament and makes no network calls. The demo responses are built from the backend's own format strings, so the screens show exactly what the live API would send. `NEXT_PUBLIC_DATA_SOURCE` picks the source: `demo` (the default) or `live`.

## Tech stack

| | |
| --- | --- |
| **Front end** | Next.js 15 (App Router), React 19, TypeScript, CSS Modules with design tokens, Sora via `next/font` |
| **Testing** | Vitest, React Testing Library, jsdom; 98 tests, run in GitHub Actions with ESLint and `tsc` |
| **Back end** | C# on .NET 8, AWS Lambda, API Gateway, DynamoDB, EventBridge Scheduler, SSM Parameter Store |
| **Data** | RobotEvents API v2 |
| **Hosting** | Vercel (front end), AWS us-east-1 (back end) |

## Design and accessibility

- **One set of tokens** for color, spacing, radius and type, with the red and blue alliance colors checked for contrast against every background they sit on.
- **Stats as rows and small tables.** Each line is one fact, and duplicate data (an event record that matches the qualification record, for example) is merged instead of shown twice.
- **Loading skeletons** built from each screen's real layout classes, so nothing shifts when the data arrives.
- **Accessible by default:** a real `<h1>` on every screen, labeled dropdowns with full keyboard support, WCAG AA text contrast, and short labels on the match cards ("R128 · Match 12-3") that still read out in full to screen readers. Lighthouse and axe report no issues.
- **Motion** respects reduced-motion settings, and hover styles only apply on devices with a mouse.

## Running it locally

The front end runs on its own in demo mode. You need Node 20 or later.

```bash
cd next-app
npm ci
npm run dev
```

Then open http://localhost:3000. The other checks:

```bash
npm test                        # Vitest
npx tsc --noEmit                # type check
npx eslint --max-warnings=0 .   # lint
npm run build                   # production build
```

To point it at a running copy of the API, copy `next-app/.env.example` to `.env.local` and set `NEXT_PUBLIC_DATA_SOURCE=live` and `NEXT_PUBLIC_BASE_URL`.

The back end needs an AWS account, DynamoDB tables and a RobotEvents API token. `VEXEmcee_Cloud/VEXEmcee.API.Local` runs the same logic as a local ASP.NET Core API for development (see `appsettings.sample.json`), and each Lambda deploys with `dotnet lambda deploy-function`.

## Project structure

```
next-app/                     Next.js front end
  app/
    page.tsx                  Event finder (home)
    matches/  match/[id]/     Match list and match screen
    teams/    team/[id]/      Team list and team screen
    components/               Shared UI: dropdowns, accordion, stat sections, bottom nav
    lib/                      Pure, tested logic: stat parsing, highlights, match labels
    demoData/                 The sample tournament and its response builders
    serverConnector/          Data source switch: demo or the live API
    types/                    API types shared with the back end
VEXEmcee_Cloud/               .NET 8 back end
  VEXEmcee.API.Lambda/        One handler per Lambda
  VEXEmcee.API.Local/         The same API as a local web server
  VEXEmcee.Logic/             Stats building, refresh and request logic
  VEXEmcee.DB.Dynamo/         DynamoDB access
  RE.API/  RE.Objects/        RobotEvents API client and models
Notes/                        Design notes and database diagrams
```

## Credits

- **Benjamin Ferreira** designed and built the front end. [GitHub](https://github.com/benjaminferreira) · [LinkedIn](https://www.linkedin.com/in/benjamin-ferreira)
- **Reece Berens** designed and built the back end and owns the repository. [GitHub](https://github.com/reece-berens)

Match data comes from [RobotEvents](https://www.robotevents.com). VEX Emcee isn't affiliated with VEX Robotics or the REC Foundation.

## License

[MIT](LICENSE)
