# @fastcom/chat

JavaScript and TypeScript SDK for the Mobile Chat API.
It has no runtime dependencies and works in browsers, React Native and Node 18+.

```bash
npm install @fastcom/chat
```

The package is ES modules; CommonJS `require()` works on Node 20.19+ and 22.12+.

Version 0.2.0 talks to API v2 (`/api/v2/chat`).
Apps on 0.1.x keep working against API v1, which stays up permanently.

## In the app: `ChatClient`

```ts
import { ChatClient } from '@fastcom/chat';

const chat = new ChatClient({
  baseUrl: 'https://your-domain.com/app',
  // Your backend mints the token with the secret key (see ChatServer below).
  tokenProvider: () => fetch('/my-backend/chat-token').then((r) => r.json()),
});

const stream = chat.connect({
  onMessage: (m) => {
    if (m.interaction?.type === 'rating_card') showRatingCard(m);
    else showBubble(m.content, m.messageType);
  },
  onRating: (e) => markCardAnswered(e.messageId, e.answer),
  onRead: (e) => markSeen(e.at), // when (await chat.getConfig()).ui.showSeenStatus is on
  onTyping: (e) => showTypingDots(e.on), // someone on the team is typing; hide after e.ttl ms
  onStateChange: (state) => setBanner(state), // connecting | open | reconnecting | closed
  onError: (err) => console.warn(err),
});

const sent = await chat.sendMessage('Where is my order?');
if (sent.expectReply) showTypingDots(true); // the AI agent got it: until its reply arrives
await chat.sendMedia(file); // a File/Blob, or { uri, name, type } on React Native

const pending = await chat.getPendingRating();
if (pending) showRatingCard(pending);
// When the user taps a score:
await chat.submitRating({ messageId: pending!.messageId, score: 5, comment: 'Great' });

stream.close();
```

### History, receipts and rich replies

```ts
// The latest page when the chat opens, then older pages as the user scrolls up.
const page = await chat.getMessages();
const older = await chat.getMessages({ before: page.messages[0]!.messageId });
// After the stream reconnects, catch up; on `reset`, replace your list instead of appending.
const missed = await chat.getMessages({ after: lastMessageId });

// The user saw everything up to this message: drives the inbox's "Seen" and `unreadCount`.
await chat.sendReceipt('read', lastMessageId);

// Draw what a message offers, and send a tap back.
switch (m.interaction?.type) {
  case 'buttons':
  case 'quick_replies':
  case 'cards':
    showOffer(m); // a web_url button opens its url; anything else calls tapButton
    break;
}
await chat.tapButton({ messageId: m.messageId, index: 0 }); // add `card` for a carousel button
```

Every `sendMessage` carries a `clientMessageId`, generated when you do not pass one.
Retry a failed send with the same id (`sendMessage(text, 'TEXT', { clientMessageId })`) and the server saves it once, answering `duplicate: true`.
For an interaction type this version does not know, show `content`.

### Chat screen settings and home screen

The look of the chat screen, its home screen, and the FAQ and info pages are set per app on the dashboard: Channels > Mobile API > the app > Look and home, and FAQ and pages.
They are separate from any web widget.

```ts
const config = await chat.getConfig();
config.ui; // brand colour, logo, welcome message, theme and the finer look in `ui.appearance`
config.homeScreen; // null when it is off; otherwise its header and cards, in order

// The FAQ and info pages behind the home screen's FAQ and info cards.
const help = await chat.getHelp();
pickText(help.articles[0]!.question, 'bn'); // Bangla when there is some, else English

// When the user taps a card: count it for the dashboard, then act on `card.action`.
void chat.trackCardClick(card.id).catch(() => {});

// "Still need help? Chat with us" under an answer: send the article with the message.
await chat.sendMessage(text, 'TEXT', { helpArticleId: article.id });
```

`tokenProvider` may return the `/token` response as-is (`{ token, expiresIn }`), which lets the SDK refresh before expiry, or a bare token string, which is refreshed after a `401`.

Without a backend, use the publishable key instead of `tokenProvider`.
This must be enabled on the app card, the end user id is self-declared, and these sessions cannot upload:

```ts
const chat = new ChatClient({
  baseUrl: 'https://your-domain.com/app',
  publishableKey: 'pk_live_...',
  endUserId: deviceId,
  endUserName: 'Jane',
});
```

### React Native

React Native's `fetch` cannot read a response as it streams, so the SDK reads `/stream` with `XMLHttpRequest` there.
It detects React Native by itself; pass `streamTransport: xhrTransport` (or `fetchTransport(fetch)`) to override.

## On your backend: `ChatServer`

```ts
import { ChatServer } from '@fastcom/chat';

const server = new ChatServer({ baseUrl: 'https://your-domain.com/app', secretKey: process.env.CHAT_SECRET_KEY! });

// Your token endpoint, after you have authenticated the user:
app.post('/my-backend/chat-token', async (req, res) => {
  res.json(await server.mintToken({ endUserId: req.user.id, endUserName: req.user.name }));
});

// Agent API
await server.reply({ endUserId: 'user-42', content: 'Your order ships today.' });
await server.reply({
  endUserId: 'user-42',
  content: 'Want us to call you?',
  buttons: [{ type: 'postback', title: 'Yes, call me', payload: 'CALL_ME' }],
});
const page = await server.getMessages({ endUserId: 'user-42', limit: 50 });
await server.setBotEnabled('user-42', false); // a human takes over
```

`ChatServer` holds the secret key, so it only runs on a server runtime (Node, Deno, Bun, Vercel/Next.js Edge, Cloudflare Workers).
It throws in a browser or a React Native app.
`ChatClient` likewise refuses a secret key passed as `publishableKey`.

## Errors

Every non-2xx response throws a `ChatApiError` with `status`, `message`, `retryAfter` (seconds, on a `429`) and `limit` (set when an app-wide cap was hit).

## Development

```bash
npm install
npm test         # vitest
npm run typecheck
npm run build    # emits ESM and .d.ts to dist/
```

`npm publish` runs the typecheck, the tests and the build first (`prepublishOnly`).

## License

MIT, see [LICENSE](LICENSE).
