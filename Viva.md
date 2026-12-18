# TriageMint | 15 viva questions and answers

1. **What problem does TriageMint solve?**  
   It helps a support agent sort written requests into Billing, Access, Shipping, Technical or Feedback. The agent reviews evidence, checks the next step and manages the ticket.

2. **Why did you choose telli, and what is original here?**  
   [telli announced a $15 million seed round](https://telli.com/articles/telli-raises-seed-round-to-build-ai-customer-operations) on [23 July 2026](https://tech.eu/2026/07/23/telli-secures-15m-seed-to-automate-customer-facing-operations). Its agents automate customer interactions across channels. I built a text classifier with visible evidence and a queue for human review.

3. **Why this stack?**  
   A single dashboard needs little client state. HTML, CSS and JavaScript keep it small. Node runs JavaScript on the server with built-in SQLite, so there is no separate database server to administer.

4. **How does the frontend communicate with the backend?**  
   The live app posts JSON to /api/triagemint and stores results in IndexedDB through a scoped service worker or first-load handler. In the local Node edition, browser fetch requests use the same origin. POST /api/tickets sends JSON containing text. GET /api/tickets loads the queue. PATCH /api/tickets/:id toggles resolution and DELETE at the same path removes a ticket.

5. **How do you validate the input?**  
   A ticket needs 12 to 1,500 characters after trimming and at least one English letter. The server must enforce the bounds because a caller can bypass the interface. A valid message with no recognized words is a separate case that receives Unclear.

6. **What makes this machine learning?**  
   The model learns word frequencies from 75 labeled synthetic examples, 15 per class, when model.js loads. New messages are scored using those learned distributions. Saving a ticket does not retrain the model.

7. **How do you construct the prompt?**  
   No prompt is needed. The classifier lowercases the text, extracts tokens, removes common words and ignores unknown tokens. The predicted class selects a written action guide. The model makes the routing prediction, while the action wording is fixed.

8. **How does multinomial Naive Bayes work?**  
   It treats word occurrences as conditionally independent given a class. All classes start equally likely. For each class, I sum the log probabilities of the known words and select the highest score. Repeated words count multiple times.

9. **Why add one to the word counts?**  
   A known word might never occur in one class. To avoid a probability of zero I use (word count in class + 1) / (total tokens in class + vocabulary size). This is Laplace smoothing.

10. **What does confidence mean?**  
    The classifier exponentiates the class log scores after subtracting the best score and divides the winner’s value by the sum. A 99% display is a model estimate. Accuracy requires testing against independently labeled data.

11. **How are the evidence terms selected?**  
    I compare each known word’s log probability under the winner and the runner-up. Up to four distinct terms with positive support above the threshold are shown. They explain that comparison, not every possible interpretation of the sentence.

12. **How does persistence work?**  
    The public demo uses IndexedDB keyed by ticket ID. In the local edition SQLite stores the ID, owner, original text, resolution flag and timestamp. A JSON column called prediction holds the category, confidence, evidence terms and action. A reload fetches stored records. A 30-day HttpOnly cookie identifies the browser’s queue. Losing it can make earlier records inaccessible.

13. **Where are API keys and how are tickets isolated?**  
    The classifier needs no external key. The backend accesses SQLite on disk or D1 through a server-side binding and scopes operations by the random browser identifier. HttpOnly prevents page JavaScript from reading the cookie. Shared browser profiles share the queue, so it is unsuitable for sensitive production cases.

14. **How does deployment work?**  
    Vercel serves the public frontend and a Node prediction function. A local model fallback is labeled in the UI. In the local edition Node serves both the page and API and initializes SQLite on startup. The optional Worker build needs a D1 binding and initialized tables. To verify a release I create a sample, reload, change its status and delete it on the deployed URL.

15. **What fails and how would you improve it?**  
    The small English vocabulary misses paraphrases, negation and mixed issues. I would collect consented, reviewed data, hold back an independent test set and compare precision and recall by class. I would add manual corrections, calibrated uncertainty thresholds and team accounts.

## Two examples to rehearse

| Input | Local classifier output | Evidence |
| --- | --- | --- |
| I was charged twice for my subscription and need a refund for the duplicate payment. | Billing, about 98.7% | payment, subscription, refund, charged |
| I forgot my password and the reset link has expired. I cannot log in. | Access, about 98.1% | password, reset, link, log |

These are example predictions from the model, not measured accuracy or a public deployment test.



