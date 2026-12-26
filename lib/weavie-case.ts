// Pin evidence to the release and the edition shown in the reader.
const source = 'https://github.com/Logic-syd/wordweave/blob/029e53574c2b6c58893c6faa7cf6b1ebebcad9fa/';
const content = 'https://github.com/Logic-syd/wordweave/blob/1387dde71ae5de71c983b82bb7665607cc87fe39/';
export const edition = content + 'editions/2026-12-25.json';
export const extensionImages = source + 'extension/store/chrome/images/provenance.json';

export const extensionViews = [
  {
    label: 'On the page',
    image: '/images/weavie-extension-reading.png',
    alt: 'A Chinese translation with English expressions such as “cognitive load” and “trade-offs” left in context.',
    caption: 'English to Chinese in the original page layout.',
    title: 'Translate as you scroll',
    body: 'I built a Manifest V3 extension that translates English into Simplified Chinese and German into Chinese or English. It processes nearby paragraphs as you scroll. You can also translate a selection or finish the page in one go.',
    detail: 'Readers can retry a failed batch without losing completed paragraphs. Restoring the original pauses translation. They can resume from there.',
    link: 'Reading controls',
    url: source + 'extension/README.md#english',
  },
  {
    label: 'Word card',
    image: '/images/weavie-extension-word-card.png',
    alt: 'The card for “cognitive load” shows the original sentence, pronunciation control and save button.',
    caption: 'A word card opens beside the passage.',
    title: 'Keep the sentence with the word',
    body: 'Click an expression to see its meaning, hear it and save the original sentence. I built a local notebook with search, language filters and JSON export. Before importing a backup, readers can see new, duplicate and invalid entries.',
    detail: 'I deduplicate entries by language, base form, part of speech and meaning. Different senses stay separate. Clearing translations leaves the 4 MiB notebook intact.',
    link: 'Storage and import rules',
    url: source + 'docs/extension-notebook.md',
  },
  {
    label: 'Settings',
    image: '/images/weavie-extension-controls.png',
    alt: 'The extension popup with language, translation service, retention density and selected paragraph controls.',
    caption: 'The popup sets the language pair and how much source text stays visible.',
    title: 'When to keep a word in the original',
    body: 'The three settings aim for one expression per 35, 20 or 12 source words. I check the match against its sentence and skip unreliable substitutions, even if that leaves fewer expressions on the page.',
    detail: 'I preserve German compounds and check separable verbs. In “Der Zug fällt heute aus”, I skip “ausfallen” because the two parts of the verb appear apart in the sentence.',
    link: 'German matching rules',
    url: source + 'docs/extension-german.md',
  },
];

export const publishingStages = [
  {
    label: 'Select',
    summary: '16 scheduled · 4 in reserve',
    title: 'A week of reading, plus a spare day',
    body: 'Every Wednesday my worker checks attribution, CC BY 4.0 licensing, length and duplicates. A model reads excerpts and returns the IDs it recommends. I schedule eight pairs, each with one technical and one general-interest article. Four additional articles stay in reserve for manual review.',
    detail: 'I freeze the source, credit and checksum for each date. Retries reuse the same text, even after midnight.',
    link: 'Scheduled sources and credits',
    url: content + 'sources/2026-12-25.json',
  },
  {
    label: 'Translate',
    summary: 'Luna · 3 reading levels',
    title: 'Translate once, then edit three ways',
    body: 'At 23:00 in Berlin, GitHub Actions starts my TypeScript worker. I divide the article into chunks and assign sentence and vocabulary IDs locally. Luna edits a shared translation into three versions with matching paragraphs.',
    detail: 'Each higher level must retain at least 30% more English words across the article. Code, links and paragraph order must survive every edit.',
    link: 'Three published versions',
    url: edition,
  },
  {
    label: 'Review',
    summary: 'Terra · Zod validation',
    title: 'Only the reviewed text can ship',
    body: 'In a separate model call, Terra compares all three versions with the source. I require at least 4/5 each for fidelity, naturalness and learning value, with no blocking issues. Zod and local checks validate the structure, references and word counts.',
    detail: 'I allow two repair rounds, each with a fresh review. An optional weekly Astra check samples up to 24 passages for future edits. It has a separate $5 monthly cap and cannot change live articles.',
    link: 'Review rules and budgets',
    url: source + 'docs/daily-publishing.md',
  },
  {
    label: 'Publish',
    summary: 'SHA-256 before caching',
    title: 'Publish each article independently',
    body: 'I append approved articles to the daily-content branch. The Next.js reader verifies the SHA-256 digest before caching the edition in IndexedDB. New editions need no site rebuild, and daily reading needs no API key.',
    detail: 'If only one article is ready, it stays readable. The job reports an incomplete edition, the reader checks for updates, and the 23:30 and 05:17 runs can resume the missing article.',
    link: 'Reader integrity checks',
    url: source + 'src/lib/daily-feed.ts',
  },
];

