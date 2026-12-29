import assert from 'node:assert/strict';
import { keywordSearchEvents, keywordSearchShowcase, getClientFallbackResponse, eventWindow } from './src/keywordSearch.js';
import { cleanText } from './src/cleanText.js';
import { DEFAULT_SUGGESTION_CHIPS } from './src/suggestionChips.js';

const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const events = [
  { title: 'Yesterday Meet', city: 'Charleston', state: 'SC', date: day(-1) },
  { title: 'Today Meet', city: 'Charleston', state: 'SC', date: day(0) },
  { title: "Joe’s Garage Night", city: 'Columbia', date: day(2) },
  { title: 'Discovery Drive', city: 'Raleigh', state: 'NC', date: day(3) },
];
const find = (q) => keywordSearchEvents(events, q).map(e => e.title);
assert.deepEqual(find(''), ['Today Meet', 'Joe’s Garage Night', 'Discovery Drive']);   // today stays, yesterday goes
assert.deepEqual(find('events in SC?'), ['Today Meet']);                 // not "diSCovery"
assert.deepEqual(find('Raleigh, NC'), ['Discovery Drive']);
assert.deepEqual(find('submarine'), []);
for (const q of ['list all events', 'show me upcoming events', "what's on", 'any meets']) assert.equal(find(q).length, 3, q);
// words for a time are dates. 12-31-2026 is a Thursday.
const w = (q, now = new Date(2026, 11, 31, 20)) => eventWindow(q, now)?.join(' ');
for (const [q, want] of [['What’s happening tonight?', '2026-12-31 2026-12-31'], ['tomorrow', '2027-01-01 2027-01-01'], ['this weekend', '2027-01-02 2027-01-03'],
  ['next weekend', '2027-01-09 2027-01-10'], ['this week', '2026-12-31 2027-01-03'], ['next week', '2027-01-04 2027-01-10'],
  ['this month', '2026-12-31 2026-12-31'], ['next month', '2027-01-01 2027-01-31'], ['meet of the month', undefined], ['cars', undefined],
  ['weekend meets', '2027-01-02 2027-01-03'], ['anything on the weekend in SC', '2027-01-02 2027-01-03'], ['race weekend cruise', undefined]]) assert.equal(w(q), want, q);
assert.equal(w('this weekend', new Date(2027, 0, 3)), '2027-01-03 2027-01-03');   // asked on the Sunday
assert.deepEqual(find('what’s happening tonight?'), ['Today Meet']);
assert.deepEqual(find('find a show tomorrow'), []);
assert.deepEqual(find('tonight in Columbia'), []);
{ // an event's own name finds it first, whatever time words are in it
  const titles = ['Race Weekend Cruise', 'Tonight We Ride', 'Cars of Tomorrow', 'This Weekend', 'Tomorrow', 'Kings of the Weekend', 'Next Month Meet', 'Weekend Show', 'Today Meet', 'Rock &amp; Roll Tonight', '\u{1F3C1} Joe’s Weekend!'];
  const list = [...Array.from({ length: 12 }, (_, i) => ({ title: `Filler Night ${i}`, date: day(i) })), ...titles.map((title, i) => ({ title, date: i % 3 ? day(40 + i) : 'recurring' }))];
  for (const title of titles) for (const q of [title, title.toLowerCase(), cleanText(title)]) assert.equal(keywordSearchEvents(list, q)[0]?.title, title, q);
  const coffee = [...Array.from({ length: 12 }, (_, i) => ({ title: `Town ${i} Cars & Coffee`, date: day(i) })), { title: 'Cars & Coffee', date: 'recurring' }];
  assert.equal(keywordSearchEvents(coffee, 'cars & coffee')[0].title, 'Cars & Coffee');   // the exact title before those that hold it
  for (const [q, title] of [['race weekend', 'Race Weekend Cruise'], ['when is Cars of Tomorrow?', 'Cars of Tomorrow']]) assert.equal(keywordSearchEvents(list, q)[0]?.title, title, q);
  // a weekly event and a day: that day's one, not the soonest. With none on that day, the soonest.
  const weekly = Array.from({ length: 9 }, (_, i) => ({ title: 'Cars and Coffee', city: 'Charleston', date: day(i + 1) }));
  for (const q of ['Cars and Coffee tomorrow', 'cars and coffee next weekend', 'is Cars and Coffee on this weekend?']) {
    const [from, to] = eventWindow(q), want = weekly.find(e => e.date >= from && e.date <= to) || weekly[0];   // next weekend can be 13 days off
    assert.equal(keywordSearchEvents(weekly, q)[0].date, want.date, q);
  }
  const far = Array.from({ length: 3 }, (_, i) => ({ title: 'Cars and Coffee', city: 'Charleston', date: [day(1), eventWindow('next weekend')[0], day(30)][i] }));
  assert.equal(keywordSearchEvents(far, 'Cars and Coffee next weekend')[0].date, eventWindow('next weekend')[0]);
  assert.equal(keywordSearchEvents(far, 'Cars and Coffee tonight')[0].date, day(1));
  assert.deepEqual(keywordSearchEvents(list, 'what is on tonight').map(e => e.title), ['Filler Night 0']);
  assert.deepEqual(keywordSearchEvents([{ title: 'Race Weekend Cruise', date: day(-2) }], 'Race Weekend Cruise'), []);   // over
}
{
  const dated = (list) => keywordSearchEvents(list, 'upcoming events').map(e => e.title);
  assert.deepEqual(dated([{ title: 'Later', date: day(9) }, { title: 'Any', date: 'recurring' }, { title: 'Soon', date: day(1) }]), ['Soon', 'Later', 'Any']);
  assert.deepEqual(dated([{ title: 'Old', date: '2020-05-01T19:00:00' }, { title: 'Three Days', date: day(-1), endDate: day(1) }]), ['Three Days']);
  assert.deepEqual(keywordSearchEvents([{ title: 'Any', date: 'recurring' }], 'tonight'), []);
  const weekly = Array.from({ length: 12 }, (_, i) => ({ title: 'Cars and Coffee', city: 'Charleston', date: day(7 * i) }));
  assert.deepEqual(keywordSearchEvents([...weekly, { title: 'Big Show', date: day(3) }], 'any events').map(e => [e.title, e.date]), [['Cars and Coffee', day(0)], ['Big Show', day(3)]]);
}
for (const q of ["joe's", 'joe’s']) assert.deepEqual(find(q), ['Joe’s Garage Night'], q);
assert.deepEqual(find('x submarine'), []);                               // one letter finds nothing
const none = getClientFallbackResponse({ context: 'events', query: 'submarine', data: events });
assert.deepEqual(none, { text: "I couldn't find any events matching your search.", results: [] });
const items = [{ name: 'Kessler Sky', tags: ['game'] }, { name: 'Sweep', description: 'CLI' }];
assert.deepEqual(keywordSearchShowcase(items, 'game').map(i => i.name), ['Kessler Sky']);
assert.deepEqual(keywordSearchShowcase(items, 'submarine'), []);
assert.equal(keywordSearchShowcase(items, 'show me your projects').length, 2);
// Every default button finds something, on data that shares no word with its query. The software buttons name real apps.
const products = [{ name: 'Black Tee', category: 'apparel' }, { name: 'Sticker', category: 'decal' }];
const software = [{ name: 'Controller Chat' }, { name: 'Keep On Trucking' }];
for (const [context, chips] of Object.entries(DEFAULT_SUGGESTION_CHIPS)) for (const { query } of chips) {
  const sets = context === 'software' ? [[context, software]] : [['events', events], ['products', products]];
  const now = eventWindow(query);
  for (const [ctx, data] of sets) if (ctx !== 'events' || !now) assert.ok(getClientFallbackResponse({ context: ctx, query, data }).results.length, `${context} button "${query}" on ${ctx} data`);
}
assert.equal(getClientFallbackResponse({ context: 'events', query: 'this weekend', data: [{ title: 'Sat', date: eventWindow('this weekend')[1] }, { title: 'Far', date: day(40) }] }).results.length, 1);

