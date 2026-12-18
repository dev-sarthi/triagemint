# TriageMint | Recording guide

**YouTube title**  
TriageMint – AI Support Ticket Classification with Node.js & IndexedDB | Parth Sarthi

**YouTube description**

I built TriageMint for Assignment 8 at Hi-Tech Institute of Engineering & Technology, Ghaziabad. In this demo I classify a duplicate payment complaint, inspect the evidence behind the prediction and manage the ticket through resolution. I explain the multinomial Naive Bayes model, the Node.js API and how IndexedDB saves each browser’s queue.

Inspiration came from telli’s work in customer operations. This independent student project focuses on human review. It uses a small original training set and makes no external AI calls.

Demo https://www.parthsarthi.tech/triagemint/  
Source https://github.com/dev-sarthi/triagemint  
Research — https://telli.com/articles/telli-raises-seed-round-to-build-ai-customer-operations  
Developer — https://github.com/dev-sarthi  
Portfolio — https://www.parthsarthi.tech/

**Before recording**  
Open the dashboard, the [funding announcement](https://telli.com/articles/telli-raises-seed-round-to-build-ai-customer-operations), [dated coverage](https://tech.eu/2026/07/23/telli-secures-15m-seed-to-automate-customer-facing-operations), [pricing](https://www.telli.com/pricing), model code and schema in separate tabs. Use one browser profile. Hide personal data, credentials and notifications. Practice with sample data. If a label or prediction differs, describe what you see. Upload as unlisted and check playback before sharing.

## Script and screen sequence

Read the paragraphs aloud. Italics are screen directions. Allow time for interactions and page changes.

### 0:00–0:30 | Introduction

*Show Overview and keep the ticket input visible.*

Hello, I’m Parth Sarthi, a B.Tech student in Computer Science and Engineering with a specialization in AI and Machine Learning at Hi-Tech Institute of Engineering and Technology, Ghaziabad. For Assignment Eight, I built TriageMint, a tool that helps a support agent decide where a customer message belongs. I’ll show you what the model predicts, how to inspect the evidence and what happens after an agent resolves a ticket.

### 0:30–1:15 | Problem

*Point to the input and queue. Leave the input empty.*

Imagine running support for a small online store. You open your inbox and see a customer who has paid twice, another who cannot sign in and someone asking about a delayed parcel. Each person needs help from a different team. Before anyone can investigate, a support agent has to read each message and decide who should handle it.

A wrong decision can send a customer from one department to another. My goal was to make that first decision quicker while leaving the agent in control. I also wanted the agent to see why a category appeared and have a way to come back to unfinished work.

### 1:15–2:00 | Startup research

*Show the date in Tech.eu, the amount on telli’s site and the pricing page.*

My inspiration was telli, a Berlin startup backed by Y Combinator. On July twenty-third, twenty twenty-six, telli announced a fifteen-million-dollar seed round led by redalpine. That announcement falls inside the assignment’s six-month window. The figure refers to this particular round.

Telli builds AI agents for businesses that deal directly with consumers. These agents can handle customer interactions across channels including calls, email and WhatsApp. Its pricing page describes annual commitments with rates based on usage, such as call minutes and messages. I focused on one problem these businesses encounter every day, deciding how to handle an incoming request.

### 2:00–2:30 | Originality

*Return to the dashboard.*

I designed a smaller workflow for a person reviewing written messages. TriageMint predicts one of five categories, surfaces words that influenced the prediction and suggests a next step. The agent can review the original wording before acting. The application cannot issue a refund, send an email or change a customer’s account. This makes it possible to demonstrate the entire workflow with fictional messages and no access to a company’s systems.

### 2:30–4:30 | Live demo

*2:30 — Choose Try example. Read the message, then select Analyze ticket.*

Here is a typical billing issue. “I was charged twice for my subscription and need a refund for the duplicate payment.” I’ll analyze it now. The app requests a prediction and saves the result in this browser.

*2:50 — Show Triage result. Point to the actual category, score, terms and action.*

The expected category here is Billing. Look at the evidence terms and compare them with the original sentence. Words about a charge and a refund tell us more than a common word like “for.” The score tells us how strongly this particular model favors its prediction. It cannot tell us whether the customer is actually owed money. The suggested action comes from guidance written for the selected category.

*3:20 — Replace the input with the next message and analyze again. Expect Access.*

I’ll change the issue completely. “I forgot my password and the reset link has expired. I cannot log in.” This time I expect Access. Let’s compare what the model picked out with the evidence from the first example.

*3:45 — Find the first ticket in the queue, mark it resolved, filter by Resolved and refresh.*

I’m going to treat the payment case as resolved for this demo. Watch the queue change. When I refresh the page, I can retrieve the ticket and its saved status. The same browser identifies my queue on the next request.

*4:10 — Search for “duplicate” under All, reopen the first case, clear search and delete only the second demo case.*

If the customer follows up, I can search for the original message and reopen it. I can also remove a test entry. These controls let me manage the queue without submitting the same request for analysis again.

### 4:30–5:15 | AI and technology

*Show the labeled training examples, then the classification function.*

I used HTML, CSS and JavaScript for the interface and Node.js for the backend. The AI component is a supervised learning model called multinomial Naive Bayes. I supplied labeled examples of Billing, Access, Shipping, Technical and Feedback messages. The training step counts words within each category.

When a message arrives, the classifier uses the learned word frequencies to compare the five categories. It adds logarithms to avoid multiplying many tiny numbers. There’s no prompt or external language model. This is a classification task with a fixed set of answers, so I can run the model on the server without an AI API key.

### 5:15–5:45 | Storage and architecture

*Show hosted/public/triagemint/sw.js and hosted/api/triagemint.js.*

The public demo sends the message to a Node API for classification. The browser stores the result in an IndexedDB object store called tickets. Each ticket has a unique identifier. If the API is unreachable, the same model runs locally and the result identifies the fallback. Clearing site data removes the queue. The separate local server edition uses SQLite instead.

### 5:45–6:15 | Conclusion

*Return to the queue and finish on the product name.*

The biggest limitation is the small training set. A message that mentions both a payment and a login problem can be difficult to classify. Next, I would add a correction button, collect reviewed examples and measure errors on messages the model has never seen. For a support team, I’d also add individual accounts and shared queues. That concludes my demonstration of TriageMint. Thank you for watching.


