/**
 * Generic client-side keyword search. No site-specific data.
 */
import { generateEventSlug } from './eventSlug.js';
import { cleanText } from './cleanText.js';

// Words that say nothing about what to find. A query with only these lists everything, or everything in the time it names.
// ponytail: "in", "or", "me", "hi" and "ok" are read as words, not as state codes.
const FILLER = new Set(('a an and any all are as at be by can coming do find for from get give go have hi how i if in is it list me my ' +
  'near of ok on or please so tell thanks the there these this to up us we what what\'s when where which with you your ' +
  'event events upcoming meet meets show shows item items project projects product products buy search happening ' +
  'today tonight tomorrow week weekend month next').split(' '));

const plain = (s) => String(s || '').toLowerCase().replace(/’/g, "'");   // phones type curly apostrophes

// One-letter words are dropped.
function searchWords(query) {
  return plain(query).split(/[\s,.;:!?()"]+/).filter(w => w.length > 1 && !FILLER.has(w));
}

/** 10 per word found. Two-letter words (SC, NC) must match a whole word: "sc" is also inside "discovery". */
function scoreText(raw, words) {
  const text = plain(raw);
  const whole = new Set(text.split(/[^\p{L}\p{N}]+/u));
  return words.filter(w => (w.length === 2 ? whole.has(w) : text.includes(w))).length * 10;
}

const dayKey = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
// The day as written, with or without a time after it: '2026-12-31', '2026-12-31T19:00'. '' for "recurring" or no date.
const eventDay = (value) => (String(value || '').match(/^\d{4}-\d{2}-\d{2}/) || [''])[0];

/** The words of a text with one space around each, so one phrase can be looked for inside another. */
const phrase = (s) => ` ${plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')} `;

/** How well the query names this event: 2 for its exact title, 1 for part of it or a longer query around it (not on general words alone), else 0. */
function namesEvent(query, title) {
  const q = phrase(cleanText(query)), t = phrase(cleanText(title));
  if (!q.trim() || !t.trim()) return 0;
  if (q === t) return 2;
  return (t.includes(q) && searchWords(query).length > 0) || (q.includes(t) && searchWords(t).length > 0) ? 1 : 0;
}

/**
 * The first and last day a query asks about, as 'YYYY-MM-DD', or null when it names no time. Weeks end on Sunday.
 * "weekend" is a time as "this weekend" or "the weekend", or with no other search word: "race weekend" is not.
 */
export function eventWindow(query, now = new Date()) {
  const q = plain(query);
  const day = (n) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
  const toSunday = (7 - now.getDay()) % 7;
  if (/\b(today|tonight)\b/.test(q)) return [day(0), day(0)];
  if (/\btomorrow\b/.test(q)) return [day(1), day(1)];
  if (/\bnext\s+weekend\b/.test(q)) return [day(toSunday + 6), day(toSunday + 7)];
  if (/\b(this|the)\s+(coming\s+)?weekend\b/.test(q) || (/\bweekend\b/.test(q) && !searchWords(q).length)) return [day(Math.max(0, toSunday - 1)), day(toSunday)];
  if (/\bthis\s+week\b/.test(q)) return [day(0), day(toSunday)];
  if (/\bnext\s+week\b/.test(q)) return [day(toSunday + 1), day(toSunday + 7)];
  const month = /\b(this|next)\s+month\b/.exec(q);
  if (!month) return null;
  const add = month[1] === 'next' ? 1 : 0;
  return [add ? dayKey(new Date(now.getFullYear(), now.getMonth() + 1, 1)) : day(0), dayKey(new Date(now.getFullYear(), now.getMonth() + add + 1, 0))];
}

function deduplicateEvents(events) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const seen = new Map();
  for (const e of events) {
    const key = generateEventSlug(e.title || '') + '|' + (e.city || '');
    if (!seen.has(key)) seen.set(key, e);
  }
  return Array.from(seen.values());
}

function isListAllEventsQuery(query) {
  const q = String(query || '').toLowerCase().trim().replace(/\s*(please|thanks|thx)\.?$/i, '').trim();
  return /^(list|show|get|give me|what are)\s+(all\s+)?(the\s+)?(upcoming\s+)?events?$/i.test(q)
    || /^(all|upcoming)\s+events?$/i.test(q)
    || q === 'events'
    || /^(show|list)\s+(me\s+)?(all\s+)?(the\s+)?events?$/i.test(q)
    || /^list\s+all\s+events?$/i.test(q);
}

/**
 * @param {string} query
 * @param {string[]} aboutPhrases - e.g. ['about us', 'what is this site']
 * @returns {boolean}
 */
export function isAboutQuery(query, aboutPhrases = ['about us', 'what is this site', 'what is this website']) {
  const q = String(query || '').toLowerCase().trim();
  return aboutPhrases.some(p => q.includes(p.toLowerCase()));
}

/**
 * @param {Object} opts
 * @param {string} opts.context - Any string. 'events' uses event-specific search; others use generic item search.
 * @param {string} opts.query
 * @param {Array} opts.data
 * @param {() => string} [opts.getAboutResponse] - Called when about intent detected
 * @param {string[]} [opts.aboutPhrases]
 * @param {(count: number, query: string) => string} [opts.eventsResponseTemplate]
 * @param {(count: number) => string} [opts.showcaseResponseTemplate]
 */
export function getClientFallbackResponse(opts) {
  const {
    context,
    query,
    data,
    getAboutResponse,
    aboutPhrases = ['about us', 'what is this site', 'what is this website'],
    eventsResponseTemplate = (count) => (count ? `Here are ${count} event(s) matching your search.` : "I couldn't find any events matching your search."),
    showcaseResponseTemplate = (count) => (count ? `I found ${count} match(es).` : "I couldn't find any matches."),
  } = opts;

  if (isAboutQuery(query, aboutPhrases) && getAboutResponse) {
    return { text: getAboutResponse(), results: [] };
  }
  if (!data || !Array.isArray(data)) {
    return {
      text: context === 'events' ? "I couldn't find any events." : "I couldn't find any matches.",
      results: [],
    };
  }
  const listAllLimit = context === 'events' && isListAllEventsQuery(query) ? 999 : 10;
  const results = context === 'events' ? keywordSearchEvents(data, query, listAllLimit) : keywordSearchShowcase(data, query);
  const text = context === 'events' ? eventsResponseTemplate(results.length, query) : showcaseResponseTemplate(results.length);
  return { text, results };
}

/** Events that are not over, soonest first, one per title and city. An event the query names comes first, on any day,
 *  but on the day it asks for where there is one. Else a query that names a time leaves out other days and events with no day. */
export function keywordSearchEvents(events, query, limit = 10) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const words = searchWords(query);
  const [from, to] = eventWindow(query) || [dayKey(new Date()), null];   // an event dated today is still on
  const named = new Map(events.map(e => [e, namesEvent(query, e.title)]));
  const inWindow = (e) => {
    const start = eventDay(e.date);
    return start ? (eventDay(e.endDate) || start) >= from && (to === null || start <= to) : to === null;
  };
  const filtered = events.filter(e => {
    if (e.status === 'canceled' || e.canceled) return false;
    const last = eventDay(e.endDate) || eventDay(e.date);
    return inWindow(e) || (named.get(e) > 0 && (!last || last >= dayKey(new Date())));
  }).sort((a, b) => named.get(b) - named.get(a) || inWindow(b) - inWindow(a) || (eventDay(a.date) || '9').localeCompare(eventDay(b.date) || '9'));
  if (words.length === 0) return deduplicateEvents(filtered).slice(0, limit);
  const scored = filtered.map(e => {
    const text = [e.title, e.location, e.city, e.state, e.category].filter(Boolean).join(' ');
    const score = scoreText(text, words) + (named.get(e) ? named.get(e) * 1000 + inWindow(e) * 500 : 0);
    return { event: e, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return deduplicateEvents(scored.filter(s => s.score > 0).map(s => s.event)).slice(0, limit);
}

export function keywordSearchShowcase(items, query) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const words = searchWords(query);
  if (words.length === 0) return items.slice(0, 5);
  const scored = items.map(item => {
    const parts = [
      item.name || item.title,
      item.description,
      (item.services || item.tags || item.categories || []).join(' '),
      (item.features || []).join(' '),
      item.category,
    ];
    const text = parts.filter(Boolean).join(' ');
    const score = scoreText(text, words);
    return { item, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.filter(s => s.score > 0).slice(0, 5).map(s => s.item);
}
