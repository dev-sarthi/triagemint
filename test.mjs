import assert from 'node:assert/strict';
import { classify } from './model.js';

// Synthetic smoke tests, separate from training. Not a production accuracy estimate.
const checks = [
  ['Billing', 'My card was charged twice for the same subscription. Can you refund the duplicate payment?'],
  ['Billing', 'The invoice is missing our tax information.'],
  ['Billing', 'Why was money deducted after my payment failed?'],
  ['Access', 'I forgot my password and the reset email is missing.'],
  ['Access', 'I am locked out of the account after login.'],
  ['Access', 'The OTP for verification never arrived.'],
  ['Shipping', 'My package tracking says delivered but the parcel is not here.'],
  ['Shipping', 'The courier has delayed my order again.'],
  ['Shipping', 'My shipment went to the wrong address.'],
  ['Technical', 'I get error 500 trying to upload a PDF.'],
  ['Technical', 'Our dashboard freezes on a blank screen.'],
  ['Technical', 'The app crashes when I click save.'],
  ['Feedback', 'Can you add an option for dark mode?'],
  ['Feedback', 'I love the new layout. Great work!'],
  ['Feedback', 'Feature request: more keyboard shortcuts for reports.']
];
for (const [label, message] of checks) {
  const result = classify(message);
  assert.equal(result.category, label, message);
  assert.ok(result.terms.length && result.action);
  assert.ok(result.confidence > 0 && result.confidence <= 1);
}
assert.equal(classify('xyzzy qwerty').category, 'Unclear');
assert.throws(() => classify('  '), TypeError);
assert.throws(() => classify(null), TypeError);
console.log(checks.length + ' routing examples and 3 edge cases passed');
