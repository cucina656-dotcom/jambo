import SocialLifeLanding from "../components/social/SocialLifeLanding";
import { createPortal } from "react-dom";
// GWAMO_HOME_CONNECT_TV_PUBLIC_FINAL_20260831
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  memo,
} from "react";
import {
  ShoppingBasket,
  X,
  Menu,
  Send,
  MessageSquare,
  LogIn,
  LogOut,
  User,
  Pencil,
  Check,
  CheckCircle,
  Clock,
  ShieldX,
  Wallet,
  Inbox,
  Mail,
  Plus,
  Newspaper,
  UtensilsCrossed,
  Users,
  Tag,
  Star,
  Paperclip,
  Image as ImageIcon,
  Video,
  FileText,
  Search,
  CheckCheck,
  Phone,
  Heart,
  Info,
  HelpCircle,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import countries from "world-countries";

const ALL_COUNTRIES = countries
  .filter((country) => country.cca2 && country.name?.common)
  .map((country) => ({
    code: country.cca2,
    name: country.name.common,
    flag: country.cca2
      .toUpperCase()
      .replace(/[A-Z]/g, (letter) =>
        String.fromCodePoint(127397 + letter.charCodeAt(0))
      ),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));


const API_URL = "https://kitchenbrain.cucina656.workers.dev";
const DEFAULT_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const DEFAULT_MEDIA_LABEL = "Service media";
const IS_DEV = Boolean(
  typeof import.meta !== "undefined" && import.meta.env && import.meta.env.DEV,
);

function devWarn(...args) {
  if (IS_DEV) console.warn(...args);
}
function devError(...args) {
  if (IS_DEV) console.error(...args);
}

function getDisplayPostTitle(value = "") {
  const title = String(value || "").trim();
  if (!title) return "";
  const automaticTitles = new Set(["pepper", "chillax"]);
  return automaticTitles.has(title.toLowerCase()) ? "" : title;
}
function getPostType(post = {}) {
  const explicitType = String(post.post_type || "").trim().toLowerCase();
  if (["offer", "need", "exchange", "moment"].includes(explicitType)) {
    return explicitType;
  }
  const title = String(post.title || post.service_charge_per_minute || "")
    .trim()
    .toLowerCase();
  const details = String(
    post.subtitle || post.service_description || post.description || "",
  ).toLowerCase();
  if (
    post.moment_kind ||
    ["song saying", "movie saying", "recommendation", "my story"].includes(
      title,
    )
  ) {
    return "moment";
  }
  if (
    post.exchange_need ||
    title === "trade skills" ||
    details.includes("i can give:") ||
    details.includes("i need:")
  ) {
    return "exchange";
  }
  if (
    title.startsWith("budget:") ||
    details.includes("\nneeded:") ||
    details.startsWith("needed:")
  ) {
    return "need";
  }
  return "offer";
}

const DEFAULT_LOGO =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' rx='100' fill='%23111827'/%3E%3Ccircle cx='100' cy='76' r='36' fill='%239CA3AF'/%3E%3Cpath d='M38 174c6-38 29-58 62-58s56 20 62 58' fill='%239CA3AF'/%3E%3C/svg%3E";
const IMAGE_FALLBACK_SRC =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%2306101f'/%3E%3Ccircle cx='100' cy='82' r='28' fill='%23234061'/%3E%3Crect x='55' y='128' width='90' height='16' rx='8' fill='%23234061'/%3E%3C/svg%3E";

const INITIAL_PAGE_LIMIT = 5;
const LOAD_MORE_LIMIT = 5;
const MAX_WATCH_SECONDS_PER_REQUEST = 30;
const SESSION_TOKEN_KEY = "time-market-session-token";
const USER_DATA_KEY = "time-market-user-data";
const MESSAGE_POLL_INTERVAL_MS = 2000;
const VERIFICATION_REFRESH_INTERVAL_MS = 60000;
const REACTION_COUNTS_POLL_INTERVAL_MS = 12000;
const INBOX_POLL_INTERVAL_MS = 5000;
const PIN_RESET_STATUS_POLL_INTERVAL_MS = 4000;
const TOAST_DURATION_MS = 4200;
const PERSONAL_PIN_PATTERN = /^\d{8}$/;
const PIN_AUTH_METHOD = "phone_pin";
const CHAT_DRAFT_PREFIX = "gwamo-chat-draft:";
const noop = () => {};

const CATEGORY_TABS = [
  { key: "time-market", label: "Trendz", emoji: "📈" },
  { key: "online", label: "Live", emoji: "🎙️" },
  { key: "social-life", label: "Friends", emoji: "👋" },
];

const CATEGORY_META = {
  connect: {
    label: "Connect",
    blurb:
      "Find a friend for life, a relationship, a sponsor or supporter, a mentor, or another meaningful connection.",
  },
  "social-news": { label: "Social News", blurb: "Open Social News at social.com." },
  kitchen: { label: "Kitchen", blurb: "Food and kitchen services are coming to Gwamo." },
  deals: { label: "Deals", blurb: "Offers, discounts and useful local deals are coming to Gwamo." },
};

const INFO_CONTENT = {
   about: {
    title: "About Gwamo",
    eyebrow: "Your Voice. Your Story. Your Value.",

    body:
      "Gwamo is a social platform built around people, connections, creativity, and opportunities. We believe every person has something valuable to offer — a story, an idea, a talent, a relationship, a skill, or simply their time. Gwamo brings people together to express themselves, discover others, build relationships, and create opportunities.",

    sections: [
      {
        title: "💬 Share Your Voice",
        body:
          "Have something to say? Share your thoughts, stories, photos, and videos. Let people discover your ideas, experiences, and perspective.",
      },
      {
        title: "📈 Discover Trendz",
        body:
          "Explore what people are sharing, discover interesting stories, and connect with conversations happening around you.",
      },
      {
        title: "👋 Friends",
        body:
          "Find people who share your vibe and interests, play the Friend Game, discover friendship stories, and make plans together.",
      },
      {
        title: "🎵 Music & Entertainment",
        body:
          "Discover songs, creativity, and entertainment while connecting with people through shared experiences.",
      },
      {
        title: "🌟 Discover Opportunities",
        body:
          "Everyone has something valuable to offer. Gwamo believes people's time, knowledge, talents, and abilities can create opportunities for others.",
      },
      {
        title: "🌍 Our Vision",
        body:
          "Our vision is to build a platform where social connections and real-life opportunities meet. A place where people do more than scroll — they participate, express themselves, connect, and create value.",
      },
      {
        title: "✨ Our Belief",
        body:
          "Every person has value. Every story deserves a voice. Every connection can create an opportunity. Every talent has potential. Every person's time matters.",
      },
      {
        title: "Welcome to Gwamo",
        body:
          "Your voice matters. Your time matters. Your presence matters. Gwamo — Where People, Stories, Connections, and Opportunities Meet.",
      },
    ],
  },
  help: {
    title: "Help",
    body: 'To create a post, open the hamburger menu and choose Create a post. Add a photo or video, paste a media link, enter your telephone number, title and description, then submit. To contact a provider, tap "Contact me", write your message, then log in with your telephone number and personal PIN when you press Send. Verified providers display a blue check badge beside their name. If you forget your PIN, request a reset and wait for an admin to call your registered number and approve the code shown on your screen.',
  },
  privacy: {
    title: "Privacy Policy",
    eyebrow: "Your safety and trust matter.",
    body: "Gwamo may verify your phone number and identity to help confirm that accounts belong to real people. We take strong measures to prevent fraud, impersonation, fake accounts, scams and other misuse of the platform. Accounts that fail verification or are found to be fraudulent may be restricted or removed. Your phone number is used for account identification and verification purposes, and your personal PIN should never be shared with anyone.",
  },
};

function isDirectVideoUrl(url = "") {
  const clean = String(url).toLowerCase().split("?")[0].split("#")[0];
  return (
    clean.endsWith(".mp4") || clean.endsWith(".webm") || clean.endsWith(".ogg") ||
    clean.endsWith(".mov") || clean.endsWith(".m4v") || clean.endsWith(".mkv") ||
    clean.endsWith(".avi")
  );
}
function isImageUrl(url = "") {
  const clean = String(url).toLowerCase().split("?")[0].split("#")[0];
  return (
    clean.endsWith(".jpg") || clean.endsWith(".jpeg") || clean.endsWith(".png") ||
    clean.endsWith(".gif") || clean.endsWith(".webp") || clean.endsWith(".bmp") ||
    clean.endsWith(".svg")
  );
}
function getEmbedUrl(url = "") {
  if (!url) return "";
  const youtubeMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  if (youtubeMatch) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}?autoplay=1&mute=0&loop=1&playlist=${youtubeMatch[1]}&controls=1&rel=0&modestbranding=1`;
  }
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) {
    return `https://www.youtube.com/embed/${shortsMatch[1]}?autoplay=1&mute=0&loop=1&playlist=${shortsMatch[1]}&controls=1&rel=0&modestbranding=1`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&muted=0&loop=1&background=0`;
  }
  if (url.includes("/embed/") || url.includes("player.")) return url;
  return url;
}
function formatCount(value = 0) {
  const number = Number(value) || 0;
  if (number >= 1000000) return `${(number / 1000000).toFixed(1).replace(".0", "")}M`;
  if (number >= 1000) return `${(number / 1000).toFixed(1).replace(".0", "")}K`;
  return String(number);
}

const DESCRIPTION_PREVIEW_LENGTH = 96;
function makeDescriptionPreview(value = "", maxLength = DESCRIPTION_PREVIEW_LENGTH) {
  const text = String(value || "").trim();
  if (text.length <= maxLength) return text;
  const words = text.split(/\s+/);
  let preview = "";
  for (const word of words) {
    const candidate = preview ? `${preview} ${word}` : word;
    if (candidate.length > maxLength && preview) break;
    preview = candidate;
    if (preview.length >= maxLength) break;
  }
  return preview;
}

function renderDescriptionWithLinks(value = "") {
  return String(value || "")
    .split(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi)
    .filter(Boolean)
    .map((part, index) => {
      if (!/^(?:https?:\/\/|www\.)/i.test(part)) return part;
      const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
      return (
        <a key={`${part}-${index}`} className="description-link" href={href} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>
          {part}
        </a>
      );
    });
}

function normalizeWhatsAppNumber(value = "") {
  const raw = String(value || "").trim();
  const compact = raw.replace(/[\s().-]/g, "");
  if (/^07[2389]\d{7}$/.test(compact)) return `250${compact.slice(1)}`;
  if (/^\+2507[2389]\d{7}$/.test(compact)) return compact.slice(1);
  if (/^2507[2389]\d{7}$/.test(compact)) return compact;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact.slice(1);
  if (/^[1-9]\d{7,14}$/.test(compact)) return compact;
  return "";
}

function isSameProviderAsPost(post = {}, provider = null) {
  if (!provider) return false;
  const ownerId = String(post.provider_id || "").trim();
  const viewerId = String(provider.id || "").trim();
  if (ownerId && viewerId) return ownerId === viewerId;
  const ownerPhone = normalizeWhatsAppNumber(post.creator_identity || "");
  const viewerPhone = normalizeWhatsAppNumber(provider.phone || "");
  return Boolean(ownerPhone && viewerPhone && ownerPhone === viewerPhone);
}

function useEscapeToClose(onClose, isOpen = true) {
  useEffect(() => {
    if (!isOpen || !onClose) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
}

async function compressImageFile(file, { maxWidth, maxHeight, quality = 0.75 } = {}) {
  if (!file || !file.type || !file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    const widthLimit = maxWidth || width;
    const heightLimit = maxHeight || height;
    const scale = Math.min(1, widthLimit / width, heightLimit / height);
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    const blob = await new Promise((resolve) => {
      canvas.toBlob((result) => resolve(result), "image/webp", quality);
    });
    if (!blob) return file;
    const newName = file.name ? file.name.replace(/\.[^/.]+$/, "") + ".webp" : "upload.webp";
    return new File([blob], newName, { type: "image/webp" });
  } catch (error) {
    devWarn("Image compression failed, using original file:", error);
    return file;
  }
}

function getVerificationStatus(entity) {
  const rawStatus = String(entity?.verification_status || "").trim().toLowerCase();
  let status = "pending";
  if (
    rawStatus === "verified" || rawStatus === "approved" || entity?.verified === true ||
    entity?.verified === 1 || entity?.verified === "1" || entity?.is_verified === true ||
    entity?.is_verified === 1 || entity?.is_verified === "1"
  ) {
    status = "verified";
  } else if (rawStatus === "rejected" || rawStatus === "blocked") {
    status = "rejected";
  }
  const labels = { verified: "Verified", pending: "Verification Pending", rejected: "Not Approved" };
  return { status, label: labels[status], verified: status === "verified", className: `status-${status}` };
}

const VerificationTag = memo(function VerificationTag({ info, size = 14 }) {
  const Icon = info.status === "verified" ? CheckCircle : info.status === "rejected" ? ShieldX : Clock;
  return (
    <span className={`verification-tag ${info.className}`}>
      <Icon size={size} aria-hidden="true" />
      <span>{info.label}</span>
    </span>
  );
});
VerificationTag.displayName = "VerificationTag";

function isSameCalendarDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function formatDayLabel(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameCalendarDay(date, now)) return "Today";
  if (isSameCalendarDay(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString([], {
    month: "short", day: "numeric", year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function attachmentPreviewLabel(messageType) {
  switch (messageType) {
    case "image": return "Photo";
    case "video": return "Video";
    case "voice": return "Voice message";
    case "document": return "Document";
    default: return "Sent a message";
  }
}

// ==========================================
// MAIN HOME COMPONENT
// ==========================================
function Home() {
  const videoRefs = useRef({});
  const postRefs = useRef({});
  const observerRef = useRef(null);
  const isMountedRef = useRef(true);
  const postRefCallbackCache = useRef(new Map());
  const videoRefCallbackCache = useRef(new Map());

  const getPostRefCallback = useCallback((index) => {
    if (!postRefCallbackCache.current.has(index)) {
      postRefCallbackCache.current.set(index, (ref) => {
        if (ref) postRefs.current[index] = ref;
        else delete postRefs.current[index];
      });
    }
    return postRefCallbackCache.current.get(index);
  }, []);

  const getVideoRefCallback = useCallback((index) => {
    if (!videoRefCallbackCache.current.has(index)) {
      videoRefCallbackCache.current.set(index, (ref) => {
        if (ref) videoRefs.current[index] = ref;
        else delete videoRefs.current[index];
      });
    }
    return videoRefCallbackCache.current.get(index);
  }, []);

  // User state
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // UI state
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [activePostIndex, setActivePostIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState("time-market");
  const [showEditor, setShowEditor] = useState(false);
  const [editingServicePost, setEditingServicePost] = useState(null);
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [authConfirmPin, setAuthConfirmPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authSuccessMessage, setAuthSuccessMessage] = useState("");
  
  const [showPinResetModal, setShowPinResetModal] = useState(false);
  const [pinResetStep, setPinResetStep] = useState("request");
  const [pinResetPhone, setPinResetPhone] = useState("");
  const [pinResetRequest, setPinResetRequest] = useState(null);
  const [pinResetNewPin, setPinResetNewPin] = useState("");
  const [pinResetConfirmPin, setPinResetConfirmPin] = useState("");
  const [pinResetError, setPinResetError] = useState("");
  const [pinResetLoading, setPinResetLoading] = useState(false);
  
  const [pendingPhoneReview, setPendingPhoneReview] = useState(null);
  
  const [showActivationModal, setShowActivationModal] = useState(false);
  const [activationPhone, setActivationPhone] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [activationNewPin, setActivationNewPin] = useState("");
  const [activationConfirmPin, setActivationConfirmPin] = useState("");
  const [activationError, setActivationError] = useState("");
  const [activationLoading, setActivationLoading] = useState(false);
  const [rejectedAccountInfo, setRejectedAccountInfo] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [chatPartner, setChatPartner] = useState(null);
  const [showProviderProfile, setShowProviderProfile] = useState(false);
  const [providerProfileTarget, setProviderProfileTarget] = useState(null);
  const [showMyProfile, setShowMyProfile] = useState(false);
  const [profileFullName, setProfileFullName] = useState("");
  const [profileServiceName, setProfileServiceName] = useState("");
  const [profileServicesOffered, setProfileServicesOffered] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [profileEditContextPost, setProfileEditContextPost] = useState(null);
  const [profileDeleteConfirming, setProfileDeleteConfirming] = useState(false);
  
  const [showMyServices, setShowMyServices] = useState(false);
  const [myServices, setMyServices] = useState([]);
  const [myServicesLoading, setMyServicesLoading] = useState(false);
  const [myServicesError, setMyServicesError] = useState("");
  const [showMyTime, setShowMyTime] = useState(false);
  
  const [showMyInbox, setShowMyInbox] = useState(false);
  const [myInboxFilterPostId, setMyInboxFilterPostId] = useState(null);
  const [myConversations, setMyConversations] = useState([]);
  const [myConversationsLoading, setMyConversationsLoading] = useState(false);
  const [myConversationsError, setMyConversationsError] = useState("");
  const [showInfoModal, setShowInfoModal] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const notifiedMessageKeysRef = useRef(new Set());
  const previousTotalUnreadRef = useRef(0);

  // Editor state
  const [newCreatorName, setNewCreatorName] = useState("");
  const [newCreatorIdentity, setNewCreatorIdentity] = useState("");
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [postType, setPostType] = useState("offer");
  const [postHeadline, setPostHeadline] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [postLocation, setPostLocation] = useState("");
  const [priceUnit, setPriceUnit] = useState("job");
  const [availability, setAvailability] = useState("today");
  const [exchangeNeed, setExchangeNeed] = useState("");
  const [allowCashBalance, setAllowCashBalance] = useState(true);
  const [momentKind, setMomentKind] = useState("story");
  const [newLogoFile, setNewLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [newMediaFile, setNewMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState("");
  const [mediaPreviewType, setMediaPreviewType] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [compressingMedia, setCompressingMedia] = useState(false);
  
  const [zoomImage, setZoomImage] = useState("");
  const [mediaAspectRatios, setMediaAspectRatios] = useState({});
  const [reactedPosts, setReactedPosts] = useState({});
  const [reactingPostId, setReactingPostId] = useState(null);
  const pendingAuthActionRef = useRef(null);
  const [pendingAuthResolution, setPendingAuthResolution] = useState(null);
  
  const objectUrlsRef = useRef(new Set());
  const trackObjectUrl = useCallback((url) => {
    if (url) objectUrlsRef.current.add(url);
    return url;
  }, []);
  const revokeObjectUrl = useCallback((url) => {
    if (url && objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  }, []);

  const readJsonSafely = useCallback(async (response) => {
    const responseText = await response.text();
    if (!responseText) {
      return {
        success: response.ok,
        message: response.ok ? "" : `Server returned ${response.status} ${response.statusText}`,
      };
    }
    try {
      return JSON.parse(responseText);
    } catch {
      throw new Error(responseText || `Server returned ${response.status} ${response.statusText}`);
    }
  }, []);

  // Session Management
  const getSessionToken = useCallback(() => {
    try { return localStorage.getItem(SESSION_TOKEN_KEY) || ""; } catch { return ""; }
  }, []);
  const setSessionToken = useCallback((token) => {
    try {
      if (token) localStorage.setItem(SESSION_TOKEN_KEY, token);
      else localStorage.removeItem(SESSION_TOKEN_KEY);
    } catch { /* ignore */ }
  }, []);
  const getUserData = useCallback(() => {
    try {
      const data = localStorage.getItem(USER_DATA_KEY);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  }, []);
  const setUserData = useCallback((userData) => {
    try {
      if (userData) localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
      else localStorage.removeItem(USER_DATA_KEY);
    } catch { /* ignore */ }
  }, []);

  const authFetch = useCallback(async (path, options = {}) => {
    const token = getSessionToken();
    const headers = { ...(options.headers || {}) };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(`${API_URL}${path}`, { cache: "no-store", ...options, headers });
  }, [getSessionToken]);

  const restoreSession = useCallback(async () => {
    const token = getSessionToken();
    if (!token) return false;
    try {
      const response = await fetch(`${API_URL}/api/time-market/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await readJsonSafely(response);
        const provider = data.provider || data.user;
        if (data.success && provider) {
          setUser(provider);
          setIsLoggedIn(true);
          setUserData(provider);
          return true;
        }
      }
    } catch (error) { devWarn("Session restore failed:", error); }
    setSessionToken("");
    setUserData(null);
    setUser(null);
    setIsLoggedIn(false);
    return false;
  }, [getSessionToken, readJsonSafely, setSessionToken, setUserData]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const refreshProfile = async () => {
      if (document.hidden) return;
      const token = getSessionToken();
      if (!token) return;
      try {
        const response = await fetch(`${API_URL}/api/time-market/me`, {
          headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
        });
        if (!response.ok || !isMountedRef.current) return;
        const data = await readJsonSafely(response);
        if (data.success && data.provider && isMountedRef.current) {
          setUser(data.provider);
          setUserData(data.provider);
          setPosts((current) => current.map((post) =>
            String(post.provider_id) === String(data.provider.id)
              ? { ...post, verification_status: data.provider.verification_status, verified: data.provider.verified }
              : post
          ));
        }
      } catch { /* Transient network issues shouldn't sign the person out. */ }
    };
    const intervalId = setInterval(refreshProfile, VERIFICATION_REFRESH_INTERVAL_MS);
    const handleVisible = () => { if (!document.hidden) refreshProfile(); };
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [isLoggedIn, getSessionToken, readJsonSafely, setUserData]);

  // Auth functions
  const openServiceForm = useCallback((provider, initialPostType = "offer") => {
    if (provider) {
      setNewCreatorName(provider.service_provider_name || provider.full_name || "");
      setNewCreatorIdentity(provider.phone || "");
    }
    setNewMediaUrl(""); setNewTitle(""); setSubtitle("");
    setPostType(initialPostType); setPostHeadline(""); setServiceCategory("");
    setPostLocation(""); setPriceUnit("job"); setAvailability("today");
    setExchangeNeed(""); setAllowCashBalance(true); setMomentKind("story");
    setNewLogoFile(null); revokeObjectUrl(logoPreview); setLogoPreview("");
    setNewMediaFile(null); revokeObjectUrl(mediaPreview); setMediaPreview("");
    setMediaPreviewType(""); setEditingServicePost(null); setShowEditor(true);
  }, [logoPreview, mediaPreview, revokeObjectUrl]);

  const handleRegister = useCallback(async () => {
    const phone = normalizeWhatsAppNumber(authPhone);
    const fullName = authFullName.trim();
    if (!phone) return setAuthError("Please enter a valid phone number with country code.");
    if (!fullName) return setAuthError("Please enter your full name.");
    if (!PERSONAL_PIN_PATTERN.test(authPin)) return setAuthError("Create an 8-digit personal PIN.");
    if (authPin !== authConfirmPin) return setAuthError("The two PIN entries do not match.");
    setAuthLoading(true); setAuthError(""); setAuthSuccessMessage("");
    try {
      const response = await fetch(`${API_URL}/api/time-market/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, full_name: fullName, pin: authPin, auth_method: PIN_AUTH_METHOD }),
      });
      const data = await readJsonSafely(response);
      if (data.already_registered) {
        setAuthMode("login");
        setAuthError("This number is already registered. Please press Login.");
        return;
      }
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Registration failed.");
      
      if (data.requires_admin_approval || data.account_status === "pending_phone_review") {
        setPendingPhoneReview({ phone, fullName });
        setShowAuthModal(false); setAuthPhone(""); setAuthFullName(""); setAuthPin(""); setAuthConfirmPin("");
        pendingAuthActionRef.current = null;
        return;
      }
      
      const provider = data.provider || data.user;
      const token = data.session_token || data.token;
      if (provider && token) {
        setUser(provider); setIsLoggedIn(true); setSessionToken(token); setUserData(provider);
        setShowAuthModal(false); setAuthPhone(""); setAuthFullName(""); setAuthPin(""); setAuthConfirmPin("");
        setAuthError(""); setAuthSuccessMessage("Registration successful! 🎉");
        const action = pendingAuthActionRef.current;
        pendingAuthActionRef.current = null;
        if (action) setPendingAuthResolution({ action, provider });
        return;
      }
      setAuthError(data.error || data.message || "Registration failed.");
    } catch (error) {
      setAuthError(error.message || "Registration failed. Please try again.");
    } finally { setAuthLoading(false); }
  }, [authPhone, authFullName, authPin, authConfirmPin, readJsonSafely, setSessionToken, setUserData]);

  const handleLogin = useCallback(async () => {
    const phone = normalizeWhatsAppNumber(authPhone);
    if (!phone) return setAuthError("Please enter your registered phone number.");
    if (!PERSONAL_PIN_PATTERN.test(authPin)) return setAuthError("Enter your 8-digit personal PIN.");
    setAuthLoading(true); setAuthError(""); setAuthSuccessMessage("");
    try {
      const response = await fetch(`${API_URL}/api/time-market/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, pin: authPin, auth_method: PIN_AUTH_METHOD }),
      });
      const data = await readJsonSafely(response);
      
      if (!response.ok || !data.success) {
        if (data.requires_activation_code) {
          setShowAuthModal(false); setActivationPhone(authPhone); setActivationCode("");
          setActivationNewPin(""); setActivationConfirmPin(""); setActivationError("");
          setShowActivationModal(true); setAuthLoading(false);
          return;
        }
        if (data.account_rejected) {
          setShowAuthModal(false);
          setRejectedAccountInfo({ message: data.error || data.message || "Your registration could not be approved." });
          setAuthLoading(false);
          return;
        }
        setAuthError(data.error || data.message || "This number is not registered. Please register first.");
        setAuthLoading(false);
        return;
      }
      
      const provider = data.provider || data.user;
      const token = data.session_token || data.token;
      if (provider && token) {
        setUser(provider); setIsLoggedIn(true); setSessionToken(token); setUserData(provider);
        setShowAuthModal(false); setAuthPhone(""); setAuthPin(""); setAuthError(""); setAuthSuccessMessage("Login successful! 👋");
        const action = pendingAuthActionRef.current;
        pendingAuthActionRef.current = null;
        if (action) setPendingAuthResolution({ action, provider });
        return;
      }
      setAuthError(data.error || data.message || "Login failed.");
    } catch (error) {
      setAuthError(error.message || "Login failed. Please try again.");
    } finally { setAuthLoading(false); }
  }, [authPhone, authPin, readJsonSafely, setSessionToken, setUserData]);

  const openActivationModal = useCallback(() => {
    setShowAuthModal(false); setActivationPhone(authPhone); setActivationCode("");
    setActivationNewPin(""); setActivationConfirmPin(""); setActivationError("");
    setShowActivationModal(true);
  }, [authPhone]);

  const submitActivationCode = useCallback(async () => {
    const phone = normalizeWhatsAppNumber(activationPhone);
    if (!phone) return setActivationError("Enter your registered telephone number.");
    if (!/^\d{6}$/.test(activationCode)) return setActivationError("Enter the 6-digit activation code.");
    if (!PERSONAL_PIN_PATTERN.test(activationNewPin)) return setActivationError("Create an 8-digit personal PIN.");
    if (activationNewPin !== activationConfirmPin) return setActivationError("The two PIN entries do not match.");
    setActivationLoading(true); setActivationError("");
    try {
      const response = await fetch(`${API_URL}/api/time-market/activate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: activationCode, new_pin: activationNewPin }),
        cache: "no-store",
      });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not activate your account.");
      const provider = data.provider || data.user;
      const token = data.session_token || data.token;
      setShowActivationModal(false); setActivationCode(""); setActivationNewPin(""); setActivationConfirmPin("");
      
      if (provider && token) {
        setUser(provider); setIsLoggedIn(true); setSessionToken(token); setUserData(provider);
        setAuthPhone(""); setAuthPin(""); setAuthSuccessMessage("Account activated! 🎉");
        const action = pendingAuthActionRef.current;
        pendingAuthActionRef.current = null;
        if (action) setPendingAuthResolution({ action, provider });
      }
    } catch (error) {
      setActivationError(error.message || "Could not activate your account.");
    } finally { setActivationLoading(false); }
  }, [activationPhone, activationCode, activationNewPin, activationConfirmPin, readJsonSafely, setSessionToken, setUserData]);

  const handleLogout = useCallback(async () => {
    const token = getSessionToken();
    try {
      if (token) {
        await fetch(`${API_URL}/api/time-market/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      }
    } catch { /* Local logout must still complete when the network is unavailable. */ }
    setSessionToken(""); setUserData(null); setUser(null); setIsLoggedIn(false); setMyConversations([]);
  }, [getSessionToken, setSessionToken, setUserData]);

  const openAuthModal = useCallback((mode = "login", pendingAction = null) => {
    pendingAuthActionRef.current = pendingAction;
    setAuthMode(mode); setAuthPhone(""); setAuthFullName(""); setAuthPin("");
    setAuthConfirmPin(""); setAuthError(""); setAuthSuccessMessage("");
    setAuthLoading(false); setShowAuthModal(true);
  }, []);

  const requireAuthForTv = useCallback(() => { openAuthModal("login"); }, [openAuthModal]);
  const requireAuthForConnect = useCallback(() => { openAuthModal("login"); }, [openAuthModal]);
  
  const closeAuthModal = useCallback(() => {
    pendingAuthActionRef.current = null;
    setShowAuthModal(false); setAuthError(""); setAuthSuccessMessage("");
  }, []);

  const openPinReset = useCallback(() => {
    setShowAuthModal(false); setShowPinResetModal(true); setPinResetStep("request");
    setPinResetPhone(authPhone); setPinResetRequest(null); setPinResetNewPin("");
    setPinResetConfirmPin(""); setPinResetError("");
  }, [authPhone]);

  const closePinReset = useCallback(() => {
    setShowPinResetModal(false); setPinResetLoading(false); setPinResetError("");
  }, []);

  const requestPinReset = useCallback(async () => {
    const phone = normalizeWhatsAppNumber(pinResetPhone);
    if (!phone) return setPinResetError("Enter your registered telephone number.");
    setPinResetLoading(true); setPinResetError("");
    try {
      const response = await fetch(`${API_URL}/api/time-market/pin-reset/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }), cache: "no-store",
      });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not request a PIN reset.");
      setPinResetRequest({
        id: data.request_id || data.request?.id || "",
        verificationCode: data.verification_code || data.request?.verification_code || "",
        expiresAt: data.expires_at || data.request?.expires_at || "",
        recoveryToken: "",
      });
      setPinResetStep("waiting");
    } catch (error) {
      setPinResetError(error.message || "Could not request a PIN reset.");
    } finally { setPinResetLoading(false); }
  }, [pinResetPhone, readJsonSafely]);

  const checkPinResetStatus = useCallback(async ({ silent = false } = {}) => {
    if (!pinResetRequest?.id) {
      if (!silent) setPinResetError("This reset request is missing. Please start again.");
      return;
    }
    if (!silent) { setPinResetLoading(true); setPinResetError(""); }
    try {
      const response = await fetch(`${API_URL}/api/time-market/pin-reset/status?request_id=${encodeURIComponent(pinResetRequest.id)}`, { cache: "no-store" });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not check the reset request.");
      if (data.approved && data.pin_delivered) {
        setPinResetError(""); setPinResetStep("delivered"); return;
      }
      if (!data.approved) {
        if (!silent || data.status === "rejected") {
          setPinResetError(data.status === "rejected" ? "This reset request was rejected." : "Gwamo has not approved this reset yet. Keep the code open and wait for the call.");
        }
      }
    } catch (error) {
      if (!silent) setPinResetError(error.message || "Could not check the reset request.");
    } finally {
      if (!silent) setPinResetLoading(false);
    }
  }, [pinResetRequest, readJsonSafely]);

  useEffect(() => {
    if (!showPinResetModal || pinResetStep !== "waiting") return undefined;
    const intervalId = setInterval(() => { if (!document.hidden) checkPinResetStatus({ silent: true }); }, PIN_RESET_STATUS_POLL_INTERVAL_MS);
    const handleVisible = () => { if (!document.hidden) checkPinResetStatus({ silent: true }); };
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [showPinResetModal, pinResetStep, checkPinResetStatus]);

  const completePinReset = useCallback(async () => {
    if (!PERSONAL_PIN_PATTERN.test(pinResetNewPin)) return setPinResetError("Create a new 8-digit personal PIN.");
    if (pinResetNewPin !== pinResetConfirmPin) return setPinResetError("The two PIN entries do not match.");
    if (!pinResetRequest?.id || !pinResetRequest?.recoveryToken) return setPinResetError("The approved reset session is missing. Please start again.");
    setPinResetLoading(true); setPinResetError("");
    try {
      const response = await fetch(`${API_URL}/api/time-market/pin-reset/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: pinResetRequest.id, recovery_token: pinResetRequest.recoveryToken, new_pin: pinResetNewPin }),
        cache: "no-store",
      });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not save the new PIN.");
      closePinReset(); openAuthModal("login"); setAuthPhone(pinResetPhone);
      setAuthSuccessMessage("Your PIN was changed. Login with the new PIN.");
    } catch (error) {
      setPinResetError(error.message || "Could not save the new PIN.");
    } finally { setPinResetLoading(false); }
  }, [pinResetNewPin, pinResetConfirmPin, pinResetRequest, pinResetPhone, readJsonSafely, closePinReset, openAuthModal]);

  const handleOfferTime = useCallback((requestedPostType = "offer") => {
    const initialPostType = ["offer", "need", "exchange", "moment"].includes(requestedPostType) ? requestedPostType : "offer";
    if (!isLoggedIn || !user) {
      openAuthModal("login", { type: "offer", postType: initialPostType });
      return;
    }
    setNewCreatorName(user.service_provider_name || user.full_name || "");
    setNewCreatorIdentity(user.phone || "");
    setNewMediaUrl(""); setNewTitle(""); setSubtitle("");
    setPostType(initialPostType); setPostHeadline(""); setServiceCategory("");
    setPostLocation(""); setPriceUnit("job"); setAvailability("today"); setExchangeNeed("");
    setAllowCashBalance(true); setMomentKind("story");
    setNewLogoFile(null); revokeObjectUrl(logoPreview); setLogoPreview("");
    setNewMediaFile(null); revokeObjectUrl(mediaPreview); setMediaPreview(""); setMediaPreviewType("");
    setEditingServicePost(null); setShowEditor(true);
  }, [isLoggedIn, user, openAuthModal, revokeObjectUrl, logoPreview, mediaPreview]);

  const fetchAbortRef = useRef(null);
  const fetchInFlightRef = useRef(false);
  const fetchHomeData = useCallback(async ({ append = false, cursor = null } = {}) => {
    if (fetchInFlightRef.current) return;
    fetchInFlightRef.current = true;
    if (fetchAbortRef.current) fetchAbortRef.current.abort();
    const controller = new AbortController();
    fetchAbortRef.current = controller;
    try {
      if (append) setLoadingMore(true); else setLoading(true);
      const params = new URLSearchParams();
      params.set("limit", String(append ? LOAD_MORE_LIMIT : INITIAL_PAGE_LIMIT));
      if (cursor) params.set("cursor", cursor);
      const response = await fetch(`${API_URL}/api/home?${params.toString()}`, { cache: "no-store", signal: controller.signal });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || `Failed to load services (${response.status})`);
      
      const receivedPosts = Array.isArray(data.posts) ? data.posts : [];
      if (isMountedRef.current) {
        setPosts((current) => append ? [...current, ...receivedPosts] : receivedPosts);
        setNextCursor(data.next_cursor || null);
        setHasMore(Boolean(data.has_more));
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
      devError("Failed to fetch services:", error);
    } finally {
      if (fetchAbortRef.current === controller) { fetchAbortRef.current = null; fetchInFlightRef.current = false; }
      if (isMountedRef.current) { setLoading(false); setLoadingMore(false); }
    }
  }, [readJsonSafely]);

  const loadMorePosts = useCallback(() => {
    if (!hasMore || loadingMore || !nextCursor) return;
    fetchHomeData({ append: true, cursor: nextCursor });
  }, [hasMore, loadingMore, nextCursor, fetchHomeData]);

  useEffect(() => {
    try {
      const origin = new URL(API_URL).origin;
      if (!document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
        const link = document.createElement("link");
        link.rel = "preconnect"; link.href = origin; link.crossOrigin = "anonymous";
        document.head.appendChild(link);
      }
    } catch { /* non-critical, safe to skip */ }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const init = async () => { await Promise.all([restoreSession(), fetchHomeData()]); };
    init();
    return () => {
      isMountedRef.current = false;
      const controller = fetchAbortRef.current;
      fetchAbortRef.current = null; fetchInFlightRef.current = false;
      if (controller) controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!posts.length) return undefined;
    if (observerRef.current) observerRef.current.disconnect();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const index = Number(entry.target.dataset.index);
        const video = videoRefs.current[index];
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          setActivePostIndex(index);
          Object.entries(videoRefs.current).forEach(([key, item]) => {
            if (Number(key) !== index && item && !item.paused) item.pause();
          });
        } else if (video && !video.paused) {
          video.pause();
        }
      });
    }, { threshold: [0.6], rootMargin: "0px 0px -10% 0px" });
    
    observerRef.current = observer;
    Object.values(postRefs.current).forEach((post) => { if (post) observer.observe(post); });
    return () => { observer.disconnect(); };
  }, [posts]);

  const handleMediaAspectRatio = useCallback((postId, ratio) => {
    if (!ratio || !Number.isFinite(ratio) || ratio <= 0) return;
    setMediaAspectRatios((current) => {
      if (current[postId] === ratio) return current;
      return { ...current, [postId]: ratio };
    });
  }, []);

  const reactionPollInFlightRef = useRef(false);
  const reactionEndpointUnavailableRef = useRef(false);
  const postsRef = useRef(posts);
  useEffect(() => { postsRef.current = posts; }, [posts]);

  useEffect(() => {
    let intervalId = null;
    const pollReactionCounts = async () => {
      if (document.hidden || reactionPollInFlightRef.current || reactionEndpointUnavailableRef.current) return;
      const ids = postsRef.current.map((post) => String(post.id)).filter(Boolean);
      if (!ids.length) return;
      reactionPollInFlightRef.current = true;
      try {
        const response = await fetch(`${API_URL}/api/home/reaction-counts?post_ids=${encodeURIComponent(ids.slice(0, 60).join(","))}`, { cache: "no-store" });
        if (response.status === 404) { reactionEndpointUnavailableRef.current = true; return; }
        if (!response.ok) return;
        const data = await readJsonSafely(response);
        if (!data || !data.success || !data.counts) return;
        if (!isMountedRef.current) return;
        setPosts((current) => current.map((post) => {
          const counts = data.counts[String(post.id)];
          if (!counts) return post;
          return { ...post, real_reactions: counts.real_reactions, manual_reactions: counts.manual_reactions, displayed_reactions: counts.displayed_reactions };
        }));
      } catch { /* Network hiccup */ } finally { reactionPollInFlightRef.current = false; }
    };
    intervalId = setInterval(pollReactionCounts, REACTION_COUNTS_POLL_INTERVAL_MS);
    const handleVisible = () => { if (!document.hidden) pollReactionCounts(); };
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [readJsonSafely]);

  const pauseAllVideos = useCallback(() => {
    Object.entries(videoRefs.current).forEach(([postId, video]) => { if (video && !video.paused) video.pause(); });
  }, []);

  const openEditor = useCallback(() => {
    pauseAllVideos();
    setShowEditor(true);
  }, [pauseAllVideos]);

  const closeEditor = useCallback(() => {
    setShowEditor(false); setUploadProgress(0); setNewCreatorName(""); setNewCreatorIdentity("");
    setNewMediaUrl(""); setNewTitle(""); setSubtitle(""); setNewLogoFile(null);
    revokeObjectUrl(logoPreview); setLogoPreview("");
    setNewMediaFile(null); revokeObjectUrl(mediaPreview); setMediaPreview(""); setMediaPreviewType("");
    setEditingServicePost(null);
  }, [logoPreview, mediaPreview, revokeObjectUrl]);

  const handleLogoChange = useCallback(async (file) => {
    revokeObjectUrl(logoPreview);
    if (!file) { setNewLogoFile(null); setLogoPreview(""); return; }
    setCompressingMedia(true);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 400, maxHeight: 400, quality: 0.75 });
      setNewLogoFile(compressed);
      setLogoPreview(trackObjectUrl(URL.createObjectURL(compressed)));
    } catch (error) {
      devError("Profile photo processing failed:", error);
      alert("This image could not be processed. Please try a different photo.");
    } finally { setCompressingMedia(false); }
  }, [logoPreview, revokeObjectUrl, trackObjectUrl]);

  const handleProfilePhotoChange = useCallback(async (file) => {
    revokeObjectUrl(profilePhotoPreview);
    if (!file) { setProfilePhotoFile(null); setProfilePhotoPreview(""); return; }
    try {
      const compressed = await compressImageFile(file, { maxWidth: 400, maxHeight: 400, quality: 0.75 });
      setProfilePhotoFile(compressed);
      setProfilePhotoPreview(trackObjectUrl(URL.createObjectURL(compressed)));
    } catch (error) {
      devError("Profile photo processing failed:", error);
      alert("This image could not be processed. Please try a different photo.");
    }
  }, [profilePhotoPreview, revokeObjectUrl, trackObjectUrl]);

  const removeProfilePhoto = useCallback(() => {
    revokeObjectUrl(profilePhotoPreview);
    setProfilePhotoFile("remove"); setProfilePhotoPreview("");
  }, [profilePhotoPreview, revokeObjectUrl]);

  const handleMediaFileChange = useCallback(async (file) => {
    revokeObjectUrl(mediaPreview);
    if (!file) { setNewMediaFile(null); setMediaPreview(""); setMediaPreviewType(""); return; }
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      setNewMediaFile(file); setMediaPreview(trackObjectUrl(URL.createObjectURL(file))); setMediaPreviewType("video");
      return;
    }
    setCompressingMedia(true);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1080, quality: 0.75 });
      setNewMediaFile(compressed); setMediaPreview(trackObjectUrl(URL.createObjectURL(compressed))); setMediaPreviewType("image");
    } catch (error) {
      devError("Image processing failed:", error);
      alert("This image could not be processed. Please try a different photo.");
    } finally { setCompressingMedia(false); }
  }, [mediaPreview, revokeObjectUrl, trackObjectUrl]);

  const applyChanges = useCallback(async () => {
    const providerName = newCreatorName.trim();
    const contactInfo = newCreatorIdentity.trim();
    const headline = postHeadline.trim();
    const enteredValue = newTitle.trim();
    const baseDescription = subtitle.trim();
    const wantedExchange = exchangeNeed.trim();
    const mediaToSave = newMediaUrl.trim();
    if (!contactInfo) return alert("Please enter your telephone number.");
    if (!baseDescription) return alert("Please add a description.");
    if (postType === "exchange" && !wantedExchange) return alert("Please say what service you need in return.");
    if (!mediaToSave && !newMediaFile) return alert("Please upload a photo/video or enter a media link.");
    let detectedMediaType = "";
    if (newMediaFile) detectedMediaType = newMediaFile.type.startsWith("image/") ? "image" : "video";
    else if (isImageUrl(mediaToSave)) detectedMediaType = "image";
    else if (isDirectVideoUrl(mediaToSave)) detectedMediaType = "video";
    else if (mediaToSave) detectedMediaType = "embed";
    const detailLines = [baseDescription];
    if (postType !== "exchange") {
      if (serviceCategory && postType !== "moment") detailLines.push(`Category: ${serviceCategory}`);
      if (postLocation && postType !== "moment") detailLines.push(`Location: ${postLocation}`);
      if (postType === "offer") detailLines.push(`Available: ${availability}`);
      if (postType === "need") detailLines.push(`Needed: ${availability}`);
    }
    const workDescription = detailLines.join("\n");
    
    const cardValue = headline || "";
    try {
      setSaving(true); setUploadProgress(1);
      const formData = new FormData();
      formData.append("creator_name", providerName); formData.append("creator_identity", contactInfo);
      formData.append("title", cardValue); formData.append("subtitle", workDescription);
      formData.append("post_type", postType); formData.append("service_name", headline);
      formData.append("service_category", serviceCategory.trim()); formData.append("location", postLocation.trim());
      formData.append("availability", availability); formData.append("price_unit", priceUnit);
      formData.append("exchange_offer", postType === "exchange" ? headline : "");
      formData.append("exchange_need", postType === "exchange" ? wantedExchange : "");
      formData.append("allow_cash_balance", allowCashBalance ? "1" : "0");
      formData.append("moment_kind", postType === "moment" ? momentKind : "");
      formData.append("media_type", detectedMediaType); formData.append("is_new_service", "true");
      if (mediaToSave) formData.append("media_url", mediaToSave);
      if (newLogoFile) formData.append("logo_file", newLogoFile);
      if (newMediaFile) formData.append("media_file", newMediaFile);
      const { status, statusText, responseText } = await new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("POST", `${API_URL}/api/home/update`);
        request.timeout = 180000;
        request.upload.onprogress = (event) => {
          if (!event.lengthComputable || !isMountedRef.current) return;
          const percentage = Math.min(95, Math.max(1, Math.round((event.loaded / event.total) * 95)));
          setUploadProgress(percentage);
        };
        request.upload.onload = () => { if (isMountedRef.current) setUploadProgress(96); };
        request.onload = () => resolve({ status: request.status, statusText: request.statusText, responseText: request.responseText });
        request.onerror = () => reject(new Error("Network error while uploading the service."));
        request.ontimeout = () => reject(new Error("The upload took too long. Please try again."));
        request.onabort = () => reject(new Error("The upload was cancelled."));
        request.send(formData);
      });
      let data;
      try { data = responseText ? JSON.parse(responseText) : { success: status >= 200 && status < 300 }; } catch {
        throw new Error(responseText || `Server returned ${status} ${statusText}`);
      }
      if (status < 200 || status >= 300 || !data.success) throw new Error(data.error || data.message || `Failed to create service (${status})`);
      
      if (isMountedRef.current) setUploadProgress(100);
      const createdPost = data.post || data.service;
      if (createdPost && isMountedRef.current) {
        setPosts((current) => [createdPost, ...current.filter((item) => String(item.id) !== String(createdPost.id))]);
      } else { await fetchHomeData(); }
      closeEditor(); alert(data.message || "Your post was created successfully!");
    } catch (error) {
      devError("Failed to create service:", error);
      alert(error.message || "Failed to create service.");
    } finally {
      if (isMountedRef.current) { setSaving(false); setUploadProgress(0); }
    }
  }, [closeEditor, fetchHomeData, newCreatorName, newCreatorIdentity, newLogoFile, newMediaFile, newMediaUrl, newTitle, subtitle, postType, postHeadline, serviceCategory, postLocation, priceUnit, availability, exchangeNeed, allowCashBalance, momentKind]);

  const openServiceEdit = useCallback((post) => {
    setEditingServicePost(post);
    setNewCreatorName(post.service_provider_name || post.creator_name || "");
    setNewCreatorIdentity(post.creator_identity || "");
    setNewTitle("");
    setSubtitle(post.work_description || post.subtitle || "");
    setPostType(post.post_type || "offer");
    setPostHeadline(post.service_name || post.service_title || "");
    setServiceCategory(post.service_category || post.category || "");
    setPostLocation(post.location || "");
    setPriceUnit(post.price_unit || "job");
    setAvailability(post.availability || "today");
    setExchangeNeed(post.exchange_need || "");
    setAllowCashBalance(post.allow_cash_balance !== 0);
    setMomentKind(post.moment_kind || "story");
    setNewLogoFile(null); revokeObjectUrl(logoPreview); setLogoPreview("");
    setNewMediaFile(null); revokeObjectUrl(mediaPreview);
    
    if (post.media_type === "embed") {
      setMediaPreview(""); setMediaPreviewType(""); setNewMediaUrl(post.media_url || "");
    } else {
      setMediaPreview(post.media_url || ""); setMediaPreviewType(post.media_type === "video" ? "video" : "image"); setNewMediaUrl("");
    }
    setShowMyServices(false); setShowEditor(true);
  }, [logoPreview, mediaPreview, revokeObjectUrl]);

  const saveServiceEdit = useCallback(async () => {
    if (!editingServicePost) return;
    const chargeText = newTitle.trim();
    const workDescription = subtitle.trim();
    if (!workDescription) return alert("Please describe your service.");
    setSaving(true); setUploadProgress(1);
    
    try {
      let mediaUrl = editingServicePost.media_url || "";
      let mediaType = editingServicePost.media_type || "";
      if (newMediaFile) {
        const uploadForm = new FormData();
        uploadForm.append("file", newMediaFile);
        uploadForm.append("kind", newMediaFile.type.startsWith("image/") ? "post_image" : "video");
        const uploadResponse = await authFetch("/api/home/upload", { method: "POST", body: uploadForm });
        const uploadData = await readJsonSafely(uploadResponse);
        if (!uploadResponse.ok || !uploadData.success) throw new Error(uploadData.error || uploadData.message || "Could not upload new media.");
        mediaUrl = uploadData.url; mediaType = newMediaFile.type.startsWith("image/") ? "image" : "video"; setUploadProgress(70);
      } else if (newMediaUrl.trim() && newMediaUrl.trim() !== editingServicePost.media_url) {
        mediaUrl = newMediaUrl.trim();
        mediaType = isImageUrl(mediaUrl) ? "image" : isDirectVideoUrl(mediaUrl) ? "video" : "embed";
      }
      const response = await authFetch("/api/time-market/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: editingServicePost.id, work_description: workDescription, media_url: mediaUrl, media_type: mediaType }),
      });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not update this service.");
      
      setUploadProgress(100);
      const updated = data.service;
      if (updated) {
        setPosts((current) => current.map((item) => String(item.id) === String(updated.id) ? updated : item));
        setMyServices((current) => current.map((item) => String(item.id) === String(updated.id) ? updated : item));
      }
      closeEditor();
    } catch (error) {
      devError("Failed to update service:", error);
      alert(error.message || "Could not update this service.");
    } finally {
      if (isMountedRef.current) { setSaving(false); setUploadProgress(0); }
    }
  }, [editingServicePost, newTitle, subtitle, newMediaFile, newMediaUrl, authFetch, readJsonSafely, closeEditor]);

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: `${Date.now()}`, message });
    toastTimerRef.current = setTimeout(() => { setToast(null); toastTimerRef.current = null; }, TOAST_DURATION_MS);
  }, []);
  useEffect(() => { return () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }; }, []);

  const conversationsInFlightRef = useRef(false);
  const fetchMyConversations = useCallback(async ({ silent = false } = {}) => {
    if (!isLoggedIn || conversationsInFlightRef.current) return;
    conversationsInFlightRef.current = true;
    if (!silent) { setMyConversationsLoading(true); setMyConversationsError(""); }
    try {
      const response = await authFetch("/api/time-market/conversations");
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not load your conversations.");
      
      if (isMountedRef.current) {
        const nextConversations = Array.isArray(data.conversations) ? data.conversations : [];
        setMyConversations(nextConversations);
        
        const nextTotalUnread = nextConversations.reduce((total, conversation) => total + Number(conversation.unread_count || 0), 0);
        if (previousTotalUnreadRef.current !== null && nextTotalUnread > previousTotalUnreadRef.current) {
          const candidate = [...nextConversations].filter((conversation) => Number(conversation.unread_count || 0) > 0).sort((a, b) => {
            const aTime = Date.parse(a.last_message_at || a.updated_at || a.created_at || 0) || 0;
            const bTime = Date.parse(b.last_message_at || b.updated_at || b.created_at || 0) || 0;
            return bTime - aTime;
          })[0];
          
          if (candidate) {
            const dedupeKey = `${candidate.id}:${candidate.last_message_at || candidate.updated_at || ""}`;
            if (!notifiedMessageKeysRef.current.has(dedupeKey)) {
              notifiedMessageKeysRef.current.add(dedupeKey);
              const iAmProvider = String(candidate.provider_id) === String(user?.id);
              const partnerName = iAmProvider ? candidate.customer_full_name || "Someone" : candidate.provider_full_name || candidate.service_provider_name || "Someone";
              showToast(`New message from ${partnerName}`);
            }
          }
        }
        previousTotalUnreadRef.current = nextTotalUnread;
      }
    } catch (error) {
      if (isMountedRef.current && !silent) setMyConversationsError(error.message || "Could not load your conversations.");
    } finally {
      conversationsInFlightRef.current = false;
      if (isMountedRef.current && !silent) setMyConversationsLoading(false);
    }
  }, [isLoggedIn, authFetch, readJsonSafely, user, showToast]);

  useEffect(() => {
    if (isLoggedIn) {
      previousTotalUnreadRef.current = null;
      notifiedMessageKeysRef.current = new Set();
      fetchMyConversations();
    } else {
      setMyConversations([]);
      previousTotalUnreadRef.current = 0;
    }
  }, [isLoggedIn, fetchMyConversations]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    let intervalId = setInterval(() => { if (!document.hidden) fetchMyConversations({ silent: true }); }, INBOX_POLL_INTERVAL_MS);
    const handleVisible = () => { if (!document.hidden) fetchMyConversations({ silent: true }); };
    document.addEventListener("visibilitychange", handleVisible);
    return () => { clearInterval(intervalId); document.removeEventListener("visibilitychange", handleVisible); };
  }, [isLoggedIn, fetchMyConversations]);

  const unreadCountsByPost = useMemo(() => {
    const counts = {};
    for (const conversation of myConversations) {
      const postId = String(conversation.service_post_id || "");
      if (!postId) continue;
      const unread = Number(conversation.unread_count || 0);
      counts[postId] = (counts[postId] || 0) + unread;
    }
    return counts;
  }, [myConversations]);

  const totalUnreadCount = useMemo(() => myConversations.reduce((total, conversation) => total + Number(conversation.unread_count || 0), 0), [myConversations]);

  const openMyInbox = useCallback((filterPostId = null) => {
    if (!isLoggedIn || !user) { openAuthModal("login", { type: "inbox", filterPostId }); return; }
    setMyInboxFilterPostId(filterPostId); setShowMyInbox(true); fetchMyConversations();
  }, [isLoggedIn, user, openAuthModal, fetchMyConversations]);

  const openInboxFromRail = useCallback(() => { openMyInbox(null); }, [openMyInbox]);

  const closeChat = useCallback(() => {
    setShowChat(false); setChatPartner(null);
    if (isLoggedIn) fetchMyConversations();
  }, [isLoggedIn, fetchMyConversations]);

  const startChatWithPost = useCallback((post) => {
    setChatPartner({
      servicePostId: String(post.id),
      conversationId: post.conversation_id ? String(post.conversation_id) : "",
      providerId: String(post.provider_id || "").trim(),
      providerPhone: normalizeWhatsAppNumber(post.creator_identity || ""),
      name: post.creator_name || post.service_provider_name || "Provider",
      avatar: post.logo_url || "",
      headline: post.service_charge_per_minute || post.title || "",
      serviceName: post.service_name || post.service_title || "",
      serviceMediaUrl: post.media_url || "",
      verified: Boolean(post.verified),
    });
    setShowChat(true); pauseAllVideos();
  }, [pauseAllVideos]);

  const callProvider = useCallback((post) => {
    const callPhone = normalizeWhatsAppNumber(post.creator_identity || "");
    if (!callPhone) return;
    if (!isLoggedIn || !user) { openAuthModal("login", { type: "call", post }); return; }
    window.location.href = `tel:+${callPhone}`;
  }, [isLoggedIn, user, openAuthModal]);

  const openInboxForPost = useCallback((post) => {
    if (isLoggedIn && user && isSameProviderAsPost(post, user)) {
      showToast("This is your post. Open the envelope Inbox to reply to customers.");
      return;
    }
    if (!isLoggedIn || !user) { openAuthModal("login", { type: "message", post }); return; }
    const viewerId = String(user?.id || "").trim();
    const ownerId = String(post.provider_id || "").trim();
    const existingConversation = isLoggedIn ? myConversations.find((conversation) => {
      if (String(conversation.service_post_id || "") !== String(post.id || "")) return false;
      const buyerId = String(conversation.customer_provider_id || "").trim();
      const sellerId = String(conversation.provider_id || "").trim();
      return Boolean(viewerId && buyerId === viewerId && (!ownerId || sellerId === ownerId));
    }) : null;
    startChatWithPost(existingConversation ? { ...post, conversation_id: existingConversation.id } : post);
  }, [isLoggedIn, user, myConversations, showToast, startChatWithPost, openAuthModal]);

  const openConversationFromInbox = useCallback((conversation) => {
    const iAmProvider = String(conversation.provider_id) === String(user?.id);
    const partnerName = iAmProvider ? conversation.customer_full_name || "Customer" : conversation.provider_full_name || conversation.service_provider_name || "Provider";
    const partnerAvatar = iAmProvider ? conversation.customer_profile_image_url || "" : conversation.provider_profile_image_url || "";
    const partnerVerified = iAmProvider ? conversation.customer_verification_status === "verified" : conversation.provider_verification_status === "verified";
    const partnerPhone = normalizeWhatsAppNumber((iAmProvider ? conversation.customer_phone : conversation.provider_phone) || "");
    setChatPartner({
      conversationId: String(conversation.id),
      servicePostId: String(conversation.service_post_id || ""),
      name: partnerName, avatar: partnerAvatar,
      headline: conversation.service_charge_per_minute || "",
      serviceName: conversation.service_name || "",
      serviceMediaUrl: conversation.service_media_url || "",
      verified: Boolean(partnerVerified),
      providerPhone: partnerPhone,
    });
    setShowMyInbox(false); setShowChat(true); pauseAllVideos();
  }, [user, pauseAllVideos]);

  const openProviderProfile = useCallback((post) => { setProviderProfileTarget(post); setShowProviderProfile(true); }, []);
  const closeProviderProfile = useCallback(() => { setShowProviderProfile(false); setProviderProfileTarget(null); }, []);

  const openMyProfile = useCallback((contextPost = null) => {
    if (!user) return;
    setProfileFullName(user.full_name || ""); setProfileServiceName(user.service_provider_name || "");
    setProfileServicesOffered(user.services_offered || ""); setProfileError("");
    setProfilePhotoFile(null); setProfilePhotoPreview(""); setProfileEditContextPost(contextPost);
    setShowMyProfile(true);
  }, [user]);

  const saveMyProfile = useCallback(async () => {
    setProfileSaving(true); setProfileError("");
    try {
      let profileImageUrl = user?.profile_image_url || "";
      if (profilePhotoFile === "remove") {
        profileImageUrl = "";
      } else if (profilePhotoFile) {
        const uploadForm = new FormData();
        uploadForm.append("file", profilePhotoFile); uploadForm.append("kind", "profile_image");
        const uploadResponse = await authFetch("/api/home/upload", { method: "POST", body: uploadForm });
        const uploadData = await readJsonSafely(uploadResponse);
        if (!uploadResponse.ok || !uploadData.success || !uploadData.url) throw new Error(uploadData.error || uploadData.message || "Could not upload your profile photo.");
        profileImageUrl = uploadData.url;
      }
      const response = await authFetch("/api/time-market/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: profileFullName.trim(), service_provider_name: profileServiceName.trim(), services_offered: profileServicesOffered.trim(), profile_image_url: profileImageUrl }),
      });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not update your profile.");
      setUser(data.provider); setUserData(data.provider);
      setPosts((current) => current.map((post) => String(post.provider_id) === String(data.provider.id) ? { ...post, creator_name: data.provider.service_provider_name, service_provider_name: data.provider.service_provider_name, logo_url: data.provider.profile_image_url || profileImageUrl || "" } : post));
      setShowMyProfile(false);
    } catch (error) {
      setProfileError(error.message || "Could not update your profile.");
    } finally {
      if (isMountedRef.current) setProfileSaving(false);
    }
  }, [authFetch, readJsonSafely, user, profileFullName, profileServiceName, profileServicesOffered, profilePhotoFile, setUserData]);

  const deleteMyProviderAccount = useCallback(async () => {
    try {
      const response = await authFetch("/api/time-market/profile", { method: "DELETE" });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not delete your provider profile.");
      setShowMyProfile(false); setSessionToken(""); setUserData(null); setUser(null); setIsLoggedIn(false);
      setPosts((current) => current.filter((post) => String(post.provider_id) !== String(user?.id)));
    } catch (error) {
      setProfileError(error.message || "Could not delete your provider profile.");
    } finally { setProfileDeleteConfirming(false); }
  }, [authFetch, readJsonSafely, setSessionToken, setUserData, user]);

  const openEditListingFromProfile = useCallback(() => {
    if (!profileEditContextPost) return;
    setShowMyProfile(false); openServiceEdit(profileEditContextPost);
  }, [profileEditContextPost, openServiceEdit]);

  const fetchMyServices = useCallback(async () => {
    setMyServicesLoading(true); setMyServicesError("");
    try {
      const response = await authFetch("/api/time-market/services");
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not load your services.");
      if (isMountedRef.current) setMyServices(Array.isArray(data.services) ? data.services : []);
    } catch (error) {
      if (isMountedRef.current) setMyServicesError(error.message || "Could not load your services.");
    } finally {
      if (isMountedRef.current) setMyServicesLoading(false);
    }
  }, [authFetch, readJsonSafely]);

  const openMyServices = useCallback(() => {
    if (!isLoggedIn || !user) { openAuthModal("login"); return; }
    setShowMyServices(true); fetchMyServices();
  }, [isLoggedIn, user, openAuthModal, fetchMyServices]);

  const deleteMyService = useCallback(async (postId) => {
    if (!window.confirm("Delete this service? This cannot be undone.")) return;
    try {
      const response = await authFetch("/api/time-market/services", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ post_id: postId }),
      });
      const data = await readJsonSafely(response);
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not delete this service.");
      setMyServices((current) => current.filter((item) => String(item.id) !== String(postId)));
      setPosts((current) => current.filter((item) => String(item.id) !== String(postId)));
    } catch (error) { alert(error.message || "Could not delete this service."); }
  }, [authFetch, readJsonSafely]);

  const getReactedStorageKey = useCallback((providerId) => `time-market-reacted:${providerId || "anon"}`, []);
  const loadReactedFromStorage = useCallback((providerId) => {
    try { const raw = localStorage.getItem(getReactedStorageKey(providerId)); const parsed = raw ? JSON.parse(raw) : {}; return parsed && typeof parsed === "object" ? parsed : {}; } catch { return {}; }
  }, [getReactedStorageKey]);

  const persistReacted = useCallback((providerId, postId) => {
    try {
      const key = getReactedStorageKey(providerId);
      const current = loadReactedFromStorage(providerId);
      current[postId] = true;
      localStorage.setItem(key, JSON.stringify(current));
    } catch { /* ignore */ }
  }, [getReactedStorageKey, loadReactedFromStorage]);

  const sendReaction = useCallback(async (post) => {
    const postId = String(post?.id ?? "");
    if (!postId || !user?.phone) return;
    setReactingPostId(postId);
    try {
      const response = await fetch(`${API_URL}/api/home/react`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ post_id: postId, phone: user.phone }),
      });
      const data = await readJsonSafely(response);
      
      if (data.already_reacted) {
        setReactedPosts((current) => ({ ...current, [postId]: true }));
        persistReacted(user.id, postId);
        if (data.real_reactions !== undefined || data.displayed_reactions !== undefined) {
          setPosts((currentPosts) => currentPosts.map((item) => String(item.id) === postId ? { ...item, real_reactions: data.real_reactions ?? item.real_reactions, manual_reactions: data.manual_reactions ?? item.manual_reactions, displayed_reactions: data.displayed_reactions ?? item.displayed_reactions } : item));
        }
        return;
      }
      if (!data.success) { alert(data.error || data.message || "Failed to react to this service."); return; }
      
      setReactedPosts((current) => ({ ...current, [postId]: true }));
      persistReacted(user.id, postId);
      setPosts((currentPosts) => currentPosts.map((item) => String(item.id) === postId ? { ...item, real_reactions: data.real_reactions, manual_reactions: data.manual_reactions, displayed_reactions: data.displayed_reactions } : item));
    } catch (error) {
      devError("Failed to react:", error); alert("Failed to react to this service. Please try again.");
    } finally { if (isMountedRef.current) setReactingPostId(null); }
  }, [readJsonSafely, user, persistReacted]);

  const reactToPost = useCallback((post) => {
    if (!isLoggedIn || !user) { openAuthModal("login", { type: "react", post }); return; }
    const postId = String(post?.id ?? "");
    if (!postId || reactedPosts[postId] || reactingPostId === postId) return;
    sendReaction(post);
  }, [isLoggedIn, user, openAuthModal, reactedPosts, reactingPostId, sendReaction]);

  useEffect(() => {
    if (!pendingAuthResolution || !isLoggedIn || !user) return;
    const { action, provider } = pendingAuthResolution;
    setPendingAuthResolution(null);
    if (action.type === "offer") { openServiceForm(provider || user, action.postType || "offer"); return; }
    if (action.type === "message" && action.post) { openInboxForPost(action.post); return; }
    if (action.type === "call" && action.post) { callProvider(action.post); return; }
    if (action.type === "inbox") { openMyInbox(action.filterPostId || null); return; }
    if (action.type === "react" && action.post) { sendReaction(action.post); }
  }, [pendingAuthResolution, isLoggedIn, user, openServiceForm, openInboxForPost, callProvider, openMyInbox, sendReaction]);

  useEffect(() => {
    if (!user?.id || !posts.length) return;
    const stored = loadReactedFromStorage(user.id);
    const relevant = posts.reduce((acc, post) => {
      const postId = String(post.id);
      if (stored[postId]) acc[postId] = true;
      return acc;
    }, {});
    if (Object.keys(relevant).length) setReactedPosts((current) => ({ ...relevant, ...current }));
  }, [user, posts, loadReactedFromStorage]);

  const sharePost = useCallback((post) => {
    const title = String(post?.title || "Market service").trim();
    const message = String(post?.subtitle || "").trim();
    const shareText = [title, message, window.location.href].filter(Boolean).join("\n\n");
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }, []);

  const memoizedPosts = useMemo(() => {
    return posts.filter((post) => {
      const type = getPostType(post);
      if (activeCategory === "social-life") return type === "need";
      return type !== "need";
    });
  }, [posts, activeCategory]);

  const emptySectionAction = activeCategory === "social-life" ? { label: "Ask for help", postType: "need" } : { label: "Create a post", postType: "offer" };

  let mainContent;
  if (activeCategory === "online") {
  mainContent = <OnlineVoiceLanding />;
} else
  if (activeCategory === "social-life") {
    mainContent = <SocialLifeLanding />;
  } else if (loading) {
    mainContent = <FeedSkeleton />;
  } else if (!memoizedPosts.length) {
    mainContent = (
      <div className="empty-state">
        <p>{activeCategory === "social-life" ? "No one is asking for help yet." : "No media posts are available yet."}</p>
      </div>
    );
  } else {
    mainContent = (
      <>
        <main className="home-feed">
          {memoizedPosts.map((post, index) => {
            const postId = String(post.id ?? index);
            const isOwner = isLoggedIn && user && String(post.provider_id ?? "") === String(user.id);
            return (
              <ServicePost key={postId} post={post} index={index} postId={postId} isActive={activePostIndex === index} reacted={Boolean(reactedPosts[postId])} reacting={reactingPostId === postId} unreadCount={unreadCountsByPost[postId] || 0} mediaAspectRatio={mediaAspectRatios[postId]} onMediaAspectRatio={handleMediaAspectRatio} isOwner={isOwner} postRefCallback={getPostRefCallback(index)} videoRefCallback={getVideoRefCallback(index)} onVideoPlay={noop} onVideoPause={noop} onViewProfile={openProviderProfile} onSellTime={handleOfferTime} onContactProvider={openInboxForPost} onCallProvider={callProvider} onOpenInbox={openInboxFromRail} onReact={reactToPost} onZoomImage={setZoomImage} onShare={sharePost} isSocialLife={activeCategory === "social-life"} />
            );
          })}
        </main>
        {hasMore && (
          <div className="load-more-wrap">
            <button type="button" className="load-more-button" onClick={loadMorePosts} disabled={loadingMore}>{loadingMore ? "Loading..." : "Load more services"}</button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className={`home-page${activeCategory === "social-life" ? " is-social-life-mode" : ""}`}>
      <TimeMarketTopBar activeCategory={activeCategory} isLoggedIn={isLoggedIn} user={user} onAuth={openAuthModal} onLogout={handleLogout} onOpenMyProfile={() => (isLoggedIn ? openMyProfile() : openAuthModal("login"))} onOpenMyServices={openMyServices} onOpenMyTime={() => setShowMyTime(true)} onOpenMyInbox={() => openMyInbox(null)} onCreatePost={openEditor} unreadCount={totalUnreadCount} onOpenInfo={(topic) => setShowInfoModal(topic)} />
      {mainContent}
      {toast && <div className="gwamo-toast" role="status" aria-live="polite">{toast.message}</div>}
      {showEditor && (
        <ServiceEditorModal newCreatorName={newCreatorName} setNewCreatorName={setNewCreatorName} newCreatorIdentity={newCreatorIdentity} setNewCreatorIdentity={setNewCreatorIdentity} newTitle={newTitle} setNewTitle={setNewTitle} newMediaUrl={newMediaUrl} setNewMediaUrl={setNewMediaUrl} subtitle={subtitle} setSubtitle={setSubtitle} postType={postType} setPostType={setPostType} postHeadline={postHeadline} setPostHeadline={setPostHeadline} serviceCategory={serviceCategory} setServiceCategory={setServiceCategory} postLocation={postLocation} setPostLocation={setPostLocation} priceUnit={priceUnit} setPriceUnit={setPriceUnit} availability={availability} setAvailability={setAvailability} exchangeNeed={exchangeNeed} setExchangeNeed={setExchangeNeed} allowCashBalance={allowCashBalance} setAllowCashBalance={setAllowCashBalance} momentKind={momentKind} setMomentKind={setMomentKind} handleLogoChange={handleLogoChange} logoPreview={logoPreview} handleMediaFileChange={handleMediaFileChange} mediaPreview={mediaPreview} mediaPreviewType={mediaPreviewType} applyChanges={editingServicePost ? saveServiceEdit : applyChanges} closeEditor={closeEditor} saving={saving} uploadProgress={uploadProgress} compressingMedia={compressingMedia} isEdit={Boolean(editingServicePost)} />
      )}
      {showAuthModal && (
        <AuthModal isOpen={showAuthModal} mode={authMode} phone={authPhone} setPhone={setAuthPhone} fullName={authFullName} setFullName={setAuthFullName} pin={authPin} setPin={setAuthPin} confirmPin={authConfirmPin} setConfirmPin={setAuthConfirmPin} error={authError} successMessage={authSuccessMessage} loading={authLoading} onRegister={handleRegister} onLogin={handleLogin} onClose={closeAuthModal} onForgotPin={openPinReset} onOpenActivation={openActivationModal} onSwitchMode={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); setAuthSuccessMessage(""); setAuthPin(""); setAuthConfirmPin(""); }} />
      )}
      {showPinResetModal && (
        <PinResetModal step={pinResetStep} phone={pinResetPhone} setPhone={setPinResetPhone} request={pinResetRequest} newPin={pinResetNewPin} setNewPin={setPinResetNewPin} confirmPin={pinResetConfirmPin} setConfirmPin={setPinResetConfirmPin} error={pinResetError} loading={pinResetLoading} onRequest={requestPinReset} onCheckStatus={checkPinResetStatus} onComplete={completePinReset} onRestart={() => { setPinResetStep("request"); setPinResetRequest(null); setPinResetError(""); setPinResetNewPin(""); setPinResetConfirmPin(""); }} onClose={closePinReset} />
      )}
      {pendingPhoneReview && (
        <PendingPhoneReviewModal review={pendingPhoneReview} onClose={() => setPendingPhoneReview(null)} />
      )}
      {showActivationModal && (
        <ActivationCodeModal phone={activationPhone} setPhone={setActivationPhone} code={activationCode} setCode={setActivationCode} newPin={activationNewPin} setNewPin={setActivationNewPin} confirmPin={activationConfirmPin} setConfirmPin={setActivationConfirmPin} error={activationError} loading={activationLoading} onSubmit={submitActivationCode} onClose={() => { setShowActivationModal(false); setActivationCode(""); setActivationNewPin(""); setActivationConfirmPin(""); setActivationError(""); }} />
      )}
      {rejectedAccountInfo && (
        <RejectedAccountModal info={rejectedAccountInfo} onClose={() => setRejectedAccountInfo(null)} onRegisterAgain={() => { setRejectedAccountInfo(null); openAuthModal("register"); }} />
      )}
      {zoomImage && (
        <ZoomableImageViewer src={zoomImage} alt="Profile" onClose={() => setZoomImage("")} />
      )}
      {showChat && chatPartner && (
        <ChatModal partner={chatPartner} currentUser={user} getSessionToken={getSessionToken} apiUrl={API_URL} onClose={closeChat} onZoomImage={setZoomImage} onRequireAuth={() => openAuthModal("login")} />
      )}
      {showProviderProfile && providerProfileTarget && (
        <ProviderProfileSheet post={providerProfileTarget} isOwner={Boolean(isLoggedIn && user && isSameProviderAsPost(providerProfileTarget, user))} onClose={closeProviderProfile} onMessage={() => { const target = providerProfileTarget; closeProviderProfile(); openInboxForPost(target); }} onShare={() => sharePost(providerProfileTarget)} />
      )}
      {showMyProfile && (
        <ProfileEditModal user={user} fullName={profileFullName} setFullName={setProfileFullName} serviceName={profileServiceName} setServiceName={setProfileServiceName} servicesOffered={profileServicesOffered} setServicesOffered={setProfileServicesOffered} photoPreview={profilePhotoPreview} onPhotoChange={handleProfilePhotoChange} onRemovePhoto={removeProfilePhoto} photoRemoved={profilePhotoFile === "remove"} contextPost={profileEditContextPost} onEditListing={openEditListingFromProfile} onOpenServices={() => { setShowMyProfile(false); openMyServices(); }} onLogout={() => { setShowMyProfile(false); handleLogout(); }} deleteConfirming={profileDeleteConfirming} setDeleteConfirming={setProfileDeleteConfirming} onDeleteAccount={deleteMyProviderAccount} saving={profileSaving} error={profileError} onSave={saveMyProfile} onClose={() => { setShowMyProfile(false); revokeObjectUrl(profilePhotoPreview); setProfilePhotoFile(null); setProfilePhotoPreview(""); setProfileDeleteConfirming(false); }} />
      )}
      {showMyServices && (
        <MyServicesSheet services={myServices} loading={myServicesLoading} error={myServicesError} onEdit={openServiceEdit} onDelete={deleteMyService} onClose={() => setShowMyServices(false)} onCreateNew={() => { setShowMyServices(false); handleOfferTime(); }} />
      )}
      {showMyTime && <MyTimeSheet onClose={() => setShowMyTime(false)} />}
      {showMyInbox && (
        <MyInboxSheet conversations={myConversations} loading={myConversationsLoading} error={myConversationsError} currentUserId={user?.id} filterServicePostId={myInboxFilterPostId} onOpenConversation={openConversationFromInbox} onClose={() => { setShowMyInbox(false); setMyInboxFilterPostId(null); }} />
      )}
      {showInfoModal && (
        <InfoModal topic={showInfoModal} onClose={() => setShowInfoModal(null)} />
      )}
      <nav className="bottom-nav" aria-label="Primary">
        <div className="bottom-nav-scroll">
          {CATEGORY_TABS.map((tab, tabIndex) => {
            const isActive = activeCategory === tab.key;
            const navItem = (
              <button
                type="button"
                className={`bottom-nav-item${isActive ? " is-active" : ""}`}
                onClick={() => { setActivePostIndex(0); setActiveCategory(tab.key); window.scrollTo(0, 0); }}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="bottom-nav-icon" aria-hidden="true">{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            );
            return <Fragment key={tab.key}>{navItem}</Fragment>;
          })}
        </div>
      </nav>

      <HomeStyles />
    </div>
  );
}

// ==========================================
// SUB-COMPONENTS & MODALS
// ==========================================
const FeedSkeleton = memo(function FeedSkeleton() {
  return null;
});
FeedSkeleton.displayName = "FeedSkeleton";

// ==========================================================================
// OPEN CONVERSATION — real multi-user live voice room (LiveKit)
// Entry is phone number + username (+ optional photo). It does NOT use the
// Gwamo register/login flow. Audio, presence, mute state and speaking
// detection all come from the LiveKit room; nothing here is hard-coded.
// ==========================================================================
const VOICE_PROFILE_KEY = "gwamo-voice-profile";
const VOICE_ROOM_KEY = "gwamo-voice-room";
const VOICE_FALLBACK_ROOM = { slug: "general", name: "General", emoji: "\u{1F30D}", count: 0, sort_order: 0 };
// Busiest rooms first; rooms with the same number keep the order set in King.
function voiceSortRooms(rooms) {
  return [...(rooms || [])].sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0) || (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
}
const VOICE_VISITOR_KEY = "gwamo-voice-visitor";
// Shared music/video playlist (managed with the Romantic Stories PIN). Media is silenced while anyone speaks.
const VOICE_MEDIA_LEVEL = 0.85;
const VOICE_DUCK_RESTORE_MS = 1100;
const VOICE_MEDIA_MAX_VIDEO = 100 * 1024 * 1024;
const VOICE_MEDIA_MAX_AUDIO = 20 * 1024 * 1024;
const VOICE_MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function voiceFlagFromIso(iso = "") {
  if (!/^[A-Z]{2}$/.test(iso)) return "\u{1F30D}";
  return String.fromCodePoint(...[...iso].map((c) => 127397 + c.charCodeAt(0)));
}

const VOICE_DIAL_OPTIONS = countries
  .filter((c) => c.cca2 && c.idd?.root && c.name?.common)
  .map((c) => {
    const suffixes = c.idd.suffixes || [];
    const dial = c.idd.root === "+1" || suffixes.length !== 1 ? c.idd.root : c.idd.root + suffixes[0];
    return { iso: c.cca2, name: c.name.common, dial, flag: voiceFlagFromIso(c.cca2) };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

function voiceDialToIso() {
  const map = {};
  const prefer = { "1": "US", "7": "RU", "44": "GB" };
  for (const o of VOICE_DIAL_OPTIONS) {
    const key = o.dial.slice(1);
    if (!map[key] || prefer[key] === o.iso) map[key] = o.iso;
  }
  return map;
}
const VOICE_DIAL_MAP = voiceDialToIso();

function voiceGuessIso() {
  try {
    const lang = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    const region = lang.split("-")[1]?.toUpperCase();
    if (region && VOICE_DIAL_OPTIONS.some((o) => o.iso === region)) return region;
  } catch (e) { /* ignore */ }
  return "RW";
}

// "+250 788 123 456" / "00250788..." typed or pasted into the number field.
function voiceSplitInternational(raw = "") {
  let v = String(raw).trim().replace(/[\s().-]/g, "");
  if (v.startsWith("00")) v = "+" + v.slice(2);
  if (!v.startsWith("+")) return null;
  const digits = v.slice(1).replace(/\D/g, "");
  for (let len = Math.min(4, digits.length); len >= 1; len--) {
    const iso = VOICE_DIAL_MAP[digits.slice(0, len)];
    if (iso) return { iso, national: digits.slice(len) };
  }
  return null;
}

function voiceBuildPhone(iso, national) {
  const opt = VOICE_DIAL_OPTIONS.find((o) => o.iso === iso);
  const digits = String(national || "").replace(/\D/g, "").replace(/^0+/, "");
  const phone = `${opt?.dial || ""}${digits}`;
  return /^\+[1-9]\d{6,14}$/.test(phone) ? phone : "";
}

function voiceReadJson(key) {
  try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
}
function voiceWriteJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
}
function voiceReadVisitor() {
  try {
    const stored = localStorage.getItem(VOICE_VISITOR_KEY);
    if (stored) return stored;
  } catch (e) { /* ignore */ }
  const m = document.cookie.match(/(?:^|;\s*)gwamo_vid=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}
function voiceWriteVisitor(token) {
  if (!token) return;
  try { localStorage.setItem(VOICE_VISITOR_KEY, token); } catch (e) { /* ignore */ }
  try {
    document.cookie = `gwamo_vid=${encodeURIComponent(token)}; Max-Age=31536000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  } catch (e) { /* ignore */ }
}

function voiceMicMessage(err) {
  const name = err?.name || "";
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
    return "Microphone access is blocked. You can still listen. To speak, allow the microphone for this site in your browser settings, then tap the mic button.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No microphone was found on this device. You can still listen.";
  }
  if (name === "NotReadableError") {
    return "Your microphone is being used by another app. Close it and tap the mic button again.";
  }
  return "The microphone could not be started. You can still listen.";
}

async function voiceProbeMic() {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    return { ok: false, err: { name: "NotSupported" }, insecure: !window.isSecureContext };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return { ok: true };
  } catch (err) {
    return { ok: false, err };
  }
}

function voiceParseMeta(raw) {
  try { const m = JSON.parse(raw || "{}"); return m && typeof m === "object" ? m : {}; } catch (e) { return {}; }
}

function voiceSnapshot(room, fallbackProfile) {
  const make = (p, isLocal) => {
    const m = voiceParseMeta(p.metadata);
    return {
      id: p.identity,
      name: p.name || m.u || (isLocal ? fallbackProfile?.username : "") || "Guest",
      flag: m.f || (isLocal ? fallbackProfile?.flag : "") || "\u{1F30D}",
      avatar: m.a || (isLocal ? fallbackProfile?.avatar : "") || "",
      speaking: Boolean(p.isSpeaking),
      muted: !p.isMicrophoneEnabled,
      isLocal
    };
  };
  return [make(room.localParticipant, true), ...Array.from(room.remoteParticipants.values()).map((p) => make(p, false))];
}

function VoiceAvatar({ avatar, flag, size = 60, label = "", onZoom }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => { setBroken(false); }, [avatar]);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.5) };
  const showImage = Boolean(avatar) && !broken;
  const inner = showImage
    ? <img src={avatar} alt="" loading="lazy" onError={() => setBroken(true)} />
    : <RoundFlag className="voice-flag-avatar" flag={flag || "\u{1F30D}"} />;
  if (showImage && onZoom) {
    return (
      <button type="button" className="online-person-avatar is-zoomable" style={style} aria-label={`View ${label || "profile"} photo`}
        onClick={(e) => { e.stopPropagation(); onZoom({ src: avatar, name: label }); }}>
        {inner}
      </button>
    );
  }
  return <span className="online-person-avatar" style={style} aria-label={label || undefined}>{inner}</span>;
}

// Everything that floats above the page (sheets, zoom) renders in <body> so no parent can clip or trap it.
function VoicePortal({ children }) {
  if (typeof document === "undefined") return null;
  return createPortal(<div className="online-voice-portal">{children}</div>, document.body);
}

function VoiceZoom({ zoom, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <VoicePortal>
      <div className="voice-zoom" role="dialog" aria-modal="true" aria-label={`${zoom.name || "Visitor"} photo`} onClick={onClose}>
        <button type="button" className="voice-zoom-close" aria-label="Close photo" onClick={onClose}>{"\u00d7"}</button>
        <img src={zoom.src} alt={`${zoom.name || "Visitor"} full photo`} onClick={(e) => e.stopPropagation()} />
        {zoom.name && <span className="voice-zoom-name">{zoom.name}</span>}
      </div>
    </VoicePortal>
  );
}

function VrMicIcon({ off, small }) {
  const px = small ? 12 : 30;
  return (
    <svg className="vr-mic-svg" width={px} height={px} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
      {off && <path d="M4 4l16 16" stroke="#ff5c70" strokeWidth="2.6" />}
    </svg>
  );
}

function vrHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 1000; }

// Scatter the avatars along the two sides of the media so the picture in the middle stays visible.
function vrSlots(n, keys) {
  const lanes = n <= 10 ? 2 : 4;
  const laneX = lanes === 2 ? [16, 84] : [11, 89, 32, 68];
  const perLane = Math.ceil(n / lanes);
  return keys.map((k, i) => {
    const lane = i % lanes;
    const row = Math.floor(i / lanes);
    const j = vrHash(k) / 1000;
    const off = lanes === 2 ? (lane ? 0.75 : 0.25) : (lane % 2 ? 0.75 : 0.25);
    const y = (row + off) / perLane;
    const x = laneX[lane] + (lane % 2 ? -1 : 1) * j * (lanes === 2 ? 7 : 3);
    const lo = 0.25 / perLane, hi = (perLane - 0.25) / perLane;
    return { x, y: perLane > 1 ? (y - lo) / (hi - lo) : 0.5 };
  });
}

function VoicePeople({ people, live, onZoom }) {
  const hostRef = useRef(null);
  const [box, setBox] = useState({ w: 360, h: 300 });
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;
    const read = () => { const r = el.getBoundingClientRect(); setBox((o) => (Math.abs(o.w - r.width) < 1 && Math.abs(o.h - r.height) < 1 ? o : { w: r.width, h: r.height })); };
    read();
    if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(read); ro.observe(el); return () => ro.disconnect(); }
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [people.length > 0]);
  const n = people.length;
  const lanes = n <= 10 ? 2 : 4;
  const perLane = Math.max(1, Math.ceil(n / lanes));
  const base = n <= 6 ? 52 : n <= 10 ? 48 : 44;
  const fit = Math.floor(Math.min((box.h - 42 - 28 * (perLane - 0.5)) / (1 + (perLane - 0.5)), box.w * (lanes === 2 ? 0.26 : 0.19)));
  const size = Math.min(base, fit);
  const grid = n > 24 || size < 34;
  const gridSize = Math.max(34, Math.min(48, Math.floor(box.w / 7.5)));
  const keyOf = (p, i) => String(p.id || `${p.name}-${i}`);
  const ordered = people.map((p, i) => ({ p, key: keyOf(p, i) })).sort((x, y) => (x.key < y.key ? -1 : 1));
  const slots = grid ? [] : vrSlots(n, ordered.map((o) => o.key));
  const px = grid ? gridSize : size;
  return (
    <div ref={hostRef} className={`vr-people${grid ? " is-grid" : ""}${n > 12 ? " is-still" : ""}`} role="list" aria-label="People in the room" style={{ "--vr-size": `${px}px`, "--vr-pad": `${Math.round(px / 2 + 10)}px` }}>
      {n > 0 && ordered.map(({ p, key }, i) => {
        const state = p.speaking ? "is-speaking" : p.muted ? "is-muted" : "is-live";
        const pos = grid ? undefined : { left: `${slots[i].x}%`, top: `calc(var(--vr-pad) + (100% - 2 * var(--vr-pad) - 22px) * ${slots[i].y.toFixed(4)})`, "--vr-delay": `${-(vrHash(key) % 40) / 10}s` };
        return (
          <div role="listitem" className={`vr-person${p.speaking ? " is-speaking" : ""}`} key={key} style={pos}>
            <div className="vr-float">
              <div className="vr-avatar-wrap">
                <VoiceAvatar avatar={p.avatar} flag={p.flag} size={px} label={p.name} onZoom={onZoom} />
                {live && (
                  <span className={`vr-badge ${state}`} aria-label={p.speaking ? "Speaking" : p.muted ? "Muted" : "Mic on"}>
                    {p.speaking
                      ? <span className="vr-bars" aria-hidden="true"><i></i><i></i><i></i></span>
                      : p.muted ? <VrMicIcon off small /> : <span className="vr-dot" aria-hidden="true"></span>}
                  </span>
                )}
              </div>
              <span className="vr-name">{p.name}{p.isLocal ? " (you)" : ""}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// "+ Add media": asks for the same PIN used for Romantic Stories media, checked by the server on every change.
// Keeps bottom sheets inside the part of the screen that is really visible. On Android the on-screen
// keyboard covers the bottom of a fixed sheet (and its last button) unless the sheet follows the visual viewport.
function voiceLiteDevice() {
  try {
    const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency;
    const oldCss = !(window.CSS && CSS.supports && CSS.supports("inset", "0"));
    return oldCss || (mem && mem <= 2) || (cores && cores <= 2);
  } catch (e) { return false; }
}

function useSheetViewport() {
  const [box, setBox] = useState(null);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!vv) return undefined;
    const update = () => setBox({ top: Math.round(vv.offsetTop), height: Math.round(vv.height) });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => { vv.removeEventListener("resize", update); vv.removeEventListener("scroll", update); };
  }, []);
  return box ? { top: box.top, bottom: "auto", height: box.height } : undefined;
}
// When a field gets focus inside a sheet, bring it into the middle of the sheet's scroll area.
function sheetFocusIn(e) {
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) setTimeout(() => { try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (err) { /* ignore */ } }, 300);
}

function VoiceMediaAdmin({ items, roomSlug, roomLabel, onClose, onChanged }) {
  const sheetVp = useSheetViewport();
  const [pin, setPin] = useState("");
  const [authed, setAuthed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [pct, setPct] = useState(0);
  const fileId = useId();

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  const call = async (path, body, json) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "X-Admin-Pin": pin.trim(), ...(json ? { "Content-Type": "application/json" } : {}) },
      body: json ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.error || data.message || `Request failed (${res.status}).`);
    return data;
  };

  const verify = async (e) => {
    e?.preventDefault();
    if (!pin.trim()) { setErr("Enter the PIN."); return; }
    setBusy(true); setErr("");
    try { await call("/api/voice/media/verify"); setAuthed(true); }
    catch (ex) { setErr(ex.message || "That PIN was not accepted."); }
    finally { setBusy(false); }
  };

  const pick = (e) => {
    const f = e.target.files?.[0] || null;
    setErr("");
    if (!f) { setFile(null); return; }
    const isVideo = f.type.startsWith("video/");
    const isAudio = f.type.startsWith("audio/") || /\.(mp3|m4a|aac|ogg|wav)$/i.test(f.name);
    if (!isVideo && !isAudio) { setErr("Choose a video (MP4, WebM, MOV) or a music file (MP3, M4A, AAC, OGG, WAV)."); setFile(null); return; }
    if (isVideo && f.size > VOICE_MEDIA_MAX_VIDEO) { setErr("Video must be 100 MB or smaller."); setFile(null); return; }
    if (!isVideo && f.size > VOICE_MEDIA_MAX_AUDIO) { setErr("Music must be 20 MB or smaller."); setFile(null); return; }
    setFile(f);
    if (!name) setName(f.name.replace(/\.[^.]+$/, "").slice(0, 80));
  };

  const upload = () => {
    if (!file) { setErr("Choose a video or music file first."); return; }
    setBusy(true); setErr(""); setPct(0);
    const form = new FormData();
    form.append("file", file);
    form.append("name", name.trim());
    form.append("room", roomSlug || "general");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/voice/media`);
    xhr.setRequestHeader("X-Admin-Pin", pin.trim());
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) setPct(Math.round((ev.loaded / ev.total) * 100)); };
    xhr.onerror = () => { setBusy(false); setErr("Upload failed. Check your connection and try again."); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch (e) { /* ignore */ }
      setBusy(false);
      if (xhr.status >= 200 && xhr.status < 300 && data.success) {
        setFile(null); setName(""); setPct(0);
        onChanged(data.item?.id);
      } else setErr(data.error || data.message || `Upload failed (${xhr.status}).`);
    };
    xhr.send(form);
  };

  const remove = async (id) => {
    setBusy(true); setErr("");
    try { await call("/api/voice/media/delete", { id }, true); onChanged(); }
    catch (ex) { setErr(ex.message || "Could not remove it."); }
    finally { setBusy(false); }
  };

  return (
    <VoicePortal>
      <div className={`voice-sheet-backdrop${sheetVp && sheetVp.height < 430 ? " is-compact" : ""}`} style={sheetVp} onFocus={sheetFocusIn} onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
        <div className="voice-sheet" role="dialog" aria-modal="true" aria-label="Add media">
          <div className="voice-sheet-head">
            <h2>{authed ? `Music & video \u00b7 ${roomLabel || "this room"}` : `Add media \u00b7 ${roomLabel || "this room"}`}</h2>
            <button type="button" className="voice-sheet-close" aria-label="Close" onClick={onClose} disabled={busy}>{"\u2715"}</button>
          </div>
          <div className="voice-sheet-body">
            {!authed ? (
              <form className="voice-form" onSubmit={verify}>
                <label className="voice-label" htmlFor="vr-pin">Enter the PIN used for Romantic Stories media</label>
                <input id="vr-pin" className="voice-input" type="password" inputMode="numeric" autoComplete="off" autoFocus value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" />
                <p className="voice-privacy">Only people with this PIN can add or remove media. Each room has its own media.</p>
              </form>
            ) : (
              <div className="voice-form">
                <label className="voice-photo-btn vr-file-btn" htmlFor={fileId}>{file ? `\u2713 ${file.name}` : "\uFF0B Choose video or music"}</label>
                <input id={fileId} type="file" accept="video/mp4,video/webm,video/quicktime,audio/*,.mp3,.m4a,.aac,.ogg,.wav" onChange={pick} hidden />
                <label className="voice-label" htmlFor="vr-name">Title <small>(optional)</small></label>
                <input id="vr-name" className="voice-input" type="text" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Shown under the player" />
                {busy && pct > 0 && <div className="vr-progress" aria-label="Upload progress"><span style={{ width: `${pct}%` }} /></div>}
                {items.length > 0 && (
                  <div className="vr-media-list">
                    <strong>Playing in {roomLabel || "this room"} ({items.length})</strong>
                    {items.map((it) => (
                      <div className="vr-media-row" key={it.id}>
                        <span aria-hidden="true">{it.kind === "video" ? "\u{1F3AC}" : "\u{1F3B5}"}</span>
                        <span className="vr-media-row-name">{it.name || (it.kind === "video" ? "Video" : "Music")}</span>
                        <button type="button" className="voice-link" onClick={() => remove(it.id)} disabled={busy}>Remove</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {err && <div className="voice-banner is-bad" role="alert">{err}</div>}
          </div>
          <div className="voice-sheet-foot">
            {!authed
              ? <button type="button" className="online-join-button" onClick={verify} disabled={busy}>{busy ? "Checking…" : "Continue"}</button>
              : <button type="button" className="online-join-button" onClick={upload} disabled={busy || !file}>{busy ? (pct > 0 && pct < 100 ? `Uploading ${pct}%` : "Uploading…") : `Add to ${roomLabel || "the room"}`}</button>}
          </div>
        </div>
      </div>
    </VoicePortal>
  );
}

// "Choose a room": every open interest room with how many people are talking in it.
function VoiceRoomSheet({ rooms, current, total, live, onPick, onClose }) {
  const sheetVp = useSheetViewport();
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const sorted = voiceSortRooms(rooms);
  return (
    <VoicePortal>
      <div className={`voice-sheet-backdrop${sheetVp && sheetVp.height < 430 ? " is-compact" : ""}`} style={sheetVp} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="voice-sheet vr-room-sheet" role="dialog" aria-modal="true" aria-label="Choose a room">
          <div className="voice-sheet-head">
            <h2>Choose a room</h2>
            <button type="button" className="voice-sheet-close" aria-label="Close" onClick={onClose}>{"\u2715"}</button>
          </div>
          <div className="voice-sheet-body">
            <p className="vr-room-sheet-note">
              {total} {total === 1 ? "person is" : "people are"} talking across all rooms.{live ? " Picking another room moves you there." : ""}
            </p>
            <div className="vr-room-grid">
              {sorted.map((r) => (
                <button type="button" key={r.slug} className={`vr-room-card${r.slug === current ? " is-current" : ""}`} onClick={() => onPick(r.slug)} aria-pressed={r.slug === current}>
                  <span className="vr-room-emoji" aria-hidden="true">{r.emoji || "\u{1F4AC}"}</span>
                  <span className="vr-room-name">{r.name}</span>
                  <span className="vr-room-count">{r.count > 0 ? `${r.count} talking` : "Be the first"}</span>
                  {r.slug === current && <span className="vr-room-here">{live ? "You're here" : "Selected"}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </VoicePortal>
  );
}

function OnlineVoiceLanding() {
  const saved = useMemo(() => voiceReadJson(VOICE_PROFILE_KEY), []);
  const [phase, setPhase] = useState("entry"); // entry | connecting | live
  const sheetVp = useSheetViewport();
  const [askOpen, setAskOpen] = useState(false); // the "who are you?" sheet that opens when Join Conversation is pressed
  const [hasSaved, setHasSaved] = useState(Boolean(saved?.username));
  const [editing, setEditing] = useState(!saved?.username);
  const [iso, setIso] = useState(saved?.iso || voiceGuessIso());
  const [national, setNational] = useState(saved?.national || "");
  const [username, setUsername] = useState(saved?.username || "");
  const [photoUrl, setPhotoUrl] = useState(saved?.photoUrl || "");
  const [photoPreview, setPhotoPreview] = useState(saved?.photoUrl || "");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [roomError, setRoomError] = useState("");
  const [status, setStatus] = useState("connected"); // connected | reconnecting | lost
  const [participants, setParticipants] = useState([]);
  const [roomInfo, setRoomInfo] = useState({ configured: true, count: null, participants: [] });
  const [needsAudioTap, setNeedsAudioTap] = useState(false);
  const [mediaItems, setMediaItems] = useState([]);
  const [mediaId, setMediaId] = useState("");
  const [soundOn, setSoundOn] = useState(false);
  const [mediaAdminOpen, setMediaAdminOpen] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [noPicture, setNoPicture] = useState(false);
  // Interest rooms
  const [rooms, setRooms] = useState([]);
  const [roomsTotal, setRoomsTotal] = useState(null);
  const [roomSlug, setRoomSlug] = useState(() => { try { return localStorage.getItem(VOICE_ROOM_KEY) || "general"; } catch (e) { return "general"; } });
  const roomSlugRef = useRef(roomSlug);
  const [joinedRoom, setJoinedRoom] = useState(null);
  const [roomSheetOpen, setRoomSheetOpen] = useState(false);
  const [micLocked, setMicLocked] = useState(false); // an admin stopped this visitor from talking
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("vr-room-active");
    if (voiceLiteDevice()) root.classList.add("gw-lite");
    return () => root.classList.remove("vr-room-active");
  }, []);
  const [zoom, setZoom] = useState(null);
  const roomRef = useRef(null);
  const audioHostRef = useRef(null);
  const leavingRef = useRef(false);
  const sessionRef = useRef(null);
  const profileRef = useRef(null);
  const mediaRef = useRef(null);
  const rampRef = useRef({ timer: null, restore: null });
  const spokeRef = useRef(false);
  const photoInputId = useId();

  const me = participants.find((p) => p.isLocal);
  const muted = me ? me.muted : true;
  const anySpeaking = participants.some((p) => p.speaking);

  // ---- Open rooms with live counts (refreshed while the page is visible) ----
  useEffect(() => {
    let stop = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`${API_URL}/api/voice/rooms`, { cache: "no-store" });
        const data = await res.json();
        if (!stop && data?.success && Array.isArray(data.rooms)) {
          setRooms(data.rooms);
          setRoomsTotal(Number(data.total) || 0);
          // The saved room was closed or deleted: fall back to the first open room.
          if (data.rooms.length && !data.rooms.some((r) => r.slug === roomSlugRef.current) && phase !== "live") {
            const first = data.rooms[0].slug;
            roomSlugRef.current = first;
            setRoomSlug(first);
          }
        }
      } catch (e) { /* offline: keep last numbers */ }
    };
    load();
    const t = setInterval(load, phase === "live" ? 15000 : 8000);
    return () => { stop = true; clearInterval(t); };
  }, [phase]);

  // ---- Who is inside the chosen room, before joining ----
  useEffect(() => {
    if (phase === "live") return undefined;
    let stop = false;
    setRoomInfo((info) => ({ ...info, count: null, participants: [] }));
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/api/voice/room?room=${encodeURIComponent(roomSlug)}`, { cache: "no-store" });
        const data = await res.json();
        if (!stop && data?.success) setRoomInfo({ configured: data.configured !== false, count: data.count, participants: data.participants || [] });
      } catch (e) { /* offline: keep last numbers */ }
    };
    load();
    const t = setInterval(load, 8000);
    return () => { stop = true; clearInterval(t); };
  }, [phase, roomSlug]);

  useEffect(() => {
    roomSlugRef.current = roomSlug;
    try { localStorage.setItem(VOICE_ROOM_KEY, roomSlug); } catch (e) { /* private mode */ }
  }, [roomSlug]);

  const teardown = useCallback(() => {
    const room = roomRef.current;
    roomRef.current = null;
    if (room) {
      try { room.removeAllListeners(); room.disconnect(); } catch (e) { /* ignore */ }
    }
    if (audioHostRef.current) audioHostRef.current.innerHTML = "";
  }, []);

  // A moderator removed/blocked this visitor: stop cleanly and say why (never loop on "reconnecting").
  const forcedExit = useCallback((message) => {
    leavingRef.current = true;
    teardown();
    setParticipants([]);
    setStatus("connected");
    setNeedsAudioTap(false);
    setRoomError("");
    setPhase("entry");
    setFormError(message);
  }, [teardown]);

  useEffect(() => {
    if (!askOpen) return undefined;
    const onKey = (e) => { if (e.key === "Escape" && phase !== "connecting") setAskOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [askOpen, phase]);

  // Leave immediately if the page is closed/hidden for good; clean up on unmount.
  useEffect(() => {
    const onHide = () => { leavingRef.current = true; teardown(); };
    window.addEventListener("pagehide", onHide);
    return () => { window.removeEventListener("pagehide", onHide); leavingRef.current = true; teardown(); };
  }, [teardown]);

  const connectRoom = useCallback(async () => {
    const s = sessionRef.current;
    const res = await fetch(`${API_URL}/api/voice/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: s.phone, username: s.username, photo_url: s.photoUrl || "", visitor_token: voiceReadVisitor(), room: roomSlugRef.current })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      const err = new Error(data.message || "Could not join the conversation. Please try again.");
      err.status = res.status;
      throw err;
    }
    voiceWriteVisitor(data.visitor_token);
    profileRef.current = { username: data.profile.username, flag: data.profile.flag, avatar: data.profile.avatar };
    if (data.room_info) setJoinedRoom(data.room_info);
    setMicLocked(Boolean(data.speak_locked));

    const lk = await import("livekit-client");
    const { Room, RoomEvent, Track, DisconnectReason } = lk;
    const room = new Room({
      dynacast: true,
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      // Fully stop capture when muted so the browser's "mic in use" indicator turns off too.
      publishDefaults: { stopMicTrackOnMute: true }
    });
    const sync = () => { if (roomRef.current === room) setParticipants(voiceSnapshot(room, profileRef.current)); };
    room
      .on(RoomEvent.ParticipantConnected, sync)
      .on(RoomEvent.ParticipantDisconnected, sync)
      .on(RoomEvent.ParticipantMetadataChanged, sync)
      .on(RoomEvent.ParticipantNameChanged, sync)
      .on(RoomEvent.TrackMuted, sync)
      .on(RoomEvent.TrackUnmuted, sync)
      .on(RoomEvent.TrackPublished, sync)
      .on(RoomEvent.TrackUnpublished, sync)
      .on(RoomEvent.LocalTrackPublished, sync)
      .on(RoomEvent.LocalTrackUnpublished, sync)
      .on(RoomEvent.ActiveSpeakersChanged, sync)
      .on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio && audioHostRef.current) audioHostRef.current.appendChild(track.attach());
        sync();
      })
      .on(RoomEvent.TrackUnsubscribed, (track) => { track.detach().forEach((el) => el.remove()); sync(); })
      .on(RoomEvent.AudioPlaybackStatusChanged, () => setNeedsAudioTap(!room.canPlaybackAudio))
      .on(RoomEvent.Reconnecting, () => setStatus("reconnecting"))
      .on(RoomEvent.Reconnected, () => { setStatus("connected"); sync(); })
      .on(RoomEvent.MediaDevicesError, (err) => setRoomError(voiceMicMessage(err)))
      .on(RoomEvent.ParticipantPermissionsChanged || "participantPermissionsChanged", (prev, participant) => {
        if (!participant || participant === room.localParticipant || participant.isLocal) {
          const locked = room.localParticipant?.permissions ? room.localParticipant.permissions.canPublish === false : false;
          setMicLocked(locked);
          if (locked) setRoomError("");
        }
        sync();
      })
      .on(RoomEvent.Disconnected, (reason) => {
        if (leavingRef.current || roomRef.current !== room) return;
        if (reason === DisconnectReason.PARTICIPANT_REMOVED) {
          forcedExit("A moderator removed you from the conversation.");
          return;
        }
        setStatus("lost");
        setParticipants((list) => list.filter((p) => p.isLocal).map((p) => ({ ...p, muted: true, speaking: false })));
        autoRejoin();
      });
    roomRef.current = room;
    await room.connect(data.url, data.token);
    if (room.localParticipant?.permissions) setMicLocked(room.localParticipant.permissions.canPublish === false);
    setStatus("connected");
    setNeedsAudioTap(!room.canPlaybackAudio);
    try { await room.startAudio(); } catch (e) { /* needs a tap; banner shown */ }
    sync();
    return data;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedExit]);

  // Network dropped for good: try again with a fresh token (tokens expire), starting muted.
  const autoRejoin = useCallback(async () => {
    const delays = [1500, 4000, 8000];
    for (const wait of delays) {
      await new Promise((r) => setTimeout(r, wait));
      if (leavingRef.current) return;
      try {
        teardown();
        await connectRoom();
        setRoomError("");
        return;
      } catch (e) {
        if (e?.status === 403) { forcedExit("You cannot join this conversation."); return; }
      }
    }
    if (!leavingRef.current) setStatus("lost");
  }, [connectRoom, teardown, forcedExit]);

  // The field keeps exactly what the user typed. If it starts with "+" or "00" the country is
  // read from it live (never rewritten mid-typing); otherwise the dropdown's country applies.
  const intl = voiceSplitInternational(national);
  const effIso = intl ? intl.iso : iso;
  const effNational = intl ? intl.national : String(national).replace(/\D/g, "").replace(/^0+/, "");
  const onPhoneChange = (value) => setNational(value);
  const onCountryChange = (value) => {
    setIso(value);
    if (intl) setNational(intl.national);
  };

  const onPhotoPick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) { setFormError("Photo must be a JPG, PNG, WebP or GIF image."); return; }
    if (file.size > VOICE_MAX_PHOTO_BYTES) { setFormError("Photo must be 5 MB or smaller."); return; }
    setFormError("");
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch(`${API_URL}/api/voice/photo`, { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "Photo upload failed.");
      setPhotoUrl(data.url);
    } catch (e) {
      setPhotoUrl("");
      setPhotoPreview("");
      setFormError(`${e.message} You can still join with your country flag.`);
    } finally { setPhotoBusy(false); }
  };

  const removePhoto = () => { setPhotoUrl(""); setPhotoPreview(""); };

  const join = async () => {
    const phone = voiceBuildPhone(effIso, effNational);
    const name = username.replace(/[<>"'`\\]/g, "").trim();
    if (!phone) { setFormError("Enter your phone number (digits only, without the country code)."); setEditing(true); return; }
    if (name.length < 2) { setFormError("Choose a username of at least 2 characters."); setEditing(true); return; }
    setFormError(""); setRoomError("");
    setSoundOn(true);
    // Ask for the microphone inside the tap itself (required by mobile browsers).
    const micProbe = voiceProbeMic();
    setPhase("connecting");
    leavingRef.current = false;
    sessionRef.current = { phone, username: name, photoUrl };
    try {
      const mic = await micProbe;
      const data = await connectRoom();
      voiceWriteJson(VOICE_PROFILE_KEY, { iso: effIso, national: effNational, username: data.profile.username, photoUrl: data.profile.avatar || photoUrl || "" });
      setIso(effIso);
      setNational(effNational);
      setHasSaved(true);
      setEditing(false);
      setAskOpen(false);
      setPhase("live");
      if (!mic.ok) setRoomError(mic.insecure ? "The microphone needs a secure (https) connection. You can still listen." : voiceMicMessage(mic.err));
    } catch (e) {
      teardown();
      setPhase("entry");
      setFormError(e?.message || "Could not join the conversation. Check your connection and try again.");
    }
  };

  const toggleMic = async () => {
    const room = roomRef.current;
    if (!room || status !== "connected") return;
    if (micLocked) { setRoomError("An admin has paused your mic. You can still listen."); return; }
    try {
      await room.localParticipant.setMicrophoneEnabled(muted);
      setRoomError("");
    } catch (e) {
      setRoomError(voiceMicMessage(e));
    }
    setParticipants(voiceSnapshot(room, profileRef.current));
  };

  const leave = () => {
    leavingRef.current = true;
    teardown();
    setParticipants([]);
    setStatus("connected");
    setNeedsAudioTap(false);
    setRoomError("");
    setPhase("entry");
  };

  const enableSound = async () => {
    try { await roomRef.current?.startAudio(); } catch (e) { /* ignore */ }
    setNeedsAudioTap(roomRef.current ? !roomRef.current.canPlaybackAudio : false);
  };

  const manualRejoin = async () => {
    leavingRef.current = false;
    setStatus("reconnecting");
    try { teardown(); await connectRoom(); setRoomError(""); } catch (e) { setStatus("lost"); setRoomError(e?.message || "Still offline. Check your connection."); }
  };

  const switchUser = () => { setEditing(true); setFormError(""); };

  // Pick a room. Before joining it only changes the preview; while live it moves you to the new room.
  const pickRoom = async (slug) => {
    setRoomSheetOpen(false);
    if (!slug) return;
    const already = slug === roomSlugRef.current;
    roomSlugRef.current = slug;
    setRoomSlug(slug);
    if (phase !== "live" || already) return;
    leavingRef.current = true;
    teardown();
    setParticipants([]);
    setRoomError("");
    leavingRef.current = false;
    setPhase("connecting");
    try {
      await connectRoom();
      setPhase("live");
    } catch (e) {
      teardown();
      setPhase("entry");
      setFormError(e?.message || "Could not join that room. Please try again.");
    }
  };

  // ---- Shared media list (video / music) ----
  const loadMedia = useCallback(async () => {
    const slug = roomSlug;
    try {
      const res = await fetch(`${API_URL}/api/voice/media?room=${encodeURIComponent(slug)}`, { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.items) && roomSlugRef.current === slug) setMediaItems(data.items);
    } catch (e) { /* offline: keep what we have */ }
  }, [roomSlug]);
  // A new room shows its own media from the start.
  useEffect(() => { setMediaItems([]); setMediaId(""); setMediaFailed(false); setNoPicture(false); }, [roomSlug]);
  useEffect(() => {
    loadMedia();
    const t = setInterval(() => { if (!document.hidden) loadMedia(); }, 45000);
    return () => clearInterval(t);
  }, [loadMedia]);

  const currentMedia = mediaItems.find((m) => m.id === mediaId) || mediaItems[0] || null;
  const nextMedia = useCallback(() => {
    if (mediaItems.length < 2) return;
    const i = Math.max(0, mediaItems.findIndex((m) => m.id === (currentMedia && currentMedia.id)));
    setMediaFailed(false);
    setMediaId(mediaItems[(i + 1) % mediaItems.length].id);
  }, [mediaItems, currentMedia]);
  useEffect(() => { setMediaFailed(false); }, [currentMedia && currentMedia.id]);

  // ---- Media follows the room: silent while anybody talks, back (as background) when it is quiet ----
  useEffect(() => {
    const el = mediaRef.current;
    const ramp = rampRef.current;
    if (!el) return undefined;
    clearInterval(ramp.timer);
    clearTimeout(ramp.restore);
    const rampTo = (target) => {
      clearInterval(ramp.timer);
      if (target > 0) el.muted = !soundOn;
      let guard = 0;
      ramp.timer = setInterval(() => {
        guard += 1;
        let diff = target - el.volume;
        if (Math.abs(diff) < 0.05 || guard > 14) {
          clearInterval(ramp.timer);
          try { el.volume = target; } catch (e) { /* iOS keeps volume fixed */ }
          el.muted = !soundOn || target === 0; // muting is what really works on iPhones
          return;
        }
        try { el.volume = Math.min(1, Math.max(0, el.volume + Math.sign(diff) * 0.14)); } catch (e) { /* ignore */ }
      }, 35);
    };
    if (!soundOn) { el.muted = true; return undefined; }
    if (anySpeaking) { spokeRef.current = true; rampTo(0); }
    else if (spokeRef.current) {
      ramp.restore = setTimeout(() => { spokeRef.current = false; rampTo(VOICE_MEDIA_LEVEL); }, VOICE_DUCK_RESTORE_MS);
    } else rampTo(VOICE_MEDIA_LEVEL);
    const p = el.play && el.play();
    if (p && p.catch) p.catch(() => {});
    return () => { clearTimeout(ramp.restore); };
  }, [anySpeaking, soundOn, currentMedia && currentMedia.id, phase]);
  useEffect(() => () => { clearInterval(rampRef.current.timer); clearTimeout(rampRef.current.restore); }, []);

  const selectedOpt = VOICE_DIAL_OPTIONS.find((o) => o.iso === effIso);
  const live = phase === "live";
  const count = live ? participants.length : roomInfo.count;
  const configured = roomInfo.configured !== false;
  const savedFlag = voiceFlagFromIso(effIso);
  const showWelcomeBack = phase !== "live" && !editing && hasSaved;

  const people = live ? participants : roomInfo.participants;
  const roomFromList = rooms.find((r) => r.slug === roomSlug);
  const currentRoom = roomFromList || (joinedRoom && joinedRoom.slug === roomSlug ? joinedRoom : null) || (roomSlug === "general" ? VOICE_FALLBACK_ROOM : { ...VOICE_FALLBACK_ROOM, slug: roomSlug, name: roomSlug });
  const roomLabel = `${currentRoom.emoji ? `${currentRoom.emoji} ` : ""}${currentRoom.name}`;
  const roomCount = live ? participants.length : (roomInfo.count ?? roomFromList?.count ?? null);
  const roomChips = voiceSortRooms(rooms);
  const mediaIcon = currentMedia && currentMedia.kind === "video" ? "\u{1F3AC}" : "\u{1F3B5}";

  const entrySheet = (
    <VoicePortal>
      <div className={`voice-sheet-backdrop${sheetVp && sheetVp.height < 430 ? " is-compact" : ""}`} style={sheetVp} onFocus={sheetFocusIn} onMouseDown={(e) => { if (e.target === e.currentTarget && phase !== "connecting") setAskOpen(false); }}>
        <div className="voice-entry voice-sheet" role="dialog" aria-modal="true" aria-label="Join the conversation">
          <div className="voice-sheet-head">
            <h2>{showWelcomeBack ? `Welcome back \u00b7 ${roomLabel}` : `Join ${roomLabel}`}</h2>
            <button type="button" className="voice-sheet-close" aria-label="Close" onClick={() => setAskOpen(false)} disabled={phase === "connecting"}>{"\u2715"}</button>
          </div>
          <div className="voice-sheet-body">
            {showWelcomeBack ? (
              <div className="voice-welcome-back">
                <VoiceAvatar avatar={photoPreview} flag={savedFlag} size={64} label={username} />
                <div>
                  <strong>Welcome back, {username}</strong>
                  <small>{selectedOpt?.flag} {selectedOpt?.dial} {"\u2022\u2022\u2022"} {String(effNational).slice(-3)}</small>
                </div>
                <button type="button" className="voice-link" onClick={switchUser}>Not you? Edit</button>
              </div>
            ) : (
              <form className="voice-form" onSubmit={(e) => { e.preventDefault(); join(); }} noValidate>
                <label className="voice-label" htmlFor="voice-phone">Phone number</label>
                <div className="voice-phone-row">
                  <div className="voice-country">
                    <span className="voice-country-flag" aria-hidden="true">{selectedOpt?.flag}</span>
                    <select aria-label="Country code" value={effIso} onChange={(e) => onCountryChange(e.target.value)}>
                      {VOICE_DIAL_OPTIONS.map((o) => <option key={o.iso} value={o.iso}>{o.flag} {o.name} ({o.dial})</option>)}
                    </select>
                    <span className="voice-country-dial">{selectedOpt?.dial}</span>
                  </div>
                  <input id="voice-phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="788 123 456" value={national} onChange={(e) => onPhoneChange(e.target.value)} />
                </div>

                <label className="voice-label" htmlFor="voice-username">Username <small>(shown to others)</small></label>
                <input id="voice-username" className="voice-input" type="text" maxLength={30} autoComplete="nickname" placeholder="Your name" value={username} onChange={(e) => setUsername(e.target.value)} />

                <div className="voice-photo-row">
                  <VoiceAvatar avatar={photoPreview} flag={savedFlag} size={52} label="Your avatar" />
                  <div className="voice-photo-copy">
                    <strong>Profile photo <small>(optional)</small></strong>
                    <span>{photoPreview ? "Looks good." : "No photo? Your country flag is used."}</span>
                  </div>
                  <label className="voice-photo-btn" htmlFor={photoInputId}>{photoBusy ? "Uploading\u2026" : photoPreview ? "Change" : "Add"}</label>
                  <input id={photoInputId} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onPhotoPick} hidden />
                  {photoPreview && !photoBusy && <button type="button" className="voice-link" onClick={removePhoto}>Remove</button>}
                </div>
                <p className="voice-privacy">Your phone number stays private. Others only see your username and photo or flag.</p>
              </form>
            )}
            {formError && <div className="voice-banner is-bad" role="alert">{formError}</div>}
          </div>
          <div className="voice-sheet-foot">
            <button type="button" className="online-join-button" onClick={join} disabled={phase === "connecting" || photoBusy || !configured}>
              {phase === "connecting" ? "Connecting\u2026" : !configured ? "Opening soon" : showWelcomeBack ? `\u{1F399}\uFE0F Continue as ${username}` : "\u{1F399}\uFE0F Join now"}
            </button>
            <small className="voice-mic-note">You join muted. Your microphone is only on when you tap the mic.</small>
          </div>
        </div>
      </div>
    </VoicePortal>
  );

  return (
    <section className="online-voice-page vr-full">
      <div className="vr-bg" onContextMenu={(e) => e.preventDefault()}>
        {currentMedia ? (
          currentMedia.kind === "video" ? (
            <video key={currentMedia.id} ref={mediaRef} className="vr-media-video" src={currentMedia.url} autoPlay muted playsInline webkit-playsinline="true" preload="auto"
              controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture disableRemotePlayback draggable={false} onContextMenu={(e) => e.preventDefault()}
              loop={mediaItems.length < 2} onEnded={nextMedia} onError={() => setMediaFailed(true)}
              onLoadedMetadata={() => setNoPicture(false)}
              onTimeUpdate={(e) => { const v = e.currentTarget; if (v.currentTime > 1.5 && v.videoWidth === 0) setNoPicture(true); }} />
          ) : (
            <div className="vr-media-audio">
              <span className={`vr-music-art${soundOn ? " is-on" : ""}`} aria-hidden="true">{"\u{1F3B5}"}</span>
              <span className={`vr-eq${soundOn && !anySpeaking ? " is-on" : ""}`} aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
              <audio key={currentMedia.id} ref={mediaRef} src={currentMedia.url} autoPlay muted preload="auto" controlsList="nodownload" onContextMenu={(e) => e.preventDefault()}
                loop={mediaItems.length < 2} onEnded={nextMedia} onError={() => setMediaFailed(true)} />
            </div>
          )
        ) : (
          <div className="vr-media-empty">
            <span className="online-media-emoji" aria-hidden="true">{"\u{1F3B5}"}</span>
            <p>Music or video will appear here</p>
          </div>
        )}
        {mediaFailed && (
          <div className="vr-media-error" role="status">
            This {currentMedia && currentMedia.kind === "video" ? "video" : "music"} could not play.
            {mediaItems.length > 1 && <button type="button" onClick={nextMedia}>Play next</button>}
          </div>
        )}
      </div>
      <div className="vr-shade" aria-hidden="true"></div>

      <header className="vr-top">
        <h1 className="vr-sr">Open Conversation</h1>
        <div className="online-live-status">
          <span className="online-live-dot"></span>
          {configured ? "LIVE CONVERSATION" : "OPENING SOON"}
        </div>
        <button type="button" className="online-participant-count vr-room-pill" onClick={() => setRoomSheetOpen(true)}
          aria-label={`Room: ${currentRoom.name}. ${roomCount ?? 0} in this room. Change room`}>
          <span aria-hidden="true">{currentRoom.emoji || "\u{1F4AC}"}</span>
          <span className="vr-room-pill-name">{currentRoom.name}</span>
          <span className="vr-room-pill-sep" aria-hidden="true">{"\u00b7"}</span>
          <span aria-hidden="true">{"\u{1F465}"}</span>
          <span className="vr-count-n" aria-live="polite">{roomCount === null || roomCount === undefined ? "\u2013" : roomCount}</span>
          <span className="vr-room-pill-caret" aria-hidden="true">{"\u25BE"}</span>
        </button>
      </header>

      <div className="vr-notices">
        {noPicture && currentMedia && currentMedia.kind === "video" && (
          <div className="voice-banner is-warn vr-novideo" role="status">This phone cannot show this video, but you can still hear it.</div>
        )}
        {live && status !== "connected" && (
          <div className={`voice-banner ${status === "lost" ? "is-bad" : "is-warn"}`} role="status">
            <span>{status === "reconnecting" ? "Reconnecting\u2026" : "Connection lost. Trying to get you back in\u2026"}</span>
            {status === "lost" && <button type="button" onClick={manualRejoin}>Rejoin</button>}
          </div>
        )}
        {live && needsAudioTap && (
          <button type="button" className="voice-banner is-info voice-tap-audio" onClick={enableSound}>
            {"\u{1F50A}"} Tap to turn on sound
          </button>
        )}
        {roomError && <div className="voice-banner is-warn" role="alert">{roomError}</div>}
      </div>

      <div className="vr-field">
        <VoicePeople people={people} live={live} onZoom={setZoom} />
      </div>

      {currentMedia && !soundOn && !mediaFailed && (
        <div className="vr-sound-row"><button type="button" className="vr-sound-btn" onClick={() => setSoundOn(true)}>{"\u{1F50A}"} Tap for sound</button></div>
      )}

      <div className="vr-media-bar" title={currentMedia && soundOn ? "Media goes quiet while someone is talking." : undefined}>
        <span className="vr-now">{currentMedia ? <>{mediaIcon} <span>{currentMedia.name || (currentMedia.kind === "video" ? "Video" : "Music")}</span></> : <>{"\u{1F3B5}"} <span>Music &amp; video</span></>}</span>
        {mediaItems.length > 1 && <button type="button" className="vr-chip" onClick={nextMedia}>{"\u23ED"} Next</button>}
        <button type="button" className="vr-chip vr-add" onClick={() => setMediaAdminOpen(true)}>{"\uFF0B"} Add media</button>
      </div>

      {/* Remote audio elements are attached here (kept in the DOM, visually hidden). */}
      <div ref={audioHostRef} className="voice-audio-host" aria-hidden="true"></div>

      {live ? (
        <div className="voice-controls" role="group" aria-label="Microphone controls">
          <div className="vr-ctl">
            <button type="button" className="online-leave-button vr-leave" onClick={leave} aria-label="Leave conversation">{"\u2715"}</button>
            <span>Leave</span>
          </div>
          <div className="vr-ctl">
            <button type="button" className={`online-mic-button${micLocked ? " is-locked is-muted" : muted ? " is-muted" : " is-live"}`} onClick={toggleMic} disabled={status !== "connected" || micLocked} aria-pressed={!muted && !micLocked} aria-label={micLocked ? "Microphone paused by an admin" : muted ? "Unmute microphone" : "Mute microphone"}>
              <VrMicIcon off={muted || micLocked} />
            </button>
            <span className={micLocked ? "is-locked" : muted ? "" : "is-live"}>{micLocked ? "Mic paused by admin" : muted ? "Tap to talk" : "Mic is live"}</span>
          </div>
        </div>
      ) : (
        <div className="voice-controls vr-join-dock">
          {configured && roomChips.length > 0 && (
            <div className="vr-rooms-row" role="group" aria-label="Choose a room">
              {roomChips.map((r) => (
                <button type="button" key={r.slug} className={`vr-room-chip${r.slug === roomSlug ? " is-current" : ""}`} onClick={() => pickRoom(r.slug)} aria-pressed={r.slug === roomSlug}>
                  <span aria-hidden="true">{r.emoji || "\u{1F4AC}"}</span>
                  <span>{r.name}</span>
                  {r.count > 0 && <b>{r.count}</b>}
                </button>
              ))}
              <button type="button" className="vr-room-chip vr-room-chip-all" onClick={() => setRoomSheetOpen(true)}>All rooms {"\u25B8"}</button>
            </div>
          )}
          {formError && !askOpen && <div className="voice-banner is-bad" role="alert">{formError}</div>}
          <button type="button" className="online-join-button" onClick={() => { setFormError(""); setAskOpen(true); }} disabled={!configured || phase === "connecting"}>
            {!configured ? "Opening soon" : phase === "connecting" ? "Connecting\u2026" : `\u{1F399}\uFE0F Join ${roomLabel}`}
          </button>
          <small className="voice-mic-note">{roomsTotal ? `${roomsTotal} ${roomsTotal === 1 ? "person" : "people"} talking across all rooms. ` : ""}{hasSaved ? `Welcome back, ${username}.` : "Quick join, no account needed."}</small>
        </div>
      )}

      {!live && askOpen && entrySheet}
      {mediaAdminOpen && (
        <VoiceMediaAdmin items={mediaItems} roomSlug={roomSlug} roomLabel={roomLabel} onClose={() => setMediaAdminOpen(false)}
          onChanged={(newId) => { loadMedia(); if (newId) setMediaId(newId); }} />
      )}
      {roomSheetOpen && (
        <VoiceRoomSheet rooms={rooms.length ? rooms : [currentRoom]} current={roomSlug} total={roomsTotal ?? 0} live={live}
          onPick={pickRoom} onClose={() => setRoomSheetOpen(false)} />
      )}
      {zoom && <VoiceZoom zoom={zoom} onClose={() => setZoom(null)} />}
    </section>
  );
}

const TimeMarketTopBar = memo(({ activeCategory, isLoggedIn, user, onAuth, onLogout, onOpenMyProfile, onOpenMyServices, onOpenMyTime, onOpenMyInbox, onCreatePost, unreadCount, onOpenInfo }) => {
  const [showMenu, setShowMenu] = useState(false);
  const closeMenu = () => setShowMenu(false);
  const run = (action) => () => { closeMenu(); action(); };
  const signedIn = Boolean(isLoggedIn && user);
  const verification = signedIn ? getVerificationStatus(user) : null;
  const displayName = user?.service_provider_name || user?.full_name || "My account";
  return (
    <header className="feedx-topbar">
      <div className="feedx-topbar-inner">
        <div className="gwamo-brand">
          <h1 className="feedx-logo">Gwamo</h1>
          <span className="gwamo-tagline">Your time has value</span>
        </div>
        <div className="topbar-actions">
          {signedIn ? (
            <>
              <button type="button" className="topbar-icon-button" onClick={onOpenMyInbox} aria-label={unreadCount > 0 ? `Inbox, ${unreadCount} unread` : "Inbox"}>
                <span className="inbox-icon-wrap">
                  <Inbox size={23} strokeWidth={2} aria-hidden="true" />
                  {unreadCount > 0 && <span className="inbox-unread-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>}
                </span>
              </button>
              <button type="button" className={`account-avatar-button ${verification.className}`} onClick={onOpenMyProfile} aria-label="My profile">
                <img src={user?.profile_image_url || DEFAULT_LOGO} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_LOGO; }} />
              </button>
            </>
          ) : (
            <button type="button" className="login-pill" onClick={onCreatePost}>
              <Plus size={16} aria-hidden="true" />
              <span>Say some</span>
            </button>
          )}
          <button type="button" className="menu-button" onClick={() => setShowMenu((value) => !value)} aria-label="Menu" aria-haspopup="true" aria-expanded={showMenu}>
            <Menu size={24} strokeWidth={2} />
          </button>
          {showMenu && <div className="dropdown-backdrop" onClick={closeMenu} aria-hidden="true" />}
          {showMenu && (
            <div className="dropdown-menu account-dropdown">
              <button type="button" className="dropdown-item dropdown-create-post" onClick={run(onCreatePost)}><Plus size={18} aria-hidden="true" />Create a post</button>
              <div className="dropdown-divider" />
              {signedIn ? (
                <>
                  <div className="account-dropdown-header">
                    <span className="account-dropdown-name">{displayName}</span>
                    <VerificationTag info={verification} size={13} />
                  </div>
                  <button type="button" className="dropdown-item" onClick={run(onOpenMyProfile)}><User size={18} aria-hidden="true" />My profile</button>
                  <button type="button" className="dropdown-item" onClick={run(onOpenMyInbox)}>
                    <Inbox size={18} aria-hidden="true" />Inbox
                    {unreadCount > 0 && <span className="dropdown-item-count">{unreadCount > 99 ? "99+" : unreadCount}</span>}
                  </button>
                  <button type="button" className="dropdown-item" onClick={run(onOpenMyServices)}><ShoppingBasket size={18} aria-hidden="true" />My services</button>
                  <button type="button" className="dropdown-item" onClick={run(onOpenMyTime)}><Wallet size={18} aria-hidden="true" />My time</button>
                </>
              ) : null}
              <div className="dropdown-divider" />
              <button type="button" className="dropdown-item" onClick={run(() => onOpenInfo("about"))}><Info size={18} aria-hidden="true" />About Gwamo</button>
              <button type="button" className="dropdown-item" onClick={run(() => onOpenInfo("help"))}><HelpCircle size={18} aria-hidden="true" />Help</button>
              <button type="button" className="dropdown-item" onClick={run(() => onOpenInfo("privacy"))}><ShieldCheck size={18} aria-hidden="true" />Privacy policy</button>
              {signedIn && (
                <>
                  <div className="dropdown-divider" />
                  <button type="button" className="dropdown-item dropdown-item-danger" onClick={run(onLogout)}><LogOut size={18} aria-hidden="true" />Log out</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
});
TimeMarketTopBar.displayName = "TimeMarketTopBar";

const ComingSoonPanel = memo(({ category, onBack }) => {
  const meta = CATEGORY_META[category] || { label: "This section", blurb: "This section is coming soon." };
  return (
    <div className="coming-soon-panel">
      <h2>{meta.label}</h2>
      <p>{meta.blurb}</p>
      <button type="button" className="empty-button" onClick={onBack}>Back to Market</button>
    </div>
  );
});
ComingSoonPanel.displayName = "ComingSoonPanel";

// Turns a flag emoji (two regional-indicator letters) into its country code, e.g. "🇮🇳" -> "in".
function flagCodeFromEmoji(flag) {
  const points = [...String(flag || "").trim()].map((char) => char.codePointAt(0));
  if (points.length !== 2) return "";
  const letters = points.map((point) => point - 127397);
  if (letters.some((letter) => letter < 65 || letter > 90)) return "";
  return String.fromCharCode(...letters).toLowerCase();
}

// A real flag picture cropped into a circle (fills the whole round shape).
// Falls back to the emoji if the country is unknown or the image can't load.
function RoundFlag({ flag, className = "" }) {
  const code = flagCodeFromEmoji(flag);
  const [broken, setBroken] = useState(false);
  if (!code || broken) return <span className={`${className} is-emoji`}>{flag || "🌍"}</span>;
  return (
    <img
      className={className}
      src={`https://flagcdn.com/w160/${code}.png`}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setBroken(true)}
    />
  );
}

function formatMediaTime(value) {
  const total = Math.max(0, Math.floor(Number(value) || 0));
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

// Video with Gwamo's own control bar pinned to the bottom edge, and the
// browser's download / picture-in-picture / cast options switched off.
const ProtectedVideo = memo(function ProtectedVideo({ src, videoRef, onLoadedMetadata }) {
  const elementRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const setRef = useCallback((element) => {
    elementRef.current = element;
    if (typeof videoRef === "function") videoRef(element);
  }, [videoRef]);
  const togglePlay = useCallback(() => {
    const video = elementRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }, []);
  const toggleMute = useCallback(() => {
    const video = elementRef.current;
    if (video) video.muted = !video.muted;
  }, []);
  const seek = useCallback((event) => {
    const video = elementRef.current;
    if (!video) return;
    video.currentTime = Number(event.target.value) || 0;
    setTime(video.currentTime);
  }, []);
  const toggleFullscreen = useCallback(() => {
    const frame = elementRef.current?.closest(".post-media-frame");
    if (document.fullscreenElement) { document.exitFullscreen?.().catch(() => {}); return; }
    if (frame?.requestFullscreen) frame.requestFullscreen().catch(() => {});
    else elementRef.current?.webkitEnterFullscreen?.();
  }, []);
  const percent = duration ? Math.min(100, (time / duration) * 100) : 0;
  return (
    <>
      <video
        className="home-media"
        src={src}
        playsInline
        preload="metadata"
        ref={setRef}
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        draggable={false}
        onContextMenu={(event) => event.preventDefault()}
        onClick={togglePlay}
        onLoadedMetadata={(event) => { setDuration(event.currentTarget.duration || 0); if (onLoadedMetadata) onLoadedMetadata(event); }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
      />
      {!playing && (
        <button type="button" className="pv-big-play" onClick={togglePlay} aria-label="Play video">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </button>
      )}
      <div className="pv-controls" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="pv-btn" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
          {playing ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
          )}
        </button>
        <input
          type="range"
          className="pv-progress"
          min="0"
          max={duration || 0}
          step="0.1"
          value={Math.min(time, duration || 0)}
          onChange={seek}
          style={{ "--pv-pct": `${percent}%` }}
          aria-label="Seek"
        />
        <span className="pv-time">{formatMediaTime(time)} / {formatMediaTime(duration)}</span>
        <button type="button" className="pv-btn" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
          {muted ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
          )}
        </button>
        <button type="button" className="pv-btn" onClick={toggleFullscreen} aria-label="Full screen">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
      </div>
    </>
  );
});

const ServicePost = memo(function ServicePost({
  post, index, postId, isActive, reacted, reacting, mediaAspectRatio,
  onMediaAspectRatio, postRefCallback, videoRefCallback, onReact,
  onShare, onContactProvider, onCallProvider, isSocialLife,
}) {
  const mediaUrl = post.media_url || post.video_url || DEFAULT_VIDEO;
  const mediaType = String(post.media_type || "").toLowerCase();
  const isImage = mediaType === "image" || (!mediaType && isImageUrl(mediaUrl));
  const isVideo = mediaType === "video" || (!mediaType && isDirectVideoUrl(mediaUrl));
  const isEmbed = mediaType === "embed" || (!isImage && !isVideo);
  const title = String(post.service_name || post.service_title || post.title || "").trim();
  const description = String(post.service_description || post.description || post.work_description || post.subtitle || post.services_offered || "") .replace(/^\s*Available:.*$/gim, "").trim();
  const incomingComments = Array.isArray(post.comments) ? post.comments : Array.isArray(post.recent_comments) ? post.recent_comments : Array.isArray(post.comment_list) ? post.comment_list : [];
  const [comments, setComments] = useState(incomingComments);
  const [commentIndex, setCommentIndex] = useState(0);
  const [rotationPaused, setRotationPaused] = useState(false);
  const [replyExpanded, setReplyExpanded] = useState(false);
  const [avatarZoomOpen, setAvatarZoomOpen] = useState(false);
  const sheetVp = useSheetViewport();
  const [avatarBroken, setAvatarBroken] = useState("");
  const [replyStep, setReplyStep] = useState(0);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyName, setReplyName] = useState("");
  const [replyFlag, setReplyFlag] = useState("🇷🇼");
  const [replyMessage, setReplyMessage] = useState("");
  const [replyPhoto, setReplyPhoto] = useState(null);
  const [replySeconds, setReplySeconds] = useState(3);
  const [replySending, setReplySending] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem("gwamo-saved-posts") || "[]").includes(String(post.id)); }
    catch { return false; }
  });
  const [expanded, setExpanded] = useState(false);
  const dateValue = post.created_at || post.posted_at || post.createdAt || post.date || "";
  const dateLabel = dateValue && !Number.isNaN(new Date(dateValue).getTime())
    ? new Date(dateValue).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
    : "";
  const reactionCount = Number(post.displayed_reactions || post.real_reactions || 0);
  const commentCount = Math.max(Number(post.comment_count || 0), comments.length);
  const aspectClass = mediaAspectRatio && mediaAspectRatio < 0.85 ? "is-portrait" : mediaAspectRatio && mediaAspectRatio > 1.2 ? "is-landscape" : "is-square";
  const mediaRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/home/comments?post_id=${encodeURIComponent(String(postId))}`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.comments)) {
          setComments(data.comments);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [postId]);

  useEffect(() => {
    setCommentIndex(0);
  }, [postId, comments.length]);
  useEffect(() => {
    if (comments.length < 2 || rotationPaused) return undefined;
    const current = comments[commentIndex % comments.length];
    const seconds = Math.min(5, Math.max(1, Number(current?.display_seconds) || 5));
    const timer = window.setTimeout(() => { setCommentIndex((value) => (value + 1) % comments.length); setReplyExpanded(false); }, seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [postId, comments, commentIndex, rotationPaused]);

  const handleMediaLoad = useCallback((event) => {
    const element = event.currentTarget;
    const width = element.naturalWidth || element.videoWidth;
    const height = element.naturalHeight || element.videoHeight;
    if (width && height) onMediaAspectRatio(postId, width / height);
  }, [onMediaAspectRatio, postId]);
  const handleSave = useCallback(() => {
    try {
      const current = JSON.parse(localStorage.getItem("gwamo-saved-posts") || "[]");
      const next = saved ? current.filter((id) => String(id) !== String(post.id)) : [...current.filter((id) => String(id) !== String(post.id)), String(post.id)];
      localStorage.setItem("gwamo-saved-posts", JSON.stringify(next));
      setSaved(!saved);
    } catch { setSaved(!saved); }
  }, [post.id, saved]);
  const submitReply = useCallback(async (event) => {
    event.preventDefault();
    const name = replyName.trim();
    const message = replyMessage.trim();
    if (!name || !message) { setReplyError("Please complete your name and message."); return; }
    if (replyPhoto && replyPhoto.size > 5 * 1024 * 1024) {
      setReplyError("Maximum profile picture size is 5 MB. Choose a smaller file or continue without a picture.");
      return;
    }
    if (message.length > 500) { setReplyError("Please keep your message under 500 characters."); return; }
    setReplySending(true); setReplyError("");
    try {
      const form = new FormData();
      form.append("post_id", String(postId));
      form.append("name", name);
      form.append("country_flag", replyFlag);
      form.append("comment", message);
      form.append("display_seconds", String(replySeconds));
      if (replyPhoto) form.append("profile_image", replyPhoto);
      const response = await fetch(`${API_URL}/api/home/comment`, { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || data.message || `Reply failed (${response.status}).`);
      const savedReply = data.comment || {
        id: `local-${Date.now()}`, post_id: postId, commenter_name: name,
        country_flag: replyFlag, comment: message, profile_image_url: "", display_seconds: replySeconds
      };
      setComments((current) => [savedReply, ...current]);
      setCommentIndex(0);
      setReplyMessage(""); setReplyPhoto(null); setReplyStep(0); setReplyOpen(false);
    } catch (error) { setReplyError(error.message || "Could not send your reply. Please try again."); }
    finally { setReplySending(false); }
  }, [postId, replyName, replyFlag, replyMessage, replyPhoto, replySeconds]);
  const activeComment = comments.length ? comments[commentIndex % comments.length] : null;
  const commentText = activeComment?.text_content || activeComment?.comment || activeComment?.body || activeComment?.text || "";
  const commentName = activeComment?.commenter_name || activeComment?.full_name || activeComment?.name || activeComment?.author_name || "Gwamo member";
  const commentAvatar = activeComment?.profile_image_url || activeComment?.avatar_url || activeComment?.avatar || "";
  const commentWhen = (() => {
    const v = activeComment?.created_at || activeComment?.createdAt;
    const t = v ? new Date(v).getTime() : NaN;
    if (Number.isNaN(t)) return "";
    const m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 1) return "now";
    if (m < 60) return `${m}m`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h}h`;
    const d = Math.round(h / 24);
    if (d < 7) return `${d}d`;
    return new Date(t).toLocaleDateString([], { month: "short", day: "numeric" });
  })();
  const phone = String(activeComment?.phone || activeComment?.telephone || "");
  const country = String(activeComment?.country_code || activeComment?.country || "").toUpperCase();
  const flag = ({ RW: "🇷🇼", KE: "🇰🇪", UG: "🇺🇬", TZ: "🇹🇿", BI: "🇧🇮", CD: "🇨🇩", US: "🇺🇸", GB: "🇬🇧" })[country]
    || (phone.startsWith("+250") || phone.startsWith("250") ? "🇷🇼" : phone.startsWith("+254") ? "🇰🇪" : phone.startsWith("+256") ? "🇺🇬" : phone.startsWith("+255") ? "🇹🇿" : phone.startsWith("+257") ? "🇧🇮" : phone.startsWith("+243") ? "🇨🇩" : "🌍");
  const postDate = dateLabel || "Recently posted";

  return (
    <article ref={postRefCallback} data-index={index} className="home-post service-reel-card" data-post-id={postId}>
      <div className={`post-media-frame ${aspectClass}${isVideo ? " has-video" : ""}`} ref={mediaRef} onContextMenu={(event) => event.preventDefault()}>
        {isImage && <div className="media-shield" aria-hidden="true" />}
        {isImage ? (
          <img className="home-media" src={mediaUrl} alt={title || "Gwamo post media"} loading="lazy" onLoad={handleMediaLoad} draggable={false} onContextMenu={(event) => event.preventDefault()} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = IMAGE_FALLBACK_SRC; }} />
        ) : isVideo ? (
          <ProtectedVideo src={mediaUrl} videoRef={videoRefCallback} onLoadedMetadata={handleMediaLoad} />
        ) : (
          <iframe className="home-media post-embed-media" src={getEmbedUrl(mediaUrl)} title={title || "Gwamo media"} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
        )}
        <div className="post-top-overlay">
          <div className="post-date-row"><Clock size={15} aria-hidden="true" /><time dateTime={dateValue || undefined}>{postDate}</time></div>
          {(title || description) && (
            <div className="post-content-block">
             {/[^\s.,;:!?\-_·•]/.test(title) && <h2 className="service-name">{title}</h2>}
              {/[^\s.,;:!?\-_·•]/.test(description) && <p className={`post-description${expanded ? " is-expanded" : ""}`}>{renderDescriptionWithLinks(expanded ? description : makeDescriptionPreview(description, 140))}{description.length > 140 && <button type="button" className="tagline-toggle-button" onClick={() => setExpanded((value) => !value)}>{expanded ? " less" : " more"}</button>}</p>}
            </div>
          )}
        </div>
        <div className={`post-feedback-overlay${activeComment ? " has-comment" : ""}`}>
          <div className="post-actions-row social-reaction-actions" aria-label="Social feedback">
            <button
              type="button"
              className="post-action social-reactions-button"
              onClick={() => { setReplyOpen((open) => !open); setReplyStep(0); setReplyError(""); }}
              aria-expanded={replyOpen}
            >
              <span className="social-feedback-title">
                <span className="social-reaction-emoji" aria-hidden="true">✨</span>
                <span>{replyOpen ? "Close Social Feedback" : commentCount > 0 ? "Social Feedback" : "Add feedback"}</span>
              </span>
              {commentCount > 0 && <small>{formatCount(commentCount)}</small>}
            </button>
          </div>
          <section className="post-replies-chat" aria-label="Replies" hidden={!activeComment}>
            {activeComment ? (
              <div
                className="rotating-comment"
                key={`${postId}-${activeComment.id || commentIndex}`}
                onPointerDown={() => setRotationPaused(true)}
                onPointerUp={() => setRotationPaused(false)}
                onPointerLeave={() => setRotationPaused(false)}
                onTouchStart={() => setRotationPaused(true)}
                onTouchEnd={() => setRotationPaused(false)}
              >
                {commentAvatar && avatarBroken !== commentAvatar ? (
                  <button type="button" className="comment-avatar-zoom" aria-label={`View ${commentName}'s full profile picture`} onClick={() => setAvatarZoomOpen(true)}>
                    <img className="comment-avatar" src={commentAvatar} alt={`${commentName}'s profile`} onError={() => setAvatarBroken(commentAvatar)} />
                  </button>
                ) : (
                  <span className="comment-avatar-zoom is-flag" aria-hidden="true"><RoundFlag className="comment-flag-avatar" flag={activeComment?.country_flag || flag} /></span>
                )}
                <div className="comment-copy">
                  <div className="comment-author-row">
                    <strong>{commentName}</strong>
                    {commentAvatar && avatarBroken !== commentAvatar && (
                      <RoundFlag className="comment-country-flag" flag={activeComment?.country_flag || flag} />
                    )}
                    {commentWhen && <span className="comment-when">· {commentWhen}</span>}
                  </div>
                  <p>{replyExpanded || String(commentText).length <= 260 ? commentText : `${String(commentText).slice(0, 260)}…`}</p>
                  {String(commentText).length > 260 && <button type="button" className="tagline-toggle-button" onClick={() => setReplyExpanded((value) => !value)}>{replyExpanded ? "Read less" : "Read more"}</button>}
                </div>
              </div>
            ) : (
              <div className="reply-empty-state">
                <span className="reply-empty-icon">💬</span>
                <span>Start a conversation about this post.</span>
              </div>
            )}
          </section>
        </div>
      </div>


      <style>{`
        .home-post.service-reel-card{height:auto;min-height:0;max-height:none;overflow:visible;display:flex;flex-direction:column;padding-bottom:env(safe-area-inset-bottom,0px)}
        .home-post .post-media-frame{width:100%;height:auto;max-height:calc(100svh - 255px);aspect-ratio:16/9;min-height:220px;flex:0 1 auto}
        .home-post .post-media-frame.is-portrait{aspect-ratio:4/5;max-height:calc(100svh - 255px)}
        .home-post .post-media-frame.is-landscape{aspect-ratio:16/9;max-height:calc(100svh - 255px)}
        .home-post .post-media-frame.is-square{aspect-ratio:1/1;max-height:calc(100svh - 255px)}
        .home-post .post-media-frame .home-media{object-fit:contain}
        .social-reaction-actions{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:62px;padding:0 14px;background:rgba(4,16,39,.96)}
        .social-reaction-actions .post-action{width:auto;min-width:0;justify-content:center;gap:8px;border:1px solid rgba(50,190,255,.2);border-radius:13px;padding:8px 13px;white-space:nowrap}
        .social-reactions-button{color:#ffd36b!important;background:rgba(255,190,55,.08)!important}
        .social-reaction-emoji{font-size:20px!important}
        .post-replies-chat{min-height:160px;display:flex;align-items:stretch;justify-content:center;padding:18px;background:linear-gradient(145deg,rgba(8,24,52,.98),rgba(5,16,38,.99))}
        .post-replies-chat .rotating-comment{width:100%;min-height:142px;box-sizing:border-box;align-items:flex-start;gap:16px;padding:18px;border-radius:20px 20px 20px 7px;background:linear-gradient(145deg,rgba(20,43,80,.96),rgba(13,31,61,.98))}
        .post-replies-chat .rotating-comment{display:flex;align-items:flex-start;gap:9px;padding:12px}
        .post-replies-chat .comment-avatar-zoom{display:block!important;width:68px!important;height:68px!important;min-width:68px!important;min-height:68px!important;flex:0 0 68px!important;padding:0!important;margin:0!important;overflow:hidden!important;border:2px solid #1caaff!important;border-radius:50%!important;background:#07152b!important;box-shadow:0 0 10px rgba(28,170,255,.28)!important;cursor:zoom-in!important;line-height:0!important}
        .post-replies-chat .comment-avatar-zoom .comment-avatar{display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;flex:none!important;object-fit:cover!important;object-position:center!important;border:0!important;border-radius:50%!important;margin:0!important;padding:0!important;background:#07152b!important}
        .post-replies-chat .comment-copy p{font-size:clamp(16px,3.6vw,20px);line-height:1.55}
        .reply-avatar-lightbox{position:fixed;inset:0;z-index:3000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.88);backdrop-filter:blur(8px)}
        .reply-avatar-lightbox img{display:block;max-width:min(92vw,680px);max-height:86svh;width:auto;height:auto;object-fit:contain;border-radius:14px;box-shadow:0 18px 70px rgba(0,0,0,.5)}
        .reply-avatar-lightbox button{position:absolute;top:20px;right:20px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#111;font-size:30px;line-height:1}
        @media(max-width:600px){.home-post .post-media-frame{max-height:calc(100svh - 245px);min-height:190px}.post-replies-chat{padding:12px}.post-replies-chat .rotating-comment{min-height:130px;padding:14px}.post-replies-chat .comment-avatar-zoom{width:68px!important;height:68px!important;min-width:68px!important;min-height:68px!important;flex-basis:68px!important;border-radius:50%!important}.social-reaction-actions{padding:0 10px}.social-reaction-actions .post-action{padding:8px 10px;font-size:12px}}
        .comment-rotation-dots,.reply-rotation-dots{display:none!important}
        .post-replies-chat{padding:14px 16px 10px;background:linear-gradient(145deg,rgba(8,24,52,.96),rgba(5,16,38,.98));border-top:1px solid rgba(70,190,255,.12)}
        .post-replies-chat .rotating-comment{display:flex;align-items:flex-start;gap:11px;padding:13px;border:1px solid rgba(82,185,255,.2);border-radius:16px 16px 16px 5px;background:rgba(17,38,72,.82)}
        .post-replies-chat .comment-avatar{width:100%!important;height:100%!important;flex:0 0 100%!important;object-fit:cover!important;border-radius:50%!important}
        .post-replies-chat .comment-copy{min-width:0;flex:1;margin:0;padding:0}
        .post-replies-chat .comment-author-row{margin:0 0 3px}
        .post-replies-chat .comment-copy p{margin:3px 0 2px;line-height:1.45;overflow-wrap:anywhere;color:#e7efff;text-align:left}
        .post-replies-chat .comment-author-row{display:flex;align-items:center;gap:8px;color:#fff}
        .post-replies-chat .comment-country-flag{font-size:17px}
        .reply-empty-state{display:flex;align-items:center;gap:10px;color:#a9bddc;padding:14px 4px;font-size:14px}
        .reply-empty-icon{font-size:22px}
        .post-reply-chat-form{margin:0 14px 16px;padding:16px;border:1px solid rgba(45,190,255,.35);border-radius:18px;background:linear-gradient(150deg,#101f3b,#07152d);box-shadow:0 12px 30px rgba(0,0,0,.22);color:#eef5ff}
        .reply-chat-topline{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:700;color:#a9c8ed}
        .reply-chat-progress{height:4px;margin:10px 0 16px;background:#253957;border-radius:9px;overflow:hidden}
        .reply-chat-progress span{display:block;height:100%;background:linear-gradient(90deg,#20d68a,#29baff);border-radius:9px;transition:width .2s ease}
        .reply-chat-step{display:flex;flex-direction:column;gap:12px}
        .reply-bot-bubble,.reply-user-bubble{max-width:88%;padding:11px 14px;border-radius:16px;line-height:1.4;font-size:14px}
        .reply-bot-bubble{align-self:flex-start;background:#1a3154;color:#e8f2ff;border-bottom-left-radius:5px}
        .reply-user-bubble{align-self:flex-end;background:#075f49;color:#fff;border-bottom-right-radius:5px}
        .reply-chat-step input:not([type=file]),.reply-chat-step select,.reply-chat-step textarea{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #49617f;border-radius:12px;padding:12px 13px;background:#07152b;color:#fff;font:inherit;font-size:15px;outline:none}
        .reply-chat-step textarea{resize:vertical;min-height:105px}
        .reply-chat-step input:focus,.reply-chat-step select:focus,.reply-chat-step textarea:focus{border-color:#27c9ff;box-shadow:0 0 0 3px rgba(39,201,255,.12)}
        .reply-chat-step button{min-height:43px;border:0;border-radius:12px;padding:10px 16px;background:#12b978;color:#041b17;font-weight:800;font-size:14px}
        .reply-chat-step button:disabled{opacity:.45}
        .reply-chat-buttons{display:flex;gap:9px;justify-content:flex-end}
        .reply-chat-step .reply-back-button{background:#263c5b;color:#eaf2ff}
        .reply-chat-step .reply-skip-button{background:transparent;color:#a9c8ed;min-height:32px;padding:5px;text-decoration:underline}
        .reply-photo-picker{display:flex;align-items:center;justify-content:center;min-height:48px;border:1px dashed #5b789c;border-radius:12px;color:#cde4ff;font-weight:700}
        .reply-photo-picker input{display:none}
        .reply-message-meta{align-self:flex-end;color:#9fb5d3;font-size:12px}
        .reply-chat-error{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:rgba(255,85,85,.12);color:#ffbcbc;font-size:13px}
        @media(max-width:480px){.post-reply-chat-form{margin:0 10px 14px;padding:13px}.post-replies-chat{padding:12px 11px 8px}}

        /* Final feed layout: keep media and its reaction controls in one viewport. */
        .home-post.service-reel-card{
          height:calc(100svh - 146px)!important;
          min-height:440px!important;
          max-height:calc(100svh - 146px)!important;
          overflow:hidden!important;
          display:flex!important;
          flex-direction:column!important;
          padding-bottom:0!important;
          scroll-snap-align:start;
        }
        .home-post .post-media-frame{
          flex:1 1 auto!important;
          width:100%!important;
          height:0!important;
          min-height:0!important;
          max-height:none!important;
          aspect-ratio:auto!important;
          overflow:hidden!important;
          background:#020817;
        }
        .home-post .post-media-frame .home-media{
          width:100%!important;
          height:100%!important;
          object-fit:contain!important;
          object-position:center top!important;
        }
        .home-post .post-content-block{
          flex:0 0 auto;
          max-height:76px;
          overflow:auto;
          padding-top:7px!important;
          padding-bottom:7px!important;
        }
        .home-post .post-description{
          display:-webkit-box;
          -webkit-line-clamp:2;
          -webkit-box-orient:vertical;
          overflow:hidden;
        }
        .social-reaction-actions{
          flex:0 0 46px!important;
          min-height:46px!important;
          height:46px!important;
          display:flex!important;
          align-items:center!important;
          justify-content:space-between!important;
          gap:8px!important;
          padding:0 14px!important;
          background:transparent!important;
          border:0!important;
          border-top:1px solid rgba(50,190,255,.14)!important;
        }
        .social-reaction-actions .post-action{
          min-height:40px!important;
          width:auto!important;
          border:0!important;
          border-radius:0!important;
          padding:5px 0!important;
          background:transparent!important;
          box-shadow:none!important;
          white-space:nowrap!important;
        }
        .social-reactions-button{
          justify-content:flex-start!important;
          color:#ffd36b!important;
          text-shadow:0 0 8px rgba(255,190,55,.32);
        }
        .social-reaction-emoji{font-size:19px!important}
        .bottom-nav{
          background:rgba(3,8,24,.97)!important;
          border-top:1px solid rgba(31,190,255,.48)!important;
          box-shadow:0 -5px 24px rgba(0,145,255,.12),0 0 18px rgba(0,145,255,.12)!important;
          backdrop-filter:blur(18px);
        }
        .bottom-nav-scroll{
          width:min(100%,520px)!important;
          height:68px!important;
          grid-template-columns:1fr 1fr!important;
          gap:8px!important;
          padding:4px 24px!important;
        }
        .bottom-nav-item{
          gap:3px!important;
          color:#91a6c7!important;
          font-size:12px!important;
          text-shadow:none;
        }
        .bottom-nav-icon{
          width:62px!important;
          height:34px!important;
          border-radius:14px!important;
          display:grid!important;
          place-items:center!important;
          font-size:25px!important;
          background:transparent!important;
          transition:all .18s ease!important;
        }
        .bottom-nav-item.is-active{
          color:#f4fbff!important;
          text-shadow:0 0 8px rgba(32,202,255,.55)!important;
        }
        .bottom-nav-item.is-active .bottom-nav-icon{
          color:#fff!important;
          background:rgba(14,178,255,.12)!important;
          border:1px solid rgba(42,211,255,.65)!important;
          box-shadow:0 0 8px rgba(0,190,255,.55),inset 0 0 12px rgba(0,190,255,.15)!important;
        }
        @media(max-width:600px){
          .home-post.service-reel-card{
            height:calc(100svh - 142px)!important;
            max-height:calc(100svh - 142px)!important;
            min-height:420px!important;
          }
          .home-post .post-content-block{max-height:62px}
          .social-reaction-actions{padding:0 12px!important}
          .bottom-nav-scroll{height:66px!important;padding-left:18px!important;padding-right:18px!important}
        }
        /* TikTok-style full media stage with transparent overlaid reactions. */
        .home-post.service-reel-card{
          position:relative!important;
          height:calc(100svh - 142px)!important;
          min-height:520px!important;
          max-height:calc(100svh - 142px)!important;
          display:flex!important;
          flex-direction:column!important;
          overflow:hidden!important;
          padding-bottom:0!important;
        }
        .home-post .post-date-row{flex:0 0 auto!important}
        .home-post .post-media-frame{
          position:relative!important;
          flex:1 1 auto!important;
          width:100%!important;
          height:auto!important;
          min-height:0!important;
          max-height:none!important;
          aspect-ratio:auto!important;
          overflow:hidden!important;
          background:#000!important;
        }
        .home-post .post-media-frame .home-media{
          position:absolute!important;
          inset:0!important;
          display:block!important;
          width:100%!important;
          height:100%!important;
          object-fit:cover!important;
          object-position:center center!important;
          background:#000!important;
        }
        .home-post .post-content-block{
          flex:0 0 auto!important;
          max-height:58px!important;
          overflow:hidden!important;
          padding:5px 12px!important;
        }
        .home-post .post-description{
          display:-webkit-box!important;
          -webkit-line-clamp:1!important;
          -webkit-box-orient:vertical!important;
          overflow:hidden!important;
        }
        .home-post .social-reaction-actions{
          position:absolute!important;
          z-index:5!important;
          left:0!important;
          right:0!important;
          bottom:0!important;
          width:100%!important;
          box-sizing:border-box!important;
          display:flex!important;
          align-items:center!important;
          justify-content:space-between!important;
          min-height:58px!important;
          height:58px!important;
          padding:0 16px!important;
          margin:0!important;
          border:0!important;
          border-radius:0!important;
          background:transparent!important;
          box-shadow:none!important;
          backdrop-filter:none!important;
        }
        .home-post .social-reaction-actions .post-action{
          display:inline-flex!important;
          align-items:center!important;
          width:auto!important;
          min-height:44px!important;
          padding:6px 0!important;
          gap:8px!important;
          border:0!important;
          border-radius:0!important;
          background:transparent!important;
          box-shadow:none!important;
          white-space:nowrap!important;
          font-weight:800!important;
          text-shadow:0 1px 5px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.85)!important;
        }
        .home-post .social-reactions-button{
          justify-content:flex-start!important;
          color:#ffd36b!important;
        }
        .home-post .social-reactions-button small{
          color:#fff!important;
          font-size:14px!important;
          font-weight:800!important;
        }
        .home-post .spill-button{
          margin-left:auto!important;
          justify-content:flex-end!important;
          color:#2cffaa!important;
        }
        .home-post .social-reaction-emoji{font-size:22px!important}
        .home-post .post-replies-chat{
          flex:0 0 158px!important;
          min-height:158px!important;
          max-height:158px!important;
          box-sizing:border-box!important;
          overflow:hidden!important;
          padding:10px 12px!important;
          background:transparent!important;
          border-top:1px solid rgba(65,190,255,.18)!important;
        }
        .home-post .post-replies-chat .rotating-comment{
          min-height:0!important;
          height:100%!important;
          box-sizing:border-box!important;
          align-items:center!important;
          gap:9px!important;
          padding:10px!important;
        }
        @media(max-width:600px){
          .home-post.service-reel-card{
            height:calc(100svh - 142px)!important;
            min-height:500px!important;
            max-height:calc(100svh - 142px)!important;
          }
          .home-post .post-replies-chat{
            flex-basis:150px!important;
            min-height:150px!important;
            max-height:150px!important;
            padding:8px 10px!important;
          }
          .home-post .social-reaction-actions{padding:0 14px!important}
        }

        /* Final override: immersive TikTok-style media stage */
        .home-post.service-reel-card{
          height:calc(100svh - 140px)!important;
          min-height:560px!important;
          max-height:calc(100svh - 140px)!important;
          display:flex!important;
          flex-direction:column!important;
          overflow:hidden!important;
          position:relative!important;
        }
        .home-post .post-date-row{
          flex:0 0 auto!important;
        }
        .home-post .post-media-frame{
          position:relative!important;
          flex:1 1 0!important;
          width:100%!important;
          height:auto!important;
          min-height:360px!important;
          max-height:none!important;
          aspect-ratio:auto!important;
          overflow:hidden!important;
          background:#000!important;
        }
        .home-post .post-media-frame .home-media,
        .home-post .post-media-frame video.home-media,
        .home-post .post-media-frame iframe.home-media{
          position:absolute!important;
          inset:0!important;
          display:block!important;
          width:100%!important;
          height:100%!important;
          max-width:none!important;
          max-height:none!important;
          object-fit:cover!important;
          object-position:center center!important;
          background:#000!important;
        }
        .home-post .post-media-frame iframe.home-media{
          border:0!important;
        }
        .home-post .social-reaction-actions{
          position:absolute!important;
          z-index:20!important;
          left:0!important;
          right:0!important;
          bottom:0!important;
          display:flex!important;
          align-items:center!important;
          justify-content:space-between!important;
          width:100%!important;
          min-height:58px!important;
          height:58px!important;
          box-sizing:border-box!important;
          margin:0!important;
          padding:0 16px!important;
          border:0!important;
          border-radius:0!important;
          background:transparent!important;
          box-shadow:none!important;
          backdrop-filter:none!important;
        }
        .home-post .social-reaction-actions,
        .home-post .social-reaction-actions *{
          background-color:transparent!important;
          box-shadow:none!important;
        }
        .home-post .social-reaction-actions .post-action{
          display:inline-flex!important;
          align-items:center!important;
          gap:8px!important;
          min-height:44px!important;
          width:auto!important;
          padding:6px 0!important;
          border:0!important;
          border-radius:0!important;
          background:transparent!important;
          white-space:nowrap!important;
          text-shadow:0 1px 5px #000,0 0 9px #000!important;
        }
        .home-post .social-reactions-button{
          margin-right:auto!important;
          color:#ffd36b!important;
        }
        .home-post .social-reactions-button small{
          display:inline!important;
          color:#fff!important;
          font-size:14px!important;
          font-weight:800!important;
        }
        .home-post .post-replies-chat{
          flex:0 0 145px!important;
          min-height:145px!important;
          max-height:145px!important;
          box-sizing:border-box!important;
          overflow:hidden!important;
          background:transparent!important;
          padding:8px 12px!important;
        }
        @media(max-width:600px){
          .home-post.service-reel-card{
            height:calc(100svh - 140px)!important;
            min-height:520px!important;
            max-height:calc(100svh - 140px)!important;
          }
          .home-post .post-media-frame{
            min-height:300px!important;
          }
          .home-post .post-replies-chat{
            flex-basis:132px!important;
            min-height:132px!important;
            max-height:132px!important;
          }
          .home-post .social-reaction-actions{
            padding:0 14px!important;
          }
        }
                  .home-post.service-reel-card{
          padding:0!important;
          margin:0!important;
          background:transparent!important;
          border:0!important;
          box-shadow:none!important;
          border-radius:0!important;
        }
        .home-post .post-media-frame{
          width:100%!important;
          padding:0!important;
          margin:0!important;
          background:transparent!important;
          border:0!important;
          box-shadow:none!important;
          border-radius:0!important;
        }
          .home-post .post-media-frame .home-media,
.home-post .post-media-frame video.home-media,
.home-post .post-media-frame iframe.home-media{
  object-fit:contain!important;
  object-position:center center!important;
}
.home-post .post-replies-chat{
  flex:0 0 auto!important;
  min-height:0!important;
  max-height:none!important;
  padding:8px 12px 10px!important;
}
.home-post .post-replies-chat .rotating-comment{
  height:auto!important;
  min-height:0!important;
  padding:8px 10px!important;
  gap:10px!important;
  align-items:center!important;
}
.home-post .post-replies-chat .comment-avatar-zoom{
  width:42px!important;
  height:42px!important;
  min-width:42px!important;
  min-height:42px!important;
  flex:0 0 42px!important;
}
.home-post .post-replies-chat .comment-copy p{
  font-size:14px!important;
  line-height:1.4!important;
  margin:2px 0 0!important;
}
/* Facebook-style post: date, words, media, feedback row */
.home-post.service-reel-card{
  height:auto!important;
  min-height:0!important;
  max-height:none!important;
  overflow:visible!important;
  content-visibility:visible!important;
  border-bottom:8px solid rgba(255,255,255,.05)!important;
}
.home-page .home-feed{gap:0!important}
.home-post .post-date-row{
  order:0!important;
  min-height:0!important;
  padding:12px 14px 4px!important;
  font-size:12px!important;
  font-weight:500!important;
  letter-spacing:0!important;
  text-transform:none!important;
  color:#8fa3c7!important;
}
.home-post .post-date-row svg{display:none!important}
.home-post .post-content-block{
  order:1!important;
  max-height:none!important;
  overflow:visible!important;
  padding:2px 14px 12px!important;
  text-align:left!important;
}
.home-post .service-name{
  font-size:18px!important;
  line-height:1.3!important;
  margin:0 0 4px!important;
  text-align:left!important;
}
.home-post .post-description{
  display:block!important;
  -webkit-line-clamp:unset!important;
  overflow:visible!important;
  max-height:none!important;
  font-size:16px!important;
  line-height:1.45!important;
  text-align:left!important;
  color:#f1f5ff!important;
}
.home-post .post-media-frame,
.home-post .post-media-frame.is-portrait,
.home-post .post-media-frame.is-landscape,
.home-post .post-media-frame.is-square{
  order:2!important;
  flex:0 0 auto!important;
  height:auto!important;
  min-height:0!important;
  max-height:none!important;
  aspect-ratio:auto!important;
  background:transparent!important;
}
.home-post .post-media-frame img.home-media,
.home-post .post-media-frame video.home-media,
.home-post .post-media-frame iframe.home-media{
  position:static!important;
  display:block!important;
  width:100%!important;
  height:auto!important;
  min-height:180px!important;
  max-width:100%!important;
  max-height:75svh!important;
  object-fit:contain!important;
  object-position:center!important;
  background:#000!important;
}
.home-post .post-media-frame video.home-media{aspect-ratio:auto 16/9!important}
.home-post .post-media-frame iframe.home-media{aspect-ratio:16/9!important}
.home-post .post-media-frame .social-reaction-actions{
  position:static!important;
  width:100%!important;
  height:auto!important;
  min-height:46px!important;
  padding:0 14px!important;
  justify-content:flex-start!important;
  border-top:1px solid rgba(255,255,255,.08)!important;
  background:transparent!important;
}
.home-post .post-replies-chat{order:3!important}
.home-post .post-reply-chat-form{order:4!important}
/* Remove top gap and hide the empty feedback message */
.home-page .home-feed{padding-top:0!important}
.home-post .reply-empty-state{display:none!important}
.home-post .post-replies-chat:not(:has(.rotating-comment)){
  display:none!important;
}
/* New order: Social Feedback title + comment on top, media, then date + description */
.home-post .social-reaction-actions{
  order:0!important;
  position:static!important;
  width:100%!important;
  height:auto!important;
  min-height:44px!important;
  padding:8px 14px 2px!important;
  justify-content:flex-start!important;
  border:0!important;
  background:transparent!important;
}
.home-post .post-replies-chat{
  order:1!important;
  padding:2px 12px 10px!important;
}
.home-post .post-media-frame,
.home-post .post-media-frame.is-portrait,
.home-post .post-media-frame.is-landscape,
.home-post .post-media-frame.is-square{order:2!important}
.home-post .post-date-row{
  order:3!important;
  padding:10px 14px 2px!important;
}
.home-post .post-content-block{
  order:4!important;
  padding:2px 14px 12px!important;
}
.home-post .post-reply-chat-form{order:5!important}
/* Comment avatar sits beside the name + flag; the message runs full width below */
.home-post .post-replies-chat .rotating-comment{
  display:grid!important;
  grid-template-columns:42px minmax(0,1fr)!important;
  column-gap:10px!important;
  row-gap:6px!important;
  align-items:center!important;
}
.home-post .post-replies-chat .comment-avatar-zoom{grid-column:1!important;grid-row:1!important;align-self:center!important}
.home-post .post-replies-chat .comment-copy{display:contents!important}
.home-post .post-replies-chat .comment-author-row{grid-column:2!important;grid-row:1!important;margin:0!important;min-width:0}
.home-post .post-replies-chat .comment-copy p,
.home-post .post-replies-chat .comment-copy .tagline-toggle-button{grid-column:1 / -1!important}
/* Seconds picker in the reply form */
.reply-seconds-field{margin:6px 0 2px;padding:10px 12px 12px;border:1px solid rgba(255,211,107,.3);border-radius:12px;background:rgba(255,190,55,.06)}
.reply-seconds-field legend{padding:0 6px;color:#ffd36b;font-size:13px;font-weight:700}
.reply-seconds-options{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.reply-seconds-option{min-height:44px;padding:0;border:1px solid rgba(159,181,211,.3);border-radius:10px;color:#dfe8f8;background:rgba(255,255,255,.04);font-size:13px;font-weight:700;cursor:pointer}
.reply-seconds-option.is-active{border-color:#ffd36b;color:#1a1200;background:#ffd36b}

      `}</style>

      {replyOpen && typeof document !== "undefined" && createPortal(
        <div className="reply-sheet-backdrop" style={sheetVp} onFocus={sheetFocusIn} onMouseDown={(event) => { if (event.target === event.currentTarget && !replySending) setReplyOpen(false); }}>
        <form id={`reply-form-${postId}`} className="post-reply-chat-form" onSubmit={submitReply}>
          <div className="reply-chat-topline">
            <span>Reply to this post</span>
            <span>Step {replyStep + 1} of 4</span>
            <button type="button" className="reply-sheet-close" aria-label="Close" onClick={() => setReplyOpen(false)} disabled={replySending}>✕</button>
          </div>
          <div className="reply-chat-progress"><span style={{ width: `${((replyStep + 1) / 4) * 100}%` }} /></div>

          {replyStep === 0 && (
            <div className="reply-chat-step">
              <div className="reply-bot-bubble">Hi 👋 What should we call you?</div>
              <input autoFocus aria-label="Your name" value={replyName} onChange={(event) => setReplyName(event.target.value)} placeholder="Type your name" maxLength={80} />
              <button type="button" disabled={!replyName.trim()} onClick={() => setReplyStep(1)}>Continue <span>→</span></button>
            </div>
          )}

          {replyStep === 1 && (
            <div className="reply-chat-step">
              <div className="reply-user-bubble">{replyName.trim()}</div>
              <div className="reply-bot-bubble">Nice to meet you. Which country are you from?</div>
             
<select
  aria-label="Your country"
  value={replyFlag}
  onChange={(event) => setReplyFlag(event.target.value)}
>
  {ALL_COUNTRIES.map((country) => (
    <option key={country.code} value={country.flag}>
      {country.flag} {country.name}
    </option>
  ))}
</select>

              <div className="reply-chat-buttons">
                <button type="button" className="reply-back-button" onClick={() => setReplyStep(0)}>Back</button>
                <button type="button" onClick={() => setReplyStep(2)}>Continue <span>→</span></button>
              </div>
            </div>
          )}

          {replyStep === 2 && (
            <div className="reply-chat-step">
              <div className="reply-user-bubble">{replyFlag} {replyName.trim()}</div>
              <div className="reply-bot-bubble">Would you like to add a profile picture? This is optional.</div>
              <label className="reply-photo-picker">
                <span>{replyPhoto ? `✓ ${replyPhoto.name}` : "＋ Choose a picture"}</span>
                <input type="file" accept="image/*" onChange={(event) => { setReplyPhoto(event.target.files?.[0] || null); setReplyError(""); }} />
              </label>
              {replyPhoto && <button type="button" className="reply-skip-button" onClick={() => setReplyPhoto(null)}>Remove picture</button>}
              <div className="reply-chat-buttons">
                <button type="button" className="reply-back-button" onClick={() => setReplyStep(1)}>Back</button>
                <button type="button" onClick={() => { setReplyError(""); setReplyStep(3); }}>Continue <span>→</span></button>
              </div>
              <button type="button" className="reply-skip-button" onClick={() => { setReplyPhoto(null); setReplyStep(3); }}>Skip picture</button>
            </div>
          )}

          {replyStep === 3 && (
            <div className="reply-chat-step">
              <div className="reply-user-bubble">{replyPhoto ? "Profile picture added" : "No profile picture"} · {replyFlag}</div>
              <div className="reply-bot-bubble">Now write your reply. Your message will appear with this post.</div>
              <textarea aria-label="Your reply" autoFocus value={replyMessage} onChange={(event) => setReplyMessage(event.target.value)} placeholder="Write your message..." maxLength={500} rows={4} />
              <div className="reply-message-meta">{replyMessage.length}/500</div>
              <fieldset className="reply-seconds-field">
                <legend>Show my feedback for</legend>
                <div className="reply-seconds-options">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={`reply-seconds-option${replySeconds === value ? " is-active" : ""}`}
                      onClick={() => setReplySeconds(value)}
                      aria-pressed={replySeconds === value}
                    >
                      {value} sec
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="reply-chat-buttons">
                <button type="button" className="reply-back-button" onClick={() => setReplyStep(2)}>Back</button>
                <button type="submit" disabled={replySending || !replyMessage.trim()}>{replySending ? "Sending..." : "Send reply"} <span>➤</span></button>
              </div>
            </div>
          )}
          {replyError && <p className="reply-chat-error" role="alert">{replyError}</p>}
        </form>
        </div>,
        document.body
      )}
      {avatarZoomOpen && activeComment && commentAvatar && (
        <div className="reply-avatar-lightbox" role="dialog" aria-modal="true" aria-label={`${commentName} profile picture`} onClick={() => setAvatarZoomOpen(false)}>
          <button type="button" aria-label="Close profile picture" onClick={() => setAvatarZoomOpen(false)}>×</button>
          <img src={commentAvatar} alt={`${commentName}'s full profile picture`} onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </article>
  );
});
function BookmarkIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>;
}
ServicePost.displayName = "ServicePost";

const ServiceEditorModal = memo(({
  newCreatorIdentity, setNewCreatorIdentity, postHeadline, setPostHeadline,
  subtitle, setSubtitle, newMediaUrl, setNewMediaUrl, handleMediaFileChange,
  mediaPreview, mediaPreviewType, applyChanges, closeEditor, saving,
  uploadProgress, compressingMedia, isEdit = false,
}) => {
  useEscapeToClose(closeEditor);
  return (
    <div className="modal-overlay" onClick={closeEditor}>
      <div className="modal-card say-some-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? "Edit your post" : "Say some"}</h2>
          <button type="button" onClick={closeEditor} className="modal-close" aria-label="Close">×</button>
        </div>

        <div className="form-section">
          <div className="section-heading">Your post</div>
          <label htmlFor="field-post-headline">Name (Optional)</label>
          <input
            id="field-post-headline"
            type="text"
            value={postHeadline}
            onChange={(event) => setPostHeadline(event.target.value)}
            placeholder="Give your post a name"
            maxLength={140}
          />
          <label htmlFor="field-description">Description</label>
          <textarea
            id="field-description"
            value={subtitle}
            onChange={(event) => setSubtitle(event.target.value)}
            placeholder="What would you like to say?"
            rows={5}
            required
          />
          <label htmlFor="field-phone">Telephone number</label>
          <input
            id="field-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={newCreatorIdentity}
            onChange={(event) => setNewCreatorIdentity(event.target.value)}
            placeholder="Enter your telephone number"
            required
          />
        </div>

        <div className="form-section form-section-last">
          <div className="section-heading">Photo or video (Optional)</div>
          <label className="file-picker" htmlFor="field-media-upload">
            <span>{compressingMedia ? "Processing..." : "Choose photo or video from your device"}</span>
            <input
              id="field-media-upload"
              type="file"
              accept="image/*,video/*"
              disabled={compressingMedia}
              onChange={(event) => handleMediaFileChange(event.target.files?.[0] || null)}
            />
          </label>
          {mediaPreview && (
            <div className="preview-wrap">
              {mediaPreviewType === "image"
                ? <img src={mediaPreview} alt="Selected media" className="media-preview" />
                : <video src={mediaPreview} className="media-preview" controls muted playsInline />}
            </div>
          )}
          <label htmlFor="field-media-link">Or paste a media link (Optional)</label>
          <input
            id="field-media-link"
            type="url"
            value={newMediaUrl}
            onChange={(event) => setNewMediaUrl(event.target.value)}
            placeholder="https://..."
          />
        </div>

        {saving && (
          <div className="upload-progress-wrap" role="status" aria-live="polite">
            <div className="upload-progress-text">
              <span>{uploadProgress < 96 ? "Posting..." : "Finishing up..."}</span>
              <strong>{uploadProgress}%</strong>
            </div>
            <div className="upload-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={uploadProgress}>
              <span style={{ width: `${uploadProgress}%` }} />
            </div>
          </div>
        )}
        <button type="button" onClick={applyChanges} className="save-button" disabled={saving || compressingMedia}>
          {saving ? `Posting... ${uploadProgress}%` : isEdit ? "Save changes" : "Post"}
        </button>
        <button type="button" onClick={closeEditor} className="cancel-button">Cancel</button>
      </div>
    </div>
  );
});
ServiceEditorModal.displayName = "ServiceEditorModal";

const AuthModal = memo(({ isOpen, mode, phone, setPhone, fullName, setFullName, pin, setPin, confirmPin, setConfirmPin, error, successMessage, loading, onRegister, onLogin, onClose, onSwitchMode, onForgotPin, onOpenActivation }) => {
  useEscapeToClose(onClose, isOpen);
  if (!isOpen) return null;
  return (
    <div className="modal-overlay auth-modal-overlay" onClick={onClose}>
      <div className="modal-card auth-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === "login" ? "Login" : "Register"}</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        {successMessage && <div className="auth-success-message">{successMessage}</div>}
        <div className="form-section">
          <label htmlFor="auth-phone">Telephone Number</label>
          <input id="auth-phone" type="tel" inputMode="tel" autoComplete="tel" autoFocus placeholder="+250 788 123 456" value={phone} onChange={(event) => setPhone(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && mode === "login") onLogin(); }} />
        </div>
        {mode === "register" && (
          <div className="form-section">
            <label htmlFor="auth-name">Full Name</label>
            <input id="auth-name" type="text" autoComplete="name" placeholder="e.g. John Doe" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </div>
        )}
        <div className={`form-section${mode === "login" ? " form-section-last" : ""}`}>
          <label htmlFor="auth-pin">Personal PIN</label>
          <input id="auth-pin" type="password" inputMode="numeric" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="8-digit PIN" maxLength={8} pattern="[0-9]{8}" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 8))} onKeyDown={(event) => { if (event.key === "Enter" && mode === "login") onLogin(); }} />
        </div>
        {mode === "register" && (
          <div className="form-section form-section-last">
            <label htmlFor="auth-confirm-pin">Confirm PIN</label>
            <input id="auth-confirm-pin" type="password" inputMode="numeric" autoComplete="new-password" placeholder="Repeat the 8-digit PIN" maxLength={8} pattern="[0-9]{8}" value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, "").slice(0, 8))} onKeyDown={(event) => { if (event.key === "Enter") onRegister(); }} />
            <small className="auth-helper-text">Use a PIN you can remember. Gwamo staff should never ask you to reveal it.</small>
          </div>
        )}
        {error && <p className="auth-error">{error}</p>}
        <button type="button" className="save-button" onClick={mode === "login" ? onLogin : onRegister} disabled={loading}>{loading ? "Loading..." : mode === "login" ? "Login" : "Register"}</button>
        {mode === "login" && <button type="button" className="forgot-pin-button" onClick={onForgotPin} disabled={loading}>Forgot PIN?</button>}
        {mode === "login" && <button type="button" className="forgot-pin-button" onClick={onOpenActivation} disabled={loading}>Have an activation code from the admin?</button>}
        <button type="button" className="switch-mode-button" onClick={onSwitchMode}>{mode === "login" ? "Don't have an account? Register" : "Already have an account? Login"}</button>
        <button type="button" onClick={onClose} className="cancel-button">Cancel</button>
      </div>
    </div>
  );
});
AuthModal.displayName = "AuthModal";

const PinResetModal = memo(({ step, phone, setPhone, request, newPin, setNewPin, confirmPin, setConfirmPin, error, loading, onRequest, onCheckStatus, onComplete, onRestart, onClose }) => {
  useEscapeToClose(onClose);
  return (
    <div className="modal-overlay auth-modal-overlay" onClick={onClose}>
      <div className="modal-card auth-modal-card pin-reset-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Reset personal PIN</h2>
            <p className="modal-header-note">Protected by a call to your registered number</p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        
        {step === "request" && (
          <>
            <p className="pin-reset-intro">Enter the telephone number on your account. An admin will call that same number and ask for the one-time verification code shown here.</p>
            <div className="form-section form-section-last">
              <label htmlFor="pin-reset-phone">Registered telephone number</label>
              <input id="pin-reset-phone" type="tel" inputMode="tel" autoComplete="tel" autoFocus placeholder="+250 788 123 456" value={phone} onChange={(event) => setPhone(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") onRequest(); }} />
            </div>
            {error && <p className="auth-error">{error}</p>}
            <button type="button" className="save-button" onClick={onRequest} disabled={loading}>{loading ? "Requesting..." : "Request PIN reset"}</button>
          </>
        )}
        {step === "waiting" && (
          <>
            <div className="pin-verification-panel" role="status" aria-live="polite">
              <span>Your verification code</span>
              <strong>{request?.verificationCode || request?.verification_code || request?.code || "-----"}</strong>
            </div>
            <p className="pin-reset-intro">Do not send this code in chat. Wait for the admin to call your registered number, then read the code during that call. The admin must approve it before you continue.</p>
            {error && <p className="auth-error">{error}</p>}
            <button type="button" className="save-button" onClick={() => onCheckStatus()} disabled={loading}>{loading ? "Checking..." : "Check approval"}</button>
            <p className="field-help" style={{ marginTop: 10, marginBottom: 0 }}>This checks automatically every few seconds while this screen is open.</p>
            <button type="button" className="switch-mode-button" onClick={onRestart}>Use a different number</button>
          </>
        )}
        {step === "delivered" && (
          <>
            <div className="auth-success-message">Telephone ownership approved and a new PIN was generated.</div>
            <p className="pin-reset-intro">For your safety, the new PIN is never shown in the app. Gwamo will share it with you directly by phone call or SMS to your registered number. Once you have it, log in with your telephone number and that PIN.</p>
            <button type="button" className="save-button" onClick={onClose}>Done</button>
          </>
        )}
        <button type="button" onClick={onClose} className="cancel-button">Cancel</button>
      </div>
    </div>
  );
});
PinResetModal.displayName = "PinResetModal";

const PendingPhoneReviewModal = memo(({ review, onClose }) => {
  useEscapeToClose(onClose);
  return (
    <div className="modal-overlay auth-modal-overlay" onClick={onClose}>
      <div className="modal-card auth-modal-card pin-reset-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>You're almost in!</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <p className="pin-reset-intro">Thank you for joining Gwamo. Your registration is now with our team for a quick review to confirm you're a real person with a genuine account.</p>
        <p className="pin-reset-intro">We're currently working through quite a few new sign-ups, so this can take anywhere from about 5 minutes up to a full day depending on how many people registered just ahead of you. Hang tight - you're in good hands, and we're moving through the list as quickly as we can.</p>
        {review?.phone && <p className="auth-helper-text">We'll be in touch on the number you registered with once it's your turn.</p>}
        <button type="button" className="save-button" onClick={onClose}>Got it, I'll check back soon</button>
      </div>
    </div>
  );
});
PendingPhoneReviewModal.displayName = "PendingPhoneReviewModal";

const ActivationCodeModal = memo(({ phone, setPhone, code, setCode, newPin, setNewPin, confirmPin, setConfirmPin, error, loading, onSubmit, onClose }) => {
  useEscapeToClose(onClose);
  return (
    <div className="modal-overlay auth-modal-overlay" onClick={onClose}>
      <div className="modal-card auth-modal-card pin-reset-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>Activate your account</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <p className="pin-reset-intro">Your account was approved. You don't need to remember the PIN you typed when you registered - just enter your telephone number, the 6-digit code the admin gave you, and a PIN to use from now on.</p>
        <div className="form-section">
          <label htmlFor="activation-phone">Telephone number</label>
          <input id="activation-phone" type="tel" inputMode="tel" autoComplete="tel" autoFocus placeholder="+250 788 123 456" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </div>
        <div className="form-section">
          <label htmlFor="activation-code">Activation code</label>
          <input id="activation-code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" placeholder="6-digit code" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />
        </div>
        <div className="form-section">
          <label htmlFor="activation-new-pin">Personal PIN</label>
          <input id="activation-new-pin" type="password" inputMode="numeric" autoComplete="new-password" placeholder="8-digit PIN" maxLength={8} pattern="[0-9]{8}" value={newPin} onChange={(event) => setNewPin(event.target.value.replace(/\D/g, "").slice(0, 8))} />
          <small className="auth-helper-text">You can reuse the PIN you tried at registration, or set a new one - whichever you'll remember.</small>
        </div>
        <div className="form-section form-section-last">
          <label htmlFor="activation-confirm-pin">Confirm PIN</label>
          <input id="activation-confirm-pin" type="password" inputMode="numeric" autoComplete="new-password" placeholder="Repeat the 8-digit PIN" maxLength={8} pattern="[0-9]{8}" value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, "").slice(0, 8))} onKeyDown={(event) => { if (event.key === "Enter") onSubmit(); }} />
        </div>
        {error && <p className="auth-error">{error}</p>}
        <button type="button" className="save-button" onClick={onSubmit} disabled={loading}>{loading ? "Activating..." : "Activate my account"}</button>
        <button type="button" onClick={onClose} className="cancel-button">Cancel</button>
      </div>
    </div>
  );
});
ActivationCodeModal.displayName = "ActivationCodeModal";

const RejectedAccountModal = memo(({ info, onClose, onRegisterAgain }) => {
  useEscapeToClose(onClose);
  return (
    <div className="modal-overlay auth-modal-overlay" onClick={onClose}>
      <div className="modal-card auth-modal-card pin-reset-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>Registration not approved</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <p className="pin-reset-intro">{info?.message}</p>
        <button type="button" className="save-button" onClick={onRegisterAgain}>Register again</button>
        <button type="button" onClick={onClose} className="cancel-button">Close</button>
      </div>
    </div>
  );
});
RejectedAccountModal.displayName = "RejectedAccountModal";

const ChatModal = memo(({ partner, currentUser, getSessionToken, apiUrl, onClose, onZoomImage, onRequireAuth }) => {
  useEscapeToClose(onClose);
  const draftKey = `${CHAT_DRAFT_PREFIX}${partner.servicePostId || partner.conversationId || "new"}`;
  const [conversationId, setConversationId] = useState(partner.conversationId || "");
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState(() => { try { return window.sessionStorage.getItem(draftKey) || ""; } catch { return ""; } });
  const [loading, setLoading] = useState(Boolean(partner.conversationId && currentUser));
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [pendingFailedText, setPendingFailedText] = useState(null);
  const [pendingFailedAttachment, setPendingFailedAttachment] = useState(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [attachError, setAttachError] = useState("");
  const [showNewMessagesButton, setShowNewMessagesButton] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesListRef = useRef(null);
  const pollRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const isMountedRef = useRef(true);
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const pendingSendAfterAuthRef = useRef(false);
  const pendingAttachmentAfterAuthRef = useRef(null);
  const objectUrlsRef = useRef([]);
  const lastMessageCountRef = useRef(0);
  const trackObjectUrl = useCallback((url) => { objectUrlsRef.current.push(url); return url; }, []);
  const normalizeMessage = useCallback((raw) => ({
    id: String(raw.id),
    senderId: String(raw.sender_provider_id ?? raw.senderId ?? ""),
    text: raw.text_content ?? raw.text ?? "",
    type: raw.message_type ?? raw.type ?? "text",
    mediaUrl: raw.media_url ?? raw.mediaUrl ?? "",
    fileName: raw.file_name ?? raw.fileName ?? "Document",
    createdAt: raw.created_at ?? raw.createdAt ?? new Date().toISOString(),
    readAt: raw.read_at ?? raw.readAt ?? null,
    deliveredAt: raw.delivered_at ?? raw.deliveredAt ?? null,
    pending: Boolean(raw.pending),
    failed: Boolean(raw.failed),
  }), []);
  const authHeaders = useCallback(() => { const token = getSessionToken(); return token ? { Authorization: `Bearer ${token}` } : {}; }, [getSessionToken]);
  useEffect(() => {
    try {
      if (inputText) window.sessionStorage.setItem(draftKey, inputText);
      else window.sessionStorage.removeItem(draftKey);
    } catch { /* A disabled storage API must never block messaging. */ }
  }, [draftKey, inputText]);
  const ensureConversation = useCallback(async () => {
    if (conversationId) return conversationId;
    const token = getSessionToken();
    if (!currentUser || !token) throw new Error("Login with your telephone and personal PIN to send.");
    
    const response = await fetch(`${apiUrl}/api/time-market/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ service_post_id: partner.servicePostId, provider_id: partner.providerId || undefined, provider_phone: partner.providerPhone || undefined }),
    });
    
    const text = await response.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch { throw new Error(text || "Could not start this conversation."); }
    if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not start this conversation.");
    
    const id = String(data.conversation?.id || "");
    if (!id) throw new Error("Could not start this conversation.");
    setConversationId(id);
    return id;
  }, [apiUrl, conversationId, currentUser, getSessionToken, partner.providerId, partner.providerPhone, partner.servicePostId]);
  const loadMessages = useCallback(async (id, { silent = false } = {}) => {
    if (!id) return;
    if (!silent) setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/api/time-market/messages?conversation_id=${encodeURIComponent(id)}`, { headers: { ...authHeaders() }, cache: "no-store" });
      const text = await response.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch { throw new Error(text || "Could not load messages."); }
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not load messages.");
      if (!isMountedRef.current) return;
      
      const normalized = (data.messages || []).map(normalizeMessage);
      setMessages((current) => {
        const pendingOnes = current.filter((message) => message.pending);
        const knownIds = new Set(normalized.map((message) => message.id));
        const merged = [...normalized];
        pendingOnes.forEach((pendingMessage) => { if (!knownIds.has(pendingMessage.id)) merged.push(pendingMessage); });
        return merged;
      });
      setLoadError("");
    } catch (error) {
      if (!silent && isMountedRef.current) setLoadError(error.message || "Could not load messages.");
    } finally { if (!silent && isMountedRef.current) setLoading(false); }
  }, [apiUrl, authHeaders, normalizeMessage]);
  useEffect(() => {
    isMountedRef.current = true;
    if (partner.conversationId && currentUser) loadMessages(String(partner.conversationId)).catch(() => {});
    else { setLoading(false); setLoadError(""); }
    return () => { isMountedRef.current = false; };
  }, [currentUser, loadMessages, partner.conversationId]);
  useEffect(() => {
    if (!conversationId) return undefined;
    const startPolling = () => {
      if (pollRef.current) return;
      pollRef.current = setInterval(() => { if (document.hidden) return; loadMessages(conversationId, { silent: true }); }, MESSAGE_POLL_INTERVAL_MS);
    };
    const stopPolling = () => { if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; } };
    const handleVisibility = () => {
      if (document.hidden) stopPolling();
      else { loadMessages(conversationId, { silent: true }); startPolling(); }
    };
    startPolling();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => { stopPolling(); document.removeEventListener("visibilitychange", handleVisibility); };
  }, [conversationId, loadMessages]);
  useEffect(() => {
    const grew = messages.length > lastMessageCountRef.current;
    lastMessageCountRef.current = messages.length;
    if (isNearBottomRef.current) {
      if (messagesEndRef.current) messagesEndRef.current.scrollIntoView({ block: "end" });
      setShowNewMessagesButton(false);
      return;
    }
    if (grew) {
      const lastMessage = messages[messages.length - 1];
      const isOwnMessage = lastMessage && String(lastMessage.senderId) === String(currentUser?.id);
      if (!isOwnMessage) setShowNewMessagesButton(true);
    }
  }, [messages, currentUser]);
  const handleScroll = useCallback(() => {
    const node = messagesListRef.current;
    if (!node) return;
    const distanceFromBottom = node.scrollHeight - node.scrollTop - node.clientHeight;
    isNearBottomRef.current = distanceFromBottom < 120;
    if (isNearBottomRef.current) setShowNewMessagesButton(false);
  }, []);
  const scrollToBottom = useCallback(() => {
    isNearBottomRef.current = true; setShowNewMessagesButton(false);
    messagesEndRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, []);
  const sendMessage = useCallback(async () => {
    const text = inputText.trim();
    if (!text || sending) return;
    if (!currentUser || !getSessionToken()) { pendingSendAfterAuthRef.current = true; onRequireAuth?.(); return; }
    setInputText(""); setPendingFailedText(null);
    
    const tempId = `pending-${Date.now()}`;
    const optimisticMessage = { id: tempId, senderId: String(currentUser?.id || ""), text, type: "text", mediaUrl: "", createdAt: new Date().toISOString(), readAt: null, pending: true, failed: false };
    setMessages((current) => [...current, optimisticMessage]);
    isNearBottomRef.current = true; setSending(true);
    
    try {
      const id = await ensureConversation();
      const response = await fetch(`${apiUrl}/api/time-market/messages`, {
        method: "POST", headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ conversation_id: id, message_type: "text", text }),
      });
      const responseText = await response.text();
      let data = {};
      try { data = responseText ? JSON.parse(responseText) : {}; } catch { throw new Error(responseText || "Could not send message."); }
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not send message.");
      
      const confirmed = normalizeMessage(data.message);
      setMessages((current) => current.map((message) => message.id === tempId ? confirmed : message));
    } catch (error) {
      setMessages((current) => current.map((message) => message.id === tempId ? { ...message, pending: false, failed: true } : message));
      setPendingFailedText({ text, tempId });
    } finally { if (isMountedRef.current) setSending(false); }
  }, [inputText, sending, ensureConversation, apiUrl, authHeaders, currentUser, getSessionToken, normalizeMessage, onRequireAuth]);
  useEffect(() => {
    if (!currentUser || !pendingSendAfterAuthRef.current || !inputText.trim()) return;
    pendingSendAfterAuthRef.current = false; sendMessage();
  }, [currentUser, inputText, sendMessage]);
  const retryFailedText = useCallback(() => {
    if (!pendingFailedText) return;
    setInputText(pendingFailedText.text); setPendingFailedText(null);
    setMessages((current) => current.filter((message) => message.id !== pendingFailedText.tempId));
  }, [pendingFailedText]);
  const sendAttachment = useCallback(async (file, typeHint) => {
    if (!file) return;
    setAttachMenuOpen(false); setAttachError("");
    if (!currentUser || !getSessionToken()) { pendingAttachmentAfterAuthRef.current = { file, typeHint }; onRequireAuth?.(); return; }
    
    const tempId = `pending-${Date.now()}`;
    const previewUrl = trackObjectUrl(URL.createObjectURL(file));
    const optimisticMessage = { id: tempId, senderId: String(currentUser?.id || ""), text: "", type: typeHint, mediaUrl: previewUrl, fileName: file.name || "Attachment", createdAt: new Date().toISOString(), readAt: null, pending: true, failed: false };
    setMessages((current) => [...current, optimisticMessage]);
    isNearBottomRef.current = true; setSending(true);
    
    try {
      const id = await ensureConversation();
      const formData = new FormData();
      formData.append("conversation_id", id); formData.append("file", file); formData.append("message_type", typeHint);
      
      const response = await fetch(`${apiUrl}/api/time-market/messages`, { method: "POST", headers: { ...authHeaders() }, body: formData });
      const responseText = await response.text();
      let data = {};
      try { data = responseText ? JSON.parse(responseText) : {}; } catch { throw new Error(responseText || "Could not send attachment."); }
      if (!response.ok || !data.success) throw new Error(data.error || data.message || "Could not send attachment.");
      
      const confirmed = normalizeMessage(data.message);
      setMessages((current) => current.map((message) => message.id === tempId ? confirmed : message));
    } catch (error) {
      setMessages((current) => current.map((message) => message.id === tempId ? { ...message, pending: false, failed: true } : message));
      setAttachError(error.message || "Could not send attachment."); setPendingFailedAttachment({ file, typeHint, tempId });
    } finally { if (isMountedRef.current) setSending(false); }
  }, [apiUrl, authHeaders, currentUser, ensureConversation, getSessionToken, normalizeMessage, onRequireAuth, trackObjectUrl]);
  useEffect(() => {
    if (!currentUser || !pendingAttachmentAfterAuthRef.current) return;
    const pending = pendingAttachmentAfterAuthRef.current;
    pendingAttachmentAfterAuthRef.current = null; sendAttachment(pending.file, pending.typeHint);
  }, [currentUser, sendAttachment]);
  const retryFailedAttachment = useCallback(() => {
    if (!pendingFailedAttachment) return;
    const pending = pendingFailedAttachment;
    setPendingFailedAttachment(null); setAttachError("");
    setMessages((current) => current.filter((message) => message.id !== pending.tempId));
    sendAttachment(pending.file, pending.typeHint);
  }, [pendingFailedAttachment, sendAttachment]);
  const handlePickPhoto = useCallback((event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) sendAttachment(file, "image"); }, [sendAttachment]);
  const handlePickVideo = useCallback((event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) sendAttachment(file, "video"); }, [sendAttachment]);
  const handlePickDocument = useCallback((event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) sendAttachment(file, "document"); }, [sendAttachment]);
  const callPhone = partner.providerPhone || "";
  const callHref = callPhone ? `tel:+${callPhone}` : "";
  useEffect(() => { return () => { objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url)); }; }, []);
  const groupedMessages = useMemo(() => {
    const groups = [];
    let currentLabel = null;
    for (const message of messages) {
      const label = formatDayLabel(message.createdAt);
      if (label !== currentLabel) { groups.push({ type: "separator", label, key: `sep-${message.id}` }); currentLabel = label; }
      groups.push({ type: "message", message });
    }
    return groups;
  }, [messages]);
  return (
    <div className="chat-modal-overlay" onClick={onClose}>
      <div className="chat-modal" onClick={(event) => event.stopPropagation()}>
        <div className="chat-header">
          <button className="chat-back" onClick={onClose} aria-label="Close chat"><X size={20} /></button>
          <img className="chat-header-avatar" src={partner.avatar || DEFAULT_LOGO} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_LOGO; }} />
          <div className="chat-header-copy">
            <strong className="chat-header-name">
              {partner.name}
              {partner.verified && <span className="verified-check-badge chat-header-verified" role="img" aria-label="Verified"><Check size={10} strokeWidth={3.5} aria-hidden="true" /></span>}
            </strong>
            {partner.serviceName || partner.headline ? <small>{partner.serviceName || partner.headline}</small> : null}
            <small className="chat-privacy-note">Private conversation · Privacy Policy applies</small>
          </div>
        </div>
        
        <div className="chat-messages" ref={messagesListRef} onScroll={handleScroll}>
          {loading ? (
            <div className="chat-loading">Loading messages...</div>
          ) : loadError ? (
            <div className="chat-empty">{loadError}</div>
          ) : messages.length === 0 ? (
            <div className="chat-welcome">
              <img src={partner.avatar || DEFAULT_LOGO} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_LOGO; }} />
              <strong>Message {partner.name || "provider"}</strong>
              <p>{currentUser ? "Ask about this service or send the first message below." : "Write your message below. Login with telephone + PIN only when you press Send."}</p>
            </div>
          ) : (
            groupedMessages.map((entry) => {
              if (entry.type === "separator") return <div className="chat-date-separator" key={entry.key}><span>{entry.label}</span></div>;
              const msg = entry.message;
              const isOwn = String(msg.senderId) === String(currentUser?.id);
              return (
                <div key={msg.id} className={`chat-message ${isOwn ? "sent" : "received"}${msg.pending ? " is-pending" : ""}${msg.failed ? " is-failed" : ""}`}>
                  {msg.type === "image" && msg.mediaUrl ? <img src={msg.mediaUrl} alt="Attachment" className="chat-image-attachment" onClick={() => onZoomImage?.(msg.mediaUrl)} /> : null}
                  {msg.type === "video" && msg.mediaUrl ? <video src={msg.mediaUrl} controls playsInline preload="metadata" /> : null}
                  {msg.type === "voice" && msg.mediaUrl ? <audio src={msg.mediaUrl} controls preload="none" /> : null}
                  {msg.type === "document" && msg.mediaUrl ? (
                    <a className="chat-document-link" href={msg.mediaUrl} target="_blank" rel="noreferrer" download>
                      <FileText size={19} aria-hidden="true" /><span>{msg.fileName || "Open document"}</span>
                    </a>
                  ) : null}
                  {msg.text ? <p>{msg.text}</p> : null}
                  <time>
                    {msg.pending ? "Sending..." : msg.failed ? "Not delivered" : new Date(msg.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    {isOwn && !msg.pending && !msg.failed && (
                      <span className={`chat-read-status${msg.readAt ? " is-read" : ""}`} aria-label={msg.readAt ? "Read" : msg.deliveredAt ? "Delivered" : "Sent"}>
                        {msg.readAt || msg.deliveredAt ? <CheckCheck size={13} aria-hidden="true" /> : <Check size={13} aria-hidden="true" />}
                      </span>
                    )}
                  </time>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
        {showNewMessagesButton && <button type="button" className="chat-new-messages-button" onClick={scrollToBottom}>New messages</button>}
        
        {pendingFailedText ? (
          <div className="chat-retry-banner">
            <span>Message not sent.</span>
            <button type="button" onClick={retryFailedText}>Tap to retry</button>
          </div>
        ) : null}
        {attachError ? (
          <div className="chat-retry-banner">
            <span>{attachError}</span>
            <button type="button" onClick={pendingFailedAttachment ? retryFailedAttachment : () => setAttachError("")}>{pendingFailedAttachment ? "Tap to retry" : "Dismiss"}</button>
          </div>
        ) : null}
        <div className="chat-composer">
          <div className="chat-attach-wrap">
            <button type="button" className="chat-attach-button" onClick={() => setAttachMenuOpen((value) => !value)} aria-label="Attach a photo, video or document" aria-haspopup="true" aria-expanded={attachMenuOpen}>
              <Paperclip size={20} aria-hidden="true" />
            </button>
            {attachMenuOpen && (
              <>
                <div className="chat-attach-backdrop" onClick={() => setAttachMenuOpen(false)} aria-hidden="true" />
                <div className="chat-attach-menu">
                  <button type="button" onClick={() => photoInputRef.current?.click()}><ImageIcon size={18} aria-hidden="true" /> Photo</button>
                  <button type="button" onClick={() => videoInputRef.current?.click()}><Video size={18} aria-hidden="true" /> Video</button>
                  <button type="button" onClick={() => documentInputRef.current?.click()}><FileText size={18} aria-hidden="true" /> Document</button>
                </div>
              </>
            )}
            <input ref={photoInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePickPhoto} />
            <input ref={videoInputRef} type="file" accept="video/*" style={{ display: "none" }} onChange={handlePickVideo} />
            <input ref={documentInputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,application/pdf" style={{ display: "none" }} onChange={handlePickDocument} />
          </div>
          <input type="text" placeholder={`Message ${partner.name || "provider"}...`} autoFocus value={inputText} onChange={(event) => setInputText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") sendMessage(); }} />
          {inputText.trim() ? (
            <button className="chat-send" onClick={sendMessage} disabled={sending || loading} aria-label="Send message"><Send size={20} aria-hidden="true" /></button>
          ) : callHref ? (
            <a className="chat-send" href={callHref} aria-label={`Call ${partner.name || "provider"}`}><Phone size={20} aria-hidden="true" /></a>
          ) : (
            <button type="button" className="chat-send" disabled aria-label="No phone number available for this provider"><Phone size={20} aria-hidden="true" /></button>
          )}
        </div>
      </div>
    </div>
  );
});
ChatModal.displayName = "ChatModal";

const ZOOM_MIN_SCALE = 1;
const ZOOM_MAX_SCALE = 4;
const ZOOM_DOUBLE_TAP_SCALE = 2.75;
const ZoomableImageViewer = memo(({ src, alt = "Photo", onClose }) => {
  useEscapeToClose(onClose);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);
  const clampTranslate = useCallback((nextScale, x, y) => {
    const node = containerRef.current;
    if (!node) return { x, y };
    const rect = node.getBoundingClientRect();
    const maxX = Math.max(0, (rect.width * (nextScale - 1)) / 2);
    const maxY = Math.max(0, (rect.height * (nextScale - 1)) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  }, []);
  const resetZoom = useCallback(() => { setScale(1); setTranslate({ x: 0, y: 0 }); }, []);
  const zoomAt = useCallback((clientX, clientY, nextScale) => {
    const node = containerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const originX = clientX - rect.left - rect.width / 2;
    const originY = clientY - rect.top - rect.height / 2;
    const clamped = Math.min(ZOOM_MAX_SCALE, Math.max(ZOOM_MIN_SCALE, nextScale));
    setScale((prevScale) => {
      const ratio = clamped / prevScale;
      setTranslate((prevTranslate) => clampTranslate(clamped, originX - (originX - prevTranslate.x) * ratio, originY - (originY - prevTranslate.y) * ratio));
      return clamped;
    });
  }, [clampTranslate]);
  const handleDoubleClick = useCallback((event) => {
    event.stopPropagation();
    if (scale > 1) resetZoom();
    else zoomAt(event.clientX, event.clientY, ZOOM_DOUBLE_TAP_SCALE);
  }, [scale, resetZoom, zoomAt]);
  const handleWheel = useCallback((event) => {
    event.preventDefault();
    zoomAt(event.clientX, event.clientY, scale - event.deltaY * 0.0015 * scale);
  }, [scale, zoomAt]);
  const handlePointerDown = useCallback((event) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    
    if (pointersRef.current.size === 1) {
      gestureRef.current = { mode: "pan", startX: event.clientX, startY: event.clientY, startTranslate: translate };
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      gestureRef.current = { mode: "pinch", startDistance: distance, startScale: scale, midpoint: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } };
    }
  }, [translate, scale]);
  const handlePointerMove = useCallback((event) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const gesture = gestureRef.current;
    if (!gesture) return;
    
    if (gesture.mode === "pan" && scale > 1) {
      setTranslate(clampTranslate(scale, gesture.startTranslate.x + (event.clientX - gesture.startX), gesture.startTranslate.y + (event.clientY - gesture.startY)));
    } else if (gesture.mode === "pinch" && pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      zoomAt(gesture.midpoint.x, gesture.midpoint.y, gesture.startScale * (distance / gesture.startDistance));
    }
  }, [scale, clampTranslate, zoomAt]);
  const handlePointerUp = useCallback((event) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      setScale((current) => { if (current < 1.02) { setTranslate({ x: 0, y: 0 }); return 1; } return current; });
    } else if (pointersRef.current.size === 1) {
      const [[, point]] = Array.from(pointersRef.current.entries());
      gestureRef.current = { mode: "pan", startX: point.x, startY: point.y, startTranslate: translate };
    }
  }, [translate]);
  useEffect(() => { resetZoom(); }, [src]);
  return (
    <div className="zoom-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Photo preview">
      <button type="button" className="zoom-close-button" onClick={onClose} aria-label="Close photo preview"><X size={26} strokeWidth={2.4} aria-hidden="true" /></button>
      <div className="zoom-image-shell" ref={containerRef} onClick={(event) => event.stopPropagation()} onDoubleClick={handleDoubleClick} onWheel={handleWheel} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} role="presentation">
        <img src={src} alt={alt} className="zoom-image" decoding="async" draggable={false} style={{ transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`, cursor: scale > 1 ? "grab" : "zoom-in", touchAction: "none" }} />
      </div>
      {scale > 1 && <button type="button" className="zoom-reset-button" onClick={(event) => { event.stopPropagation(); resetZoom(); }}>Reset zoom</button>}
    </div>
  );
});
ZoomableImageViewer.displayName = "ZoomableImageViewer";

const ProviderProfileSheet = memo(({ post, isOwner = false, onClose, onMessage, onShare }) => {
  useEscapeToClose(onClose);
  const info = getVerificationStatus(post);
  const providerName = post.service_provider_name || post.creator_name || "Provider";
  const headline = post.service_charge_per_minute || post.title || "";
  const description = post.work_description || post.subtitle || "";
  const postedDate = post.created_at ? new Date(post.created_at).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" }) : "";
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card profile-sheet-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{isOwner ? "Your Profile" : "Provider Profile"}</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <div className="profile-sheet-top">
          <div className={`provider-sheet-avatar ${info.className}`}>
            <img src={post.logo_url || DEFAULT_LOGO} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_LOGO; }} />
          </div>
          <div className="profile-sheet-identity">
            <h3>{providerName}</h3>
            <VerificationTag info={info} />
          </div>
        </div>
        {headline ? <p className="profile-sheet-headline">{headline}</p> : null}
        {description ? <p className="profile-sheet-description">{description}</p> : null}
        {postedDate ? <p className="profile-sheet-meta">Posted {postedDate}</p> : null}
        <div className="profile-sheet-actions">
          {!isOwner && <button type="button" className="save-button" onClick={onMessage}><MessageSquare size={18} aria-hidden="true" /> Message</button>}
          <button type="button" className="cancel-button" onClick={onShare}>Share</button>
        </div>
      </div>
    </div>
  );
});
ProviderProfileSheet.displayName = "ProviderProfileSheet";

const ProfileEditModal = memo(({
  user, fullName, setFullName, serviceName, setServiceName, servicesOffered, setServicesOffered,
  photoPreview, onPhotoChange, onRemovePhoto, photoRemoved, contextPost, onEditListing,
  onOpenServices, onLogout, deleteConfirming, setDeleteConfirming, onDeleteAccount,
  saving, error, onSave, onClose,
}) => {
  useEscapeToClose(onClose);
  const info = getVerificationStatus(user);
  const currentPhoto = photoRemoved ? "" : photoPreview || user?.profile_image_url || "";
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>My Profile</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <div className="account-status-row">
          <VerificationTag info={info} />
          {info.status === "pending" && <p className="field-help">Your blue verified badge appears after Gwamo staff confirms your details.</p>}
        </div>
        <div className="form-section">
          <div className="section-heading">Photo</div>
          <div className="profile-photo-row">
            <div className="profile-photo-preview">
              {currentPhoto ? <img src={currentPhoto} alt="" /> : <User size={26} aria-hidden="true" />}
            </div>
            <div className="profile-photo-actions">
              <label className="file-picker profile-photo-picker" htmlFor="profile-photo-upload">
                <span>Change Photo</span>
                <input id="profile-photo-upload" type="file" accept="image/*" onChange={(event) => onPhotoChange(event.target.files?.[0] || null)} />
              </label>
              {currentPhoto && <button type="button" className="cancel-button profile-photo-remove" onClick={onRemovePhoto}>Remove Photo</button>}
            </div>
          </div>
          <p className="field-help">Use a clear square photo. It will be cropped into the circular profile badge.</p>
        </div>
        <div className="form-section">
          <label htmlFor="profile-full-name">Full name</label>
          <input id="profile-full-name" type="text" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          <p className="field-help">Your legal name, used for verification.</p>
        </div>
        <div className="form-section">
          <label htmlFor="profile-service-name">Public / service name</label>
          <input id="profile-service-name" type="text" value={serviceName} onChange={(event) => setServiceName(event.target.value)} />
          <p className="field-help">This is the name shown on your services.</p>
        </div>
        <div className="form-section">
          <label htmlFor="profile-services-offered">Services you can offer</label>
          <textarea id="profile-services-offered" placeholder="e.g. Phone repair, driving, English tutoring" value={servicesOffered} onChange={(event) => setServicesOffered(event.target.value)} />
          <p className="field-help">Separate different skills with a comma.</p>
        </div>
        {contextPost && (
          <div className="form-section">
            <div className="section-heading">This listing</div>
            <button type="button" className="cancel-button" onClick={onEditListing}><Pencil size={16} aria-hidden="true" /> Edit price, description and media</button>
            <p className="field-help">Opens the Service Provider form for this specific listing.</p>
          </div>
        )}
        <div className="form-section">
          <div className="section-heading">Account</div>
          <button type="button" className="cancel-button" onClick={onOpenServices}><ShoppingBasket size={16} aria-hidden="true" /> Manage all my services</button>
          <button type="button" className="cancel-button" onClick={onLogout}><LogOut size={16} aria-hidden="true" /> Log out</button>
        </div>
        {error && <p className="auth-error">{error}</p>}
        <button type="button" className="save-button" onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
        <button type="button" className="cancel-button" onClick={onClose}>Cancel</button>
        <div className="form-section form-section-last profile-danger-zone">
          <div className="section-heading">Danger zone</div>
          {deleteConfirming ? (
            <>
              <p className="field-help">This deletes your provider identity, not just one listing. Are you sure?</p>
              <button type="button" className="danger-button" onClick={onDeleteAccount}>Yes, delete my provider profile</button>
              <button type="button" className="cancel-button" onClick={() => setDeleteConfirming(false)}>Keep my profile</button>
            </>
          ) : (
            <button type="button" className="danger-button" onClick={() => setDeleteConfirming(true)}>Delete my provider profile</button>
          )}
        </div>
      </div>
    </div>
  );
});
ProfileEditModal.displayName = "ProfileEditModal";

const MyServicesSheet = memo(({ services, loading, error, onEdit, onDelete, onClose, onCreateNew }) => {
  useEscapeToClose(onClose);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>My Services</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        {loading ? (
          <p className="field-help">Loading your services...</p>
        ) : error ? (
          <p className="auth-error">{error}</p>
        ) : services.length === 0 ? (
          <div className="mysheet-empty">
            <p>You haven't added a service yet.</p>
            <button type="button" className="save-button" onClick={onCreateNew}>Offer your service</button>
          </div>
        ) : (
          <div className="myservices-list">
            {services.map((service) => {
              const info = getVerificationStatus(service);
              return (
                <div className="myservice-row" key={service.id}>
                  <img src={service.logo_url || DEFAULT_LOGO} alt="" className="myservice-thumb" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_LOGO; }} />
                  <div className="myservice-info">
                    <strong>{service.service_charge_per_minute || service.title || "Price not set"}{info.verified && <CheckCircle size={14} className="verified-badge verified" aria-label="Verified" />}</strong>
                    <span>{service.work_description || service.subtitle || "No description yet."}</span>
                  </div>
                  <div className="myservice-actions">
                    <button type="button" onClick={() => onEdit(service)} aria-label="Edit service"><Pencil size={17} /></button>
                    <button type="button" onClick={() => onDelete(service.id)} aria-label="Delete service" className="myservice-delete"><X size={17} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <button type="button" className="cancel-button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
});
MyServicesSheet.displayName = "MyServicesSheet";

const MyTimeSheet = memo(({ onClose }) => {
  useEscapeToClose(onClose);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>My Time</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <div className="mysheet-empty">
          <Wallet size={40} className="mytime-icon" aria-hidden="true" />
          <p>This is where you'll track the economic value of your time on Gwamo --- time offered, time exchanged, completed requests and what you've earned.</p>
          <p className="field-help">These numbers arrive once Time Requests go live. Nothing to see yet --- check back soon.</p>
        </div>
        <button type="button" className="cancel-button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
});
MyTimeSheet.displayName = "MyTimeSheet";

const MyInboxSheet = memo(({ conversations, loading, error, currentUserId, filterServicePostId, onOpenConversation, onClose }) => {
  useEscapeToClose(onClose);
  const [searchTerm, setSearchTerm] = useState("");
  const visible = filterServicePostId ? conversations.filter((conversation) => String(conversation.service_post_id) === String(filterServicePostId)) : conversations;
  const sorted = [...visible].sort((a, b) => {
    const aTime = Date.parse(a.last_message_at || a.updated_at || a.created_at || 0) || 0;
    const bTime = Date.parse(b.last_message_at || b.updated_at || b.created_at || 0) || 0;
    return bTime - aTime;
  });
  
  const query = searchTerm.trim().toLowerCase();
  const filtered = query ? sorted.filter((conversation) => {
    const iAmProvider = String(conversation.provider_id) === String(currentUserId);
    const partnerName = (iAmProvider ? conversation.customer_full_name : conversation.provider_full_name || conversation.service_provider_name) || "";
    const serviceName = conversation.service_name || "";
    return partnerName.toLowerCase().includes(query) || serviceName.toLowerCase().includes(query);
  }) : sorted;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{filterServicePostId ? "Messages about this service" : "Messages"}</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        
        {!filterServicePostId && conversations.length > 0 && (
          <div className="myinbox-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input type="text" className="myinbox-search" placeholder="Search messages" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} aria-label="Search messages" />
          </div>
        )}
        {loading ? (
          <p className="field-help">Loading conversations...</p>
        ) : error ? (
          <p className="auth-error">{error}</p>
        ) : filtered.length === 0 ? (
          <div className="mysheet-empty">
            <p>No messages yet.</p>
            <p className="field-help">When someone contacts you, the message will appear here.</p>
          </div>
        ) : (
          <div className="myinbox-list">
            {filtered.map((conversation) => {
              const iAmProvider = String(conversation.provider_id) === String(currentUserId);
              const partnerName = iAmProvider ? conversation.customer_full_name || "Customer" : conversation.provider_full_name || conversation.service_provider_name || "Provider";
              const partnerAvatar = iAmProvider ? conversation.customer_profile_image_url || "" : conversation.provider_profile_image_url || "";
              const partnerVerified = iAmProvider ? conversation.customer_verification_status === "verified" : conversation.provider_verification_status === "verified";
              const preview = conversation.last_message ? conversation.last_message : conversation.last_message_type ? attachmentPreviewLabel(conversation.last_message_type) : "No messages yet";
              const unread = Number(conversation.unread_count || 0);
              const lastActivity = conversation.last_message_at || conversation.updated_at || conversation.created_at || "";
              const timeLabel = lastActivity ? new Date(lastActivity).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
              return (
                <button type="button" className={`myinbox-row${unread > 0 ? " has-unread" : ""}`} key={conversation.id} onClick={() => onOpenConversation(conversation)}>
                  <span className="myinbox-avatar">
                    <img src={partnerAvatar || DEFAULT_LOGO} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_LOGO; }} />
                  </span>
                  <span className="myinbox-main">
                    <span className="myinbox-name-row">
                      <strong>{partnerName}</strong>
                      {partnerVerified && <span className="verified-check-badge myinbox-verified" role="img" aria-label="Verified"><Check size={9} strokeWidth={3.5} aria-hidden="true" /></span>}
                      {timeLabel && <span className="myinbox-time">{timeLabel}</span>}
                    </span>
                    <small>{conversation.service_name || conversation.service_charge_per_minute || conversation.service_provider_name || ""}</small>
                    <small className="myinbox-preview">{preview}</small>
                  </span>
                  {unread > 0 && <span className="myinbox-unread-badge" aria-label={`${unread} unread messages`}>{unread > 99 ? "99+" : unread}</span>}
                </button>
              );
            })}
          </div>
        )}
        <button type="button" className="cancel-button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
});
MyInboxSheet.displayName = "MyInboxSheet";

const InfoModal = memo(({ topic, onClose }) => {
  useEscapeToClose(onClose);
  const content = INFO_CONTENT[topic] || INFO_CONTENT.about;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{content.title}</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close"><X size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>
        <div className="info-modal-content">
          {content.eyebrow ? <p className="info-modal-lead">{content.eyebrow}</p> : null}
          <p className="info-modal-body">{content.body}</p>
          {content.sections?.length ? (
            <div className="info-modal-sections">
              {content.sections.map((section) => (
                <div className="info-modal-section" key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <button type="button" className="cancel-button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
});
InfoModal.displayName = "InfoModal";

function HomeStylesInner() {
  return (
    <style>{`
      @import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=DM+Sans:opsz,wght@9..40,400..700&display=swap");

      /* ------------------------------------------------------------------
         GWAMO DESIGN SYSTEM
         Ink-blue surfaces, one warm "time" amber accent, blue reserved for
         verification. Bricolage Grotesque for voice, DM Sans for reading.
         ------------------------------------------------------------------ */
      :root {
        /* legacy tokens, kept so child components (Connect, Heart Zone, TV) keep working */
        --page-bg: #0d1320;
        --panel-bg: #151d2e;
        --blue: #087cff;
        --blue-bright: #168bff;
        --blue-border: rgba(22, 139, 255, 0.78);
        --muted: #9aa6ba;
        --danger: #ff5c70;
        --neon-red: #ff0040;
        --neon-glow: rgba(255, 0, 64, 0.8);
        --deep-orange: #ff6a00;
        --deep-orange-bright: #ff8a00;
        --deep-orange-soft: rgba(255, 106, 0, 0.34);
        --deep-orange-glow: rgba(255, 106, 0, 0.78);
        --verified-green: #2aa3ff;
      }
      .home-page {
        --ink: #0d1320;
        --surface: #151d2e;
        --surface-2: #1e2840;
        --surface-3: #283450;
        --line: rgba(255, 255, 255, 0.09);
        --line-strong: rgba(255, 255, 255, 0.16);
        --text: #f3f5f9;
        --text-dim: #9aa6ba;
        --amber: #ffb938;
        --amber-strong: #ffc766;
        --amber-ink: #1b1303;
        --amber-soft: rgba(255, 185, 56, 0.15);
        --verified: #2aa3ff;
        --ok: #3ddc97;
        --bad: #ff5c70;
        --font-display: "Bricolage Grotesque", "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        --font-body: "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        --top-h: 60px;
        --top-offset: calc(var(--top-h) + env(safe-area-inset-top, 0px));
        --nav-h: calc(64px + env(safe-area-inset-bottom, 0px));
        --reel-h: calc(100svh - var(--nav-h));
        --r-sheet: 28px;
        --r-card: 16px;
        --r-field: 14px;
      }
      @supports (height: 100dvh) {
        .home-page { --reel-h: calc(100dvh - var(--nav-h)); }
      }
      @media (min-width: 700px) {
        .home-page { --top-h: 64px; }
      }

      * { box-sizing: border-box; }
      html, body, #root { min-height: 100%; margin: 0; background: var(--page-bg); }
      html:has(.home-page.is-tv-mode) { scroll-snap-type: y proximity; }
      body { overflow-x: hidden; font-family: "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
      button, input, textarea, select { font: inherit; }
      button { -webkit-tap-highlight-color: transparent; }

      .home-page {
        width: 100%;
        min-height: 100svh;
        padding-bottom: var(--nav-h);
        overflow-x: hidden;
        overflow-x: clip;
        color: var(--text);
        font-family: var(--font-body);
        background: var(--ink);
      }
      .home-page :focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }

      /* ------------------------------ TOP BAR ------------------------------ */
      .feedx-topbar {
        position: fixed;
        top: 0; left: 0; right: 0;
        z-index: 1000;
        padding-top: env(safe-area-inset-top, 0px);
        background: rgba(13, 19, 32, 0.96);
        border-bottom: 1px solid var(--line);
      }
      .feedx-topbar.is-tv-mode {
        background: linear-gradient(180deg, rgba(13, 19, 32, 0.78) 0%, rgba(13, 19, 32, 0.34) 62%, transparent 100%);
        border-bottom-color: transparent;
      }
      .feedx-topbar-inner {
        width: min(100%, 900px);
        height: var(--top-h);
        margin: 0 auto;
        padding: 0 8px 0 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .gwamo-brand { min-width: 0; display: flex; align-items: baseline; gap: 10px; }
      .feedx-logo {
        margin: 0;
        display: inline-flex;
        align-items: baseline;
        gap: 3px;
        color: var(--text);
        font-family: var(--font-display);
        font-size: 28px;
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.03em;
      }
      .feedx-logo::after {
        content: "";
        width: 7px; height: 7px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--amber);
        transform: translateY(-1px);
      }
      .gwamo-tagline { display: none; color: var(--text-dim); font-size: 13px; font-weight: 500; white-space: nowrap; }
      @media (min-width: 700px) { .gwamo-tagline { display: block; } }

      .topbar-actions { position: relative; display: flex; align-items: center; gap: 2px; flex-shrink: 0; }
      .topbar-icon-button, .menu-button {
        position: relative;
        width: 44px; height: 44px;
        display: grid; place-items: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        color: var(--text);
        background: transparent;
        cursor: pointer;
        transition: background 160ms ease;
      }
      .topbar-icon-button:hover, .menu-button:hover { background: rgba(255, 255, 255, 0.08); }
      .feedx-topbar.is-tv-mode .topbar-icon-button svg,
      .feedx-topbar.is-tv-mode .menu-button svg { filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.7)); }
      .inbox-icon-wrap { position: relative; display: inline-flex; }
      .inbox-unread-badge {
        position: absolute; top: -6px; right: -8px;
        min-width: 18px; height: 18px;
        padding: 0 5px;
        display: flex; align-items: center; justify-content: center;
        border-radius: 999px;
        color: var(--amber-ink);
        background: var(--amber);
        box-shadow: 0 0 0 2px var(--ink);
        font-size: 10.5px; font-weight: 800; line-height: 1;
      }
      .login-pill {
        min-height: 36px;
        display: inline-flex; align-items: center; gap: 6px;
        margin-right: 2px;
        padding: 0 14px;
        border: 1px solid var(--amber);
        border-radius: 999px;
        color: var(--amber);
        background: transparent;
        font-size: 13px; font-weight: 700;
        cursor: pointer;
        transition: background 160ms ease, color 160ms ease;
      }
      .login-pill:hover { color: var(--amber-ink); background: var(--amber); }
      .account-avatar-button {
        --ring: var(--amber);
        width: 38px; height: 38px; flex: 0 0 38px;
        margin: 0 4px;
        padding: 0;
        overflow: visible;
        border: 0;
        border-radius: 50%;
        background: var(--surface-2);
        box-shadow: 0 0 0 2px var(--ring);
        cursor: pointer;
      }
      .account-avatar-button.status-verified { --ring: var(--verified); }
      .account-avatar-button.status-rejected { --ring: var(--muted); }
      .account-avatar-button img { width: 100%; height: 100%; display: block; object-fit: cover; border-radius: 50%; }

      .dropdown-backdrop { position: fixed; inset: 0; z-index: 999; }
      .dropdown-menu {
        position: absolute; top: calc(100% + 6px); right: 6px;
        z-index: 1001;
        min-width: 236px;
        padding: 6px;
        border: 1px solid var(--line-strong);
        border-radius: var(--r-card);
        background: var(--surface);
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.5);
      }
      .account-dropdown-header { display: flex; flex-direction: column; gap: 6px; margin-bottom: 4px; padding: 10px 12px 12px; border-bottom: 1px solid var(--line); }
      .account-dropdown-name { overflow: hidden; color: var(--text); font-family: var(--font-display); font-size: 16px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
      .dropdown-divider { height: 1px; margin: 5px 6px; background: var(--line); }
      .dropdown-item {
        width: 100%;
        display: flex; align-items: center; gap: 12px;
        padding: 11px 12px;
        border: 0;
        border-radius: 10px;
        color: var(--text);
        background: transparent;
        font-size: 14.5px; font-weight: 500; text-align: left;
        cursor: pointer;
        transition: background 140ms ease;
      }
      .dropdown-item svg { flex-shrink: 0; color: var(--text-dim); }
      .dropdown-item:hover { background: var(--surface-2); }
      .dropdown-item-count { margin-left: auto; min-width: 22px; padding: 2px 7px; border-radius: 999px; color: var(--amber-ink); background: var(--amber); font-size: 11.5px; font-weight: 800; text-align: center; }
      .dropdown-item-danger, .dropdown-item-danger svg { color: #ff8e9c; }

      .verification-tag { display: inline-flex; align-items: center; gap: 6px; width: fit-content; padding: 4px 10px; border-radius: 999px; background: rgba(255, 255, 255, 0.07); font-size: 12px; font-weight: 700; }
      .verification-tag.status-verified { color: #62bdff; }
      .verification-tag.status-pending { color: var(--amber); }
      .verification-tag.status-rejected { color: var(--text-dim); }
      .verified-badge { flex-shrink: 0; }
      .verified-badge.verified { color: var(--verified); }
      .verified-badge.pending { color: var(--amber); }
      .verified-badge.rejected { color: var(--muted); }

      /* ---------------------------- BOTTOM NAV ----------------------------- */
      .bottom-nav {
        position: fixed;
        left: 0; right: 0; bottom: 0;
        z-index: 950;
        padding-bottom: env(safe-area-inset-bottom, 0px);
        background: rgba(13, 19, 32, 0.98);
        border-top: 1px solid var(--line);
      }
      .bottom-nav-scroll {
        width: min(100%, 520px);
        height: 64px;
        margin: 0 auto;
        padding: 0 6px;
        display: grid;
        grid-template-columns: 1fr 1fr 78px 1fr 1fr;
        align-items: center;
      }
      .bottom-nav-item {
        height: 100%;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
        padding: 0;
        border: 0;
        color: var(--text-dim);
        background: transparent;
        font-size: 11.5px; font-weight: 600; line-height: 1;
        cursor: pointer;
        transition: color 160ms ease;
      }
      .bottom-nav-icon { width: 56px; height: 30px; display: grid; place-items: center; border-radius: 15px; transition: background 180ms ease, color 180ms ease; }
      .bottom-nav-item:hover { color: var(--text); }
      .bottom-nav-item.is-active { color: var(--text); font-weight: 700; }
      .bottom-nav-item.is-active .bottom-nav-icon { color: var(--amber); background: var(--amber-soft); }
      .bottom-nav-plus-wrap { display: grid; place-items: center; }
      .bottom-nav-plus {
        width: 56px; height: 56px;
        margin-top: -20px;
        display: grid; place-items: center;
        padding: 0;
        border: 4px solid var(--ink);
        border-radius: 22px;
        color: var(--amber-ink);
        background: var(--amber);
        box-shadow: 0 6px 18px rgba(255, 185, 56, 0.28);
        cursor: pointer;
        transition: transform 160ms ease, background 160ms ease;
      }
      .bottom-nav-plus:hover { background: var(--amber-strong); }
      .bottom-nav-plus:active { transform: scale(0.94); }

      /* ------------------------------- FEED -------------------------------- */
      .home-feed { width: min(100%, 520px); margin: 0 auto; padding: 0; }
      .service-reel-card {
        position: relative;
        isolation: isolate;
        width: 100%;
        height: var(--reel-h);
        min-height: 520px;
        margin: 0;
        overflow: hidden;
        background: var(--ink);
        scroll-snap-align: start;
        content-visibility: auto;
        contain-intrinsic-size: 360px 720px;
      }
      .service-reel-card .media-card,
      .service-reel-card .media-viewport,
      .service-reel-card .media-layer { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; border-radius: 0; }
      .media-layer { display: grid; place-items: center; overflow: hidden; background: #000; }
      .home-media { width: 100%; height: 100%; display: block; border: 0; object-position: center; background: #000; }
      .service-reel-card img.home-media, .service-reel-card video.home-media { position: absolute; inset: 0; z-index: 1; object-fit: cover; }
      .media-layer > iframe.home-media { position: absolute; inset: 0; width: 100%; height: 100%; min-width: 100%; min-height: 100%; }
      .embed-placeholder { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; color: var(--text); background: var(--surface); text-align: center; }
      .embed-placeholder-icon { font-size: 44px; }

      .service-card-gradient {
        position: absolute; inset: 0; z-index: 20;
        pointer-events: none;
        background: linear-gradient(to bottom, rgba(13, 19, 32, 0.55) 0%, transparent 20%, transparent 46%, rgba(13, 19, 32, 0.6) 74%, rgba(13, 19, 32, 0.97) 100%);
      }

      .post-info-block { position: absolute; z-index: 40; left: 14px; right: 76px; bottom: 80px; max-height: min(34svh, 260px); }
      .post-provider-row { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
      .post-provider-copy { min-width: 0; flex: 1; padding-top: 1px; }
      .service-avatar-badge {
        --ring: var(--amber);
        position: relative;
        width: 46px; height: 46px; flex: 0 0 46px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--surface-2);
        box-shadow: 0 0 0 2px var(--ring), 0 0 0 4px rgba(13, 19, 32, 0.55);
        cursor: pointer;
      }
      .service-avatar-badge.status-verified { --ring: var(--verified); }
      .service-avatar-badge.status-rejected { --ring: var(--muted); }
      .service-avatar-badge img { width: 100%; height: 100%; display: block; object-fit: cover; border-radius: 50%; }
      .creator-name {
        max-width: 100%; min-width: 0;
        display: inline-flex; align-items: center; gap: 6px;
        margin: 0; padding: 0;
        border: 0;
        color: #fff;
        background: transparent;
        font-size: 15px; font-weight: 700; line-height: 1.25; text-align: left;
        text-shadow: 0 1px 6px rgba(0, 0, 0, 0.85);
        cursor: pointer;
      }
      .creator-name > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .verified-check-badge { width: 17px; height: 17px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 50%; color: #fff; background: var(--verified); }
      .service-name {
        margin: 4px 0 0;
        color: #fff;
        font-family: var(--font-display);
        font-size: 21px; font-weight: 700; line-height: 1.14; letter-spacing: -0.015em;
        text-shadow: 0 1px 8px rgba(0, 0, 0, 0.7);
        display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
      }
      .post-tagline-wrap { margin-top: 6px; }
      .post-tagline {
        margin: 0;
        color: rgba(255, 255, 255, 0.92);
        font-size: 13.5px; line-height: 1.42;
        text-shadow: 0 1px 5px rgba(0, 0, 0, 0.9);
        white-space: pre-line; overflow-wrap: anywhere;
        display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden;
      }
      .post-tagline.is-expanded { display: block; max-height: min(22svh, 170px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.4) transparent; }
      .tagline-toggle-button { display: inline; margin: 0; padding: 0; border: 0; color: var(--amber); background: none; font-size: inherit; font-weight: 700; cursor: pointer; text-shadow: 0 1px 5px rgba(0, 0, 0, 0.9); }
      .description-link { color: var(--amber-strong); font-weight: 700; text-decoration: underline; text-decoration-color: rgba(255, 199, 102, 0.5); text-underline-offset: 2px; }
      .description-link:hover { text-decoration-color: var(--amber-strong); }
      .post-price { margin-top: 3px; color: var(--ok); font-size: 13px; font-weight: 700; text-shadow: 0 1px 5px rgba(0, 0, 0, 0.9); }
      .post-price-unit { color: rgba(61, 220, 151, 0.8); font-weight: 600; }

      .trade-skills-blocks { display: flex; flex-direction: column; gap: 6px; margin-top: 7px; }
      .trade-skill-block { display: flex; flex-direction: column; gap: 1px; }
      .trade-skill-label { color: var(--amber); font-size: 11.5px; font-weight: 700; text-shadow: 0 1px 5px rgba(0, 0, 0, 0.9); }
      .trade-skill-value { color: #fff; font-size: 13.5px; font-weight: 500; line-height: 1.35; overflow-wrap: anywhere; text-shadow: 0 1px 5px rgba(0, 0, 0, 0.9); }
      .trade-skills-fields { display: flex; flex-direction: column; gap: 12px; }
      .trade-skills-fields .form-field { display: flex; flex-direction: column; }

      .service-social-rail { position: absolute; z-index: 42; right: 12px; bottom: 92px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
      .rail-action { width: 48px; min-height: 48px; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 0; border: 0; color: #fff; background: transparent; font-size: 12px; font-weight: 700; cursor: pointer; text-shadow: 0 1px 5px rgba(0, 0, 0, 0.9); }
      .rail-action:disabled { opacity: 0.75; cursor: wait; }
      .gold-star { color: var(--amber); fill: var(--amber); stroke: var(--amber-strong); filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.55)); transition: transform 180ms ease; }
      .star-action.is-active .gold-star { transform: scale(1.1); }
      .star-action.is-active:disabled { opacity: 1; cursor: default; }
      .star-action > span { color: #fff; font-size: 12px; font-weight: 700; line-height: 1; }

      .contact-me-cta {
        position: absolute; z-index: 44;
        left: 14px; right: 14px; bottom: 14px;
        height: 48px;
        display: flex; align-items: center; justify-content: center; gap: 9px;
        padding: 0 20px;
        border: 0;
        border-radius: var(--r-field);
        color: var(--amber-ink);
        background: var(--amber);
        font-size: 16px; font-weight: 700;
        cursor: pointer;
        transition: background 160ms ease, transform 160ms ease;
      }
      .contact-me-cta:hover { background: var(--amber-strong); }
      .contact-me-cta:active { transform: scale(0.985); }
      .contact-me-cta:has(~ .call-me-button) { right: 72px; }
      .call-me-button {
        position: absolute; z-index: 44;
        right: 14px; bottom: 14px;
        width: 48px; height: 48px;
        display: flex; align-items: center; justify-content: center;
        border: 1px solid var(--line-strong);
        border-radius: var(--r-field);
        color: #fff;
        background: rgba(21, 29, 46, 0.78);
        cursor: pointer;
        transition: background 160ms ease;
      }
      .call-me-button:hover { background: var(--surface-3); }

      .load-more-wrap { display: flex; justify-content: center; padding: 18px 0 28px; }
      .load-more-button { min-height: 46px; padding: 0 22px; border: 1px solid var(--line-strong); border-radius: 999px; color: var(--text); background: var(--surface); font-size: 14px; font-weight: 700; cursor: pointer; }
      .load-more-button:hover { background: var(--surface-2); }
      .load-more-button:disabled { opacity: 0.6; cursor: wait; }

      .loading-state, .empty-state, .coming-soon-panel {
        min-height: 70dvh;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
        padding: calc(var(--top-offset) + 24px) 28px 40px;
        color: var(--text-dim);
        text-align: center;
      }
      .empty-state p, .coming-soon-panel p { max-width: 320px; margin: 0 0 10px; font-size: 15px; line-height: 1.5; }
      .coming-soon-panel h2 { margin: 0; color: var(--text); font-family: var(--font-display); font-size: 24px; }
      .empty-button { min-height: 48px; padding: 0 22px; border: 0; border-radius: var(--r-field); color: var(--amber-ink); background: var(--amber); font-size: 15px; font-weight: 700; cursor: pointer; }
      .empty-button:hover { background: var(--amber-strong); }
      .skeleton-card { pointer-events: none; background: var(--surface); }
      .skeleton-shimmer { position: absolute; inset: 0; background: linear-gradient(100deg, rgba(255, 255, 255, 0.02) 30%, rgba(255, 255, 255, 0.08) 50%, rgba(255, 255, 255, 0.02) 70%); background-size: 200% 100%; animation: gwamoSkeletonShimmer 1.6s ease-in-out infinite; }
      @keyframes gwamoSkeletonShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

      .gwamo-toast {
        position: fixed; left: 50%; top: calc(var(--top-offset) + 8px);
        z-index: 10500;
        max-width: min(88vw, 380px);
        padding: 11px 18px;
        border: 1px solid var(--line-strong);
        border-radius: 999px;
        color: var(--text);
        background: var(--surface-2);
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.5);
        font-size: 14px; font-weight: 600; text-align: center;
        transform: translateX(-50%);
        animation: gwamoToastIn 220ms ease-out;
      }
      @keyframes gwamoToastIn { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }

      /* ------------------------ SHEETS, MODALS, FORMS ----------------------- */
      .modal-overlay { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: flex-end; justify-content: center; padding: 0; background: rgba(6, 9, 16, 0.76); }
      .auth-modal-overlay { align-items: center; padding: 16px; }
      .modal-card {
        position: relative;
        width: 100%; max-width: 520px; max-height: 92dvh;
        overflow-y: auto; overscroll-behavior: contain;
        padding: 0 20px calc(24px + env(safe-area-inset-bottom, 0px));
        border: 1px solid var(--line);
        border-bottom: 0;
        border-radius: var(--r-sheet) var(--r-sheet) 0 0;
        color: var(--text);
        background: var(--surface);
        box-shadow: 0 -20px 60px rgba(0, 0, 0, 0.5);
      }
      .modal-card::before { content: ""; display: block; width: 40px; height: 4px; margin: 8px auto 0; border-radius: 2px; background: var(--line-strong); }
      .auth-modal-card { max-width: 420px; padding-bottom: 24px; border-bottom: 1px solid var(--line); border-radius: var(--r-sheet); }
      .auth-modal-card::before { display: none; }
      .modal-header { position: sticky; top: 0; z-index: 4; display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 -20px 14px; padding: 14px 20px 12px; background: var(--surface); }
      .modal-header h2 { margin: 0; font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
      .modal-header-note { margin: 4px 0 0; color: var(--text-dim); font-size: 12px; line-height: 1.4; }
      .modal-close { width: 38px; height: 38px; flex-shrink: 0; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: var(--text); background: var(--surface-2); cursor: pointer; }
      .modal-close:hover { background: var(--surface-3); }

      .form-section { margin-bottom: 18px; }
      .form-section-last { margin-bottom: 0; }
      .section-heading { margin-bottom: 10px; color: var(--text); font-family: var(--font-display); font-size: 16px; font-weight: 700; }
      .modal-card label { display: block; margin: 0 0 7px; color: var(--text-dim); font-size: 13px; font-weight: 600; }
      .modal-card input, .modal-card textarea, .modal-card select {
        width: 100%; min-height: 50px;
        margin: 0 0 6px;
        padding: 13px 15px;
        border: 1px solid var(--line);
        border-radius: var(--r-field);
        outline: none;
        color: var(--text);
        background: var(--surface-2);
        font-size: 15px;
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .modal-card select { appearance: none; background-image: linear-gradient(45deg, transparent 50%, var(--text-dim) 50%), linear-gradient(135deg, var(--text-dim) 50%, transparent 50%); background-position: calc(100% - 20px) 22px, calc(100% - 14px) 22px; background-size: 6px 6px, 6px 6px; background-repeat: no-repeat; }
      .modal-card select option { color: #fff; background: var(--surface); }
      .modal-card textarea { min-height: 120px; line-height: 1.55; resize: vertical; }
      .modal-card input::placeholder, .modal-card textarea::placeholder { color: rgba(154, 166, 186, 0.7); opacity: 1; }
      .modal-card input:focus, .modal-card textarea:focus, .modal-card select:focus { border-color: var(--amber); box-shadow: 0 0 0 3px var(--amber-soft); }
      .field-help { margin: 0 0 16px; color: var(--text-dim); font-size: 12.5px; line-height: 1.5; }
      .two-field-row { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 10px; }

      .post-type-section { padding-bottom: 6px; }
      .post-type-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .post-type-choice {
        min-height: 88px;
        display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 3px;
        padding: 12px 14px;
        border: 1.5px solid var(--line);
        border-radius: var(--r-card);
        color: var(--text);
        background: var(--surface-2);
        text-align: left;
        cursor: pointer;
        transition: border-color 150ms ease, background 150ms ease;
      }
      .post-type-choice:hover { border-color: var(--line-strong); }
      .post-type-choice.is-selected { border-color: var(--amber); background: var(--amber-soft); }
      .post-type-icon { font-size: 20px; line-height: 1; }
      .post-type-choice strong { font-size: 14px; }
      .post-type-choice small { color: var(--text-dim); font-size: 11.5px; line-height: 1.35; }
      .choice-pill-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 16px; }
      .choice-pill { min-height: 40px; padding: 0 14px; border: 1.5px solid var(--line); border-radius: 999px; color: var(--text-dim); background: transparent; font-size: 13px; font-weight: 600; cursor: pointer; }
      .choice-pill.is-selected { color: var(--amber-ink); border-color: var(--amber); background: var(--amber); }

      .file-picker { min-height: 52px; display: flex !important; align-items: center; gap: 8px; padding: 12px 14px; border: 1.5px dashed var(--line-strong); border-radius: var(--r-field); color: var(--text); background: transparent; font-size: 14px; font-weight: 600; cursor: pointer; }
      .file-picker:hover { border-color: var(--amber); }
      .file-picker input { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; }
      .profile-photo-row { display: flex; align-items: center; gap: 14px; margin-bottom: 10px; }
      .profile-photo-preview { width: 68px; height: 68px; flex: 0 0 68px; display: grid; place-items: center; overflow: hidden; border-radius: 50%; color: var(--text-dim); background: var(--surface-2); }
      .profile-photo-preview img { width: 100%; height: 100%; object-fit: cover; }
      .profile-photo-actions { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 8px; }
      .profile-photo-picker { min-height: 44px; justify-content: center; }
      .profile-photo-remove { min-height: 40px; margin-top: 0; font-size: 13px; }
      .preview-wrap { margin: 10px 0 14px; }
      .media-preview { width: 100%; max-height: 220px; display: block; object-fit: contain; border: 1px solid var(--line); border-radius: var(--r-card); background: #000; }
      .logo-preview { width: 60px; height: 60px; display: block; object-fit: cover; border-radius: 50%; }

      .save-button, .cancel-button, .switch-mode-button, .danger-button { width: 100%; min-height: 52px; padding: 12px 16px; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: var(--r-field); font-size: 15.5px; font-weight: 700; cursor: pointer; transition: background 150ms ease, border-color 150ms ease; }
      .save-button { border: 0; color: var(--amber-ink); background: var(--amber); }
      .save-button:hover:not(:disabled) { background: var(--amber-strong); }
      .save-button:disabled { opacity: 0.6; cursor: wait; }
      .cancel-button { margin-top: 10px; border: 1px solid var(--line-strong); color: var(--text); background: transparent; }
      .cancel-button:hover { background: var(--surface-2); }
      .switch-mode-button { min-height: 44px; margin-top: 8px; border: 0; color: var(--amber); background: transparent; font-size: 14.5px; font-weight: 600; }
      .forgot-pin-button { width: 100%; min-height: 42px; margin-top: 6px; padding: 8px 12px; border: 0; color: var(--amber); background: transparent; font-size: 13.5px; font-weight: 600; cursor: pointer; }
      .forgot-pin-button:disabled { opacity: 0.55; cursor: wait; }
      .danger-button { min-height: 48px; margin-top: 6px; border: 1px solid rgba(255, 92, 112, 0.4); color: #ff8e9c; background: rgba(255, 92, 112, 0.08); font-size: 14.5px; }
      .danger-button:hover { background: rgba(255, 92, 112, 0.16); }
      .profile-danger-zone { margin-top: 24px; padding: 16px; border: 1px solid rgba(255, 92, 112, 0.28); border-radius: var(--r-card); background: rgba(255, 92, 112, 0.05); }
      .auth-error { margin: -2px 0 12px; color: #ff8e9c; font-size: 13px; font-weight: 600; }
      .auth-success-message { margin-bottom: 14px; padding: 11px 14px; border-radius: var(--r-field); color: #0a5c3c; background: #d9f7e8; font-size: 14px; font-weight: 600; text-align: center; }
      .auth-helper-text { display: block; margin-top: 8px; color: var(--text-dim); font-size: 12px; line-height: 1.45; }
      .account-status-row { margin-bottom: 16px; }
      .account-status-row .field-help { margin-top: 8px; margin-bottom: 0; }
      .pin-reset-card { max-width: 440px; }
      .pin-reset-intro { margin: 0 0 16px; color: var(--text-dim); font-size: 14px; line-height: 1.55; }
      .pin-verification-panel { display: flex; flex-direction: column; align-items: center; gap: 6px; margin: 4px 0 16px; padding: 20px; border: 1px solid var(--amber); border-radius: var(--r-card); background: var(--amber-soft); }
      .pin-verification-panel span { color: var(--text-dim); font-size: 13px; font-weight: 600; }
      .pin-verification-panel strong { color: var(--amber-strong); font-family: var(--font-display); font-size: clamp(32px, 10vw, 44px); font-variant-numeric: tabular-nums; letter-spacing: 0.14em; }

      .upload-progress-wrap { margin: 16px 0 10px; }
      .upload-progress-text { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; color: var(--text); font-size: 13px; font-weight: 600; }
      .upload-progress-track { width: 100%; height: 8px; overflow: hidden; border-radius: 999px; background: var(--surface-3); }
      .upload-progress-track span { display: block; height: 100%; border-radius: inherit; background: var(--amber); transition: width 180ms ease; }

      .mysheet-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 36px 10px; color: var(--text-dim); text-align: center; }
      .mysheet-empty p { margin: 0; line-height: 1.5; }
      .mytime-icon { color: var(--amber); }
      .myservices-list, .myinbox-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
      .myservice-row, .myinbox-row { display: flex; align-items: center; gap: 12px; padding: 11px; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-2); }
      .myservice-thumb { width: 54px; height: 54px; flex: 0 0 54px; object-fit: cover; border-radius: 12px; background: #000; }
      .myservice-info { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
      .myservice-info strong { display: flex; align-items: center; gap: 6px; overflow: hidden; font-size: 14.5px; text-overflow: ellipsis; white-space: nowrap; }
      .myservice-info span { overflow: hidden; color: var(--text-dim); font-size: 12.5px; text-overflow: ellipsis; white-space: nowrap; }
      .myservice-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .myservice-actions button { width: 38px; height: 38px; display: grid; place-items: center; border: 0; border-radius: 10px; color: var(--text); background: var(--surface-3); cursor: pointer; }
      .myservice-actions .myservice-delete { color: #ff8e9c; background: rgba(255, 92, 112, 0.12); }
      .myinbox-search-wrap { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; padding: 0 14px; border: 1px solid var(--line); border-radius: var(--r-field); color: var(--text-dim); background: var(--surface-2); }
      .modal-card .myinbox-search { flex: 1; min-height: 46px; margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; font-size: 15px; }
      .myinbox-row { position: relative; width: 100%; color: var(--text); text-align: left; cursor: pointer; transition: background 140ms ease; }
      .myinbox-row:hover { background: var(--surface-3); }
      .myinbox-row.has-unread { border-color: rgba(255, 185, 56, 0.5); background: var(--amber-soft); }
      .myinbox-avatar { width: 44px; height: 44px; flex: 0 0 44px; display: block; overflow: hidden; border-radius: 50%; background: var(--surface-3); }
      .myinbox-avatar img { width: 100%; height: 100%; object-fit: cover; }
      .myinbox-main { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; }
      .myinbox-name-row { display: flex; align-items: center; gap: 5px; }
      .myinbox-name-row strong { min-width: 0; overflow: hidden; font-size: 14.5px; text-overflow: ellipsis; white-space: nowrap; }
      .myinbox-verified { width: 14px; height: 14px; flex-shrink: 0; }
      .myinbox-time { margin-left: auto; flex-shrink: 0; color: var(--text-dim); font-size: 11px; font-weight: 600; }
      .myinbox-main small { overflow: hidden; color: var(--text-dim); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
      .myinbox-preview { color: rgba(243, 245, 249, 0.78) !important; }
      .myinbox-row.has-unread .myinbox-preview { color: #fff !important; font-weight: 600; }
      .myinbox-unread-badge { min-width: 22px; height: 22px; padding: 0 6px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 999px; color: var(--amber-ink); background: var(--amber); font-size: 12px; font-weight: 800; }

      .info-modal-content { text-align: left; }
      .info-modal-lead { margin: 2px 0 10px; color: var(--text); font-family: var(--font-display); font-size: 22px; font-weight: 700; line-height: 1.2; letter-spacing: -0.02em; }
      .info-modal-body { margin: 0 0 16px; color: var(--text-dim); font-size: 15px; line-height: 1.65; }
      .info-modal-sections { display: grid; gap: 10px; margin: 4px 0 20px; }
      .info-modal-section { padding: 14px 16px; border-radius: var(--r-card); background: var(--surface-2); }
      .info-modal-section h3 { margin: 0 0 5px; color: var(--text); font-size: 15px; font-weight: 700; line-height: 1.3; }
      .info-modal-section p { margin: 0; color: var(--text-dim); font-size: 14px; line-height: 1.55; }

      .profile-sheet-card { max-width: 460px; }
      .profile-sheet-top { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
      .provider-sheet-avatar { --ring: var(--amber); width: 76px; height: 76px; flex: 0 0 76px; border-radius: 50%; box-shadow: 0 0 0 3px var(--ring), 0 0 0 6px var(--surface); }
      .provider-sheet-avatar.status-verified { --ring: var(--verified); }
      .provider-sheet-avatar.status-rejected { --ring: var(--muted); }
      .provider-sheet-avatar img { width: 100%; height: 100%; display: block; object-fit: cover; border-radius: 50%; }
      .profile-sheet-identity { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
      .profile-sheet-identity h3 { margin: 0; overflow: hidden; font-family: var(--font-display); font-size: 21px; text-overflow: ellipsis; white-space: nowrap; }
      .profile-sheet-headline { margin: 0 0 8px; color: var(--text); font-size: 17px; font-weight: 700; }
      .profile-sheet-description { margin: 0 0 10px; color: var(--text-dim); font-size: 14.5px; line-height: 1.6; white-space: pre-wrap; }
      .profile-sheet-meta { margin: 0 0 18px; color: var(--text-dim); font-size: 12.5px; }
      .profile-sheet-actions { display: flex; flex-direction: column; gap: 10px; }
      .profile-sheet-actions .save-button, .profile-sheet-actions .cancel-button { margin-top: 0; }

      /* ----------------------------- PRIVATE CHAT ---------------------------- */
      .chat-modal-overlay { position: fixed; inset: 0; z-index: 9998; display: flex; align-items: flex-end; justify-content: center; background: rgba(6, 9, 16, 0.76); }
      .chat-modal { width: 100%; max-width: 500px; height: 88vh; height: 88dvh; max-height: 740px; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--line); border-bottom: 0; border-radius: var(--r-sheet) var(--r-sheet) 0 0; color: var(--text); background: var(--surface); box-shadow: 0 -20px 60px rgba(0, 0, 0, 0.5); }
      .chat-header { flex-shrink: 0; display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--line); background: var(--surface); }
      .chat-back { width: 38px; height: 38px; display: grid; place-items: center; border: 0; border-radius: 50%; color: var(--text); background: var(--surface-2); cursor: pointer; }
      .chat-header-avatar { width: 42px; height: 42px; flex: 0 0 42px; border-radius: 50%; object-fit: cover; background: var(--surface-2); }
      .chat-header div { min-width: 0; display: flex; flex-direction: column; }
      .chat-header-copy { flex: 1; }
      .chat-header-name { display: flex; align-items: center; gap: 5px; overflow: hidden; font-size: 16px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
      .chat-header-verified { width: 15px; height: 15px; flex-shrink: 0; }
      .chat-header small { color: var(--text-dim); font-size: 12.5px; }
      .chat-header .chat-privacy-note { margin-top: 3px; color: var(--text-dim); font-size: 10.5px; line-height: 1.3; white-space: normal; }
      .chat-messages { flex: 1; min-height: 0; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 6px; background: var(--ink); }
      .chat-date-separator { display: flex; justify-content: center; margin: 8px 0; }
      .chat-date-separator span { padding: 4px 12px; border-radius: 999px; color: var(--text-dim); background: var(--surface); font-size: 11.5px; font-weight: 600; }
      .chat-loading, .chat-empty { padding: 40px 0; color: var(--text-dim); text-align: center; }
      .chat-welcome { min-height: 100%; display: grid; place-items: center; align-content: center; gap: 8px; padding: 28px 18px; color: var(--text-dim); text-align: center; }
      .chat-welcome img { width: 68px; height: 68px; object-fit: cover; border-radius: 50%; box-shadow: 0 0 0 3px var(--amber); }
      .chat-welcome strong { color: var(--text); font-family: var(--font-display); font-size: 18px; }
      .chat-welcome p { max-width: 320px; margin: 0; font-size: 13.5px; line-height: 1.5; }
      .chat-message { max-width: 80%; padding: 9px 13px; border-radius: 18px; }
      .chat-message.sent { align-self: flex-end; border-bottom-right-radius: 5px; color: var(--amber-ink); background: var(--amber); }
      .chat-message.received { align-self: flex-start; border-bottom-left-radius: 5px; color: var(--text); background: var(--surface-2); }
      .chat-message.is-pending { opacity: 0.62; }
      .chat-message.is-failed { outline: 1.5px solid var(--bad); }
      .chat-message p { margin: 0; font-size: 15px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; }
      .chat-message img, .chat-message video { max-width: 100%; margin-bottom: 6px; border-radius: 12px; }
      .chat-image-attachment { cursor: zoom-in; }
      .chat-message audio { width: 100%; margin-bottom: 6px; }
      .chat-document-link { display: flex; align-items: center; gap: 9px; max-width: 100%; padding: 10px 12px; border-radius: 12px; color: inherit; background: rgba(255, 255, 255, 0.08); text-decoration: none; }
      .chat-message.sent .chat-document-link { background: rgba(27, 19, 3, 0.12); }
      .chat-document-link span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .chat-message time { display: flex; align-items: center; justify-content: flex-end; gap: 4px; margin-top: 3px; font-size: 10.5px; opacity: 0.65; }
      .chat-read-status { display: inline-flex; align-items: center; opacity: 0.8; }
      .chat-read-status.is-read { color: #7ee0ff; opacity: 1; }
      .chat-message.sent .chat-read-status.is-read { color: #0a4e8a; }
      .chat-new-messages-button { align-self: center; margin: 4px 0 8px; padding: 7px 16px; border: 0; border-radius: 999px; color: var(--amber-ink); background: var(--amber); font-size: 12.5px; font-weight: 700; cursor: pointer; animation: gwamoFadeIn 220ms ease-out; }
      @keyframes gwamoFadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      .chat-retry-banner { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 16px; color: #ff8e9c; background: rgba(255, 92, 112, 0.12); font-size: 13px; font-weight: 600; }
      .chat-retry-banner button { border: 0; color: #ff8e9c; background: none; font-size: 13px; font-weight: 700; text-decoration: underline; cursor: pointer; }
      .chat-composer { flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid var(--line); background: var(--surface); }
      .chat-composer input { flex: 1; min-width: 0; padding: 11px 16px; border: 1px solid var(--line); border-radius: 999px; outline: none; color: var(--text); background: var(--surface-2); font-size: 15px; }
      .chat-composer input:focus { border-color: var(--amber); }
      .chat-send { width: 42px; height: 42px; flex-shrink: 0; display: grid; place-items: center; border: 0; border-radius: 50%; color: var(--amber-ink); background: var(--amber); cursor: pointer; }
      .chat-send:disabled { opacity: 0.45; cursor: not-allowed; }
      .chat-attach-wrap { position: relative; flex-shrink: 0; }
      .chat-attach-button { width: 42px; height: 42px; display: grid; place-items: center; border: 0; border-radius: 50%; color: var(--text); background: var(--surface-2); cursor: pointer; }
      .chat-attach-backdrop { position: fixed; inset: 0; z-index: 9; }
      .chat-attach-menu { position: absolute; bottom: 52px; left: 0; z-index: 10; min-width: 170px; padding: 6px; border: 1px solid var(--line-strong); border-radius: var(--r-card); background: var(--surface-2); box-shadow: 0 16px 34px rgba(0, 0, 0, 0.45); }
      .chat-attach-menu button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 0 12px; border: 0; border-radius: 10px; color: var(--text); background: transparent; font-size: 14.5px; cursor: pointer; }
      .chat-attach-menu button:hover { background: var(--surface-3); }

      .zoom-overlay { position: fixed; inset: 0; z-index: 11000; display: flex; align-items: center; justify-content: center; padding: max(20px, env(safe-area-inset-top)) 20px max(20px, env(safe-area-inset-bottom)); background: rgba(6, 9, 16, 0.92); cursor: zoom-out; animation: zoomOverlayIn 180ms ease-out; }
      .zoom-image-shell { width: min(92vw, 760px); height: min(82vh, 760px); display: grid; place-items: center; overflow: hidden; border-radius: 24px; background: #000; cursor: default; }
      .zoom-image { width: 100%; height: 100%; display: block; object-fit: contain; user-select: none; -webkit-user-drag: none; }
      .zoom-close-button { position: fixed; top: max(16px, env(safe-area-inset-top)); right: 16px; z-index: 11001; width: 46px; height: 46px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: rgba(30, 40, 64, 0.9); cursor: pointer; }
      @keyframes zoomOverlayIn { from { opacity: 0; } to { opacity: 1; } }
      .zoom-reset-button { position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); z-index: 11001; min-height: 42px; padding: 0 18px; border: 0; border-radius: 999px; color: #fff; background: rgba(30, 40, 64, 0.92); font-size: 14px; font-weight: 700; transform: translateX(-50%); cursor: pointer; }

      /* -------------------------- TV MODE (immersive) ------------------------ */
      .home-page.is-tv-mode .home-feed { width: min(100%, 520px); }
      .home-page.is-tv-mode .service-reel-card .media-layer { background: radial-gradient(circle at 50% 42%, rgba(42, 163, 255, 0.12), transparent 62%), var(--surface); }
      .home-page.is-tv-mode .service-reel-card img.home-media,
      .home-page.is-tv-mode .service-reel-card video.home-media { object-fit: cover; object-position: center; background: transparent; }
      .tv-media-backdrop { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
      .tv-media-backdrop img, .tv-media-backdrop video { width: 100%; height: 100%; object-fit: cover; object-position: center; filter: blur(38px) saturate(1.15) brightness(0.58); transform: scale(1.18); }
      .tv-media-backdrop::after { content: ""; position: absolute; inset: 0; background: rgba(13, 19, 32, 0.3); }
      .home-page.is-tv-mode .media-layer > iframe.home-media {
        position: absolute; z-index: 1; top: 50%; left: 50%;
        width: calc(var(--reel-h) * 1.77778); height: var(--reel-h);
        min-width: 100%; min-height: 100%; max-width: none; max-height: none;
        transform: translate(-50%, -50%);
        border: 0; border-radius: 0;
      }
      @media (orientation: landscape) {
        .home-page.is-tv-mode .media-layer > iframe.home-media { width: 100vw; height: 56.25vw; }
      }
      .home-page.is-tv-mode .service-card-gradient { background: linear-gradient(to bottom, rgba(13, 19, 32, 0.5) 0%, transparent 22%, transparent 55%, rgba(13, 19, 32, 0.45) 78%, rgba(13, 19, 32, 0.92) 100%); }
      .home-page.is-tv-mode .post-info-block { left: 14px; right: 14px; bottom: 76px; max-height: min(26svh, 190px); }

      .tv-live-anchor { position: absolute; z-index: 45; top: calc(var(--top-offset) + 4px); left: 14px; display: inline-flex; align-items: center; gap: 8px; min-height: 26px; padding: 0 10px; border-radius: 999px; color: #fff; background: rgba(13, 19, 32, 0.55); font-size: 11px; font-weight: 800; letter-spacing: 0.04em; pointer-events: none; }
      .tv-live-anchor .tv-live-watchers { font-variant-numeric: tabular-nums; font-weight: 700; letter-spacing: 0; }
      .tv-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #ff4560; animation: tvLivePulse 1.4s ease-in-out infinite; }
      @keyframes tvLivePulse { 0%, 100% { opacity: 0.55; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.15); } }

      .tv-conversation-column { position: absolute; z-index: 41; top: calc(var(--top-offset) + 42px); right: 76px; bottom: calc(86px + min(26svh, 190px)); left: 14px; overflow: hidden; pointer-events: none; transition: opacity 140ms ease; }
      .tv-conversation-column.is-hidden { visibility: hidden; opacity: 0; }
      .tv-conversation-column.is-hidden .tv-message-item { animation-play-state: paused; }
      .tv-message-item { position: absolute; left: 0; width: min(88%, 380px); display: grid; grid-template-columns: 32px minmax(0, 1fr); align-items: start; column-gap: 9px; padding: 0; opacity: 0; pointer-events: auto; cursor: pointer; will-change: transform, opacity; animation: tvMessageRise var(--tv-message-duration, 30s) linear var(--tv-message-delay, 0s) infinite both; }
      .tv-message-item.is-paused { animation-play-state: paused; }
      @keyframes tvMessageRise { 0% { opacity: 0; transform: translate3d(0, 18px, 0); } 14% { opacity: 0; transform: translate3d(0, 18px, 0); } 20% { opacity: 1; } 82% { opacity: 1; } 100% { opacity: 0; transform: translate3d(0, -72svh, 0); } }
      .tv-message-avatar { position: relative; width: 32px; height: 32px; margin-top: 3px; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: zoom-in; }
      .tv-message-avatar img { width: 100%; height: 100%; display: block; object-fit: cover; border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, 0.7); }
      .tv-message-flag { position: absolute; right: -4px; bottom: -4px; width: 18px; height: 13px; display: grid; place-items: center; overflow: hidden; border: 0; border-radius: 2px; background: transparent; font-size: 13px; line-height: 1; }
      .tv-message-body { position: relative; min-width: 0; width: fit-content; max-width: 100%; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px; padding: 5px 6px 6px 0; text-align: left; }
      .tv-message-name { order: 1; max-width: 100%; overflow: hidden; color: var(--tv-neon, #ffc766); font-size: 11.5px; font-weight: 800; line-height: 1.15; text-overflow: ellipsis; white-space: nowrap; text-shadow: 0 1px 2px #000, 0 2px 6px #000, 0 0 12px rgba(0, 0, 0, 0.9); }
      .tv-message-text { order: 2; max-width: 100%; color: #fff; font-size: 12.5px; font-weight: 520; line-height: 1.34; overflow-wrap: anywhere; text-shadow: 0 1px 2px #000, 0 2px 6px #000, 0 0 12px rgba(0, 0, 0, 0.9); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
      .tv-message-paused-mark { position: absolute; top: -2px; right: -18px; color: rgba(255, 255, 255, 0.64); font-size: 9px; letter-spacing: -2px; }

      .tv-public-action-dock { position: absolute; z-index: 47; left: 14px; bottom: 14px; display: flex; align-items: center; gap: 8px; pointer-events: auto; }
      .tv-public-conversation-cta, .tv-visibility-toggle, .tv-private-contact-cta, .social-life-call-cta {
        position: relative;
        width: 48px; height: 48px;
        display: grid; place-items: center;
        padding: 0;
        border: 1px solid var(--line-strong);
        border-radius: var(--r-field);
        color: #fff;
        background: rgba(21, 29, 46, 0.78);
        cursor: pointer;
        transition: background 150ms ease;
      }
      .tv-public-conversation-cta { color: var(--amber-ink); border-color: transparent; background: var(--amber); animation: tvPublicCtaBreath 2.8s ease-in-out infinite; }
      .tv-public-conversation-cta:hover { background: var(--amber-strong); }
      .tv-public-conversation-bolt { color: var(--amber-ink); }
      @keyframes tvPublicCtaBreath { 0%, 100% { box-shadow: 0 0 0 0 rgba(255, 185, 56, 0.45); } 50% { box-shadow: 0 0 0 8px rgba(255, 185, 56, 0); } }
      .tv-visibility-toggle { width: 42px; height: 42px; border-radius: 50%; }
      .tv-visibility-toggle:hover, .tv-private-contact-cta:hover, .social-life-call-cta:hover { background: var(--surface-3); }
      .tv-public-conversation-cta.is-social-life { color: var(--amber-ink); background: var(--amber); }
      .tv-view-count { min-width: 42px; height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 0 10px; border-radius: 999px; color: #fff; background: rgba(21, 29, 46, 0.78); font-size: 12px; font-weight: 700; line-height: 1; pointer-events: none; }
      .tv-private-contact-cta { position: absolute; z-index: 44; right: 14px; bottom: 14px; }
      .social-life-call-cta { position: absolute; z-index: 44; right: 14px; bottom: 72px; }

      .tv-typing-presence { position: absolute; left: 0; bottom: 56px; min-width: 82px; max-width: 170px; display: grid; grid-template-columns: 30px minmax(0, 1fr); grid-template-rows: auto auto; align-items: center; column-gap: 7px; padding: 5px 9px 5px 5px; border-radius: 999px; color: #fff; background: rgba(13, 19, 32, 0.6); pointer-events: auto; }
      .tv-typing-avatar { position: relative; grid-row: 1 / 3; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: zoom-in; }
      .tv-typing-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 1px solid rgba(255, 255, 255, 0.68); }
      .tv-typing-avatar span { position: absolute; right: -4px; bottom: -3px; font-size: 10px; }
      .tv-typing-presence strong { min-width: 0; overflow: hidden; font-size: 11px; line-height: 1.1; text-overflow: ellipsis; white-space: nowrap; }
      .tv-typing-dots { display: flex; align-items: center; gap: 3px; height: 10px; }
      .tv-typing-dots i { width: 4px; height: 4px; border-radius: 50%; background: var(--amber); animation: tvTypingDot 1s ease-in-out infinite; }
      .tv-typing-dots i:nth-child(2) { animation-delay: 0.14s; }
      .tv-typing-dots i:nth-child(3) { animation-delay: 0.28s; }
      @keyframes tvTypingDot { 0%, 70%, 100% { opacity: 0.3; transform: translateY(0); } 35% { opacity: 1; transform: translateY(-2px); } }

      .tv-chat-guide { position: absolute; z-index: 48; left: 14px; right: 14px; bottom: 74px; max-width: 520px; padding: 12px; border: 1px solid var(--line-strong); border-radius: var(--r-card); color: #fff; background: rgba(21, 29, 46, 0.96); box-shadow: 0 14px 34px rgba(0, 0, 0, 0.4); }
      .tv-chat-guide-head { display: flex; align-items: center; gap: 9px; }
      .tv-gwamo-orb { width: 32px; height: 32px; flex: 0 0 32px; display: grid; place-items: center; border-radius: 50%; color: var(--amber-ink); background: var(--amber); font-family: var(--font-display); font-size: 14px; font-weight: 800; }
      .tv-chat-guide-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 1px; }
      .tv-chat-guide-copy strong { color: var(--amber); font-size: 11.5px; }
      .tv-chat-guide-copy span { color: #fff; font-size: 13px; font-weight: 600; line-height: 1.3; }
      .tv-guide-close, .tv-guide-symbol-button, .tv-guide-upload-symbol { display: grid; place-items: center; padding: 0; border: 0; color: #fff; background: transparent; cursor: pointer; }
      .tv-guide-close { width: 30px; height: 30px; flex: 0 0 30px; border-radius: 50%; color: var(--text-dim); }
      .tv-guide-reply-row, .tv-guide-message-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
      .tv-guide-input, .tv-country-search { min-width: 0; height: 38px; padding: 0 14px; border: 1px solid var(--line); border-radius: 999px; outline: none; color: #fff; background: var(--surface-2); font-size: 13px; }
      .tv-guide-input { flex: 1; }
      .tv-guide-input::placeholder, .tv-country-search::placeholder { color: rgba(154, 166, 186, 0.8); }
      .tv-guide-input:focus, .tv-country-search:focus { border-color: var(--amber); }
      .tv-guide-symbol-button { width: 38px; height: 38px; flex: 0 0 38px; border-radius: 50%; color: var(--amber-ink); background: var(--amber); }
      .tv-guide-symbol-button:disabled { opacity: 0.45; cursor: wait; }
      .tv-guide-photo-step { min-height: 70px; display: flex; align-items: center; justify-content: center; gap: 12px; padding: 11px 0 2px; }
      .tv-guide-photo-preview { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; border: 1px solid rgba(255, 255, 255, 0.62); }
      .tv-guide-upload-symbol { position: relative; width: 48px; height: 48px; border: 1.5px dashed var(--amber); border-radius: 50%; background: var(--amber-soft); }
      .tv-guide-upload-symbol.is-busy { opacity: 0.55; cursor: wait; }
      .tv-guide-upload-symbol input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
      .tv-country-picker { margin-top: 10px; }
      .tv-country-search { width: 100%; margin-bottom: 8px; }
      .tv-country-list { max-height: min(34svh, 260px); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; overflow-y: auto; overscroll-behavior: contain; padding-right: 2px; scrollbar-width: thin; }
      .tv-country-option { min-width: 0; min-height: 36px; display: flex; align-items: center; gap: 7px; padding: 5px 9px; border: 1px solid transparent; border-radius: 10px; color: #fff; background: var(--surface-2); text-align: left; cursor: pointer; }
      .tv-country-option:hover, .tv-country-option[aria-selected="true"] { border-color: var(--amber); background: var(--amber-soft); }
      .tv-country-option span:last-child { min-width: 0; overflow: hidden; font-size: 11.5px; text-overflow: ellipsis; white-space: nowrap; }
      .tv-country-flag { flex: 0 0 auto; font-size: 17px; line-height: 1; }
      .tv-guide-self-avatar { position: relative; width: 38px; height: 38px; flex: 0 0 38px; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: zoom-in; }
      .tv-guide-self-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 1px solid rgba(255, 255, 255, 0.62); }
      .tv-guide-self-avatar span { position: absolute; right: -4px; bottom: -3px; font-size: 10px; }
      .tv-composer-error { margin-top: 8px; padding: 6px 10px; border-radius: 8px; color: #ff9ba7; background: rgba(255, 92, 112, 0.12); font-size: 11.5px; font-weight: 600; }

      /* ------------------------------ RESPONSIVE ----------------------------- */
      @media (max-width: 380px) {
        .feedx-logo { font-size: 25px; }
        .service-name { font-size: 19px; }
        .bottom-nav-icon { width: 48px; }
      }
      @media (min-width: 700px) {
        .home-feed, .home-page.is-tv-mode .home-feed { border-left: 1px solid var(--line); border-right: 1px solid var(--line); }
      }
      @media (prefers-reduced-motion: reduce) {
        .skeleton-shimmer, .tv-live-dot, .tv-typing-dots i, .tv-public-conversation-cta, .gwamo-toast, .chat-new-messages-button { animation: none; }
        .tv-message-item { animation-duration: 48s; }
        .home-page * { transition-duration: 0.01ms !important; }
      }
      @media (prefers-reduced-data: reduce) {
        .tv-media-backdrop img, .tv-media-backdrop video { filter: none; }
      }

      /* GWAMO MEDIA-FIRST HOME LAYOUT */
      .home-page { min-height: 100dvh; background: #02091d; color: #f4f8ff; }
      .feedx-topbar { position: sticky; top: 0; z-index: 100; }
      .home-feed { width: min(100%, 760px); margin: 0 auto; padding: 88px 14px calc(100px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 18px; }
      .service-reel-card { position: relative; display: flex; flex-direction: column; height: auto; min-height: 0; margin: 0; overflow: hidden; border: 1px solid rgba(0,190,255,.9); border-radius: 20px; background: linear-gradient(145deg,#071a3b,#020b22 72%); box-shadow: 0 0 16px rgba(0,170,255,.24), inset 0 0 18px rgba(0,170,255,.08); scroll-snap-align: none; }
      .post-date-row { min-height: 48px; display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: #a9c4f5; font-size: 13px; font-weight: 600; }
      .post-date-row svg { color: #19c5ff; }
      .post-media-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: #000; }
      .post-media-frame.is-portrait { aspect-ratio: 4 / 5; }
      .post-media-frame.is-landscape { aspect-ratio: 16 / 9; }
      .post-media-frame.is-square { aspect-ratio: 1 / 1; }
      .post-media-frame .home-media { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: contain; border: 0; background: #000; }
      .post-media-frame .post-embed-media { min-width: 100%; min-height: 100%; }
      .service-card-gradient, .post-info-block, .service-avatar-badge, .service-social-rail, .tv-private-contact-cta { display: none !important; }
      .post-content-block { padding: 15px 16px 12px; }
      .post-content-block .service-name { margin: 0 0 7px; color: #f6f9ff; font-size: clamp(21px,4vw,27px); line-height: 1.2; text-shadow: none; display: block; overflow: visible; }
      .post-description { margin: 0; color: #e0eaff; font-size: 15px; line-height: 1.5; white-space: pre-line; overflow-wrap: anywhere; }
      .post-description.is-expanded { max-height: 45vh; overflow-y: auto; }
      .post-actions-row { min-height: 56px; display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); align-items: center; border-top: 1px solid rgba(150,190,255,.22); border-bottom: 1px solid rgba(150,190,255,.16); }
      .post-action { min-width: 0; min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 5px 3px; border: 0; color: #edf4ff; background: transparent; font: inherit; font-size: 13px; font-weight: 650; cursor: pointer; }
      .post-action + .post-action { border-left: 1px solid rgba(150,190,255,.18); }
      .post-action > span:first-child { font-size: 24px; line-height: 1; }
      .post-action svg { flex: 0 0 auto; }
      .post-action small { color: #a9c4f5; font-size: 11px; }
      .post-action.is-active, .post-action.comment-action { color: #08e66b; }
      .post-comments-panel { padding: 12px 14px 14px; background: rgba(22,43,83,.46); }
      .post-comments-heading { display: flex; align-items: center; gap: 9px; min-height: 30px; color: #f0f6ff; }
      .post-comments-heading svg { color: #00e86b; }
      .post-comments-heading strong { font-size: 16px; }
      .comment-rotation-dots { margin-left: auto; display: flex; align-items: center; gap: 5px; }
      .comment-rotation-dots button { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 50%; background: rgba(170,195,235,.42); }
      .comment-rotation-dots button.is-active { width: 17px; border-radius: 8px; background: #08dfff; }
      .rotating-comment { min-height: 94px; display: flex; align-items: flex-start; gap: 12px; padding: 13px 0 2px; animation: gwamo-comment-in .35s ease both; }
      .comment-avatar { width: 54px; height: 54px; flex: 0 0 54px; border: 2px solid #168bff; border-radius: 50%; object-fit: cover; }
      .comment-copy { min-width: 0; flex: 1; }
      .comment-author-row { display: flex; align-items: center; gap: 9px; color: #f6f8ff; font-size: 14px; }
      .comment-country-flag { font-size: 19px; line-height: 1; }
      .comment-copy p { margin: 7px 0 0; color: #e6eeff; font-size: 14px; line-height: 1.45; white-space: pre-line; overflow-wrap: anywhere; }
      .comment-empty { padding: 16px 0 8px; color: #a9c4f5; font-size: 13px; }
      .post-contact-row { display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 10px 14px 14px; }
      .post-contact-row .contact-me-cta { position: static; width: auto; min-height: 38px; padding: 0 16px; transform: none; }
      .call-me-button-inline { min-height: 38px; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border: 1px solid rgba(45,186,255,.55); border-radius: 999px; color: #dcecff; background: rgba(10,45,90,.65); font: inherit; cursor: pointer; }
      .dropdown-create-post { color: #08e66b; font-weight: 800; }
      .bottom-nav { position: fixed; z-index: 200; bottom: 0; left: 0; right: 0; padding-bottom: env(safe-area-inset-bottom); background: rgba(2,8,24,.97); border-top: 1px solid rgba(0,190,255,.3); }
      .bottom-nav-scroll { display: flex; justify-content: space-around; align-items: center; }
      .bottom-nav-item { flex: 1; min-height: 58px; }
      @keyframes gwamo-comment-in { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
      @media (max-width: 600px) {
        .home-feed { padding: 78px 9px calc(86px + env(safe-area-inset-bottom)); gap: 13px; }
        .service-reel-card { border-radius: 15px; }
        .post-date-row { min-height: 42px; padding: 8px 12px; font-size: 12px; }
        .post-content-block { padding: 12px 13px 10px; }
        .post-description { font-size: 14px; }
        .post-action { gap: 3px; font-size: 11.5px; }
        .post-action svg { width: 17px; height: 17px; }
        .post-comments-panel { padding: 10px 12px 12px; }
        .comment-avatar { width: 48px; height: 48px; flex-basis: 48px; }
      }
        .home-feed{ padding-left:0!important; padding-right:0!important; }
  
      /* ------------------------------------------------------------------
         MODERN SHELL POLISH (layout/visual only)
         Frosted top bar + bottom nav. The blur lives on a pseudo-element so
         the bar never becomes a containing block for the fixed dropdown
         backdrop that sits inside it.
         ------------------------------------------------------------------ */
      .feedx-topbar { background: transparent; border-bottom: 0; isolation: isolate; }
      .feedx-topbar::before {
        content: "";
        position: absolute; inset: 0; z-index: -1;
        background: rgba(2, 9, 29, 0.74);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        -webkit-backdrop-filter: saturate(1.5) blur(18px);
        backdrop-filter: saturate(1.5) blur(18px);
        pointer-events: none;
      }
      .feedx-topbar-inner { width: min(100%, 760px); padding: 0 10px 0 16px; }
      .topbar-icon-button, .menu-button { transition: background 160ms ease, transform 160ms ease; }
      .topbar-icon-button:active, .menu-button:active { transform: scale(0.92); }

      .bottom-nav {
        background: rgba(2, 9, 29, 0.8);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        -webkit-backdrop-filter: saturate(1.5) blur(18px);
        backdrop-filter: saturate(1.5) blur(18px);
      }
      .bottom-nav-scroll { width: min(100%, 520px); margin: 0 auto; padding: 6px 12px 4px; gap: 6px; }
      .bottom-nav-item { min-height: 58px; gap: 3px; border-radius: 16px; -webkit-tap-highlight-color: transparent; }
      .bottom-nav-icon { width: 60px; height: 32px; border-radius: 16px; font-size: 19px; }
      .bottom-nav-item:active .bottom-nav-icon { transform: scale(0.94); }

      /* ------------------------------------------------------------------
         GWAMO LIVE VOICE
         One clear vertical flow: header, stage (media, people, action),
         then the info cards. No overlapping or absolutely positioned layers.
         ------------------------------------------------------------------ */
      .online-voice-page {
        --voice: #34d399;
        --voice-strong: #10b981;
        --voice-soft: rgba(52, 211, 153, 0.12);
        --voice-line: rgba(52, 211, 153, 0.28);
        --voice-glass: rgba(255, 255, 255, 0.05);
        --voice-dim: #a9b8d4;
        width: 100%;
        max-width: 760px;
        margin: 0 auto;
        padding: 28px 16px calc(40px + env(safe-area-inset-bottom, 0px));
        display: flex;
        flex-direction: column;
        gap: 22px;
        box-sizing: border-box;
        overflow-x: clip;
      }

      .online-voice-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        text-align: center;
      }
      .online-voice-icon {
        width: 72px; height: 72px;
        display: grid; place-items: center;
        border: 1px solid var(--voice-line);
        border-radius: 24px;
        font-size: 34px; line-height: 1;
        background: linear-gradient(145deg, rgba(16, 185, 129, 0.28), rgba(16, 185, 129, 0.05));
        box-shadow: 0 10px 40px rgba(16, 185, 129, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      .online-live-status {
        display: inline-flex; align-items: center; gap: 8px;
        padding: 6px 13px;
        border: 1px solid var(--voice-line);
        border-radius: 999px;
        color: var(--voice);
        background: var(--voice-soft);
        font-size: 11.5px; font-weight: 800; letter-spacing: 0.12em;
      }
      .online-live-dot {
        width: 8px; height: 8px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--voice);
        animation: online-live-pulse 1.8s ease-out infinite;
      }
      .online-voice-header h1 {
        margin: 2px 0 0;
        color: #f4f8ff;
        font-family: var(--font-display);
        font-size: clamp(26px, 6.4vw, 36px);
        font-weight: 800; line-height: 1.1; letter-spacing: -0.025em;
      }
      .online-voice-header p {
        max-width: 440px;
        margin: 0;
        color: var(--voice-dim);
        font-size: 15px; line-height: 1.55;
      }
      .online-participant-count {
        display: inline-flex; align-items: center; gap: 8px;
        margin-top: 2px;
        padding: 8px 15px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 999px;
        color: #d1fae5;
        background: var(--voice-glass);
        font-size: 13.5px; font-weight: 600;
      }
      .online-participant-count span { color: #fff; font-weight: 800; font-variant-numeric: tabular-nums; }

      .online-media-stage {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
        border: 1px solid var(--voice-line);
        border-radius: 28px;
        background:
          radial-gradient(120% 80% at 50% 0%, rgba(16, 185, 129, 0.14), transparent 60%),
          linear-gradient(160deg, rgba(12, 38, 36, 0.9), rgba(4, 12, 28, 0.96));
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06);
      }
      .online-media-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        min-height: 190px;
        padding: 24px 16px;
        border: 1px dashed rgba(52, 211, 153, 0.3);
        border-radius: 20px;
        background: rgba(2, 9, 29, 0.45);
        text-align: center;
      }
      .online-media-emoji { font-size: 44px; line-height: 1; }
      .online-media-placeholder p { margin: 0; color: #d1fae5; font-size: 15px; font-weight: 600; }
      .online-media-audio-status {
        max-width: 100%;
        padding: 8px 14px;
        border: 1px solid rgba(52, 211, 153, 0.2);
        border-radius: 999px;
        color: #6ee7b7;
        background: var(--voice-soft);
        font-size: 12.5px; line-height: 1.4;
      }

      .online-participants {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(128px, 1fr));
        gap: 12px;
      }
      .online-person-bubble {
        position: relative;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 16px 10px 12px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.045);
        transition: border-color 200ms ease, background 200ms ease;
      }
      .online-person-bubble:has(.online-person-speaking) {
        border-color: rgba(52, 211, 153, 0.55);
        background: rgba(16, 185, 129, 0.1);
      }
      .online-person-avatar {
        width: 60px; height: 60px;
        display: grid; place-items: center;
        border: 2px solid rgba(52, 211, 153, 0.55);
        border-radius: 50%;
        font-size: 30px; line-height: 1;
        background: linear-gradient(145deg, #123b32, #0b1728);
      }
      .online-person-name {
        max-width: 100%;
        overflow: hidden;
        color: #f4f8ff;
        font-size: 13px; font-weight: 700;
        text-align: center; text-overflow: ellipsis; white-space: nowrap;
      }
      .online-person-online-dot {
        position: absolute; top: 12px; right: 12px;
        width: 10px; height: 10px;
        border: 2px solid #0a1a24;
        border-radius: 50%;
        background: var(--voice);
        box-shadow: 0 0 8px rgba(52, 211, 153, 0.7);
      }
      .online-person-speaking {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 4px 9px;
        border: 1px solid rgba(52, 211, 153, 0.25);
        border-radius: 999px;
        color: var(--voice);
        background: rgba(16, 185, 129, 0.15);
        font-size: 11px; font-weight: 700;
        animation: online-speaking-pulse 1.5s infinite;
      }

      .online-stage-actions { display: flex; flex-direction: column; align-items: center; }
      .online-join-button {
        width: 100%; max-width: 340px; min-height: 56px;
        display: flex; align-items: center; justify-content: center; gap: 8px;
        padding: 0 24px;
        border: 0;
        border-radius: 999px;
        color: #03231a;
        background: linear-gradient(135deg, #34d399, #10b981);
        box-shadow: 0 10px 30px rgba(16, 185, 129, 0.35);
        font-size: 16px; font-weight: 800; letter-spacing: 0.2px;
        cursor: pointer;
        transition: transform 160ms ease, box-shadow 160ms ease, filter 160ms ease;
      }
      .online-join-button:hover { box-shadow: 0 14px 38px rgba(16, 185, 129, 0.5); filter: brightness(1.06); }
      .online-join-button:active { transform: scale(0.97); }

      .online-mic-controls { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 12px; }
      .online-mic-status {
        width: 36px; height: 36px;
        display: grid; place-items: center;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.08);
        font-size: 18px; line-height: 1;
      }
      .online-mic-button {
        width: 76px; height: 76px;
        display: grid; place-items: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        color: #fff;
        background: linear-gradient(145deg, #10b981, #047857);
        box-shadow: 0 0 0 6px rgba(52, 211, 153, 0.15), 0 12px 30px rgba(16, 185, 129, 0.4);
        font-size: 30px; line-height: 1;
        cursor: pointer;
        transition: transform 180ms ease, box-shadow 180ms ease;
      }
      .online-mic-button:hover { transform: scale(1.05); box-shadow: 0 0 0 8px rgba(52, 211, 153, 0.2), 0 14px 36px rgba(16, 185, 129, 0.5); }
      .online-mic-button:active { transform: scale(0.96); }
      .online-mic-controls p { margin: 0; color: #a7f3d0; font-size: 13.5px; font-weight: 600; }
      .online-leave-button {
        min-height: 44px;
        padding: 0 20px;
        border: 1px solid rgba(248, 113, 113, 0.4);
        border-radius: 999px;
        color: #fca5a5;
        background: rgba(239, 68, 68, 0.1);
        font-size: 14px; font-weight: 700;
        cursor: pointer;
        transition: background 160ms ease, border-color 160ms ease, transform 160ms ease;
      }
      .online-leave-button:hover { background: rgba(239, 68, 68, 0.22); border-color: rgba(248, 113, 113, 0.6); transform: translateY(-1px); }

      .online-voice-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
      .online-voice-card {
        padding: 18px;
        border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 20px;
        background: linear-gradient(160deg, rgba(23, 37, 65, 0.9), rgba(12, 21, 41, 0.9));
      }
      .online-voice-card h2 { margin: 0 0 6px; color: #f4f8ff; font-family: var(--font-display); font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
      .online-voice-card p { margin: 0; color: var(--voice-dim); font-size: 14px; line-height: 1.55; }

      @keyframes online-live-pulse {
        0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6); }
        70% { box-shadow: 0 0 0 8px rgba(52, 211, 153, 0); }
        100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
      }
      @keyframes online-speaking-pulse {
        0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.5); }
        70% { box-shadow: 0 0 0 8px rgba(52, 211, 153, 0); }
        100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
      }

      @media (min-width: 700px) {
        .online-voice-page { padding-top: 40px; gap: 28px; }
        .online-media-stage { padding: 24px; gap: 20px; }
        .online-media-placeholder { min-height: 220px; }
        .online-participants { gap: 14px; }
      }
      @media (max-width: 380px) {
        .online-voice-page { padding-left: 12px; padding-right: 12px; }
        .online-media-stage { padding: 12px; border-radius: 24px; }
        .online-person-avatar { width: 52px; height: 52px; font-size: 26px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .online-live-dot, .online-person-speaking { animation: none; }
        .online-voice-page * { transition-duration: 0.01ms !important; }
      }

          /* ----- Open Conversation: real room (entry form, live tiles, controls) ----- */
      .online-person-bubble:has(.online-person-speaking) { border-color: rgba(255, 255, 255, 0.08); background: rgba(255, 255, 255, 0.045); }
      .online-person-bubble.is-speaking {
        border-color: rgba(52, 211, 153, 0.7);
        background: rgba(16, 185, 129, 0.12);
        box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.18), 0 0 28px rgba(16, 185, 129, 0.28);
      }
      .online-person-bubble.is-speaking .online-person-avatar { border-color: var(--voice); animation: online-speaking-pulse 1.3s infinite; }
      .online-person-bubble.is-local:not(.is-speaking) { border-color: rgba(255, 185, 56, 0.4); }
      .online-person-avatar { overflow: hidden; flex-shrink: 0; }
      .online-person-avatar img { width: 100%; height: 100%; display: block; object-fit: cover; }
      .voice-flag-avatar { display: grid; place-items: center; width: 100%; height: 100%; line-height: 1; }
      .online-person-mic { padding: 3px 9px; border-radius: 999px; color: #a7f3d0; background: rgba(16, 185, 129, 0.12); font-size: 11px; font-weight: 700; }
      .online-person-mic.is-muted { color: var(--voice-dim); background: rgba(255, 255, 255, 0.06); }
      .online-participants[data-many="1"] { max-height: 52vh; overflow-y: auto; overscroll-behavior: contain; padding-right: 2px; }
      .online-participants[data-count="1"], .online-participants[data-count="2"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .online-participants[data-count="2"] .online-person-avatar, .online-participants[data-count="1"] .online-person-avatar { width: 72px !important; height: 72px !important; font-size: 36px !important; }

      .voice-audio-host { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); pointer-events: none; }

      .voice-banner {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 11px 14px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 14px;
        color: #e8f0ff; background: rgba(255, 255, 255, 0.06);
        font-size: 13.5px; font-weight: 600; line-height: 1.45; text-align: left;
      }
      .voice-banner.is-warn { color: #ffe3a3; border-color: rgba(255, 185, 56, 0.35); background: rgba(255, 185, 56, 0.1); }
      .voice-banner.is-bad { color: #ffb4bd; border-color: rgba(255, 92, 112, 0.4); background: rgba(255, 92, 112, 0.1); }
      .voice-banner.is-info { color: #bfe9ff; border-color: rgba(42, 163, 255, 0.4); background: rgba(42, 163, 255, 0.1); }
      .voice-banner button { flex-shrink: 0; min-height: 36px; padding: 0 14px; border: 0; border-radius: 999px; color: #1b1303; background: var(--amber); font-weight: 800; cursor: pointer; }
      .voice-tap-audio { width: 100%; justify-content: center; cursor: pointer; font: inherit; font-weight: 700; min-height: 48px; }

      .voice-people-strip { display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--voice-dim); font-size: 13px; text-align: center; }
      .voice-people-faces { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px; }
      .voice-people-faces .online-person-avatar { border-width: 2px; }

      .voice-entry { display: flex; flex-direction: column; gap: 14px; padding: 6px 2px 2px; }
      .voice-form { display: flex; flex-direction: column; gap: 8px; }
      .voice-label { margin-top: 4px; color: #d6e4ff; font-size: 13px; font-weight: 700; }
      .voice-label small, .voice-photo-copy small { color: var(--voice-dim); font-weight: 500; }
      .voice-input, .voice-phone-row input {
        width: 100%; min-height: 52px; padding: 0 16px;
        border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 14px; outline: none;
        color: #f4f8ff; background: rgba(2, 9, 29, 0.6); font-size: 16px;
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .voice-input:focus, .voice-phone-row input:focus, .voice-country:focus-within { border-color: var(--voice); box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.18); }
      .voice-input::placeholder, .voice-phone-row input::placeholder { color: rgba(169, 184, 212, 0.6); }
      .voice-phone-row { display: flex; gap: 8px; }
      .voice-phone-row input { flex: 1; min-width: 0; }
      .voice-country {
        position: relative; flex: 0 0 auto; min-width: 112px; min-height: 52px;
        display: flex; align-items: center; gap: 6px; padding: 0 12px;
        border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 14px; background: rgba(2, 9, 29, 0.6);
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .voice-country-flag { font-size: 22px; line-height: 1; }
      .voice-country-dial { color: #f4f8ff; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
      .voice-country select { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px; }
      .voice-photo-row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 6px; padding: 12px; border: 1px dashed rgba(255, 255, 255, 0.18); border-radius: 16px; }
      .voice-photo-row .online-person-avatar { width: 52px; height: 52px; }
      .voice-photo-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; color: #f4f8ff; font-size: 14px; }
      .voice-photo-copy span { color: var(--voice-dim); font-size: 12.5px; }
      .voice-photo-btn { min-height: 40px; display: inline-flex; align-items: center; padding: 0 16px; border: 1px solid var(--voice-line); border-radius: 999px; color: var(--voice); background: var(--voice-soft); font-size: 13.5px; font-weight: 800; cursor: pointer; }
      .voice-link { min-height: 40px; padding: 0 8px; border: 0; color: var(--amber); background: transparent; font-size: 13.5px; font-weight: 700; cursor: pointer; }
      .voice-privacy, .voice-mic-note { margin: 0; color: var(--voice-dim); font-size: 12.5px; line-height: 1.5; text-align: center; }
      .voice-mic-note { display: block; margin-top: 10px; }
      .voice-welcome-back { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; padding: 14px; border: 1px solid var(--voice-line); border-radius: 18px; background: var(--voice-soft); }
      .voice-welcome-back > div { min-width: 0; flex: 1 1 140px; display: flex; flex-direction: column; gap: 3px; }
      .voice-welcome-back strong { color: #f4f8ff; font-size: 16px; line-height: 1.25; overflow-wrap: anywhere; }
      .voice-welcome-back small { color: var(--voice-dim); font-size: 12.5px; }
      .voice-welcome-back .voice-link { flex: 1 1 100%; min-height: 36px; padding: 0; text-align: left; }
      .online-join-button:disabled { opacity: 0.6; cursor: wait; filter: none; }

      .online-media-player { display: flex; flex-direction: column; gap: 10px; }
      .online-media-player video { width: 100%; max-height: 300px; display: block; border-radius: 18px; background: #000; }
      .voice-duck-toggle { display: flex; align-items: center; gap: 10px; color: var(--voice-dim); font-size: 13px; font-weight: 600; cursor: pointer; }
      .voice-duck-toggle input { width: 20px; height: 20px; accent-color: var(--voice-strong); }

      /* Controls stay reachable above the bottom nav while the grid scrolls */
      .voice-controls {
        position: sticky; bottom: calc(var(--nav-h) + 10px); z-index: 20;
        display: flex; flex-direction: column; align-items: center; gap: 10px;
        padding: 12px 14px;
        border: 1px solid var(--voice-line); border-radius: 24px;
        background: rgba(4, 14, 28, 0.88);
        -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
      }
      .voice-controls-row { display: flex; align-items: center; justify-content: center; gap: 14px; width: 100%; }
      .voice-mic-state { display: inline-flex; align-items: center; gap: 8px; color: var(--voice-dim); font-size: 13.5px; font-weight: 700; }
      .voice-mic-state.is-live { color: #fecaca; }
      .voice-mic-dot { width: 9px; height: 9px; border-radius: 50%; background: #64748b; }
      .voice-mic-state.is-live .voice-mic-dot { background: #ef4444; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6); animation: voice-rec-pulse 1.6s infinite; }
      .voice-controls .online-mic-button { flex-shrink: 0; width: 68px; height: 68px; font-size: 28px; }
      .voice-controls .online-mic-button.is-muted { background: linear-gradient(145deg, #475569, #334155); box-shadow: 0 0 0 5px rgba(148, 163, 184, 0.14); }
      .voice-controls .online-mic-button.is-live { background: linear-gradient(145deg, #10b981, #047857); }
      .voice-controls .online-mic-button:disabled { opacity: 0.5; cursor: not-allowed; }
      .voice-controls .online-leave-button { flex: 1; max-width: 240px; min-height: 52px; }
      .voice-duck-inline { justify-content: center; }
      @keyframes voice-rec-pulse { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); } 70% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }
      @media (max-width: 380px) {
        .voice-country { min-width: 96px; padding: 0 8px; }
        .voice-photo-row { gap: 8px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .voice-mic-state.is-live .voice-mic-dot, .online-person-bubble.is-speaking .online-person-avatar { animation: none; }
      }


      .voice-sheet-backdrop { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 400; display: flex; align-items: flex-end; justify-content: center; background: rgba(2, 6, 18, 0.72); backdrop-filter: blur(4px); padding: 0; }
      .voice-sheet { width: min(100%, 460px); max-height: 92dvh; overflow-y: auto; background: #0b1426; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 22px 22px 0 0; padding: 18px 18px calc(18px + env(safe-area-inset-bottom)); box-shadow: 0 -18px 50px rgba(0, 0, 0, 0.5); animation: voice-sheet-up 220ms ease both; }
      .voice-sheet-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .voice-sheet-head h2 { margin: 0; font-size: 20px; }
      .voice-sheet-close { width: 36px; height: 36px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, 0.08); color: inherit; font-size: 16px; cursor: pointer; }
      @media (min-width: 700px) { .voice-sheet-backdrop { align-items: center; } .voice-sheet { border-radius: 22px; } }
      @keyframes voice-sheet-up { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
      .voice-entry-closed { align-items: center; }

      /* ===== Open Conversation v3: people above media, shared media player, sheets, zoom ===== */
      .online-voice-portal { --voice: #34d399; --voice-strong: #10b981; --voice-soft: rgba(52, 211, 153, 0.12); --voice-line: rgba(52, 211, 153, 0.28); --voice-dim: #a9b8d4; --amber: #ffb938; font-family: "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: #f4f8ff; }
      .online-voice-portal *, .online-voice-portal *::before, .online-voice-portal *::after { box-sizing: border-box; }

      /* people: X-style round photos, no outer edge */
      .vr-people { display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(var(--vr-size, 64px) + 20px), 1fr)); gap: 14px 6px; justify-items: center; max-height: 232px; overflow-y: auto; overscroll-behavior: contain; padding: 2px 0 4px; }
      .vr-person { width: 100%; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; }
      .vr-avatar-wrap { position: relative; line-height: 0; }
      .online-voice-page .online-person-avatar { border: 0; box-shadow: none; border-radius: 50%; overflow: hidden; padding: 0; display: grid; place-items: center; }
      .online-voice-page .online-person-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 50%; }
      .online-voice-page .online-person-avatar.is-zoomable { cursor: zoom-in; -webkit-appearance: none; appearance: none; color: inherit; }
      .online-voice-page .online-person-avatar.is-zoomable:focus-visible { outline: 2px solid var(--voice); outline-offset: 2px; }
      .vr-badge { position: absolute; right: -3px; bottom: -3px; width: 22px; height: 22px; display: grid; place-items: center; border: 2px solid #0a1a24; border-radius: 50%; font-size: 11px; line-height: 1; background: #334155; }
      .vr-badge.is-live { background: #10b981; }
      .vr-badge.is-speaking { background: #10b981; }
      .vr-bars { display: inline-flex; align-items: center; gap: 1.5px; height: 10px; }
      .vr-bars i { width: 2px; height: 4px; border-radius: 2px; background: #03231a; animation: vr-bar 0.9s ease-in-out infinite; }
      .vr-bars i:nth-child(2) { animation-delay: 0.15s; } .vr-bars i:nth-child(3) { animation-delay: 0.3s; }
      @keyframes vr-bar { 0%, 100% { height: 3px; } 50% { height: 10px; } }
      .vr-name { max-width: 100%; overflow: hidden; color: #f4f8ff; font-size: 12.5px; font-weight: 700; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
      .vr-person.is-speaking .vr-name { color: var(--voice); }

      /* media */
      .vr-media { position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: min(46svh, 440px); display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid rgba(52, 211, 153, 0.2); border-radius: 18px; background: #000; }
      .vr-media-video { width: 100%; height: 100%; display: block; object-fit: contain; background: #000; }
      .vr-media-audio { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: rgba(2, 9, 29, 0.78); }
      .vr-music-art { font-size: 46px; line-height: 1; }
      .vr-eq { display: inline-flex; align-items: flex-end; gap: 4px; height: 24px; }
      .vr-eq i { width: 5px; height: 6px; border-radius: 3px; background: #34d399; opacity: 0.45; }
      .vr-eq.is-on i { opacity: 1; animation: vr-eq 1s ease-in-out infinite; }
      .vr-eq.is-on i:nth-child(2) { animation-delay: 0.12s; } .vr-eq.is-on i:nth-child(3) { animation-delay: 0.24s; } .vr-eq.is-on i:nth-child(4) { animation-delay: 0.36s; } .vr-eq.is-on i:nth-child(5) { animation-delay: 0.48s; }
      @keyframes vr-eq { 0%, 100% { height: 6px; } 50% { height: 24px; } }
      .vr-media-empty { width: 100%; height: 100%; min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; border: 1px dashed rgba(52, 211, 153, 0.3); border-radius: 18px; background: rgba(2, 9, 29, 0.45); text-align: center; }
      .vr-media-empty p { margin: 0; color: #d1fae5; font-size: 14.5px; font-weight: 600; }
      .vr-sound-btn { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); min-height: 44px; padding: 0 18px; border: 0; border-radius: 999px; color: #d1fae5; background: rgba(2, 9, 29, 0.85); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); font-size: 14px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .vr-media-error { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 16px; text-align: center; color: #fecaca; background: rgba(2, 9, 29, 0.88); font-size: 14px; }
      .vr-media-error button { min-height: 40px; padding: 0 16px; border: 1px solid rgba(52, 211, 153, 0.3); border-radius: 999px; color: #6ee7b7; background: transparent; font-weight: 700; cursor: pointer; }
      .vr-media-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .vr-now { flex: 1 1 140px; min-width: 0; display: flex; align-items: center; gap: 6px; color: #d1fae5; font-size: 13.5px; font-weight: 600; }
      .vr-now > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .vr-chip { min-height: 40px; padding: 0 14px; border: 1px solid rgba(52, 211, 153, 0.28); border-radius: 999px; color: #6ee7b7; background: rgba(16, 185, 129, 0.12); font-size: 13px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .vr-chip:active { transform: scale(0.97); }
      .vr-auto-note { color: var(--voice-dim); font-size: 12px; text-align: center; }

      /* the join bar shares the sticky dock look of the live controls */
      .vr-join-dock { gap: 8px; }
      .vr-join-dock .online-join-button { max-width: none; width: 100%; }
      .vr-join-dock .voice-banner { width: 100%; }

      /* sheets: header and the action button stay on screen, only the middle scrolls */
      .voice-sheet-backdrop { z-index: 3000; }
      .voice-sheet { display: flex; flex-direction: column; overflow: hidden; padding: 0; max-height: min(96%, 760px); }
      .voice-sheet-head { padding: 16px 18px 8px; flex: 0 0 auto; }
      .voice-sheet-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 4px 18px 12px; display: flex; flex-direction: column; gap: 12px; }
      .voice-sheet-foot { flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 18px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid rgba(255, 255, 255, 0.08); background: #0b1426; }
      .voice-sheet-foot .online-join-button { max-width: none; width: 100%; }
      .voice-sheet-close { flex: 0 0 auto; }
      .vr-file-btn { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 54px; padding: 0 14px; border: 1px dashed rgba(52, 211, 153, 0.4); border-radius: 14px; text-align: center; word-break: break-word; cursor: pointer; }
      .vr-progress { height: 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.1); overflow: hidden; }
      .vr-progress span { display: block; height: 100%; background: linear-gradient(135deg, #34d399, #10b981); transition: width 120ms linear; }
      .vr-media-list { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
      .vr-media-list > strong { font-size: 13px; color: #d6e4ff; }
      .vr-media-row { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 4px; border-bottom: 1px solid rgba(255, 255, 255, 0.07); }
      .vr-media-row-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }

      /* tap a photo to see it whole */
      .voice-zoom { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 3100; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 20px; background: rgba(0, 0, 0, 0.92); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); cursor: zoom-out; }
      .voice-zoom img { width: min(92vw, 560px); max-width: 100%; max-height: 80svh; height: auto; object-fit: contain; border-radius: 14px; box-shadow: 0 18px 70px rgba(0, 0, 0, 0.5); cursor: default; }
      .voice-zoom-name { color: #fff; font-size: 15px; font-weight: 700; }
      .voice-zoom-close { position: absolute; top: max(16px, env(safe-area-inset-top)); right: 16px; width: 46px; height: 46px; border: 0; border-radius: 50%; color: #111; background: #fff; font-size: 30px; line-height: 1; cursor: pointer; }

      /* layout for every screen size */
      @media (max-width: 600px) {
        .online-voice-page { padding-top: 16px; gap: 14px; }
        .online-voice-icon { width: 56px; height: 56px; font-size: 28px; border-radius: 20px; }
        .online-voice-header { gap: 8px; }
        .online-media-stage { gap: 14px; }
      }
      @media (max-width: 360px) {
        .vr-chip { padding: 0 11px; font-size: 12.5px; }
        .voice-sheet-body, .voice-sheet-foot, .voice-sheet-head { padding-left: 14px; padding-right: 14px; }
      }
      @media (min-width: 1000px) {
        .online-voice-page { max-width: 880px; }
        .vr-media { max-height: 480px; }
        .vr-people { max-height: 260px; }
      }
      @media (max-height: 700px) {
        .online-voice-header p { display: none; }
        .online-voice-icon { width: 46px; height: 46px; font-size: 24px; border-radius: 16px; }
        .vr-join-dock .voice-mic-note { display: none; }
        .vr-media { max-height: 40svh; }
      }
      @media (max-height: 560px) {
        .online-voice-icon, .online-voice-header p { display: none; }
        .vr-media { max-height: 58svh; }
      }
      @media (prefers-reduced-motion: reduce) { .vr-bars i, .vr-eq.is-on i { animation: none; } }

      /* ===== Trendz social feedback: X-style post row (photo fits its circle, flag when no photo) ===== */
      .home-page .home-post .post-replies-chat .comment-avatar-zoom {
        width: 52px !important; height: 52px !important; min-width: 52px !important; min-height: 52px !important; flex: 0 0 52px !important;
        border: 0 !important; box-shadow: none !important; border-radius: 50% !important;
      }
      .home-page .home-post .post-replies-chat .comment-avatar-zoom.is-flag { cursor: default !important; display: grid !important; place-items: center !important; background: rgba(255, 255, 255, 0.08) !important; }
      .home-page .home-post .post-replies-chat .comment-flag-avatar { font-size: 30px; line-height: 1; }
      .home-page .home-post .post-replies-chat .rotating-comment { align-items: flex-start; gap: 12px; }
      .home-page .home-post .post-replies-chat .comment-author-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: 0 0 2px; }
      .home-page .home-post .post-replies-chat .comment-author-row strong { font-size: 15px; font-weight: 800; line-height: 1.2; }
      .home-page .home-post .post-replies-chat .comment-when { color: #9fb5d3; font-size: 13.5px; font-weight: 500; }
      .home-page .home-post .post-replies-chat .comment-copy p { font-size: 15px; line-height: 1.45; margin: 2px 0 0; }
      /* ===== Trendz post: full-screen protected media, details on top, Social Feedback as a subtitle ===== */
      .home-page .home-post.service-reel-card { margin: 0 0 14px !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; overflow: visible !important; }
      .home-page .home-post .post-media-frame,
      .home-page .home-post .post-media-frame.is-portrait,
      .home-page .home-post .post-media-frame.is-landscape,
      .home-page .home-post .post-media-frame.is-square { position: relative !important; width: 100% !important; height: calc(100svh - var(--top-offset, 64px) - var(--nav-h, 64px)) !important; min-height: 380px !important; max-height: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; overflow: hidden !important; background: #000 !important; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      .home-page .home-post .post-media-frame:fullscreen { height: 100vh !important; }
      .home-page .home-post .post-media-frame .home-media { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; min-height: 0 !important; max-height: none !important; border: 0 !important; border-radius: 0 !important; object-fit: contain !important; object-position: center !important; background: #000 !important; -webkit-user-drag: none; -webkit-touch-callout: none; }
      .home-page .home-post .post-media-frame.is-portrait .home-media { object-fit: cover !important; }
      .home-page .home-post .media-shield { position: absolute; inset: 0; z-index: 2; background: transparent; -webkit-touch-callout: none; }

      /* Gwamo video controls, flush with the bottom edge of the media */
      .home-page .home-post .pv-controls { position: absolute; z-index: 8; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 8px; height: 46px; padding: 0 10px; box-sizing: border-box; background: linear-gradient(to top, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0)); }
      .home-page .home-post .pv-btn { flex: 0 0 auto; width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: transparent; cursor: pointer; }
      .home-page .home-post .pv-btn:active { background: rgba(255, 255, 255, 0.15); }
      .home-page .home-post .pv-progress { flex: 1 1 auto; min-width: 0; height: 4px; margin: 0; border-radius: 999px; -webkit-appearance: none; appearance: none; background: linear-gradient(to right, #ffd23f var(--pv-pct, 0%), rgba(255, 255, 255, 0.3) var(--pv-pct, 0%)); cursor: pointer; }
      .home-page .home-post .pv-progress::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border: 0; border-radius: 50%; background: #ffd23f; box-shadow: 0 0 8px rgba(255, 210, 63, 0.7); }
      .home-page .home-post .pv-progress::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: #ffd23f; }
      .home-page .home-post .pv-time { flex: 0 0 auto; color: #fff; font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .home-page .home-post .pv-big-play { position: absolute; z-index: 5; left: 50%; top: 50%; width: 66px; height: 66px; transform: translate(-50%, -50%); display: grid; place-items: center; padding: 0 0 0 4px; border: 2px solid rgba(255, 255, 255, 0.85); border-radius: 50%; color: #fff; background: rgba(0, 0, 0, 0.42); cursor: pointer; }

      /* Top: date + name + description float over the media with no box behind them */
      .home-page .home-post .post-top-overlay { position: absolute; z-index: 6; top: 10px; left: 12px; right: 12px; max-height: 34%; overflow-y: auto; padding: 0; background: transparent; border: 0; box-shadow: none; }
      .home-page .home-post .post-top-overlay .post-date-row { min-height: 0 !important; padding: 0 !important; color: #e6edf9 !important; font-size: 11.5px !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 10px rgba(0, 0, 0, 0.7); }
      .home-page .home-post .post-top-overlay .post-content-block { max-height: none !important; overflow: visible !important; padding: 2px 0 0 !important; background: transparent !important; }
      .home-page .home-post .post-top-overlay .service-name { margin: 0 0 2px !important; color: #fff !important; font-size: 15px !important; line-height: 1.3 !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 12px rgba(0, 0, 0, 0.75); }
      .home-page .home-post .post-top-overlay .post-description { margin: 0 !important; color: #fff !important; font-size: 14px !important; line-height: 1.45 !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 12px rgba(0, 0, 0, 0.75); }
      .home-page .home-post .post-top-overlay .tagline-toggle-button { color: #ffd36b !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9); }

      /* Social Feedback: a small glass card centred near the bottom, like a movie subtitle */
      .home-page .home-post .post-feedback-overlay { position: absolute; z-index: 6; left: 50%; bottom: 14px; transform: translateX(-50%); width: max-content; max-width: calc(100% - 24px); box-sizing: border-box; padding: 6px 14px 8px; border-radius: 14px; text-align: center; background: rgba(10, 14, 28, 0.42); -webkit-backdrop-filter: blur(10px) saturate(1.2); backdrop-filter: blur(10px) saturate(1.2); border: 1px solid rgba(255, 255, 255, 0.18); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3); }
      .home-page .home-post .post-media-frame.has-video .post-feedback-overlay { bottom: 54px; }
      .home-page .home-post .post-feedback-overlay:not(.has-comment) { padding: 2px 12px; }
      .home-page .home-post .post-feedback-overlay .social-reaction-actions { position: static !important; display: block !important; width: auto !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button { display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 6px !important; width: auto !important; min-height: 28px !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; background: transparent !important; color: #ffd36b !important; font-size: 11.5px !important; font-weight: 700 !important; letter-spacing: 0.02em; line-height: 1.2 !important; text-shadow: none !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button > .social-feedback-title { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px !important; line-height: 1.2 !important; }
      .home-page .home-post .post-feedback-overlay .social-reaction-emoji { font-size: 12px !important; line-height: 1 !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button small { display: grid !important; place-items: center !important; min-width: 18px; height: 18px; padding: 0 5px !important; box-sizing: border-box; border-radius: 999px !important; background: #ffd23f !important; color: #1a1200 !important; font-size: 10.5px !important; font-weight: 900 !important; }
      .home-page .home-post .post-feedback-overlay .post-replies-chat { position: static !important; display: block; flex: none !important; height: auto !important; min-height: 0 !important; max-height: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; overflow: visible !important; }
      .home-page .home-post .post-feedback-overlay .rotating-comment { display: flex !important; flex-wrap: wrap !important; justify-content: center !important; align-items: center !important; gap: 3px 6px !important; height: auto !important; min-height: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; }
      .home-page .home-post .post-feedback-overlay .comment-avatar-zoom { width: 22px !important; height: 22px !important; min-width: 22px !important; min-height: 22px !important; flex: none !important; padding: 0 !important; overflow: hidden !important; border: 0 !important; border-radius: 50% !important; box-shadow: none !important; outline: 0 !important; background: transparent !important; }
      .home-page .home-post .post-feedback-overlay .comment-avatar-zoom .comment-avatar { display: block !important; width: 100% !important; height: 100% !important; object-fit: cover !important; border: 0 !important; border-radius: 50% !important; box-shadow: none !important; }
      .home-page .home-post .post-feedback-overlay .comment-avatar-zoom.is-flag { background: rgba(255, 255, 255, 0.1) !important; }
      .home-page .home-post .post-feedback-overlay .comment-flag-avatar { font-size: 13px; }
      .home-page .home-post .post-feedback-overlay .comment-copy { display: contents !important; }
      .home-page .home-post .post-feedback-overlay .comment-author-row { display: inline-flex !important; align-items: center !important; gap: 4px !important; min-width: 0; margin: 0 !important; }
      .home-page .home-post .post-feedback-overlay .comment-author-row strong { color: #fff !important; font-size: 12.5px !important; font-weight: 700 !important; }
      .home-page .home-post .post-feedback-overlay .comment-country-flag { font-size: 12px !important; }
      .home-page .home-post .post-feedback-overlay .comment-when { color: #c3cfe4 !important; font-size: 11px !important; }
      .home-page .home-post .post-feedback-overlay .comment-copy p { flex: 1 0 100% !important; display: -webkit-box !important; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden !important; margin: 0 !important; color: #fff !important; font-size: 15px !important; font-weight: 500 !important; line-height: 1.4 !important; white-space: pre-line; text-align: center !important; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7); }
      .home-page .home-post .post-feedback-overlay .comment-copy .tagline-toggle-button { display: none !important; }
      /* Flags: the flag itself is the circle, no card or background around it */
      .home-page .home-post .comment-avatar-zoom.is-flag,
      .home-page .home-post .post-feedback-overlay .comment-avatar-zoom.is-flag { display: block !important; padding: 0 !important; overflow: hidden !important; border: 0 !important; border-radius: 50% !important; background: transparent !important; box-shadow: none !important; }
      .home-page .home-post img.comment-flag-avatar { display: block; width: 100% !important; height: 100% !important; object-fit: cover; border-radius: 50%; }
      .home-page .home-post span.comment-flag-avatar.is-emoji { display: grid; place-items: center; width: 100%; height: 100%; font-size: 15px; line-height: 1; }
      .home-page .home-post img.comment-country-flag { display: inline-block; flex: 0 0 auto; width: 20px !important; height: 14px !important; object-fit: cover; border: 0 !important; border-radius: 2px !important; background: transparent !important; box-shadow: none !important; vertical-align: middle; }
      @media (prefers-reduced-transparency: reduce) { .home-page .home-post .post-feedback-overlay { background: rgba(10, 14, 28, 0.85); -webkit-backdrop-filter: none; backdrop-filter: none; } }
      /* Social Feedback a little bigger: title, badge and photo */
      .home-page .home-post .post-feedback-overlay .social-reactions-button,
      .home-page .home-post .post-feedback-overlay .social-reactions-button > .social-feedback-title { font-size: 13.5px !important; }
      .home-page .home-post .post-feedback-overlay .social-reaction-emoji { font-size: 15px !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button small { min-width: 21px; height: 21px; font-size: 11.5px !important; }
      .home-page .home-post .post-feedback-overlay .comment-avatar-zoom { width: 30px !important; height: 30px !important; min-width: 30px !important; min-height: 30px !important; }
      .home-page .home-post .post-feedback-overlay .comment-author-row strong { font-size: 13.5px !important; }

      /* Live Conversation: background media can't be long-pressed or saved; flags fill the avatar circle */
      .online-voice-page .vr-bg { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      .online-voice-page .vr-media-video, .online-voice-page .vr-media-audio audio { pointer-events: none; -webkit-touch-callout: none; -webkit-user-drag: none; }
      .online-voice-page img.voice-flag-avatar { display: block; width: 100% !important; height: 100% !important; object-fit: cover; border-radius: 50%; }
      .online-voice-page .online-person-avatar:has(img.voice-flag-avatar) { background: transparent !important; }


      /* the reply form is a bottom sheet: it can never be cut off, and Send/Back stay in reach */
      .reply-sheet-backdrop { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 3000; display: flex; align-items: flex-end; justify-content: center; background: rgba(2, 6, 18, 0.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
      .reply-sheet-backdrop .post-reply-chat-form { position: relative; margin: 0 !important; width: min(100%, 520px); max-height: min(92dvh, 720px); overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; border-radius: 22px 22px 0 0; padding-bottom: calc(14px + env(safe-area-inset-bottom)); box-sizing: border-box; }
      .reply-sheet-backdrop .reply-chat-buttons { position: sticky; bottom: calc(-14px - env(safe-area-inset-bottom)); padding: 14px 0 2px; background: linear-gradient(to top, #07152d 72%, rgba(7, 21, 45, 0)); }
      .reply-sheet-close { width: 34px; height: 34px; flex: 0 0 auto; border: 0; border-radius: 50%; color: #eaf2ff; background: rgba(255, 255, 255, 0.1); font-size: 16px; line-height: 1; cursor: pointer; }
      @media (min-width: 700px) { .reply-sheet-backdrop { align-items: center; } .reply-sheet-backdrop .post-reply-chat-form { border-radius: 22px; } }

      /* ===== Open Conversation v4: full-screen media with floating avatars ===== */
      /* The bottom bar is solid (no see-through / blur), so it is never faded or half-covered on low-memory phones. */
      .home-page .bottom-nav { background: #030a1e !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; z-index: 500 !important; }
      .home-page { --vr-nav: calc(66px + env(safe-area-inset-bottom, 0px)); }
      .home-page:has(.online-voice-page.vr-full), html.vr-room-active .home-page { padding-bottom: 0; }

      .online-voice-page.vr-full {
        position: relative; display: flex; flex-direction: column; width: 100%; max-width: 560px; margin: 0 auto; padding: 0; gap: 0;
        height: calc(100vh - var(--top-offset, 60px) - var(--vr-nav));
        height: calc(100svh - var(--top-offset, 60px) - var(--vr-nav));
        min-height: 360px; overflow: hidden; isolation: isolate; background: #02091d;
      }
      .vr-bg { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 0; background: radial-gradient(120% 80% at 50% 0%, rgba(16, 185, 129, 0.18), transparent 60%), linear-gradient(160deg, #0c2624, #040c1c); }
      .vr-media-video { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block; background: #000; }
      .vr-bg .vr-media-audio { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; }
      .vr-bg .vr-media-empty { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; min-height: 0; border: 0; border-radius: 0; background: transparent; }
      .vr-bg .vr-media-error { z-index: 3; }
      .vr-shade { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 1; pointer-events: none; background: linear-gradient(to bottom, rgba(2, 9, 29, 0.62) 0, rgba(2, 9, 29, 0) 26%, rgba(2, 9, 29, 0) 52%, rgba(2, 9, 29, 0.78) 100%); }

      .vr-top { position: absolute; top: 12px; left: 0; right: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
      .vr-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; padding: 0; }
      .online-voice-page.vr-full .online-live-status,
      .online-voice-page.vr-full .online-participant-count { display: inline-flex; align-items: center; gap: 8px; padding: 8px 18px; min-height: 40px; background: rgba(3, 12, 26, 0.74); -webkit-backdrop-filter: none; backdrop-filter: none; line-height: 1.2; white-space: nowrap; }
      .online-voice-page.vr-full .online-live-dot { flex: 0 0 auto; margin: 0; }
      .vr-count-n { color: #fff; font-weight: 800; font-variant-numeric: tabular-nums; }

      .vr-notices { position: absolute; top: 104px; left: 50%; z-index: 6; width: min(92%, 420px); transform: translateX(-50%); display: flex; flex-direction: column; gap: 8px; }
      .vr-notices:empty { display: none; }
      .vr-notices .voice-banner { background-color: rgba(3, 12, 26, 0.9); }

      .vr-field { position: relative; flex: 1 1 auto; min-height: 0; margin-top: 104px; z-index: 4; pointer-events: none; }
      .vr-people { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: block; max-height: none; padding: 0; overflow: visible; }
      .vr-person { position: absolute; width: auto; transform: translate(-50%, -50%); pointer-events: auto; transition: left 600ms ease, top 600ms ease; }
      .vr-float { display: flex; flex-direction: column; align-items: center; gap: 4px; animation: vr-bob 5s ease-in-out infinite; animation-delay: var(--vr-delay, 0s); }
      .vr-people.is-still .vr-float { animation: none; }
      @keyframes vr-bob { 0%, 100% { transform: translateY(-3px); } 50% { transform: translateY(3px); } }
      .vr-person .online-person-avatar { --vr-s: var(--vr-size, 64px); width: var(--vr-s) !important; height: var(--vr-s) !important; font-size: calc(var(--vr-s) * 0.52) !important; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45); background: #12202e; }
      .vr-person.is-speaking .online-person-avatar { box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.55), 0 0 26px rgba(52, 211, 153, 0.55); animation: vr-speak 1.2s ease-in-out infinite; }
      @keyframes vr-speak { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
      .vr-badge { right: -2px; bottom: -2px; width: 22px; height: 22px; border: 2px solid #06101c; background: #22e58b; color: #fff; }
      .vr-badge.is-muted { background: #1b2433; }
      .vr-badge.is-live { background: #22e58b; }
      .vr-badge.is-speaking { background: #22e58b; }
      .vr-name { display: block; max-width: 92px; padding: 2px 9px; border-radius: 999px; color: #fff; background: rgba(3, 12, 26, 0.78); font-size: 12px; line-height: 1.35; }
      .vr-people.is-still .vr-name { display: none; }
      .vr-people.is-still .vr-person.is-speaking .vr-name { display: block; }
      .vr-people.is-grid { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 10px 8px; padding: 4px 10px; overflow-y: auto; pointer-events: auto; }
      .vr-people.is-grid .vr-person { position: static; transform: none; }

      .vr-sound-row { position: relative; z-index: 7; flex: 0 0 auto; display: flex; justify-content: center; padding: 0 0 8px; }
      .vr-sound-btn { position: static; transform: none; }
      .online-voice-page.vr-full .vr-media-bar { position: relative; flex: 0 0 auto; margin: 0 12px 4px; z-index: 7; flex-wrap: nowrap; gap: 6px; }
      .online-voice-page.vr-full .vr-now { flex: 1 1 0; padding: 0 12px; min-height: 40px; border-radius: 999px; background: rgba(3, 12, 26, 0.74); }
      .online-voice-page.vr-full .vr-chip { flex: 0 0 auto; min-height: 40px; background: rgba(3, 12, 26, 0.82); -webkit-backdrop-filter: none; backdrop-filter: none; }

      .online-voice-page.vr-full .voice-controls { position: relative; flex: 0 0 auto; bottom: auto; z-index: 8; min-height: 0; flex-direction: row; justify-content: center; align-items: flex-start; gap: 34px; padding: 10px 14px calc(14px + 2px); border: 0; border-radius: 0; background: transparent; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
      .online-voice-page.vr-full .vr-ctl { display: flex; flex-direction: column; align-items: center; gap: 6px; color: #e8f0ff; font-size: 12.5px; font-weight: 700; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8); }
      .online-voice-page.vr-full .vr-ctl .is-live { color: #86efac; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button,
      .online-voice-page.vr-full .vr-ctl .vr-leave { display: grid; place-items: center; padding: 0; width: 76px; height: 76px; max-width: none; min-height: 0; border-radius: 50%; font-size: 26px; color: #fff; }
      .online-voice-page.vr-full .vr-ctl .vr-leave { flex: 0 0 auto; aspect-ratio: 1; width: 62px; height: 62px; margin-top: 7px; font-size: 22px; border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(34, 44, 62, 0.92); }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-muted { background: rgba(34, 44, 62, 0.92); border: 1px solid rgba(255, 255, 255, 0.22); box-shadow: none; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-live { background: linear-gradient(145deg, #10b981, #047857); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.25); }
      .vr-mic-svg { display: block; }

      /* Interest rooms */
      .online-voice-page.vr-full .vr-room-pill { pointer-events: auto; cursor: pointer; border: 1px solid rgba(255, 255, 255, 0.16); color: #e8f0ff; font: inherit; font-size: 14px; font-weight: 700; max-width: calc(100vw - 24px); }
      .vr-room-pill-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 46vw; }
      .vr-room-pill-sep { opacity: 0.5; }
      .vr-room-pill-caret { margin-left: 2px; color: #6ee7b7; font-size: 12px; }
      .vr-rooms-row { display: flex; gap: 8px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; padding: 2px 0 4px; }
      .vr-rooms-row::-webkit-scrollbar { display: none; }
      .vr-room-chip { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 13px; border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 999px; color: #e8f0ff; background: rgba(3, 12, 26, 0.82); font: inherit; font-size: 13px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .vr-room-chip b { min-width: 20px; padding: 1px 6px; border-radius: 999px; background: rgba(52, 211, 153, 0.2); color: #6ee7b7; font-size: 11.5px; text-align: center; }
      .vr-room-chip.is-current { border-color: #34d399; color: #fff; background: rgba(16, 185, 129, 0.28); }
      .vr-room-chip-all { color: #6ee7b7; }
      .vr-room-sheet-note { margin: 0 0 12px; color: #b9c8e6; font-size: 13px; line-height: 1.45; }
      .vr-room-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .vr-room-card { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; min-height: 84px; padding: 12px; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 16px; color: #e8f0ff; background: rgba(255, 255, 255, 0.04); font: inherit; text-align: left; cursor: pointer; }
      .vr-room-card.is-current { border-color: #34d399; background: rgba(16, 185, 129, 0.14); }
      .vr-room-emoji { font-size: 22px; line-height: 1; }
      .vr-room-name { font-size: 15px; font-weight: 800; }
      .vr-room-count { color: #9fb5d3; font-size: 12px; }
      .vr-room-here { position: absolute; top: 10px; right: 10px; padding: 2px 8px; border-radius: 999px; background: #34d399; color: #04211f; font-size: 10.5px; font-weight: 800; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-locked { background: rgba(80, 32, 40, 0.92); border: 1px solid rgba(255, 120, 140, 0.45); opacity: 1; cursor: not-allowed; }
      .online-voice-page.vr-full .vr-ctl .is-locked { color: #ffb4c0; }

      .online-voice-page.vr-full .vr-join-dock { flex-direction: column; align-items: stretch; gap: 8px; padding: 12px 14px calc(14px + 2px); background: linear-gradient(to top, rgba(2, 9, 29, 0.92) 55%, rgba(2, 9, 29, 0)); }
      .online-voice-page.vr-full .vr-join-dock .online-join-button { width: 100%; max-width: none; }
      .online-voice-page.vr-full .vr-join-dock .voice-mic-note { margin: 0; color: #cfe0f7; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8); }

      /* small / short screens: everything shrinks instead of getting covered */
      @media (max-height: 700px) {
        .online-voice-page.vr-full .vr-ctl .online-mic-button { width: 64px; height: 64px; }
        .online-voice-page.vr-full .vr-ctl .vr-leave { width: 54px; height: 54px; flex: 0 0 auto; margin-top: 5px; }
        .vr-notices { top: 96px; } .vr-field { margin-top: 96px; }
        .online-voice-page.vr-full .vr-join-dock .voice-mic-note { display: none; }
      }
      @media (max-height: 560px) {
        .vr-top { flex-direction: row; justify-content: center; top: 8px; gap: 6px; }
        .online-voice-page.vr-full .online-live-status, .online-voice-page.vr-full .online-participant-count { padding: 5px 12px; min-height: 32px; font-size: 12px; }
        .vr-notices { top: 50px; } .vr-field { margin-top: 50px; }
      }
      @media (max-width: 360px) {
        .online-voice-page.vr-full .online-live-status { font-size: 12px; padding: 6px 12px; }
        .online-voice-page.vr-full .online-participant-count { font-size: 13px; padding: 6px 12px; }
      }
      @media (min-width: 700px) {
        .online-voice-page.vr-full { border-radius: 24px; margin-top: 8px; height: calc(100vh - var(--top-offset, 64px) - var(--vr-nav) - 8px); height: calc(100svh - var(--top-offset, 64px) - var(--vr-nav) - 8px); }
        .home-page .bottom-nav { z-index: 500 !important; }
      }
      @media (prefers-reduced-motion: reduce) { .vr-float, .vr-person.is-speaking .online-person-avatar { animation: none; } }
      .vr-dot { width: 8px; height: 8px; border-radius: 50%; background: #fff; opacity: 0; }

      /* sheets follow the visible screen (keyboard-safe) and carry no blur, which is heavy on low-memory phones */
      .voice-sheet-backdrop, .reply-sheet-backdrop { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: rgba(2, 6, 18, 0.82) !important; }
      .reply-sheet-backdrop .post-reply-chat-form { max-height: min(96%, 720px) !important; }
      .voice-sheet-backdrop.is-compact .voice-mic-note, .voice-sheet-backdrop.is-compact .voice-privacy { display: none; }
      .voice-sheet-backdrop.is-compact .voice-sheet-head { padding-top: 8px; padding-bottom: 2px; }
      .voice-sheet-backdrop.is-compact .voice-sheet-foot { padding-top: 8px; padding-bottom: 8px; }

      /* lite mode for old / low-memory phones: no blur, no ambient motion, lighter shadows */
      html.gw-lite *, html.gw-lite *::before, html.gw-lite *::after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
      html.gw-lite .vr-float, html.gw-lite .vr-person.is-speaking .online-person-avatar { animation: none !important; }
      html.gw-lite .vr-person .online-person-avatar { box-shadow: none; }
      html.gw-lite .vr-person { transition: none; }
      .vr-novideo { font-size: 13px; }

      /* plain-width fallbacks (same result as the min() rules above, but understood by old Chrome) */
      .voice-sheet { width: 100%; max-width: 460px; }
      .reply-sheet-backdrop .post-reply-chat-form { width: 100%; max-width: 520px; }
      .vr-notices { width: 92%; max-width: 420px; }
      .voice-zoom img { max-height: 80vh; }
    `}</style>
  );
}
const HomeStyles = memo(HomeStylesInner);
HomeStyles.displayName = "HomeStyles";
export default Home;cd /workspaces/jambo