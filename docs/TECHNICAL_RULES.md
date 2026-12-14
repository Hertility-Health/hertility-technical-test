# Technical rules

## Evaluating a result

Each row represents one test set, identified by `id`. Multiple rows can share a `userId`. The API reads the [supplied sample](../backend/src/data/results.json) and applies [evaluateResult](../backend/src/services/evaluateResult.ts) to each row in order, leaving the input unchanged.

The eight [reference ranges](../backend/src/constants/hormoneRanges.ts) come from the [challenge](../README.md#the-challenge). The evaluator checks only the hormones measured in that set. Both limits are inclusive. A value below the minimum produces a `LOW` finding and one above the maximum produces a `HIGH` finding. The evaluator collects every finding in measurement order.

| Input for one set | API result | Dashboard |
| --- | --- | --- |
| All measured values within limits | `valid`, `IN RANGE` | Shows a normal status |
| One or more values outside limits | `valid`, `NOT IN RANGE` | Expanding the row shows all findings |
| No measurements | `invalid`, error message | Shows a data error under All users |
| Any unknown code | `invalid`, error naming the unknown codes | Keeps the error and any findings from known measurements together |

The sample supplies finite numeric values in the expected units. The server assumes that format and performs no unit conversions. The ranges are specific to this exercise.

## API contract

`GET /results` returns a JSON array. Each row retains `id`, `userId` and `hormoneResults`. Each finding in `outOfRangeResults` carries `code`, `value`, `units`, `min`, `max` and `direction`. The [shared TypeScript declarations](../shared/results.d.ts) use `kind` to distinguish valid and invalid rows.

- A `valid` row has a `status` and no `error`. Its findings array is empty exactly when the status is `IN RANGE`.
- An `invalid` row has an `error` and no `status`. Other rows are evaluated independently.

An empty response array displays an empty state. If the request fails or the [response guard](../frontend/src/isResult.ts) rejects a malformed payload, the dashboard offers **Retry**. The guard checks the fields used for rendering and the relationship between status and findings. The server owns the range calculations.

## Interaction and verification

The summary and dropdown share a single status filter. Both status-specific views exclude invalid rows. User ID search uses a trimmed substring and combines with the filter locally. Counts in the summary describe the full dataset. The visible count reflects both controls.

Clicking a row toggles findings for that result. The arrow button also supports keyboard operation. **Details** opens all loaded sets for that user, including sets hidden by the filters. It leaves the expanded row unchanged.

The results panel uses the available viewport height and scrolls internally. Filtering changes the row count while keeping the panel dimensions stable. The header can grow to fit its controls on wide, short screens. The navigation text opens the Hertility website in a new tab. All decoration is drawn locally with CSS.

The [rule tests](../backend/test/evaluateResult.test.cjs) use independent boundary examples for all eight codes, including FT4, which is absent from the sample. The [HTTP test](../backend/test/results.api.test.cjs) checks the original records, order and findings. [Browser tests](../frontend/tests/results.spec.ts) exercise the real API for the main flows and use simulated responses for failures and incomplete data.
