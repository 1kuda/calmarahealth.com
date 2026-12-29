import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  Info,
  LifeBuoy,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { RouteState } from '../types';
import { SITE_CONFIG, VERIFIED_GLOBAL_DIRECTORIES } from '../data/siteConfig';
import { CommunityBanner } from '../components/CommunityBanner';

/**
 * ============================================================================
 * SAFE SPACE — CalmaraHealth's anonymous vent box with open, named replies
 * ============================================================================
 * How the privacy / identity model works (deliberate, and explained in UI):
 *
 * VENTING IS ANONYMOUS.
 *   - The vent form has NO name, email, phone, or account fields.
 *   - The API stores only { text, mood, likes, expires_at } (+ a hashed
 *     “poster token” — see below). It never reads IPs, user agents, or
 *     cookies, so a vent can never be traced back to its sender.
 *   - The one secret returned to the poster (posterToken, kept only in
 *     their browser) lets them reply to their own vent later and be
 *     shown as “Original poster” — still with no name attached.
 *
 * REPLIES ARE NOT ANONYMOUS.
 *   - Anyone can reply to a vent, but must give a first name or nickname.
 *     That way the venting person can recognise who is speaking to them
 *     and continue the conversation in the thread.
 *   - For safety, the UI actively discourages sharing phone numbers,
 *     social handles, or addresses in public replies: conversations stay
 *     in-thread, visible, and moderatable instead of moving to private
 *     channels between strangers.
 *
 * LIFETIME.
 *   - Poster chooses: 24 hours / 1 week / 1 month / Forever (suggested —
 *     pre-selected, because a lasting vent reminds later visitors that
 *     they are not alone). Expired vents (and their replies) disappear.
 *
 * Until the API/database is reachable (local preview), the page degrades
 * honestly to “demo mode”: examples + this device's posts/replies, and it
 * says so under the wall.
 * ============================================================================
 */

interface SafeSpacePageProps {
  onNavigate: (route: RouteState) => void;
}

type MoodId =
  | 'overwhelmed'
  | 'anxious'
  | 'sad'
  | 'angry'
  | 'tired'
  | 'lonely'
  | 'hopeful'
  | 'just-venting';

type VentDuration = '24h' | '1week' | '1month' | 'forever';

interface VentReply {
  id: string;
  ventId: string;
  /** Null for the original poster (anonymous vent, OP badge instead). */
  authorName: string | null;
  isOp: boolean;
  text: string;
  createdAt: number;
}

interface VentPost {
  id: string;
  text: string;
  mood: MoodId;
  likes: number;
  createdAt: number;
  /** Epoch ms, or null = stays up forever. */
  expiresAt: number | null;
  example?: boolean;
  replies: VentReply[];
}

const MAXLEN = 800;
const REPLY_MAXLEN = 600;
const API_ENDPOINT = SITE_CONFIG.integrations.safeSpaceEndpoint || '/api/safe-space';
const LIKED_KEY = 'calmarahealth_safe_space_liked';
const MINE_KEY = 'calmarahealth_safe_space_mine';
const LOCAL_KEY = 'calmarahealth_safe_space_local';
const TOKENS_KEY = 'calmarahealth_safe_space_tokens';
const REPLIES_KEY = 'calmarahealth_safe_space_local_replies';
const REPLY_NAME_KEY = 'calmarahealth_safe_space_reply_name';

const MOODS: { id: MoodId; label: string; dotClass: string; tagClass: string }[] = [
  { id: 'overwhelmed', label: 'Overwhelmed', dotClass: 'bg-[#A85E3B]', tagClass: 'border-[#EAD2C2] bg-[#FAF1EC] text-[#9A5533]' },
  { id: 'anxious', label: 'Anxious', dotClass: 'bg-[#3B6980]', tagClass: 'border-[#CEDCE4] bg-[#E7F0F5] text-[#3B6980]' },
  { id: 'sad', label: 'Sad', dotClass: 'bg-[#2D5266]', tagClass: 'border-[#C9D6DD] bg-[#E9EFF2] text-[#2D5266]' },
  { id: 'angry', label: 'Angry', dotClass: 'bg-[#8C3B36]', tagClass: 'border-[#E8C9C4] bg-[#FBF1EF] text-[#8C3B36]' },
  { id: 'tired', label: 'Tired', dotClass: 'bg-[#8A7A5C]', tagClass: 'border-[#E0D8C4] bg-[#F4F0E4] text-[#6E6046]' },
  { id: 'lonely', label: 'Lonely', dotClass: 'bg-[#4C8067]', tagClass: 'border-[#C6DDD0] bg-[#E8F2EC] text-[#2E5744]' },
  { id: 'hopeful', label: 'Hopeful', dotClass: 'bg-[#B07E2E]', tagClass: 'border-[#ECD9AE] bg-[#FFF6DE] text-[#8A6420]' },
  { id: 'just-venting', label: 'Just venting', dotClass: 'bg-[#63756C]', tagClass: 'border-[#DDD7CA] bg-[#EFEBE2] text-[#495B53]' },
];

