<img src="https://cdn.jsdelivr.net/npm/controller-chat/assets/social-preview.png" alt="controller-chat: chat search for React, with or without a backend">

# controller-chat

**Drop a search assistant into a React app. Bring your own AI backend, or don't.**

Conversational search widget for React: unbranded, configurable, and works **with or without a backend**. Use keyword-only search on your local data, or plug in your own AI/LLM (e.g. Llama 3 via Ollama) for natural-language answers. No hardcoded backends, no cloud credentials: you pass your API URLs, or omit them for keyword-only mode.

```
npm install controller-chat
```

## Demo

![controller-chat on redlightcam, homepage and search assistant](https://cdn.jsdelivr.net/npm/controller-chat/demo.png)

*[redlightcam](https://redlightcam.co) homepage with the controller search assistant: natural language search over events, showcase, and more.*

## Quick Start

### Option 1: Keyword-only (no backend)

Works out of the box with no API setup. Searches your `data` array locally.

```jsx
import { ControllerChat } from 'controller-chat';
import 'controller-chat/styles.css';

<ControllerChat
  inline
  context="events"
  data={myEvents}
  onResultClick={(result) => navigate(`/events/${result.id}`)}
  viewAllUrl="/events"
  welcomeMessages={["How can I help find events?"]}
  suggestionChips={[
    { label: 'Upcoming', query: 'upcoming events' },
    { label: 'This Weekend', query: 'this weekend' }
  ]}
/>
```

Without `inline` the widget is a full screen dialog that stays hidden until your own button opens it:
`window.dispatchEvent(new Event('controller-open'))`. Minimized, it is a bar with an Expand button. Escape closes it.

### Option 2: With your own AI backend

Point the widget at your own API endpoints. Your backend handles RAG, LLM, or whatever you use.

```jsx
<ControllerChat
  context="events"
  data={myEvents}
  controllerApiUrl="/api/controller"   // Your RAG/search API
  chatApiUrl="/api/chat"               // Your streaming chat API
  chatApiEnabled={true}
  onResultClick={(result) => navigate(result.url)}
  getAboutResponse={() => "We organize local car events."}
/>
```

The widget sends requests to the URLs you provide. **You host and control the backend**. Nothing is built into the package.

---

## Llama 3 & Lightweight LLMs

controller-chat pairs well with **Ollama** and **Llama 3** for local, privacy-friendly AI search with no API keys and no cloud calls.

### Why lightweight LLMs?

| Benefit | Description |
|--------|-------------|
| **Privacy** | Data stays on your machine or your server |
| **Cost** | No per-token API fees |
| **Speed** | Smaller models (1B to 8B) run on laptops and small VMs |
| **Offline** | Works without internet once models are downloaded |

### Installing Ollama & Llama 3

1. **Install Ollama** (Mac, Windows, Linux): [ollama.com](https://ollama.com)

   ```bash
   # Linux
   curl -fsSL https://ollama.com/install.sh | sh
   ```

2. **Pull Llama 3** (choose one for your hardware):

   ```bash
   ollama pull llama3.2:1b    # ~1.3GB - fastest, runs on almost anything
   ollama pull llama3.2:3b   # ~2GB - good balance
   ollama pull llama3.2      # ~2GB - 3B instruction-tuned (default)
   ollama pull llama3       # ~4.7GB - 8B, more capable
   ```

3. **Run Ollama** (if not running as a service):

   ```bash
   ollama serve
   ```

4. **Point your backend** at `http://localhost:11434` (or your Ollama host). Your backend calls the Ollama API; controller-chat calls your backend.

### Model size guide

| Model | Size | Use case |
|-------|------|----------|
| `llama3.2:1b` | ~1.3GB | Embedded, Raspberry Pi, low-spec |
| `llama3.2:3b` | ~2GB | Laptops, small VMs, fast responses |
| `llama3` (8B) | ~4.7GB | Higher quality, needs 8GB+ RAM |

---

## Peer Dependencies

- `react` >= 17
- `react-dom` >= 17

## API URLs (what you provide)

| URL | Method | Purpose |
|-----|--------|---------|
| `controllerApiUrl` | POST | Fast search: RAG, keyword, or hybrid. Body: `{ context, query, conversationHistory }`. Response: `{ text, results }`. |
| `chatApiUrl` | POST | Streaming chat. Body: `{ message, context, sessionId, conversationHistory }`. Stream: `data: {"type":"token","content":"..."}` then `data: {"type":"done","sources":[...]}`. |

Use relative paths like `/api/controller` and proxy them in your app (Vite, Next.js, etc.) to your backend. The package never knows your infrastructure.

## Context & extensibility

`context` accepts **any string**, not just the built-in ones. Pass whatever fits your domain.

| Context | Keyword-only behavior |
|---------|------------------------|
| `events` | Event-specific: filters past dates (a show with an `endDate` stays until it is over), soonest first, one per title and city, "list all" support. "today", "tomorrow", "this weekend", "this week" and "next month" are read as dates; events with no `YYYY-MM-DD` date are left out of those. An event the query names by its title is found on any day |
| `showcase`, `products`, `software` | Pre-tuned suggestion chips; generic item search (title, name, description, tags) |
| *Any other string* | Same as showcase: generic item search. Use `suggestionChips` to customize quick actions |

**Custom contexts** (e.g. `articles`, `recipes`, `inventory`): your backend receives the context in every request. Use it to route queries, switch RAG collections, or tailor responses. The client fallback searches `data` using `title`, `name`, `description`, `tags`, `category`, format your items accordingly.

```jsx
<ControllerChat
  context="recipes"
  data={myRecipes}
  suggestionChips={[
    { label: 'Desserts', query: 'dessert recipes' },
    { label: 'Quick meals', query: 'under 30 minutes' },
  ]}
  viewAllUrl="/recipes"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `context` | `string` | `'events'` | Search context: any string. Built-in: `events`, `showcase`, `products`, `software`. Custom: pass your domain (e.g. `recipes`, `articles`). |
| `data` | `Array` | `[]` | Items to search (events, products, etc.) |
| `inline` | `boolean` | `false` | Inline mode (no floating button) |
| `onResultClick` | `(result) => void` | - | Called when user clicks a result |
| `onResultsChange` | `(results) => void` | - | Called when results change |
| `viewAllUrl` | `string` | - | URL for "View all" link |
| `controllerApiUrl` | `string \| null` | `null` | Your RAG/search API URL |
| `chatApiUrl` | `string \| null` | `null` | Your streaming chat API URL |
| `chatApiEnabled` | `boolean` | `true` | Enable chat when chatApiUrl is set |
| `getAboutResponse` | `() => string` | - | Response for "about" queries |
| `aboutPhrases` | `string[]` | - | Phrases that trigger about response |
| `suggestionChips` | `Array<{label, query}>` | - | Quick-action chips |
| `welcomeMessages` | `string[]` | - | Random welcome message |
| `placeholder` | `string` | `'What are you looking for?'` | Input placeholder |
| `emptyStateMessage` | `string` | - | Message when no results |
| `title` | `string` | `'Search'` | Header title |
| `logoUrl` | `string \| null` | `null` | Logo image URL |
| `autocompleteSuggestions` | `string[]` | `[]` | Extra autocomplete hints |

## Programmatic open

```js
window.dispatchEvent(new Event('controller-open'));
```

## Examples & Resources

- **Live demo**: [redlightcam.co](https://redlightcam.co) (Events & Showcase pages)
- **Homepage**: [therisecollection.co/portfolio/controller](https://www.therisecollection.co/portfolio/controller)
- **Ollama**: [ollama.com](https://ollama.com)
- **Llama models**: [ollama.com/library/llama3.2](https://ollama.com/library/llama3.2)

If you found this useful, please ⭐ [the repo](https://github.com/TheRiseCollection/controller-chat-plugin) and share where you found it!

## Development

```
npm install
npm run build      # vite build → dist/index.js
```

`prepublishOnly` runs the build, so `npm publish` cannot ship a stale `dist/`. React
is a peer dependency: install it in the host app, not here, or you get two copies of
React and hooks that fail at runtime for reasons that look nothing like the cause.

## Decisions of record

* **React is a peer dependency, never a dependency.** A component library that bundles
  its own React puts a second copy in the consumer's tree, and the resulting hook
  errors are among the hardest bugs to attribute. This is the single most important
  line in `package.json`.

* **The backend is optional.** Keyword-only mode works with no server at all, which
  means the component can be dropped into a static site and evaluated in a minute.
  Requiring an API key before anything renders is how integration components die
  during evaluation.

* **You supply the API URL; the component never hard-codes a provider.** It talks to
  whatever endpoint you point it at: your own service, or a local Ollama running
  Llama 3. Pinning a vendor into a UI component would make it a client for that
  vendor rather than a chat surface.

* **`prepublishOnly` builds.** The published artifact is `dist/`, which is not
  committed; without that hook a publish from a clean checkout ships nothing.

## Credits

By [THE RISE COLLECTION](https://www.therisecollection.co)

## License

ISC