// Reader-facing summaries link to reproducible tests or the dated production record.
export const engineeringTopics = [
  {
    id: 'frontend', more: 'testing',
    title: 'Retranslating only what changed',
    teaser: 'I changed one link in a 64-paragraph browser test. The extension kept 63 translations and waited for my approval to send the edited paragraph.',
    question: 'What if the page changes after translation?',
    answer: 'A page can reuse a DOM node for different text. I check the source snapshot before inserting a translation. A MutationObserver then removes stale results when the text or link target changes.',
    proof: 'Chromium regression test · 64 paragraphs · Simulated responses',
    rows: [
      ['CSS class changed', 'All translations stayed in place.'],
      ['Link target changed', '63 remained. No text was sent automatically.'],
      ['Reader confirmed', 'Only the edited paragraph was sent.'],
    ],
    evidence: [
      { label: 'Browser test', href: source + 'extension/tests/x-inline-updates.mjs#L13-L117' },
      { label: 'DOM handling', href: source + 'extension/src/render.ts#L228-L337' },
    ],
  },
  {
    id: 'recovery', more: 'timeline',
    title: 'The first article stayed online',
    teaser: 'An AI publishing job stopped mid-edition. I resumed from a saved translation and published the missing article.',
    question: 'How did I recover a partial edition?',
    answer: 'Adding a chunk prefix made a vocabulary ID too long. My first fix handled new IDs, but a saved translation still referred to the old ones. I remapped those references on resume and kept the original request budget.',
    proof: '16 Dec 2026 · Production run · GPT-4.1',
    rows: [
      ['Before recovery', 'One article published. The job stopped at 20 model calls, including failures.'],
      ['7 more calls', 'Three edits, one review, two repairs and a final review.'],
      ['27 calls in total', 'Both articles available. The first article and its publication time stayed unchanged.'],
    ],
    evidence: [
      { label: 'Incident', href: 'https://github.com/Logic-syd/wordweave/issues/1' },
      { label: 'Code change', href: 'https://github.com/Logic-syd/wordweave/commit/cdbedc43d6c139e9d8e2db3c04a5fc84d031ccb3' },
      { label: 'Run log', href: 'https://github.com/Logic-syd/wordweave/actions/runs/49809898828' },
    ],
  },
  {
    id: 'workflow', more: 'stages',
    question: 'How do I validate three versions of one article?',
    answer: 'I give each paragraph a stable ID and protect links and code. My TypeScript worker adapts one translation of a licensed article into three versions. A separate model call reviews the exact text readers will see.',
    proof: 'Daily publication · Licensed articles',
    rows: [
      ['Structure', 'Zod and local checks verify the paragraphs and protected content.'],
      ['Levels', 'Each higher level must retain at least 30% more English words across the article.'],
      ['Review', 'All three scores must reach 4/5. Each repair needs a new review, with at most two rounds.'],
    ],
    evidence: [
      { label: 'Release checks', href: source + 'docs/daily-publishing.md' },
      { label: 'Published versions', href: edition },
    ],
  },
] as const;

export const productCaptions = {
  extension: [
    { title: 'Read on the original page',
      description: 'My Manifest V3 extension translates nearby paragraphs as you scroll. It works with English and German pages. Readers can switch back to the original without losing completed translations.' },
    { title: 'Save the sentence with the word',
      description: 'A word card opens next to the phrase. Readers can hear it, check the meaning and save the sentence in a searchable local notebook.' },
    { title: 'Choose how much to keep',
      description: 'Readers choose the language pair and how often the extension keeps phrases in the original language. A translation can also start from a selection.' },
  ],
  screens: [
    { title: 'One article, three reading levels',
      description: 'I built the daily reader with Next.js. The three versions share paragraph IDs, so each translated passage can be compared with its original. No API key is needed for daily reading.' },
    { title: 'Practise listening',
      description: 'Readers can import an audio file, make notes and compare their dictation with a transcript. IndexedDB keeps imported audio on the device.' },
    { title: 'Repeat a sentence',
      description: 'I split a passage into lines that readers can replay, record and compare with their own voice.' },
  ],
  mobile: [
    { title: 'Look up a phrase without losing your place',
      description: 'Closing the word card returns focus to the phrase in the passage. Reading, listening and speaking use the same local vocabulary list in the web app.' },
    { title: 'Practise on a phone',
      description: 'Readers can replay a single sentence and record themselves. The web app stores progress in the current browser.' },
  ],
};