const DURATIONS: { id: VentDuration; label: string; hint: string; badge?: string; ms: number | null }[] = [
  {
    id: 'forever',
    label: 'Forever',
    hint: 'Stays up — so others who feel the same know they are not alone.',
    badge: 'Suggested',
    ms: null,
  },
  { id: '24h', label: '24 hours', hint: 'Disappears tomorrow, replies and all.', ms: 24 * 60 * 60 * 1000 },
  { id: '1week', label: 'One week', hint: 'Gone after 7 days.', ms: 7 * 24 * 60 * 60 * 1000 },
  { id: '1month', label: 'One month', hint: 'Gone after 30 days.', ms: 30 * 24 * 60 * 60 * 1000 },
];

const AVATAR_COLORS = ['#3B6E57', '#3B6980', '#A85E3B', '#8C3B36', '#2D5266', '#4C8067', '#9A5533', '#63756C'];

function moodById(id: string): (typeof MOODS)[number] {
  return MOODS.find((m) => m.id === id) ?? MOODS[MOODS.length - 1];
}

function timeAgo(ts: number): string {
  const seconds = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function expiryLabel(post: VentPost): string {
  if (!post.expiresAt) return 'Stays up · Forever';
  const diff = post.expiresAt - Date.now();
  if (diff <= 0) return 'Ending now';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `Ends in ${Math.max(1, minutes)}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Ends in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Ends in ${days}d`;
}

function normalizeExpiry(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (typeof value === 'string' && value) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function normalizeReply(raw: Partial<VentReply>, ventId: string): VentReply | null {
  const text = String(raw.text ?? '').trim();
  if (!raw.id || !text) return null;
  return {
    id: String(raw.id),
    ventId,
    authorName: raw.isOp ? null : String(raw.authorName ?? '').trim() || null,
    isOp: !!raw.isOp,
    text,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
  };
}

function normalizePost(raw: Partial<VentPost>): VentPost | null {
  const text = String(raw.text ?? '').trim();
  if (!raw.id || !text) return null;
  const id = String(raw.id);
  const replies = Array.isArray(raw.replies)
    ? raw.replies
        .map((r) => normalizeReply(r as Partial<VentReply>, id))
        .filter((r): r is VentReply => r !== null)
        .sort((a, b) => a.createdAt - b.createdAt)
    : [];
  return {
    id,
    text,
    mood: moodById(String(raw.mood ?? '')).id,
    likes: typeof raw.likes === 'number' ? raw.likes : 0,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    expiresAt: normalizeExpiry(raw.expiresAt),
    example: !!raw.example,
    replies,
  };
}

/**
 * Starter examples so the wall (and its conversations) never look empty on
 * day one. Clearly tagged "Example". Before launch, set to [] or replace.
 */
const SEED_POSTS: VentPost[] = [
  {
    id: 'seed-1',
    example: true,
    mood: 'overwhelmed',
    expiresAt: null,
    text: "Everyone keeps saying I'm so strong and I have it all together. I'm so tired of being the strong one. I just want one day where I don't have to hold it together for everybody.",
    likes: 24,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    replies: [
      {
        id: 'seed-1-r1',
        ventId: 'seed-1',
        authorName: 'Tendai',
        isOp: false,
        text: 'I hear you. Being “the strong one” is such a lonely job. You’re allowed to not be okay here.',
        createdAt: Date.now() - 1000 * 60 * 60 * 1.5,
      },
      {
        id: 'seed-1-r2',
        ventId: 'seed-1',
        authorName: null,
        isOp: true,
        text: 'Thank you for saying that. I’ve been holding this in for months.',
        createdAt: Date.now() - 1000 * 60 * 60 * 1.2,
      },
      {
        id: 'seed-1-r3',
        ventId: 'seed-1',
        authorName: 'Rudo',
        isOp: false,
        text: 'Same here, honestly. Reading this made me feel a little less alone too.',
        createdAt: Date.now() - 1000 * 60 * 45,
      },
    ],
  },
  {
    id: 'seed-2',
    example: true,
    mood: 'anxious',
    expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 6,
    text: "I keep replaying one small embarrassing thing I said months ago, over and over, at 2am. My brain won't let it go. Just needed to say that somewhere nobody knows me.",
    likes: 18,
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    replies: [],
  },
  {
    id: 'seed-3',
    example: true,
    mood: 'lonely',
    expiresAt: Date.now() + 1000 * 60 * 60 * 5,
    text: 'I have people around me all day and still feel completely alone. Is that normal? Sometimes I wonder if anyone would notice if I just went quiet.',
    likes: 31,
    createdAt: Date.now() - 1000 * 60 * 60 * 9,
    replies: [
      {
        id: 'seed-3-r1',
        ventId: 'seed-3',
        authorName: 'Kuda',
        isOp: false,
        text: 'We would notice. And yes — it can happen even surrounded by people. I’m glad you said it out loud here.',
        createdAt: Date.now() - 1000 * 60 * 60 * 8,
      },
    ],
  },
  {
    id: 'seed-4',
    example: true,
    mood: 'hopeful',
    expiresAt: null,
    text: "Small win today: I got out of bed, showered, and ate a proper meal even though my brain said not to. Posting here because I can't say it out loud at home. We move, slowly.",
    likes: 42,
    createdAt: Date.now() - 1000 * 60 * 60 * 26,
    replies: [],
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable — the page still works in-memory.
  }
}

function avatarColor(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export function SafeSpacePage({ onNavigate }: SafeSpacePageProps) {
  const [posts, setPosts] = useState<VentPost[]>(SEED_POSTS);
  const [storageMode, setStorageMode] = useState<'live' | 'demo'>('demo');
  const [text, setText] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [mood, setMood] = useState<MoodId>('just-venting');
  const [duration, setDuration] = useState<VentDuration>('forever');
  const [filter, setFilter] = useState<MoodId | 'all'>('all');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() => readJson(LIKED_KEY, {}));
  const [myIds, setMyIds] = useState<Record<string, boolean>>(() => readJson(MINE_KEY, {}));
  const [tokens, setTokens] = useState<Record<string, string>>(() => readJson(TOKENS_KEY, {}));
  const [localReplies, setLocalReplies] = useState<Record<string, VentReply[]>>(() =>
    readJson(REPLIES_KEY, {})
  );

  const [openThreadId, setOpenThreadId] = useState<string | null>('seed-1');
  const [replyName, setReplyName] = useState<string>(() => readJson(REPLY_NAME_KEY, ''));
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});
  const [replySubmittingId, setReplySubmittingId] = useState<string | null>(null);

  const helplineDir = VERIFIED_GLOBAL_DIRECTORIES[0];

  const isActive = (p: VentPost) => !p.expiresAt || p.expiresAt > Date.now();
  const isMine = (p: VentPost) => !!myIds[p.id] || !!tokens[p.id];

  // Load the shared wall (with threads) when the API is reachable.
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);

    const mergeLocal = (list: VentPost[]): VentPost[] => {
      const seen = new Set(list.map((p) => p.id));
      const merged = [...list];
      for (const raw of readJson<unknown[]>(LOCAL_KEY, [])) {
        const local = normalizePost(raw as Partial<VentPost>);
        if (local && !seen.has(local.id) && isActive(local)) merged.unshift(local);
      }
      const savedReplies = readJson<Record<string, VentReply[]>>(REPLIES_KEY, {});
      for (const post of merged) {
        const extra = savedReplies[post.id] ?? [];
        if (extra.length) {
          const have = new Set(post.replies.map((r) => r.id));
          post.replies = [
            ...post.replies,
            ...extra.filter((r) => !have.has(r.id)).map((r) => ({ ...r, ventId: post.id })),
          ].sort((a, b) => a.createdAt - b.createdAt);
        }
      }
      return merged.filter(isActive).sort((a, b) => b.createdAt - a.createdAt);
    };

    fetch(API_ENDPOINT, { headers: { Accept: 'application/json' }, signal: controller.signal })
      .then(async (res) => {
        window.clearTimeout(timeout);
        if (!res.ok) throw new Error('api_unavailable');
        return (await res.json()) as { posts?: unknown[]; storage?: string };
      })
      .then((data) => {
        if (cancelled) return;
        const serverPosts: VentPost[] = Array.isArray(data.posts)
          ? data.posts
              .map((raw) => normalizePost(raw as Partial<VentPost>))
              .filter((p): p is VentPost => p !== null)
          : [];
        setStorageMode('live');
        setPosts(mergeLocal(serverPosts.length ? [...serverPosts, ...SEED_POSTS] : SEED_POSTS));
      })
      .catch(() => {
        window.clearTimeout(timeout);
        if (!cancelled) setPosts(mergeLocal(SEED_POSTS));
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep “x min ago” / “ends in …” labels fresh without a reload.
  useEffect(() => {
    const t = window.setInterval(() => setPosts((prev) => [...prev]), 60000);
    return () => window.clearInterval(t);
  }, []);

  const persistMinePosts = (all: VentPost[], mine: Record<string, boolean>) => {
    writeJson(LOCAL_KEY, all.filter((p) => mine[p.id]).slice(0, 50));
  };

  const visiblePosts = posts.filter((p) => isActive(p) && (filter === 'all' || p.mood === filter));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setConfirmation('Almost… give us a little more than that — a sentence or two is plenty.');
      return;
    }
    if (honeypot) return; // Bot trap — silently drop.
    if (submitting) return;

    setSubmitting(true);
    setConfirmation(null);
    const chosen = DURATIONS.find((d) => d.id === duration) ?? DURATIONS[0];
    const vent: VentPost = {
      id: `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`,
      text: trimmed.slice(0, MAXLEN),
      mood,
      likes: 0,
      createdAt: Date.now(),
      expiresAt: chosen.ms ? Date.now() + chosen.ms : null,
      replies: [],
    };

    let shared = false;
    let posterToken: string | undefined;
    try {
      const res = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Only vent content leaves the browser — never who wrote it.
        body: JSON.stringify({
          text: vent.text,
          mood: vent.mood,
          expiresIn: vent.expiresAt ? duration : 'forever',
          website: '',
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { post?: VentPost; posterToken?: string };
        if (data.post?.id) vent.id = data.post.id;
        vent.expiresAt = normalizeExpiry(data.post?.expiresAt) ?? vent.expiresAt;
        posterToken = data.posterToken;
        shared = true;
      }
    } catch {
      shared = false;
    }

    const nextMine = { ...myIds, [vent.id]: true };
    setMyIds(nextMine);
    writeJson(MINE_KEY, nextMine);
    if (posterToken) {
      const nextTokens = { ...tokens, [vent.id]: posterToken };
      setTokens(nextTokens);
      writeJson(TOKENS_KEY, nextTokens);
    }
    const nextPosts = [vent, ...posts.filter((p) => p.id !== vent.id)];
    setPosts(nextPosts);
    persistMinePosts(nextPosts, nextMine);
    if (filter !== 'all' && filter !== vent.mood) setFilter('all');
    setOpenThreadId(vent.id);
    setText('');
    setSubmitting(false);
    setConfirmation(
      shared
        ? 'It’s out of your hands now. Thank you for trusting this space — your vent is on the wall with no name attached, ever. People can reply by their first name, and you can answer as “Original poster”. Be kind to yourself today.'
        : 'Thank you for trusting this space. Your vent is saved on this device for now (demo mode until the shared database is connected — see SAFE_SPACE_SETUP.md).'
    );
  };

  const toggleFeel = (post: VentPost) => {
    const already = !!likedIds[post.id];
    const nextLiked = { ...likedIds };
    if (already) delete nextLiked[post.id];
    else nextLiked[post.id] = true;
    setLikedIds(nextLiked);
    writeJson(LIKED_KEY, nextLiked);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id ? { ...p, likes: Math.max(0, (p.likes ?? 0) + (already ? -1 : 1)) } : p
      )
    );
    if (!post.example && storageMode === 'live') {
      fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: already ? 'unlike' : 'like', id: post.id }),
      }).catch(() => undefined);
    }
  };

  const handleReplySubmit = async (post: VentPost, e: FormEvent) => {
    e.preventDefault();
    const draft = (replyDrafts[post.id] ?? '').trim();
    const mine = isMine(post);
    const name = replyName.trim();

    if (draft.length < 2) {
      setReplyErrors((prev) => ({ ...prev, [post.id]: 'Write a little more — a sentence or two is plenty.' }));
      return;
    }
    if (!mine && name.length < 2) {
      setReplyErrors((prev) => ({
        ...prev,
        [post.id]:
          'Please add your first name or a nickname. Replies here aren’t anonymous — that’s how the person who vented can recognise you and talk back.',
      }));
      return;
    }
    if (replySubmittingId) return;

    setReplySubmittingId(post.id);
    setReplyErrors((prev) => {
      const next = { ...prev };
      delete next[post.id];
      return next;
    });

    const reply: VentReply = {
      id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`,
      ventId: post.id,
      authorName: mine ? null : name.slice(0, 30),
      isOp: mine,
      text: draft.slice(0, REPLY_MAXLEN),
      createdAt: Date.now(),
    };

    let savedToServer = false;
    if (!post.example && storageMode === 'live') {
      try {
        const res = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'reply',
            ventId: post.id,
            text: reply.text,
            authorName: reply.authorName,
            posterToken: tokens[post.id],
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { reply?: VentReply };
          if (data.reply?.id) {
            reply.id = data.reply.id;
            reply.isOp = !!data.reply.isOp;
            savedToServer = true;
          }
        }
      } catch {
        savedToServer = false;
      }
    }

    if (!mine) writeJson(REPLY_NAME_KEY, name); // Remember their chosen name for next time.

    const nextLocalReplies = {
      ...localReplies,
      [post.id]: [...(localReplies[post.id] ?? []), reply],
    };
    setLocalReplies(nextLocalReplies);
    writeJson(REPLIES_KEY, nextLocalReplies);

    const nextPosts = posts.map((p) =>
      p.id === post.id ? { ...p, replies: [...p.replies, reply] } : p
    );
    setPosts(nextPosts);
    persistMinePosts(nextPosts, myIds);
    setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
    setReplySubmittingId(null);
    void savedToServer;
  };

  const durationByPost = (post: VentPost) =>
    DURATIONS.find((d) => (d.ms === null ? post.expiresAt === null : post.expiresAt !== null && post.expiresAt - post.createdAt > d.ms / 2));

  return (
    <div className="animate-fade-in">
      {/* Header — same glass band as the rest of the site, over the live 3D water sanctuary */}
      <section className="glass-header-band relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6980]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Safe Space · Free &amp; Stigma-Free
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight text-[#1C2A24] sm:text-5xl">
            Let it out — no name attached, ever.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#46584F]">
            The Safe Space is CalmaraHealth’s anonymous vent box, and an open conversation space.
            Say the thing you can’t say out loud. People can reply using their first name — so you
            can recognise kind voices, talk back, and know you’re not carrying this alone.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { icon: Lock, label: 'Venting is completely anonymous' },
              { icon: MessageCircle, label: 'Replies use a first name (not anonymous)' },
              { icon: ShieldCheck, label: 'Kind, visible, moderatable threads' },
            ].map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD7CA] bg-white/85 px-3 py-2 text-xs font-semibold text-[#2E4239]"
              >
                <Icon className="h-3.5 w-3.5 text-[#3B6E57]" aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>

          <div className="mt-6 flex max-w-2xl items-start gap-2.5 rounded-2xl border border-[#C6DDD0] bg-white/85 p-4 text-xs leading-relaxed text-[#3F5149]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6E57]" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-[#1F2D27]">An honest reminder:</strong> The
              Safe Space is for everyday venting and peer support — it is{' '}
              <strong className="font-medium">not therapy, diagnosis, or a crisis service</strong>,
              and posts are not monitored around the clock. If you need immediate help, please use
              the Urgent Help page below.
            </p>
          </div>
        </div>

        {/* Gentle waterline where the glass band meets the sanctuary lake behind the page */}
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full sm:h-14"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 52 C 220 22, 420 78, 720 50 C 1020 22, 1220 70, 1440 42 L1440 90 L0 90 Z" fill="#3B6980" opacity="0.14" />
          <path d="M0 68 C 260 44, 520 86, 820 62 C 1080 42, 1260 76, 1440 58 L1440 90 L0 90 Z" fill="#4C8067" opacity="0.16" />
        </svg>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Vent form */}
          <section aria-labelledby="vent-heading" className="glass-card rounded-[2rem] p-6 sm:p-8 lg:col-span-5 lg:sticky lg:top-24">
            <div className="hero-text-halo">
              <h2 id="vent-heading" className="text-2xl font-medium text-[#1F2D27]">
                What’s on your mind?
              </h2>
              <p className="mt-1.5 text-sm text-[#4A5D54]">
                Shout, whisper, ramble — however it comes out is okay here. Go at your own pace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative mt-6" noValidate>
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
              />

              <label htmlFor="safe-space-box" className="text-sm font-semibold text-[#1F2D27]">
                Your vent <span className="font-normal text-[#63756C]">(anonymous — no name asked)</span>
              </label>
              <textarea
                id="safe-space-box"
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAXLEN))}
                rows={6}
                maxLength={MAXLEN}
                placeholder="Start wherever your thoughts are right now…"
                aria-describedby="safe-space-privacy-note"
                className="mt-3 w-full resize-y rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] p-4 text-base leading-relaxed text-[#1F2D27] placeholder:text-[#7D8E86] focus:border-[#3B6E57] focus:bg-white sm:text-sm"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p id="safe-space-privacy-note" className="inline-flex max-w-[75%] items-center gap-1.5 text-xs text-[#5A6C63]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                  We collect nothing that identifies you — your vent shows only “Someone”.
                </p>
                <p className={`text-xs font-semibold ${text.length > MAXLEN - 60 ? 'text-[#A85E3B]' : 'text-[#63756C]'}`}>
                  {text.length} / {MAXLEN}
                </p>
              </div>

              <fieldset className="mt-6">
                <legend className="text-sm font-semibold text-[#1F2D27]">
                  How does today feel? <span className="font-normal text-[#63756C]">(optional)</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MOODS.map((m) => {
                    const selected = mood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setMood(m.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-[#2E5744] text-white shadow-sm'
                            : 'bg-white text-[#3F5149] ring-1 ring-[#DDD7CA] hover:bg-[#EFEBE2]'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${m.dotClass}`} aria-hidden="true" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="text-sm font-semibold text-[#1F2D27]">
                  How long should this vent stay up?
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="How long this vent stays visible">
                  {DURATIONS.map((d) => {
                    const selected = duration === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setDuration(d.id)}
                        className={`relative rounded-2xl border p-3 text-left transition-colors ${
                          selected
                            ? 'border-[#2E5744] bg-[#E3EFE8] text-[#224033]'
                            : 'border-[#DDD7CA] bg-white text-[#3F5149] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        {d.badge && (
                          <span className="absolute -top-2 right-3 rounded-full bg-[#2E5744] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                            {d.badge}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5 text-sm font-bold">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {d.label}
                        </span>
                        <span className="mt-1 block text-[11px] leading-snug opacity-80">{d.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2E5744] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#224033] disabled:cursor-wait disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Releasing anonymously…' : 'Release it anonymously'}
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-[#63756C]">
                Publishing shows only your words, mood, and time. Please don’t include names,
                addresses, phone numbers, or anything that could identify you or someone else.
                People may reply by first name — you can answer as “Original poster”.
              </p>

              {confirmation && (
                <div
                  role="status"
                  aria-live="polite"
                  className="animate-fade-in mt-5 flex items-start gap-2.5 rounded-2xl border border-[#C6DDD0] bg-[#E8F2EC] p-4 text-sm leading-relaxed text-[#224033]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>{confirmation}</p>
                </div>
              )}
            </form>
          </section>

          {/* Wall + threads */}
          <section aria-labelledby="wall-heading" className="lg:col-span-7">
            <div className="hero-text-halo">
              <h2 id="wall-heading" className="text-2xl font-medium text-[#1F2D27] sm:text-3xl">
                Fresh from the Safe Space
              </h2>
              <p className="mt-1.5 text-sm text-[#4A5D54]">
                Real vents, real conversations. Vents are anonymous; replies carry a first name so
                you can recognise each other and talk back. Tap the heart when a post feels familiar.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter vents by feeling">
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  filter === 'all'
                    ? 'bg-[#1F2D27] text-white'
                    : 'bg-white text-[#3F5149] ring-1 ring-[#DDD7CA] hover:bg-[#EFEBE2]'
                }`}
              >
                Everything
              </button>
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={filter === m.id}
                  onClick={() => setFilter(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    filter === m.id
                      ? 'bg-[#1F2D27] text-white'
                      : 'bg-white text-[#3F5149] ring-1 ring-[#DDD7CA] hover:bg-[#EFEBE2]'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${m.dotClass}`} aria-hidden="true" />
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {visiblePosts.length === 0 ? (
                <div className="glass-card rounded-[1.5rem] p-8 text-center">
                  <p className="font-display text-lg font-medium text-[#1F2D27]">Quiet in here… for now</p>
                  <p className="mt-1.5 text-sm text-[#5A6C63]">
                    No vents with this feeling yet. Yours could be the first — and it stays anonymous.
                  </p>
                </div>
              ) : (
                visiblePosts.map((post) => {
                  const m = moodById(post.mood);
                  const liked = !!likedIds[post.id];
                  const mine = isMine(post);
                  const open = openThreadId === post.id;
                  const draft = replyDrafts[post.id] ?? '';
                  const threadError = replyErrors[post.id];
                  const chosenDuration = durationByPost(post);
                  return (
                    <article key={post.id} className="glass-card depth-lift animate-fade-in rounded-[1.5rem] p-5 sm:p-6">
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#1F2D27]">
                        {post.text}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5A6C63]">
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#E3EFE8] text-[#2E5744]" aria-hidden="true">
                            <Lock className="h-3.5 w-3.5" />
                          </span>
                          Someone · {timeAgo(post.createdAt)}
                          {mine && !post.example && (
                            <span className="rounded-full bg-[#2E5744] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                              Your vent
                            </span>
                          )}
                          {post.example && (
                            <span className="rounded-full bg-[#EFEBE2] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#8A7A5C]">
                              Example
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              post.expiresAt
                                ? 'bg-[#FAF1EC] text-[#9A5533]'
                                : 'bg-[#E8F2EC] text-[#224033]'
                            }`}
                            title={
                              post.expiresAt
                                ? `This vent disappears around ${new Date(post.expiresAt).toLocaleString()}`
                                : 'This vent stays up indefinitely, so others know they are not alone'
                            }
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {expiryLabel(post)}
                            {chosenDuration?.badge ? ' · Suggested' : ''}
                          </span>
                        </span>

                        <span className="inline-flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${m.tagClass}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${m.dotClass}`} aria-hidden="true" />
                            {m.label}
                          </span>
                          <button
                            type="button"
                            aria-pressed={liked}
                            aria-label={liked ? 'Remove your “I feel this too” from this post' : 'Mark “I feel this too” on this post'}
                            onClick={() => toggleFeel(post)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              liked
                                ? 'border-[#C6DDD0] bg-[#E8F2EC] text-[#224033]'
                                : 'border-[#DDD7CA] bg-white text-[#54665D] hover:border-[#EAD2C2] hover:bg-[#FAF1EC] hover:text-[#9A5533]'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} aria-hidden="true" />
                            {post.likes} · I feel this too
                          </button>
                          <button
                            type="button"
                            aria-expanded={open}
                            aria-controls={`thread-${post.id}`}
                            onClick={() => setOpenThreadId(open ? null : post.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              open
                                ? 'border-[#3B6980] bg-[#E7F0F5] text-[#2D5266]'
                                : 'border-[#DDD7CA] bg-white text-[#54665D] hover:border-[#CEDCE4] hover:bg-[#E7F0F5] hover:text-[#2D5266]'
                            }`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            {post.replies.length > 0
                              ? `${post.replies.length} ${post.replies.length === 1 ? 'reply' : 'replies'}`
                              : 'Join the conversation'}
                          </button>
                        </span>
                      </div>

                      {open && (
                        <div id={`thread-${post.id}`} className="animate-fade-in mt-5 rounded-3xl border border-[#DDD7CA] bg-[#FAF8F4]/85 p-4 sm:p-5">
                          {post.replies.length === 0 ? (
                            <p className="py-2 text-center text-sm text-[#63756C]">
                              No replies yet. Be the first kind voice here — use your first name so
                              they can recognise and reply to you.
                            </p>
                          ) : (
                            <ol className="space-y-4" aria-label={`Replies to this vent`}>
                              {post.replies.map((reply) => (
                                <li key={reply.id} className={`flex items-start gap-2.5 ${reply.isOp ? 'flex-row-reverse' : ''}`}>
                                  {reply.isOp ? (
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#2E5744] text-[10px] font-bold text-white" aria-hidden="true">
                                      OP
                                    </span>
                                  ) : (
                                    <span
                                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                                      style={{ backgroundColor: avatarColor(reply.authorName ?? '?') }}
                                      aria-hidden="true"
                                    >
                                      {(reply.authorName ?? '?').trim().charAt(0).toUpperCase()}
                                    </span>
                                  )}
                                  <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                                      reply.isOp
                                        ? 'rounded-tr-md border border-[#C6DDD0] bg-[#E3EFE8]'
                                        : 'rounded-tl-md border border-[#DDD7CA] bg-white'
                                    }`}
                                  >
                                    <p className="flex flex-wrap items-center gap-1.5 text-xs">
                                      {reply.isOp ? (
                                        <>
                                          <strong className="font-bold text-[#224033]">Original poster</strong>
                                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2E5744] ring-1 ring-[#C6DDD0]">
                                            The venting person
                                          </span>
                                        </>
                                      ) : (
                                        <strong className="font-bold text-[#224033]">{reply.authorName}</strong>
                                      )}
                                      <time className="font-normal text-[#63756C]" dateTime={new Date(reply.createdAt).toISOString()}>
                                        · {timeAgo(reply.createdAt)}
                                      </time>
                                    </p>
                                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#1F2D27]">
                                      {reply.text}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ol>
                          )}

                          <form onSubmit={(e) => handleReplySubmit(post, e)} className="mt-5 border-t border-[#E6E0D4] pt-4" noValidate>
                            {mine ? (
                              <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5744]">
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                This is your vent — you’ll appear as “Original poster”, still anonymous.
                              </p>
                            ) : (
                              <div className="mb-3">
                                <label htmlFor={`reply-name-${post.id}`} className="text-xs font-bold text-[#1F2D27]">
                                  Replying as <span className="font-semibold text-[#A85E3B]">(required — replies aren’t anonymous)</span>
                                </label>
                                <input
                                  id={`reply-name-${post.id}`}
                                  type="text"
                                  value={replyName}
                                  onChange={(e) => setReplyName(e.target.value.slice(0, 30))}
                                  maxLength={30}
                                  autoComplete="nickname"
                                  placeholder="Your first name or nickname — e.g. Tendai"
                                  className="mt-1.5 w-full rounded-full border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm text-[#1F2D27] placeholder:text-[#7D8E86] focus:border-[#3B6E57] sm:max-w-xs"
                                />
                              </div>
                            )}

                            <label htmlFor={`reply-box-${post.id}`} className="sr-only">
                              {mine ? 'Reply to the people responding to your vent' : 'Write your reply'}
                            </label>
                            <div className="flex items-end gap-2">
                              <textarea
                                id={`reply-box-${post.id}`}
                                value={draft}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value.slice(0, REPLY_MAXLEN) }))
                                }
                                rows={2}
                                maxLength={REPLY_MAXLEN}
                                placeholder={
                                  mine
                                    ? 'Thank them, answer, keep talking — as Original poster…'
                                    : 'Say something kind and human…'
                                }
                                aria-describedby={`reply-note-${post.id}`}
                                className="flex-1 resize-y rounded-2xl border border-[#DDD7CA] bg-white p-3.5 text-sm leading-relaxed text-[#1F2D27] placeholder:text-[#7D8E86] focus:border-[#3B6E57]"
                              />
                              <button
                                type="submit"
                                disabled={replySubmittingId === post.id}
                                aria-label="Send reply"
                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3B6980] text-white transition-colors hover:bg-[#2D5266] disabled:opacity-60"
                              >
                                <Send className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                              <p id={`reply-note-${post.id}`} className="max-w-xl text-[11px] leading-snug text-[#63756C]">
                                Please don’t share phone numbers, social handles, addresses, or meetup
                                plans in public replies — keep the conversation here, where it’s visible
                                and can be moderated. Just {draft.length}/{REPLY_MAXLEN}.
                              </p>
                              {threadError && (
                                <p role="alert" className="text-[11px] font-semibold text-[#8C3B36]">
                                  {threadError}
                                </p>
                              )}
                            </div>
                          </form>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-[#63756C]" aria-live="polite">
              {storageMode === 'live'
                ? 'Live wall — vents are anonymous, replies carry a first name, and vents end on the schedule their poster chose (Forever posts stay up so nobody feels alone).'
                : 'Showing examples plus anything you send or reply from this device. Once the shared database is connected (see SAFE_SPACE_SETUP.md), every visitor shares the same wall and threads.'}
            </p>
          </section>
        </div>

        {/* Safety strip */}
        <section
          aria-labelledby="safe-space-safety-heading"
          className="mt-12 flex flex-col gap-4 rounded-[2rem] border border-[#E8C9C4] bg-[#FBF1EF]/90 p-6 sm:flex-row sm:items-start sm:p-8"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#8C3B36]" aria-hidden="true">
            <LifeBuoy className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="safe-space-safety-heading" className="text-xl font-medium text-[#6B2F2B]">
              A gentle note before you vent — or reply
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#74423D]">
              The Safe Space is for everyday venting and peer support — it isn’t monitored around
              the clock and can’t respond in a crisis. If you might act on urges to hurt yourself,
              or you’re in immediate danger, please don’t wait for a reply here: open Urgent Help
              for vetted crisis lines in your country, or contact a trusted person right away.
              And when replying, keep contact details (phone numbers, social handles, meetup
              plans) out of public threads — a first name and a kind conversation here are safer
              for everyone.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'urgent-help' })}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8C3B36] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#732F2B]"
              >
                <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                Get urgent help
              </button>
              {helplineDir && (
                <a
                  href={helplineDir.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C9C4] bg-white px-4 py-2.5 text-xs font-semibold text-[#843631] transition-colors hover:bg-[#F5E3DF]"
                >
                  {helplineDir.name}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onNavigate({ page: 'talk-ai' })}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD7CA] bg-white px-4 py-2.5 text-xs font-semibold text-[#2E4239] transition-colors hover:bg-[#EFEBE2]"
              >
                Talk to the AI Guide
              </button>
            </div>
          </div>
        </section>

        <div className="mt-10">
          <CommunityBanner />
        </div>
      </div>
    </div>
  );
}
