# AI collaboration

I used OpenAI Codex for planning, implementation, test design, documentation and review. I chose the architecture, agreed the edge cases and interaction design, and approved the main implementation and testing decisions. Codex wrote and revised code and tests, ran local checks and reported the results. Separate AI reviewers examined the frontend and backend changes.

## Constraints used during development

- Work in a local copy. Keep the supplied sample intact and use the challenge as the source of truth for thresholds.
- Discuss changes to user-visible behaviour, API shape, dependencies and testing scope before implementation. Keep routine code and styling decisions within the agreed scope.
- Keep the rules in the API and use shared TypeScript declarations. Keep search, filtering and presentation in the browser.
- Check important behaviour with reproducible examples. Compare expected values with the brief independently of the implementation. Distinguish static review from tests that actually ran.
- Review findings before applying fixes. Verify affected flows again after changes.
- Keep private discussion, personal paths, credentials and generated files out of the submission. Require separate approval for publication or external delivery.

Review identified a Windows startup issue and a malformed response that could break the details dialog. The fixes use a single watch command and a response guard.

For the final handoff, I chose to replace the website artwork with a text link and CSS decoration. Codex made the changes, checked the files included in the build and ran the tests from a clean copy. The [verification instructions](../README.md#verify-the-submission) explain how to repeat the checks locally.
