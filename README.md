# TriageMint

[Try the dashboard](https://www.parthsarthi.tech/triagemint/) · [Portfolio](https://www.parthsarthi.tech/#projects) · [Recording guide](Presentation.md) · [Viva](Viva.md)

## Product overview and problem

An online store can receive a refund request, a password issue and a lost shipment within minutes. TriageMint helps a human reviewer decide which queue each ticket belongs to. Paste a fictional English message, inspect the prediction, then resolve or reopen the ticket. No message is sent to the customer.

## Startup inspiration and verified funding

[YC company profile](https://www.ycombinator.com/companies/telli) · [telli announcement](https://telli.com/articles/telli-raises-seed-round-to-build-ai-customer-operations) · [Tech.eu, 23 July 2026](https://tech.eu/2026/07/23/telli-secures-15m-seed-to-automate-customer-facing-operations)

Berlin-based telli announced a **$15 million seed round led by redalpine on 23 July 2026**. It automates customer operations across channels such as phone, messaging and email. This date falls within the six months preceding 18 December 2026.

### Target audience and business model

telli sells to businesses serving consumers. Its [pricing](https://www.telli.com/pricing) describes contract commitments with negotiated per-minute and per-message rates. TriageMint is an independent academic project for small support teams and students.

## Originality and features

TriageMint narrows the problem to explainable ticket routing. I wrote the classifier, examples and dashboard independently. The model ranks five categories, surfaces up to four supporting words and selects a human-written next step. Reviewers can search, filter, resolve, reopen and delete records. Empty states, busy controls and validation help prevent mistakes.

## Screenshots

![Server prediction on the public website](screenshots/live.jpg)

[Mobile dashboard at 390 pixels](screenshots/mobile.jpg) · [Local SQLite edition](screenshots/desktop.jpg)

## Technology stack and open source

HTML, CSS, JavaScript, browser Fetch, IndexedDB and [Node.js](https://github.com/nodejs/node) ([MIT, with third-party notices](https://github.com/nodejs/node/blob/main/LICENSE)). The local API uses built-in node:sqlite and [SQLite](https://sqlite.org/copyright.html) (public domain). No dependency installation or paid service is needed for local use.

## System architecture and database implementation

| Edition | Prediction | Persistence |
| --- | --- | --- |
| Hosted | POST /api/triagemint runs the model in a Node function. A labeled local fallback runs the same model if unavailable. | The scoped service worker or its first-load handler uses the tickets object store in IndexedDB. Clearing site data removes the queue. |
| Local | server.js serves index.html and forwards requests to api.js | SQLite schema in drizzle/. A random HttpOnly cookie scopes queries by owner for 30 days. Losing the cookie loses access. |

Local routes support GET and POST /api/tickets and PATCH and DELETE /api/tickets/:id. PATCH toggles resolution. Stored fields include ID, text, timestamp, resolution and the prediction. Local SQL uses parameter binding. Use synthetic tickets only. Anyone sharing the same browser profile can access its records.

## AI implementation

model.js trains multinomial Naive Bayes at startup using 75 original synthetic messages evenly split across Billing, Access, Shipping, Technical and Feedback. After tokenization and stopword removal, each class receives the sum of log probabilities of known words with add-one smoothing and equal priors. The best score is normalized against all five classes. Evidence compares the winner with the runner-up. No recognized terms yields Unclear. A score is not measured accuracy. No prompts, external LLM or secret keys are involved.

## Local installation and environment variables

Use Node.js 24. From the repository root run:

~~~sh
npm test
npm start
~~~

Open http://127.0.0.1:3118/ and choose **Try example** then **Analyze ticket**. Expect Billing. The database is initialized automatically. Optional shell variables are PORT (3118), HOST (127.0.0.1) and DATABASE_PATH (tickets.sqlite). To load a custom file, run node --env-file=.env server.js. Keep .env and databases out of Git.

## Deployment

The live edition lives at https://www.parthsarthi.tech/triagemint/ in [My-Portfolio](https://github.com/dev-sarthi/My-Portfolio). Copy hosted/public/triagemint into a Vite project's public directory and hosted/api/triagemint.js into its root api directory. Use an ES module package on Vercel with Node, build the frontend normally and retain the /triagemint/ path. No environment variables are required. After changing training examples, synchronize the hosted model and API copy. The optional npm run build emits a separate Worker module for a D1 binding named DB with both SQL migrations applied.

## Testing and future scope

npm test runs 15 synthetic classification cases, three edge cases and an HTTP lifecycle test including restart persistence and isolation. These checks do not establish real-world accuracy. Next steps include reviewed multilingual training data, class-level evaluation, confidence calibration, authenticated queues, retention controls and rate limiting.

## Developer

[Parth Sarthi](https://github.com/dev-sarthi) · B.Tech CSE (AI/ML), Hi-Tech Institute of Engineering & Technology, Ghaziabad. Individual Assignment 8. MIT license.
