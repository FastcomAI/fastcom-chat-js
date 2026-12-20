/** Every message type a stream event or thread history can carry. */
export type MessageType = 'TEXT' | 'IMAGE' | 'FILE' | 'AUDIO' | 'VIDEO' | 'LINK' | 'EMOJI' | 'STICKER';

/** The types an end user or agent may send. `LINK` is receive-only. */
export type SendableMessageType = 'TEXT' | 'IMAGE' | 'AUDIO' | 'VIDEO' | 'FILE';

/** What `/upload` classifies a file as. */
export type UploadedMediaType = 'IMAGE' | 'AUDIO' | 'FILE';

/** `POST /token` response. `expiresIn` is in seconds (1800 today). */
export interface SessionToken {
  token: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

/** `POST /message` and `POST /agent/reply` response. */
export interface SendMessageResult {
  messageId: string;
  conversationWithId: string;
  /**
   * `POST /message`: true when the server already had a message with this
   * `clientMessageId` (a retry), and answered with that one instead of saving it again.
   */
  duplicate?: boolean;
  /** v2: true when an AI agent was handed the message. Show "typing" until its reply arrives. */
  expectReply?: boolean;
  /** `POST /agent/reply` with cards: the text and the carousel are two messages. */
  messageIds?: string[];
}

/** Options for `sendMessage` and `tapButton`. */
export interface SendOptions {
  /**
   * Your id for this message, 8-64 letters, digits or dashes. Send the same one
   * when you retry, and the server saves it once. Generated when left out.
   */
  clientMessageId?: string;
  /**
   * The FAQ article the user came from ("Still need help? Chat with us").
   * The agent and the inbox see which article it was. Ignored by `tapButton`.
   */
  helpArticleId?: string;
}

/** `POST /upload` response. Send `url` as the content of a message with `messageType`. */
export interface UploadResult {
  url: string;
  messageType: UploadedMediaType;
}

/** `GET /config` response. */
export interface AppConfig {
  appId: string;
  name: string;
  botConnected: boolean;
  /** Whether an AI agent will actually answer on this app right now. */
  botActive: boolean;
  /**
   * How the chat screen looks, as set on the dashboard (Mobile API > the app >
   * Look and home). Always present on v2; the defaults when nothing was saved.
   */
  ui?: ChatUi;
  /** The home screen in front of the chat, or null when it is off. */
  homeScreen?: HomeScreen | null;
}

/** Text in English, with an optional Bangla version. Read it with `pickText`. */
export interface LocalText {
  en: string;
  bn?: string;
}

export type HexColor = string;

export interface ChatAppearance {
  header: {
    /** Logo tile size in px. */
    logoSize: number;
    logoShape: 'circle' | 'rounded' | 'square';
    /** null = white. */
    logoBackground: HexColor | null;
    showTitle: boolean;
    /** null = the app's name. */
    title: string | null;
    /** null = no gradient: the header is the brand colour. */
    gradientTo: HexColor | null;
    paddingY: number;
  };
  typography: {
    /** `app` = the font your app passes to the view; falls back to the system font. */
    font: 'system' | 'app';
    fontSize: number;
  };
  shape: { bubbleRadius: number; composerRadius: number };
  chat: {
    inputPlaceholder: string | null;
    botBubbleColor: HexColor | null;
    userBubbleColor: HexColor | null;
    /** The chat's background in the dark theme. null = the standard dark green. */
    darkBackgroundColor: HexColor | null;
  };
  footer: { showPoweredBy: boolean };
}

export interface ChatUi {
  primaryColor: HexColor;
  logoUrl: string | null;
  /** Percent: the logo's longer side as a share of its tile. */
  logoScale: number;
  /** Percent of the tile, moving the logo right / down (negative: left / up). */
  logoOffsetX: number;
  logoOffsetY: number;
  /** Shown while the chat is empty. May be empty: show nothing. */
  welcomeMessage: string;
  /** `auto` follows the phone's light or dark setting. */
  theme: 'auto' | 'light' | 'dark';
  /** Show "Seen" under the user's message once the business has read it (see `ReadEvent`). */
  showSeenStatus: boolean;
  appearance: ChatAppearance;
  /** When the settings were last saved; null = never (all defaults). */
  updatedAt: string | null;
}

export type HomeIconName =
  | 'chat' | 'book' | 'question' | 'phone' | 'location' | 'link'
  | 'info' | 'clock' | 'ticket' | 'plane' | 'hotel' | 'card';

export type HomeCardIcon = { builtin: HomeIconName } | { url: string };

export type HomeCardAction =
  | { type: 'chat' }
  /** No `categoryId`: the whole FAQ. */
  | { type: 'faq'; categoryId?: string }
  /** Open the dialer. */
  | { type: 'phone'; number: string }
  /** `newTab`: the system browser; otherwise an in-app browser. */
  | { type: 'link'; url: string; newTab: boolean }
  | { type: 'info'; pageId: string }
  | { type: 'channel'; kind: 'messenger' | 'whatsapp' | 'instagram'; url: string };

export interface HomeCard {
  id: string;
  enabled: boolean;
  icon: HomeCardIcon;
  title: LocalText;
  subtitle: LocalText | null;
  badge: LocalText | null;
  action: HomeCardAction;
}

export interface HomeScreen {
  enabled: boolean;
  /** Which view the chat screen opens on. */
  openOn: 'home' | 'chat';
  header: {
    /** null = `ui.logoUrl`. */
    logoUrl: string | null;
    title: LocalText;
    subtitle: LocalText | null;
    background: HexColor;
    foreground: HexColor;
  };
  sectionLabel: LocalText | null;
  /** In display order. */
  cards: HomeCard[];
}

export interface HelpCategory {
  id: string;
  title: LocalText;
}

export interface HelpArticle {
  id: string;
  categoryId: string;
  question: LocalText;
  /** Markdown. */
  answer: LocalText;
}

export interface InfoPage {
  id: string;
  title: LocalText;
  /** Markdown. */
  body: LocalText;
}

/** `GET /help`: the app's FAQ and info pages, enabled ones only, in display order. */
export interface HelpContent {
  categories: HelpCategory[];
  articles: HelpArticle[];
  pages: InfoPage[];
}

export type RatingScoreOption = 'five_stars' | 'one_to_five' | 'five_emojis';

export interface RatingAnswer {
  /** Whole number, 1-5. */
  score: number;
  comment: string | null;
  /** ISO timestamp. */
  at: string;
}

/** A rating card, carried as `interaction` on a message event. */
export interface RatingCard {
  type: 'rating_card';
  title: string;
  subtitle: string;
  question: string | null;
  scoreOption: RatingScoreOption;
  /** Offer an optional comment box (up to 1000 characters). */
  comment: boolean;
  submitLabel: string;
  /** Null while the card is open. */
  answer: RatingAnswer | null;
}

/** `GET /rating` returns the newest unanswered card in this shape. */
export interface PendingRatingCard extends RatingCard {
  messageId: string;
  sentAt: string;
}

export interface SubmitRatingResult {
  /** `already_rated`: the ticket already had a score; `answer` is the one that counted. */
  status: 'recorded' | 'already_rated';
  answer: RatingAnswer;
}

/** A button the business offers. Tap a `postback` with `tapButton`; open a `web_url` yourself. */
export type ChatButton =
  | { type: 'postback'; title: string; payload: string }
  | { type: 'web_url'; title: string; url: string };

/** Buttons drawn under the message's text. */
export interface ButtonsInteraction {
  type: 'buttons';
  buttons: ChatButton[];
}

/** Chips drawn above the composer; a tap sends the chip's title (use `tapButton`). */
export interface QuickRepliesInteraction {
  type: 'quick_replies';
  quickReplies: { title: string; payload: string }[];
}

/** One card of a carousel. */
export interface ChatCard {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  /** The card's own page, opened when the card itself is tapped. */
  url?: string;
  buttons: ChatButton[];
}

/** A carousel drawn instead of the message's text; `content` lists the cards as text. */
export interface CardsInteraction {
  type: 'cards';
  cards: ChatCard[];
}

/**
 * What a message can ask you to draw. Switch on `type`, and for a type this
 * SDK version does not know, show `content`.
 */
export type ChatInteraction =
  | RatingCard
  | ButtonsInteraction
  | QuickRepliesInteraction
  | CardsInteraction;

/** A message in the conversation, as delivered on the stream. */
export interface ChatMessage {
  messageId: string;
  /** Plain text for TEXT/LINK, the media URL otherwise. */
  content: string;
  messageType: MessageType;
  /**
   * True for the business (bot or human). False for the user's own message
   * sent from another device; de-duplicate by `messageId` or `clientMessageId`.
   */
  isFromPage: boolean;
  platformMessageId: string;
  timestamp: string;
  /** Present when the message should be drawn as an interactive element. */
  interaction?: ChatInteraction;
  /** Text drawn under media. */
  caption?: string;
  /** On the user's own message: the id it was sent with. */
  clientMessageId?: string;
  /** Set when one bot reply was split into several messages. */
  groupId?: string;
  groupIndex?: number;
  groupSize?: number;
}

/** One message of `getMessages()`: the stream's shape, plus its delivery state. */
export interface HistoryMessage extends Omit<ChatMessage, 'groupId' | 'groupIndex' | 'groupSize'> {
  /** SENT, DELIVERED or READ for the business's messages; the user's own are DELIVERED. */
  status: string;
  /** The id the user's own message was sent with. */
  clientMessageId?: string;
}

/** `GET /messages` response. Oldest first within the page. */
export interface HistoryPage {
  messages: HistoryMessage[];
  hasMoreBefore: boolean;
  /**
   * With `after`: more arrived than one page holds, so this is the latest page
   * instead. Replace your list rather than append to it, or it would have a gap.
   */
  reset?: boolean;
  /** Replies the user has not seen yet. */
  unreadCount: number;
  /** When someone at the business last read the conversation, for "Seen". */
  businessReadAt: string | null;
}

/** `delivered`: the app received the messages. `read`: the user saw them. */
export type ReceiptType = 'delivered' | 'read';

export interface ConnectedEvent {
  type: 'connected';
  appId: string;
  endUserId: string;
}

export interface MessageEvent extends ChatMessage {
  type: 'message';
}

/** A rating card was answered (on this or another device). */
export interface RatingEvent {
  type: 'rating';
  messageId: string;
  answer: RatingAnswer;
}

/** Someone at the business opened the conversation. v2 only. */
export interface ReadEvent {
  type: 'read';
  /** ISO 8601: the user's messages up to this time are seen. */
  at: string;
}

/** Someone on the business's team started or stopped typing a reply. v2 only. */
export interface TypingEvent {
  type: 'typing';
  on: boolean;
  /** Milliseconds to keep showing it without another event. Set when `on` is true. */
  ttl?: number;
}

export type StreamEvent = ConnectedEvent | MessageEvent | RatingEvent | ReadEvent | TypingEvent;

/** One row of `GET /agent/messages`. */
export interface ThreadMessage {
  id: string;
  content: string;
  messageType: MessageType;
  isFromPage: boolean;
  platformMessageId: string;
  status: string;
  createdAt: string;
}

export interface ThreadPage {
  conversationWithId: string;
  /** Newest first. */
  messages: ThreadMessage[];
  hasMore: boolean;
}

export interface BotState {
  conversationWithId: string;
  botEnabled: boolean;
}
