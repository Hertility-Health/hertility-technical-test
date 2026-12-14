# Hertility engineering technical test

This React and Express dashboard shows one row per set of hormone results. It implements all three tasks in the [original challenge](#the-challenge). The API evaluates each set once per request. The browser filters the loaded results and shows all available measurements for a selected user.

## Run locally

Use Node.js 20 or later and npm. Open two terminals at the root of **this submission**, alongside `backend`, `frontend` and `shared`. Each application has its own lockfile. No database or credentials are required.

**Terminal 1 — API**

```sh
cd backend
npm ci
npm run dev
```

The API runs with `tsx watch`. [Health check](http://localhost:52863/) returns `OK`. [Results](http://localhost:52863/results) returns the evaluated sample as JSON.

**Terminal 2 — dashboard**

```sh
cd frontend
npm ci
npm run dev
```

Open [the dashboard](http://localhost:5173/) or the local URL printed by Vite. If you change the API port using `PORT`, set `VITE_RESULTS_URL` to the full results URL, including `/results`, before starting Vite.

## Try it with the supplied sample

1. The dashboard starts with **15 results**. Ten are in range and five are outside the reference range, with eight findings in total.
2. Select **Not in range** using the summary or dropdown. The remaining result IDs are **1, 5, 9, 12 and 14**.
3. Search for user **105**. Click result **5** to see FSH at 5.5 IU/L below the lower limit of 6 and TEST at 2.03 nmol/L above the upper limit of 2.
4. Choose **Details** to see all seven measurements. Press Escape to close the dialog. Clear the search and select **All users** to restore the full list.

## Verify the submission

Install dependencies in both directories as above. Run each command from the directory shown. The tests start their own servers.

| Directory | Command | What it checks |
| --- | --- | --- |
| `backend` | `npm test` | Compiles TypeScript, tests the evaluation rules and calls the Express results route over HTTP |
| `frontend` | `npm run lint` | Runs ESLint with zero warnings allowed |
| `frontend` | `npm run build` | Checks TypeScript and builds the dashboard with Vite |
| `frontend` | `npm test` | Builds the API, checks TypeScript and runs Playwright against local servers on ports 4183 and 4173 |

**Browser setup for Playwright** — Windows uses installed Microsoft Edge by default. On other platforms, run `npx playwright install chromium` in `frontend` before the first test. To use downloaded Chromium on Windows, run that install command and set `$env:PW_CHANNEL = 'chromium'` in PowerShell before `npm test`. Keep both test ports free.

### Clean installation check

Verified on Windows with Node.js 20.19.4, npm 10.8.2 and Microsoft Edge. A fresh copy of the source installed from both lockfiles with an empty npm cache. All 43 backend tests and 9 browser tests passed. The API started before the first build, and the frontend passed lint and the production build.

## Implementation notes

- [Technical rules](docs/TECHNICAL_RULES.md) cover inclusive limits, incomplete data, API types and UI behaviour.
- [AI collaboration](docs/AI_COLLABORATION.md) describes the use of AI, human decisions and verification.
- The navigation uses a text link to the Hertility website. CSS draws the header background and curves. The dashboard loads Work Sans locally and includes its [SIL Open Font License](frontend/public/fonts/LICENSE).

---

## Original engineering brief

Welcome to the Hertility Health Engineering Technical Test. This is a non-timed technical test which you may complete at your own pace. This test is for fullstack engineers so you will be simultaneously working across two directories: one for the frontend and one for the backend. The frontend is a React app written in Typescript and the backend is an NodeJS Express server also written in Typescript.

### Guidelines
1. Install any npm you wish to use in this challenge.
1. Styling is encouraged but not necessarily required as this test is mainly a gauge of your Typescript ability—you may use whichever methods of styling you prefer.
1. Aim to complete the challenge in under 60 minutes.
1. Once complete, you may open a pull request to the main repository or alternatively, send us a zip file of your code via email (excluding the `node_modules` directory).

### The challenge
Here at Hertility, we process and evaluate hundreds of hormone results every single day. This technical test will be based around a replica admin dashboard used to view the status of newly analysed samples from the lab. Each person may be measured for a different set of hormones based on their individual reasons for testing and we must deal with these results appropriately.

#### Task 1
We want to be able to see the status of each set of results at a glance. To do so, implement the following:

Using this object defining normal hormone ranges, populate the third `STATUS` column on the admin dashboard indicating if a received set of results are "IN RANGE" (all measured hormones in range) or "NOT IN RANGE" (at least one measured hormone out of range).

normal hormone ranges.
```json
{
  "AMH": {
    "min": 7.14,
    "max": 95
  },
  "FT4": {
    "min": 12,
    "max": 22
  },
  "PROL": {
    "min": 102,
    "max": 496
  },
  "OEST": {
    "min": 45,
    "max": 854
  },
  "FSH": {
    "min": 6,
    "max": 12.5
  },
  "LH": {
    "min": 2.4,
    "max": 12.6
  },
  "TEST": {
    "min": 0.5,
    "max": 2
  },
  "SHBG": {
    "min": 32.4,
    "max": 128
  }
}
```

#### Task 2
Now we can see the status of each set of results, we would like to filter the results based on this status so we can see which results will require investigation.

Create a filtering functionality which allows filtering of results to display based on status. This should be an intuitive UI component of your choice which allows the selection of a single status to show. E.g. selecting "IN RANGE" should only show results with all hormones in range.

#### Task 3 (if you have time)
We now want to see why a result is not in range. Add a way to see why a result is not in range in a human-readable way. This can be anything from an expandable menu, a hover tooltip, modal or even an extra column.

Once complete, open a pull request to the main repository or alternatively, send us a zip file of your code via email (excluding the `node_modules` directory).
