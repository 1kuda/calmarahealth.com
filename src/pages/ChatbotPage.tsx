import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info,
  LifeBuoy,
  Lock,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ChatMessage, RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';
import {
  STARTER_PROMPTS,
  buildGuidedReply,
  createMessageId,
  detectCrisis,
  detectPotentialPII,
  getWelcomeMessage,
} from '../utils/chatbotEngine';

interface ChatbotPageProps {
  onNavigate: (route: RouteState) => void;
  reducedMotion: boolean;
}

const STORAGE_KEY = 'calmarahealth_chat_local_v1';
const CONSENT_KEY = 'calmarahealth_chat_consent_v1';

/** Safely render plain text with lightweight **bold** emphasis (no raw HTML) */
function FormattedText({ text }: { text: string }) {
  const paragraphs = text.split('\n');
  return (
    <div className="space-y-2">
      {paragraphs.map((line, pIdx) => {
        if (!line.trim()) return null;
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={pIdx} className="leading-relaxed">
            {parts.map((part, i) =>
              part.startsWith('**') && part.endsWith('**') ? (
                <strong key={i} className="font-semibold">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={i}>{part}</span>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export function ChatbotPage({ onNavigate, reducedMotion }: ChatbotPageProps) {
  const isBackendConfigured = Boolean(SITE_CONFIG.integrations.aiBackendEndpoint.trim());

  const [storageConsent, setStorageConsent] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CONSENT_KEY) === 'yes';
    } catch {
      return false;
    }
  });
  const [showConsentPrompt, setShowConsentPrompt] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      if (window.localStorage.getItem(CONSENT_KEY) === 'yes') {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ChatMessage[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch {
      // Ignore storage read issues
    }
    return [getWelcomeMessage()];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdminInfo, setShowAdminInfo] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Persist ONLY when user explicitly opted in
  useEffect(() => {
    if (!storageConsent) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, storageConsent]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [messages, loading, reducedMotion]);

  const handleEnableStorage = () => {
    try {
      window.localStorage.setItem(CONSENT_KEY, 'yes');
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      setStorageConsent(true);
    } catch {
      setStorageConsent(false);
    }
    setShowConsentPrompt(false);
  };

  const handleDisableStorage = () => {
    try {
      window.localStorage.removeItem(CONSENT_KEY);
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setStorageConsent(false);
    setShowConsentPrompt(false);
  };

  const startNewConversation = () => {
    const fresh = [getWelcomeMessage()];
    setMessages(fresh);
    setInput('');
    setConfirmReset(false);
    if (storageConsent) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Ignore
      }
    }
    inputRef.current?.focus();
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const hasPII = detectPotentialPII(trimmed);
    const userMsg: ChatMessage = {
      id: createMessageId(),
      sender: 'user',
      text: trimmed,
      timestamp: nowTime,
      piiReminder: hasPII,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setConfirmReset(false);
    setLoading(true);

    // Always prioritize immediate client-side crisis safety response without delay/network failure risk
    if (detectCrisis(trimmed)) {
      window.setTimeout(() => {
        setMessages((prev) => [...prev, buildGuidedReply(trimmed)]);
        setLoading(false);
      }, 280);
      return;
    }

    // If an admin has connected a real secure backend proxy, call it here (never exposing API keys!)
    if (isBackendConfigured) {
      try {
        const res = await fetch(SITE_CONFIG.integrations.aiBackendEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages.slice(-8), userMsg].map((m) => ({
              role: m.sender === 'user' ? 'user' : 'assistant',
              content: m.text,
            })),
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { reply?: string };
        if (!data.reply) throw new Error('Empty reply');

        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            sender: 'assistant',
            text: data.reply!,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setLoading(false);
        return;
      } catch {
        // Honest fallback if the configured backend is temporarily unreachable
        const fallback = buildGuidedReply(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            ...fallback,
            isError: true,
            text: `I couldn’t reach our live AI server just now, so here is a built-in guided reply instead:\n\n${fallback.text}`,
          },
        ]);
        setLoading(false);
        return;
      }
    }

    // Built-in safe, on-device guided responder (default while backend placeholder is unconfigured)
    window.setTimeout(() => {
      setMessages((prev) => [...prev, buildGuidedReply(trimmed)]);
      setLoading(false);
    }, reducedMotion ? 180 : 620);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const hasUserMessages = messages.some((m) => m.sender === 'user');

  return (
    <div className="animate-fade-in">
      {/* Calm top intro */}
      <section className="glass-header-band">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                AI Support &amp; Information Tool
              </p>
              <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#1C2A24] sm:text-4xl">
                Talk to the CalmaraHealth guide.
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#46584F] sm:text-base">
                A gentle, automated conversation space to explore feelings, get plain-language
                ideas, try grounding, or find the right topic or human support.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'urgent-help' })}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#8C3B36] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#732F2B] md:self-auto"
            >
              <LifeBuoy className="h-4 w-4" aria-hidden="true" />
              Get urgent help
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-7 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-10">
        {/* Main chat column */}
        <div className="glass-card flex flex-col overflow-hidden rounded-[2rem] lg:col-span-8">
          {/* Persistent chat header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE4D8] bg-[#F7F4ED] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3B6E57] text-white">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#1F2D27]">Calmara AI Guide</p>
                <p className="text-[11px] text-[#54665D]">
                  {isBackendConfigured
                    ? 'Connected via configured backend · Info tool, not a therapist'
                    : 'Built-in offline guided demo · Info tool, not a therapist'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'urgent-help' })}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5C5BF] bg-[#FBF1EF] px-3 py-1.5 text-xs font-semibold text-[#843631] hover:bg-[#F5E3DF]"
              >
                <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                Urgent help
              </button>

              {confirmReset ? (
                <div className="flex items-center gap-1 rounded-full bg-white px-2 py-1 ring-1 ring-[#D4CFC2]">
                  <button
                    type="button"
                    onClick={startNewConversation}
                    className="rounded-full bg-[#2E5744] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    Clear chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-1 text-[11px] font-medium text-[#54665D]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => (hasUserMessages ? setConfirmReset(true) : startNewConversation())}
                  className="inline-flex items-center gap-1 rounded-full border border-[#D4CFC2] bg-white px-3 py-1.5 text-xs font-medium text-[#3F5149] hover:bg-[#EFEBE2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  New chat
                </button>
              )}
            </div>
          </div>

          {/* Messages feed */}
          <div
            className="flex-1 space-y-4 overflow-y-auto bg-[#FCFBF8] px-4 py-5 sm:px-6"
            style={{ minHeight: '400px', maxHeight: '560px' }}
            role="log"
            aria-live="polite"
            aria-label="Conversation with the CalmaraHealth AI guide"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-3xl px-5 py-3.5 text-sm sm:max-w-[82%] ${
                      isUser
                        ? 'rounded-br-md bg-[#2E5744] text-white'
                        : msg.isCrisis
                        ? 'rounded-bl-md border-2 border-[#C86E67] bg-[#FBF1EF] text-[#3B1E1C]'
                        : 'rounded-bl-md border border-[#E5DFD2] bg-white text-[#23322B]'
                    }`}
                  >
                    {msg.isCrisis && (
                      <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8C3B36]">
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        Immediate human support recommended
                      </p>
                    )}

                    <FormattedText text={msg.text} />

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        {msg.actions.map((act) => (
                          <button
                            key={act.label}
                            type="button"
                            onClick={() => onNavigate(act.route)}
                            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              act.tone === 'urgent'
                                ? 'bg-[#8C3B36] text-white hover:bg-[#732F2B]'
                                : act.tone === 'sky'
                                ? 'bg-[#E2EDF3] text-[#1F3E4E] hover:bg-[#D1E3EC]'
                                : 'bg-[#E4EFE8] text-[#1F3D2F] hover:bg-[#D2E5D9]'
                            }`}
                          >
                            {act.label}
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {isUser && msg.piiReminder && (
                    <p className="mt-1.5 max-w-[82%] rounded-xl bg-[#FDF5EE] px-3 py-1.5 text-[11px] text-[#7A4428]">
                      Gentle privacy reminder: it looks like your message may include a phone
                      number, email, or personal detail. Please avoid sharing identifying info here.
                    </p>
                  )}

                  {msg.timestamp && (
                    <span className="mt-1 px-2 text-[10px] text-[#788880]">
                      {isUser ? 'You' : 'Calmara AI'} · {msg.timestamp}
                    </span>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-1.5 rounded-3xl rounded-bl-md border border-[#E5DFD2] bg-white px-5 py-3.5 text-xs text-[#54665D]">
                  <span className="sr-only">Calmara AI is writing a gentle reply</span>
                  {reducedMotion ? (
                    <span>Writing a reply…</span>
                  ) : (
                    <>
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#6B9B83]" style={{ animationDelay: '0ms' }} />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#6B9B83]" style={{ animationDelay: '150ms' }} />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#6B9B83]" style={{ animationDelay: '300ms' }} />
                    </>
                  )}
                </div>
              </div>
            )}

            <div ref={scrollAnchorRef} />
          </div>

          {/* Starter prompts (shown while fresh) */}
          {!hasUserMessages && (
            <div className="border-t border-[#EFEAE0] bg-[#FAF8F4] px-4 py-3 sm:px-6">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#62746B]">
                Not sure where to start? Tap a prompt:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-full border border-[#D8D3C6] bg-white px-3 py-1.5 text-xs text-[#31443B] transition-colors hover:border-[#A9C9B6] hover:bg-[#EFF6F2]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E6E0D4] bg-white p-3.5 sm:p-4"
          >
            <label htmlFor="chat-message-input" className="sr-only">
              Write a message to the CalmaraHealth AI guide
            </label>
            <div className="flex items-end gap-2.5">
              <textarea
                ref={inputRef}
                id="chat-message-input"
                rows={2}
                maxLength={1200}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Write a note here… (Please avoid full names, addresses, or passwords)"
                className="max-h-36 flex-1 resize-none rounded-2xl border border-[#D4CFC2] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1F2D27] placeholder:text-[#788880] focus:border-[#3B6E57] focus:bg-white"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#3B6E57] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2E5744] disabled:opacity-45"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
            <p className="mt-2 text-[11px] text-[#63756C]">
              Press Enter to send · Shift+Enter for a new line · Not a substitute for professional
              care or emergency services.
            </p>
          </form>
        </div>

        {/* Right sidebar: Honest boundaries, storage consent & configuration status */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Honest AI Mode Status */}
          <div className="glass-card-sky rounded-3xl p-5 text-xs leading-relaxed text-[#354B57]">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#1E3642]">
              <Info className="h-4 w-4 text-[#3B6980]" aria-hidden="true" />
              {isBackendConfigured ? 'Live AI Backend Connected' : 'Built-In Guided Mode (Demo)'}
            </p>
            <p className="mt-2">
              {isBackendConfigured
                ? 'Messages are routed through the configured secure server endpoint without storing API keys in the browser.'
                : 'No external AI service is connected yet — we will never pretend it is. Right now, this chat uses safe, curated, on-device guided responses and crisis checks with zero API keys in the browser.'}
            </p>

            <button
              type="button"
              onClick={() => setShowAdminInfo((s) => !s)}
              aria-expanded={showAdminInfo}
              className="mt-3 inline-flex items-center gap-1 font-semibold text-[#2D5266] hover:underline underline-offset-4"
            >
              For admins: connecting a real AI
              {showAdminInfo ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            {showAdminInfo && (
              <div className="mt-2.5 rounded-2xl bg-white/90 p-3.5 text-[11px] text-[#3F535E]">
                Add your secure backend proxy URL to{' '}
                <code className="rounded bg-[#E7EFF3] px-1 py-0.5 font-mono">
                  SITE_CONFIG.integrations.aiBackendEndpoint
                </code>{' '}
                inside <code className="rounded bg-[#E7EFF3] px-1 py-0.5 font-mono">src/data/siteConfig.ts</code>.
                Keep your AI provider API key strictly on the server — never in frontend code.
              </div>
            )}
          </div>

          {/* What I can & cannot do */}
          <div className="glass-card rounded-3xl p-5 text-xs leading-relaxed text-[#42544C]">
            <h2 className="font-sans text-sm font-semibold text-[#1F2D27]">
              Important to know before chatting
            </h2>
            <ul className="mt-3 space-y-2.5">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1F2D27]">Support &amp; info only:</strong> Not a
                  therapist, doctor, or diagnostic tool. I will never diagnose you or suggest
                  medications.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6980]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1F2D27]">Protect your privacy:</strong> Please do not
                  share full names, addresses, phone numbers, passwords, or ID numbers. We cannot
                  guarantee absolute confidentiality.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <LifeBuoy className="mt-0.5 h-4 w-4 shrink-0 text-[#8C3B36]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1F2D27]">In danger right now?</strong> Never rely solely
                  on a chatbot. Contact local emergency services, a trusted person, or our{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'urgent-help' })}
                    className="font-semibold text-[#8C3B36] underline underline-offset-2"
                  >
                    Urgent Help page
                  </button>
                  .
                </span>
              </li>
            </ul>
          </div>

          {/* Storage / Consent control (OFF by default!) */}
          <div className="glass-card rounded-3xl p-5 text-xs leading-relaxed text-[#46574F]">
            <h2 className="font-sans text-sm font-semibold text-[#1F2D27]">
              Conversation storage:{' '}
              <span className={storageConsent ? 'text-[#2E5744]' : 'text-[#5C6E65]'}>
                {storageConsent ? 'Saved on this device' : 'Not saved (recommended)'}
              </span>
            </h2>
            <p className="mt-1.5">
              By default, we do <strong>not</strong> store your messages. They stay only in
              temporary page memory and vanish when you refresh or tap New chat.
            </p>

            {storageConsent ? (
              <button
                type="button"
                onClick={handleDisableStorage}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4CFC2] bg-white px-4 py-2 font-semibold text-[#843631] hover:bg-[#FBF1EF]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Stop saving &amp; delete stored chat
              </button>
            ) : showConsentPrompt ? (
              <div className="mt-3 rounded-2xl border border-[#D4E2DA] bg-white p-3.5">
                <p className="font-semibold text-[#1F2D27]">Before turning on device saving:</p>
                <p className="mt-1 text-[11px] text-[#495B53]">
                  This stores your chat text unencrypted inside this browser’s local storage so it
                  survives a refresh. Anyone else who uses this device and browser could read it. We
                  recommend leaving saving off — especially on shared devices.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleEnableStorage}
                    className="rounded-full bg-[#3B6E57] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2E5744]"
                  >
                    I understand — save locally
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConsentPrompt(false)}
                    className="rounded-full border border-[#D4CFC2] px-3.5 py-1.5 text-[11px] font-medium text-[#46574F]"
                  >
                    Keep off
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowConsentPrompt(true)}
                className="mt-3 rounded-full border border-[#D4CFC2] bg-white px-4 py-2 font-semibold text-[#2E4239] hover:bg-[#EFEBE2]"
              >
                Learn about optional saving
              </button>
            )}
          </div>

          {/* Quick link to human options */}
          <div className="glass-card-warm rounded-3xl p-5 text-xs leading-relaxed text-[#4E3C31]">
            <p className="font-semibold text-[#2B2019]">Prefer talking to a real person?</p>
            <p className="mt-1">
              Talk online with the CalmaraHealth founder for free, or arrange a $10 in-person meetup
              via <strong className="font-semibold">{SITE_CONFIG.founder.email}</strong> (peer
              listening while therapists are Coming Soon).
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'find-support' })}
              className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#8E4B2B] hover:underline underline-offset-4"
            >
              See Find Support details <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
