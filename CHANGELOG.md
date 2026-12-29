# Changelog

One heading per published version, newest first. The gate refuses a version with no entry here.

## 1.3.0 (12-28-2026)
- Added: words for a time are read as dates. They used to be ignored, so "this weekend" listed events months away. What counts: "today", "tonight", "tomorrow", "this week", "next week", "this month", "next month", "next weekend", "this weekend" and "the weekend". "weekend" alone counts only when no other word is searched for ("weekend meets", not "race weekend"). Events with no `YYYY-MM-DD` date are left out of such a search.
- An event the search names by its title comes first, on any day, so "Race Weekend Cruise" and "Tonight We Ride" are found. With a time in the search ("Cars and Coffee next weekend") the date asked for comes before the soonest one.
- Fixed: events come soonest first, repeated ones are joined before the list is cut to 10, a date with a time in it can be past, and a show with an `endDate` stays until it is over.
- Fixed: a server that never answers no longer blocks the widget. After 30 seconds (search) or 60 seconds with nothing new (chat) it shows the local results, as it now does for an empty answer. Streams with `\r\n` line ends are read.
- Fixed: the word filter changes only the visitor's own message on screen. The search gets the words as typed, and your titles and the answer are shown as they are. Line breaks become spaces, and `&quot;` and `&#x27;` are decoded.
- Fixed: `inline` is open on load. It used to show nothing until `controller-open` was sent.
- Changed: Minimize leaves a bar with an Expand button. Escape closes the full screen dialog. On a phone the widget no longer closes itself when results arrive, unless you pass `onResultsChange`.
- Fixed (accessibility): results that open something are buttons, so the keyboard reaches them; the text field keeps its focus after a search; screen readers are told about new messages.
- Fixed (security): a result's `url` is opened only when it is an http or https address, or a path on your site.

## 1.2.0 (12-28-2026)
- Fixed: works with React 19. The build carried its own copy of React 18's `jsx-runtime`, which crashes there; it now needs only `react` and `react-dom`, and works on React 17, 18 and 19.
- Fixed: an event dated today stays in the results until the day is over.
- Fixed: two-letter words such as SC and NC are searched, as whole words. Curly and straight apostrophes match.
- Changed: a keyword search with no match returns no results and says so, instead of showing unrelated items. A query of only general words ("this weekend", "show me products", "search") still lists everything.
- Response templates you pass in (`eventsResponseTemplate`, `showcaseResponseTemplate`) can now be called with a count of 0.

## 1.1.5
- `repository` in package.json points to the public source, github.com/TheRiseCollection/controller-chat, so npm links to it.

## 1.1.4 (12-15-2026)

- Fixed: 1.1.3 shipped a development build that called `jsxDEV`, which breaks production React apps. The build is now always a production build.

## 1.1.3
- README in the same format as the other RISE packages: banner (loaded from jsDelivr, so `assets/social-preview.png` now ships in the package), one install block, no badge row. Shorter package description. `files` lists what is published.

## 1.1.2
- npm page: homepage is the package's therisecollection.co page (or its npm page), issues go to contact@therisecollection.co, and the repository link is gone: the source now lives in a private repo.

## 1.1.1
- Current npm release. The repo now matches npm (it was still at 1.1.0); the published files were identical apart from the version.
- Earlier versions: see the git history.
