# Notes - Joel Oludare



## Setup fixes
1. Backend wouldn't build ("tsc: command not found"): TypeScript wasn't listed as a dependency, so I added it with `npm install --save-dev typescript`.
2. TS2880 error in `backend/src/services/results.ts`: newer TypeScript replaced `assert` with `with` for JSON imports, so I updated the syntax.

## Task 1: Status
- Hormone ranges are in their own file (`backend/src/data/ranges.ts`) so they can be updated in one place.
- `getStatus` checks each hormone against its range and returns NOT IN RANGE as soon as one is outside it.
- The status is worked out on the backend, so every client gets the same answer.
- Values exactly on the min or max count as in range.
- Unknown hormone codes are flagged as NOT IN RANGE. In healthcare it's safer to flag something for review than to pass it quietly.


## Task 2: Filter
- A dropdown (All / In range / Not in range) using React state.
- Filtering happens on the frontend because the data is small and already loaded.


## Task 3: Reasons
- `getReasons` lists every hormone that's out of range in plain English.
- Shown as a hover tooltip on the status, to keep the table clean.


## Tests
- 8 unit tests using Node's built-in test runner (`npm test` in `backend`).
- They cover: in range, above max, below min, exactly on the max, one bad hormone among good ones, unknown codes, and that reasons list every problem (or none).


## What I'd improve with more time
- Move the data from a JSON file into a database like PostgreSQL (e.g. RDS on AWS), so it can handle real volumes.
- Cache data that rarely changes, like the hormone ranges, using something like Redis (e.g. ElastiCache on AWS).
- Replace the hover tooltip with click to expand, so it works on touchscreens.
- Add more tests beyond the core logic, e.g. checking the parts of the app work together.


## How I used AI
- I used Claude as a tutor throughout. I'm stronger in Python and hadn't used TypeScript, React or automated tests before this.
- It helped with the TypeScript and React syntax and explained each part, often by comparing it to Python.
- I chose the approach after talking through the options, e.g. working out the status on the backend, flagging unknown hormone codes, and using a dropdown and a hover tooltip.
- For the tests, AI explained how Node's test runner works and helped me write them. I made sure I understood what each case checks, and broke one on purpose to see how failures work.
- I went through the code line by line until I could explain it, and broke a test on purpose to see how failures work.
- I fixed the setup errors by reading the error messages and working out the cause.