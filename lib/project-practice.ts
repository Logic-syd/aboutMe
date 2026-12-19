// These case examples load with the project reader, outside the homepage catalog.
export const fingardPayments = {
  title: 'A running total for cash and POS payments',
  text: 'I built a mobile web page showing a running total of the day’s payments. It combined transactions synced automatically from POS terminals with cash payments entered by staff. Staff could also issue refunds and generate reconciliation reports.',
};

export const solarChecks = [
  {
    title: 'Testing layouts before translations arrive',
    text: 'A late German translation broke a layout in iSolarCloud. I built a tool that generates draft translations from existing i18n keys using AI. It opens selected pages in each language to catch clipped labels, layout shifts and rendering errors. I reused it across projects to check right-to-left Arabic layouts and Vietnamese diacritics.',
  },
  {
    title: 'Checking team conventions before code review',
    text: 'I turned our coding conventions into an AI-assisted check that developers could run on their own changes before committing. I helped colleagues set it up so they could catch common issues before opening a merge request.',
  },
];

export const wordweaveNotes = [
  {
    label: 'Daily publishing',
    title: 'Keeping retries within the daily budget',
    text: 'Before each model attempt I save the counters and checkpoints for that Berlin date. A retry inherits the same default limits of 50 attempts and 1.2 million input characters. After moving daily publishing from DeepSeek to OpenAI, I kept provider records separate. Failed runs open or update a GitHub issue by failure category.',
  },
  {
    label: 'Duplicate grading',
    title: 'Preventing duplicate model calls',
    text: 'In the earlier server-backed version of Wordweave, I used Prisma transactions and PostgreSQL transaction-level advisory locks to prevent duplicate grading. My integration test verifies that a concurrent request returns HTTP 409 and a later retry reuses the saved grade. The mock model provider receives exactly one call.',
  },
  {
    label: 'Translation gaps',
    title: 'When HTTP 200 hides a missing translation',
    text: 'A model can return HTTP 200 and still decline to translate part of an article. I wrote Vitest tests to check that translated paragraphs stay in place, untranslated passages retain the original text and a fully refused response never replaces a valid article.',
  },
  {
    label: 'Page reloads',
    title: 'Reloading without submitting twice',
    text: 'I wrote Playwright tests that reload the page while an article is being generated and check that the task resumes without a second submission. I also simulated malformed model responses to verify that readers could still use the previous article.',
  },
  {
    label: 'Keyboard focus',
    title: 'Returning to the word you were reading',
    text: 'I used native HTML dialogs for word cards and added accessible names to the controls. When readers close a card, keyboard focus returns to the word they opened it from, so they can continue reading where they left off.',
  },
];
