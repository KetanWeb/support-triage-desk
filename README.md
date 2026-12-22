# Support Triage Desk

![Support Triage Desk operations console](support-triage-desk.jpg)

A responsive customer-support research prototype that demonstrates **actual local supervised text classification**. Open `index.html` in a modern browser. No install, server, API key, external libraries, or network calls are required.

## What it does
- Six clickable samples (five categories and one low-information request) plus custom ticket text.
- Trains a multinomial Naive Bayes classifier in the browser from 50 included labeled synthetic examples (ten per category).
- Normalizes text, removes stop words, accumulates word frequencies, applies Laplace smoothing and computes log likelihoods. A softmax-like normalization displays relative class scores; **these are not calibrated probabilities**.
- Shows category rankings, vocabulary coverage and distinguishing terms, and suggests an operational next step.
- Abstains on sparse known-word evidence, low coverage, low score or narrow margin. No messages or external changes occur.
- Exports the current result as a text report.

## Files and tests
`index.html` is the standalone app; `model.js` and `app.js` are the editable sources, and `template.html` is the layout template.

Run `node test.js` to check expected categories on five independent phrased tickets, score normalization, low-information abstention, and leave-one-out accuracy on this synthetic dataset. A lightweight DOM harness checks UI buttons, editing/reset and export. Run `node ui-test.js`. These tests are not evidence of generalization to real support traffic.

## Limits
The small dataset is synthetic, the model is not an LLM, and the scores can be overconfident. Multilingual, out-of-domain and mixed requests need human review. A production implementation would need an independently labeled test set, calibrated thresholds, monitoring, security, privacy and integration approval.

Created as an AI-assisted portfolio project with human review.

## Live technical issue lookup

The dashboard now includes optional, user-initiated search of public GitHub issues via the unauthenticated REST API. Query keywords (not ticket text) are sent only on search; avoid private support/customer information. Results show the source issue, update date, open/closed state and comment count. The classifier itself still operates entirely locally; the search is separate and subject to GitHub's network availability and public rate limits. There is no connected customer ticket system, automatic response or language model. Run `node lookup-test.js` for request construction, response filtering and error handling tests.
