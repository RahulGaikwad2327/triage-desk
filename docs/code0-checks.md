# Code0 development evidence checklist

**Pending.** Do not replace this with claimed results until the checks actually run in CodeZero on the Triage Desk repository. The standalone Copilot chat is not CodeZero evidence.

1. **Check architecture before a change.** Add only this repository in CodeZero and record its indexing state. In Graph → Files, select `server/app.js` and trace imports to `server/issues.js` and `server/model.js`. Compare edges with source imports. Record which files you needed for an issue workflow change and keep a screenshot.
2. **Trace validation while reviewing the API.** In Functions, inspect the issue-route group if detected. Compare displayed methods and paths with `app.use('/api/issues', issues)` and the route definitions. Run `npm test` and record whether the 400 invalid-body test verifies the behavior. Do not claim a route was detected if the UI did not show it.
3. **Review changes before publishing.** In CodeZero Git Tree, inspect the implementation commit. Compare its file list with `git show --stat HEAD` and use `git status --short` to verify the worktree. Check that `.env` is absent. Record whether the commit is ready to publish.

For each activity save: date, CodeZero version, feature used, what it showed, what you verified independently, and a concrete outcome. Afterward, summarize the three observed outcomes in the README. If chat connects, an optional fourth activity is to ask it to identify which files handle field-level validation, then verify the answer against the code and HTTP tests.