// --- text: the host's titles and the answer are shown as they are
assert.equal(cleanText('this week.\nThe first is Friday.\r\nThe second'), 'this week. The first is Friday. The second');
assert.equal(cleanText('&quot;Joe&#x27;s&quot; &lt;3 &#8217;s &#9999999; Rock &amp; Roll'), '"Joe\'s" <3 \u2019s &#9999999; Rock & Roll');

// --- the widget and its requests, on the server renderer: no browser here, so no clicks
const { createServer } = await import('vite');
const { renderToString } = await import('react-dom/server');
const { createElement } = await import('react');
const vite = await createServer({ root: import.meta.dirname, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
try {
  const { ControllerChat, useChat } = await vite.ssrLoadModule('/src/index.js');
  const { webUrl } = await vite.ssrLoadModule('/src/ControllerChat.jsx');
  assert.match(renderToString(createElement(ControllerChat, { inline: true })), /role="log".*id="ctrl-chat-input"/);   // open on load
  assert.equal(renderToString(createElement(ControllerChat)), '');                                                       // waits for controller-open
  globalThis.window = { location: { href: 'https://x.co/a' } };
  assert.deepEqual(['/b', 'https://y.co', 'javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', '', null].map(webUrl), ['/b', 'https://y.co', null, null, null, null, null]);
  delete globalThis.window;

  const ask = (opts) => { let chat; renderToString(createElement(() => { chat = useChat({ context: 'events', data: events, ...opts }); return null; })); return chat.runWithFallback({ message: 'Raleigh' }); };
  const local = { text: 'Here are 1 event(s) matching your search.', results: [events[3]], fromApi: false };
  const { mock } = await import('node:test');
  const body = (...parts) => ({ ok: true, body: new ReadableStream({ start(c) { for (const p of parts) c.enqueue(new TextEncoder().encode(p)); c.close(); } }) });
  const serve = (reply) => mock.method(globalThis, 'fetch', reply);
  const sse = 'data: {"type":"token","content":"Hi "}\r\n\r\ndata:{"type":"token","content":"there"}\r\n\r\nevent: end\r\ndata: {"type":"done","sources":[{"id":1}]}';
  const cut = sse.indexOf('\r\n\r\n') + 3;   // inside the first blank line
  serve(async () => body(sse.slice(0, cut), sse.slice(cut)));
  assert.deepEqual(await ask({ chatApiUrl: '/chat' }), { text: 'Hi there', results: [{ id: 1 }], fromApi: true });
  for (const empty of ['', 'data: {"type":"done","sources":[]}\n\n', '<html>']) { serve(async () => body(empty)); assert.deepEqual(await ask({ chatApiUrl: '/chat' }), local, empty); }
  for (const odd of [{ text: ' ' }, { text: {} }, null]) { serve(async () => ({ ok: true, json: async () => odd })); assert.deepEqual(await ask({ controllerApiUrl: '/search' }), local); }
  // a server that never answers: the local results after the time limit
  mock.timers.enable({ apis: ['setTimeout'] });
  serve((_, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))));
  for (const [opts, ms] of [[{ controllerApiUrl: '/search' }, 30000], [{ chatApiUrl: '/chat' }, 60000]]) {
    const answer = ask(opts); mock.timers.tick(ms); assert.deepEqual(await answer, local);
  }
  mock.timers.reset();
} finally { await vite.close(); }
console.log('controller-chat: ok');
