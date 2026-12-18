export default function predict(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).json({error:'POST required'})
 if(!req.headers['content-type']?.includes('application/json'))return res.status(415).json({error:'Expected JSON'})
 const text=typeof req.body?.text==='string'?req.body.text.trim():''
 if(text.length<12||text.length>1500||!/[a-z]/i.test(text))return res.status(400).json({error:'Invalid ticket'})
 return res.status(200).json(classify(text))
}
// TriageMint training corpus. Each line is one original synthetic support ticket.
const corpus = {
  Billing: [
    'My credit card was charged twice for one order',
    'Please refund a duplicate payment on my debit card',
    'When will the refund reach my bank account',
    'The invoice shows an incorrect tax amount',
    'Cancel my subscription before the next renewal',
    'My payment failed but money was deducted',
    'I need a receipt for the monthly plan',
    'How do I change my billing address',
    'There is an unknown charge on my bank statement',
    'My coupon discount was not applied at checkout',
    'Please reverse this transaction and return my money',
    'I got billed again after cancelling my subscription',
    'The price on my bill is higher than expected',
    'Our annual plan renewal payment was declined',
    'I want a copy of the paid invoice'
  ],
  Access: [
    'I cannot sign in to my account',
    'The login page rejects my credentials',
    'Help me reset my forgotten password',
    'The verification code never arrived by email',
    'My account is locked after too many login attempts',
    'My password reset link has expired',
    'I lost access to my authenticator app',
    'I am not receiving an OTP to log in',
    'My account is suspended and I cannot log in',
    'An unauthorized person hacked my account',
    'Two factor authentication is blocking my login',
    'Someone changed my password without permission',
    'I get access denied when opening our workspace',
    'The invitation link says I lack permissions',
    'I am locked out and need to recover my account'
  ],
  Shipping: [
    'Where is my order and when will it arrive',
    'My package is late and tracking has not updated',
    'The parcel shows delivered but I never received it',
    'Please change the shipping address on my order',
    'The courier missed the delivery date',
    'My shipment is stuck in transit',
    'The tracking number for my order is missing',
    'I received the wrong item in the box',
    'My delivery arrived damaged and broken',
    'Can you reschedule delivery for tomorrow',
    'My package was sent to the wrong address',
    'I need a return label to ship this item back',
    'Part of my order is missing from the parcel',
    'My order has not shipped after a week',
    'The dispatch is delayed and I need a delivery update'
  ],
  Technical: [
    'The app crashes every time I open it',
    'The website shows a blank screen after loading',
    'I get a server error when uploading a file',
    'The dashboard takes forever to load',
    'The save button is broken and does nothing',
    'My data will not sync across devices',
    'The mobile app keeps freezing after the update',
    'Our API requests fail with error 500',
    'Trying to export the report causes a crash',
    'The site is down for everyone on my team',
    'I found a bug in the search results',
    'The page is stuck on a loading spinner',
    'I cannot upload a document because of a timeout',
    'The app freezes and stops responding on Android',
    'The website is slow and keeps crashing'
  ],
  Feedback: [
    'Could you add dark mode to the app',
    'I would love a new feature for reports',
    'I have a suggestion to improve the interface',
    'Thank you for the excellent customer support',
    'Please consider adding more themes and colours',
    'I love the new design and layout',
    'I wish I could customize the dashboard',
    'This is a feature request for keyboard shortcuts',
    'I want to share feedback about the user experience',
    'The new layout is confusing and hard to use',
    'It would be helpful to add an integration with Slack',
    'Great service and amazing work by your team',
    'Can you introduce more language options',
    'Please bring back the previous design',
    'My suggestion is to support offline mode'
  ]
};

// These are operator playbooks selected by the predicted class, not generated prose.
const playbooks = {
  Billing: 'Verify the invoice or transaction reference and check the payment ledger before promising a refund.',
  Access: 'Verify identity through the recovery flow and check sign-in logs. Never ask for a password or OTP.',
  Shipping: 'Confirm the order reference and compare the latest carrier scan with the fulfilment record.',
  Technical: 'Collect reproduction steps, device details and the exact error. Check for a matching incident.',
  Feedback: 'Record the customer’s goal and share the feedback with the product team without promising a release.'
};

const stop = new Set(('a an and are as at be been but by can cannot could did do does for from get got had has have how i if in is it its me my no not of on or our please so that the there this to up was we were what when will with would you your').split(' '));
function tokens(text) {
  return (text.toLowerCase().match(/[a-z]+|500/g) || []).filter(t => !stop.has(t) && t.length > 1);
}

const vocabulary = new Set();
const classes = Object.entries(corpus).map(([category, examples]) => {
  const counts = new Map();
  const words = examples.flatMap(tokens);
  for (const word of words) {
    vocabulary.add(word);
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  return { category, counts, total: words.length };
});

// Equal class priors, add-one smoothing, log-space multinomial Naive Bayes.
function likelihood(c, word) {
  return Math.log(((c.counts.get(word) || 0) + 1) / (c.total + vocabulary.size));
}

function classify(text) {
  if (typeof text !== 'string' || !text.trim()) throw new TypeError('Enter a customer message.');
  const words = tokens(text).filter(word => vocabulary.has(word));
  if (!words.length) return {
    category: 'Unclear', confidence: 0, terms: [],
    action: 'Request more detail about the issue and route this ticket manually.'
  };
  const ranked = classes.map(c => ({
    c, score: words.reduce((sum, word) => sum + likelihood(c, word), 0)
  })).sort((a, b) => b.score - a.score);
  const winner = ranked[0];
  const confidence = 1 / ranked.reduce((sum, row) => sum + Math.exp(row.score - winner.score), 0);
  // Show words that favour the winning class over the second-best class.
  const terms = [...new Set(words)]
    .filter(word => winner.c.counts.has(word))
    .map(word => ({ word, margin: likelihood(winner.c, word) - likelihood(ranked[1].c, word) }))
    .filter(row => row.margin > 0.01)
    .sort((a, b) => b.margin - a.margin)
    .slice(0, 4).map(row => row.word);
  const category = winner.c.category;
  return { category, confidence, terms, action: playbooks[category] };
}

