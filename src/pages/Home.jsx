import SocialLifeLanding from "../components/social/SocialLifeLanding";
import { createPortal } from "react-dom";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  memo,
  Fragment,
} from "react";
import { X, Menu, Info, HelpCircle, ShieldCheck, Music, Users, Eye, EyeOff, Share2, Sparkles, Play, Pause, RotateCcw, RotateCw, SkipForward, Video, VideoOff, Volume2, VolumeX, ArrowLeft, ImageIcon, SendHorizontal } from "lucide-react";
import countries from "world-countries";

const API_URL = "https://kitchenbrain.cucina656.workers.dev";

const CATEGORY_TABS = [
  { key: "online", label: "Rooms", emoji: "\u{1F399}\uFE0F" },
  { key: "social-life", label: "Friends", emoji: "\u{1F44B}" },
];
const HOME_TAB_KEY = "gwamo-home-tab";

// ---- Languages: English and Kinyarwanda (chosen in the menu, remembered on this phone) ----
const GWAMO_LANG_KEY = "gwamo-lang";
const GWAMO_LANGS = [
  { code: "en", label: "English" },
  { code: "rw", label: "Kinyarwanda" },
];
const GWAMO_TEXT = {
  en: {
    tab_online: "Online", tab_friends: "Friends", close: "Close", view_hide: "Hide", view_show: "Show",
    camera: "Camera", camera_on: "Camera on", camera_opening: "Opening\u2026",
    tagline: "Talk. Connect. Make friends.",
    menu_about: "About Gwamo", menu_help: "Help", menu_privacy: "Privacy policy", menu_language: "Language",
    live: "LIVE", opening_soon_caps: "OPENING SOON", opening_soon: "Opening soon",
    all_rooms: "All rooms", choose_room: "Choose a room",
    join_room: "Join {room}", welcome_back_room: "Welcome back \u00b7 {room}",
    join_now: "Join now", continue_as: "Continue as {name}", connecting: "Connecting\u2026",
    talking_all: ({ n }) => `${n} ${n === 1 ? "person" : "people"} talking across all rooms. `,
    talking_all_sheet: ({ n }) => `${n} ${n === 1 ? "person is" : "people are"} talking across all rooms.`,
    moves_you: " Picking another room moves you there.",
    n_talking: "{n} talking", be_first: "Be the first", youre_here: "You're here", selected: "Selected",
    welcome_back_user: "Welcome back, {name}.", quick_join: "Quick join, no account needed.",
    welcome_back_name: "Welcome back, {name}", not_you: "Not you? Edit",
    phone: "Phone number", username: "Username", shown_to_others: "(shown to others)", your_name: "Your name",
    profile_photo: "Photo or video", optional: "(optional)", looks_good: "Looks good.", no_photo: "A photo or a short video (15 s). None? Your country flag is used.",
    badge_photo: "Photo", badge_video: "Video",
    status_listen: ({ n }) => `\u{1F3A7} You're listening to ${n} ${n === 1 ? "person" : "people"} live`,
    status_empty: "\u{1F319} Quiet right now. Invite somebody!",
    status_in: "\u{1F399}\uFE0F You're in \u00b7 tap the mic to speak",
    status_speaking: "\u{1F534} Your mic is on \u00b7 everyone hears you",
    empty_title: "It's quiet right now",
    empty_body: "Be the first to talk. Everyone who opens Gwamo will hear you, and you can invite friends.",
    share: "Share", share_invite: "Invite friends", share_copied: "Link copied",
    card_title: "Your invite card", card_share: "Share", card_save: "Save picture", card_making: "Making your card\u2026",
    share_text: ({ n }) => (n > 0 ? `I'm on Gwamo Live with ${n} people. Come listen and talk:` : "Come talk live with me on Gwamo:"),
    invited: ({ name }) => `\u{1F44B} ${name} invited you to Gwamo Live`,
    joined: ({ name }) => `${name} joined`,
    guide1: "\u{1F3A7} You're already listening. Voices play right here.",
    guide2: "\u{1F449} Tap Connect now to join and talk.",
    guide3: "Once you're in: \u{1F4AC} write, \u2764\uFE0F react, \u{1F399}\uFE0F talk.",
    guide_next: "Next", guide_done: "Got it",
    chat_placeholder: "Write a message\u2026", chat_send: "Send", chat_join_first: "Connect now to write.",
    uploading: "Uploading\u2026", change: "Change", add: "Add", remove: "Remove",
    privacy_note: "Your phone number stays private. Others only see your username and photo or flag.",
    muted_note: "You join muted. Your microphone is only on when you tap the mic.",
    no_video: "This phone cannot show this video, but you can still hear it.",
    reconnecting: "Reconnecting\u2026", connection_lost: "Connection lost. Trying to get you back in\u2026", rejoin: "Rejoin",
    tap_sound_on: "Tap to turn on sound", tap_for_sound: "Tap for sound",
    music_video: "Music & video", music: "Music", video: "Video", next: "Next", add_media: "Add media", wish_menu: "Market wall", reset_layout: "Reset button positions", tab_home: "Home",
    leave: "Leave", tap_to_talk: "Tap to talk", mic_live: "Mic is live", mic_paused: "Mic paused by admin",
    mic_paused_msg: "An admin has paused your mic. You can still listen.",
    listen: "Listen", listening: "Listening", stop: "Stop", listen_hint: "Hear the room without joining.",
    listen_failed: "Could not start listening. Check your connection and try again.",
    online_now: ({ n }) => `${n} ${n === 1 ? "person" : "people"} on Gwamo right now`,
    online_rooms: "online", online_friends: "in Friends", online_you: "You are counted too.",
    meeting: "Online", meet_now: "Connect now",
  },
  rw: {
    tab_online: "Inama", tab_friends: "Inshuti", close: "Funga", view_hide: "Hisha", view_show: "Erekana",
    camera: "Kamera", camera_on: "Kamera iriho", camera_opening: "Irafunguka\u2026",
    tagline: "Ganira. Menyana. Gira inshuti.",
    menu_about: "Ibyerekeye Gwamo", menu_help: "Ubufasha", menu_privacy: "Ibanga ry'amakuru", menu_language: "Ururimi",
    live: "IKIGANIRO KIRI KUBA", opening_soon_caps: "BIRAZA VUBA", opening_soon: "Biraza vuba",
    all_rooms: "Icumba byose", choose_room: "Hitamo icyumba",
    join_room: "Injira mu {room}", welcome_back_room: "Murakaza neza \u00b7 {room}",
    join_now: "Injira ubu", continue_as: "Komeza nka {name}", connecting: "Birahuza\u2026",
    talking_all: ({ n }) => `Abantu ${n} bari kuganira mu byumba byose. `,
    talking_all_sheet: ({ n }) => `Abantu ${n} bari kuganira mu byumba byose.`,
    moves_you: " Nuhitamo ikindi cyumba, urahita ukijyamo.",
    n_talking: "{n} bari kuganira", be_first: "Ba uwa mbere", youre_here: "Uri hano", selected: "Cyatoranyijwe",
    welcome_back_user: "Murakaza neza nanone, {name}.", quick_join: "Injira vuba, nta konti ikenewe.",
    welcome_back_name: "Murakaza neza nanone, {name}", not_you: "Si wowe? Hindura",
    phone: "Nimero ya telefoni", username: "Izina", shown_to_others: "(abandi bazaribona)", your_name: "Izina ryawe",
    profile_photo: "Ifoto cyangwa video", optional: "(si ngombwa)", looks_good: "Ni byiza.", no_photo: "Ifoto cyangwa video ngufi (amasegonda 15). Nta na kimwe? Hazakoreshwa ibendera ry'igihugu cyawe.",
    badge_photo: "Ifoto", badge_video: "Video",
    status_listen: ({ n }) => `\u{1F3A7} Urimo kumva abantu ${n} bari live`,
    status_empty: "\u{1F319} Ubu hacecetse. Tumira umuntu!",
    status_in: "\u{1F399}\uFE0F Winjiye \u00b7 kanda mikoro uvuge",
    status_speaking: "\u{1F534} Mikoro irafunguye \u00b7 bose barakumva",
    empty_title: "Ubu hacecetse",
    empty_body: "Ba uwa mbere uvuge. Uzafungura Gwamo wese azakumva, kandi ushobora gutumira inshuti.",
    share: "Sangiza", share_invite: "Tumira inshuti", share_copied: "Link yakoporowe",
    card_title: "Ikarita yawe y'ubutumire", card_share: "Sangiza", card_save: "Bika ifoto", card_making: "Ikarita irimo gukorwa\u2026",
    share_text: ({ n }) => (n > 0 ? `Ndi kuri Gwamo Live n'abantu ${n}. Ngwino wumve kandi uvuge:` : "Ngwino tuganire live kuri Gwamo:"),
    invited: ({ name }) => `\u{1F44B} ${name} agutumiye kuri Gwamo Live`,
    joined: ({ name }) => `${name} yinjiye`,
    guide1: "\u{1F3A7} Uri kumva. Amajwi yumvikanira hano.",
    guide2: "\u{1F449} Kanda Connect now winjire uvuge.",
    guide3: "Numara kwinjira: \u{1F4AC} andika, \u2764\uFE0F shimagiza, \u{1F399}\uFE0F vuga.",
    guide_next: "Komeza", guide_done: "Ndabyumvise",
    chat_placeholder: "Andika ubutumwa\u2026", chat_send: "Ohereza", chat_join_first: "Banza winjire kugira ngo wandike.",
    uploading: "Birimo koherezwa\u2026", change: "Hindura", add: "Ongeraho", remove: "Kuraho",
    privacy_note: "Nimero yawe ya telefoni ntigaragara. Abandi babona izina ryawe n'ifoto cyangwa ibendera gusa.",
    muted_note: "Winjira mikoro ifunze. Ifunguka gusa iyo ukanze kuri mikoro.",
    no_video: "Iyi telefoni ntishobora kwerekana aya mashusho, ariko urumva amajwi.",
    reconnecting: "Birongera guhuza\u2026", connection_lost: "Interineti yacitse. Turagerageza kukugarura\u2026", rejoin: "Ongera winjire",
    tap_sound_on: "Kanda ufungure amajwi", tap_for_sound: "Kanda wumve amajwi",
    music_video: "Indirimbo n'amashusho", music: "Indirimbo", video: "Amashusho", next: "Ikurikira", add_media: "Ongeraho media", wish_menu: "Isoko", reset_layout: "Subiza buto aho zari", tab_home: "Ahabanza",
    leave: "Sohoka", tap_to_talk: "Kanda uvuge", mic_live: "Mikoro irafunguye", mic_paused: "Mikoro yahagaritswe n'umuyobozi",
    mic_paused_msg: "Umuyobozi yahagaritse mikoro yawe. Ushobora gukomeza kumva.",
    listen: "Umva", listening: "Urimo kumva", stop: "Hagarika", listen_hint: "Umva ibiganiro utinjiye.",
    listen_failed: "Ntibishobotse gutangira kumva. Reba interineti yawe wongere ugerageze.",
    online_now: ({ n }) => `Abantu ${n} bari kuri Gwamo ubu`,
    online_rooms: "mu Nama", online_friends: "mu Nshuti", online_you: "Nawe urabaruwe.",
    meeting: "Inama", meet_now: "Connect now",
  },
};
const GwamoLangContext = createContext("en");
function gwamoStartLang() {
  try {
    const saved = localStorage.getItem(GWAMO_LANG_KEY);
    if (GWAMO_LANGS.some((l) => l.code === saved)) return saved;
  } catch (error) { /* private mode */ }
  const nav = typeof navigator !== "undefined" ? String(navigator.language || "").toLowerCase() : "";
  return nav.startsWith("rw") || nav.startsWith("kin") ? "rw" : "en";
}
function useT() {
  const lang = useContext(GwamoLangContext);
  return useCallback((key, vars = {}) => {
    const value = (GWAMO_TEXT[lang] && GWAMO_TEXT[lang][key]) ?? GWAMO_TEXT.en[key] ?? key;
    if (typeof value === "function") return value(vars);
    return String(value).replace(/\{(\w+)\}/g, (match, name) => (vars[name] !== undefined ? vars[name] : match));
  }, [lang]);
}

// About / Help / Privacy in both languages. Room names are not listed here on purpose:
// rooms are managed in King, so this text stays right when rooms are renamed.
const INFO_CONTENT = {
  about: {
    title: "About Gwamo",
    eyebrow: "Talk first. Then become friends.",
    body:
      "Gwamo is where people meet through real conversation. Join a live room about something you care about, talk or just listen, and turn the people you click with into friends.",
    sections: [
      { title: "\u{1F399}\uFE0F Live rooms", body: "Press mic icon on screen, listen in, and tap the mic when you want to talk, and talk to any one on page, while listning to music or whatching video." },
      { title: "\u{1F44B} Make friends", body: "Play the Friend Game, share your vibe and interests, and find people who match you." },
      { title: "\u{1F4D6} Friendship Stories", body: "Real friendships that started on Gwamo." },
      { title: "\u{1F6E1}\uFE0F Safe by design", body: "Your phone number stays private. Moderators can pause, remove or block anyone who breaks the rules." },
    ],
  },
  help: {
    title: "Help",
    body:
      "Rooms: pick a room with the chips above the Join button (or tap All rooms), then tap Join. You join muted; tap the mic to talk. Tap the room name at the top to switch rooms. Friends: tap Find Friends to play the Friend Game and create your friend card.",
  },
  privacy: {
    title: "Privacy Policy",
    eyebrow: "Your safety and trust matter.",
    body:
      "Gwamo asks for your phone number so each person is real and so moderators can stop abuse. Other people only see your username, photo or country flag, and what you put on your friend card. We never sell your data. Contact the Gwamo team to have your data deleted.",
  },
};
const INFO_CONTENT_RW = {
  about: {
    title: "Ibyerekeye Gwamo",
    eyebrow: "Banza muganire. Hanyuma mube inshuti.",
    body:
      "Gwamo ni ahantu abantu bahurira binyuze mu biganiro nyabyo. Injira mu cyumba cy'uruganiriro ukore Inama na bandi, uvuge cyangwa wumve gusa, maze abo muhuje bakubere inshuti.",
    sections: [
      { title: "\u{1F399}\uFE0F Ibyumba by'ibiganiro", body: "Hitamo icyumba ku rutonde ruri ahanditse Ibyumba, wumve ibiganiro, maze ukande kuri mikoro igihe ushaka kuvuga. Buri cyumba gifite abantu bacyo, indirimbo n'amashusho byacyo." },
      { title: "\u{1F44B} Gira inshuti", body: "Kina umukino w'inshuti, ugaragaze uko wiyumva n'ibyo ukunda, maze ubone abantu muhuje." },
      { title: "\u{1F4D6} Inkuru z'ubucuti", body: "Inkuru z'ubucuti nyabwo bwatangiriye kuri Gwamo." },
      { title: "\u{1F6E1}\uFE0F Umutekano", body: "Nimero yawe ya telefoni ntigaragara. Abayobozi bashobora guhagarika, gusohora cyangwa gukumira uwica amategeko." },
    ],
  },
  help: {
    title: "Ubufasha",
    body:
      "Ibyumba: hitamo icyumba hejuru ya buto yo kwinjira (cyangwa ukande Ibyumba byose), hanyuma ukande Injira. Winjira mikoro ifunze; kanda kuri mikoro kugira ngo uvuge. Kanda ku izina ry'icyumba hejuru kugira ngo uhindure icyumba. Inshuti: kanda Shaka inshuti ukine umukino w'inshuti, ukore ikarita yawe.",
  },
  privacy: {
    title: "Ibanga ry'amakuru",
    eyebrow: "Umutekano wawe n'icyizere cyawe ni ingenzi.",
    body:
      "Gwamo isaba nimero yawe ya telefoni kugira ngo buri muntu abe ari umuntu nyawe, kandi abayobozi bashobore guhagarika abahohotera abandi. Abandi babona izina ryawe, ifoto cyangwa ibendera ry'igihugu cyawe, n'ibyo washyize ku ikarita yawe y'inshuti gusa. Ntitujya tugurisha amakuru yawe. Vugana n'itsinda rya Gwamo niba ushaka ko amakuru yawe asibwa.",
  },
};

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

// ==========================================
// MAIN HOME COMPONENT
// ==========================================
function Home() {
  const [activeCategory, setActiveCategory] = useState(() => {
    if (typeof window !== "undefined" && /^\/(live|i\/)/.test(window.location.pathname)) return "online"; // shared links land in the live room
    try {
      const saved = localStorage.getItem(HOME_TAB_KEY);
      return CATEGORY_TABS.some((tab) => tab.key === saved) ? saved : "online";
    } catch (error) {
      return "online";
    }
  });
  const [showInfoModal, setShowInfoModal] = useState(null);
  const [showWishes, setShowWishes] = useState(false);
  const [mediaAsk, setMediaAsk] = useState(false); // "Add media" chosen in the menu
  const [cleanView, setCleanView] = useState(false); // eye button: show only the media (LIVE and Online stay)
  const [lang, setLang] = useState(gwamoStartLang);
  const chooseLang = useCallback((code) => {
    setLang(code);
    try { localStorage.setItem(GWAMO_LANG_KEY, code); } catch (error) { /* private mode */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang === "rw" ? "rw" : "en"; }, [lang]);

  const openTab = useCallback((key) => {
    setActiveCategory(key);
    try { localStorage.setItem(HOME_TAB_KEY, key); } catch (error) { /* private mode */ }
    window.scrollTo(0, 0);
  }, []);

  const tabText = GWAMO_TEXT[lang] || GWAMO_TEXT.en;
  return (
    <GwamoLangContext.Provider value={lang}>
    <div className={`home-page${activeCategory === "social-life" ? " is-social-life-mode" : ""}`}>
      <GwamoTopBar onOpenInfo={setShowInfoModal} lang={lang} onLang={chooseLang} page={activeCategory === "online" ? "room" : "friends"}
        onAddMedia={() => { if (activeCategory !== "online") openTab("online"); setMediaAsk(true); }} onOpenWishes={() => setShowWishes(true)} onHome={() => openTab("online")} />
      {activeCategory === "online" ? <OnlineVoiceLanding mediaAsk={mediaAsk} onMediaAskDone={() => setMediaAsk(false)} clean={cleanView} /> : <SocialLifeLanding lang={lang} />}
      {showInfoModal && <InfoModal topic={showInfoModal} onClose={() => setShowInfoModal(null)} />}
      {showWishes && <WishWall onClose={() => setShowWishes(false)} />}
      <nav className="bottom-nav" aria-label="Primary">
        <div className="bottom-nav-scroll">
          <button
            type="button"
            key="home"
            className={`bottom-nav-item bottom-nav-home${activeCategory === "online" && !cleanView && !showWishes ? " is-active" : ""}`}
            aria-current={activeCategory === "online" && !showWishes ? "page" : undefined}
            onClick={() => { setShowWishes(false); setCleanView(false); openTab("online"); try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { /* ignore */ } }}
          >
            <span className="bottom-nav-icon" aria-hidden="true">{"\u{1F3E0}"}</span>
            <span>{tabText.tab_home}</span>
          </button>
          {CATEGORY_TABS.map((tab, index) => {
            const isActive = activeCategory === tab.key;
            const eye = index === 1 ? (
              <button
                type="button"
                key="eye"
                className={`bottom-nav-item bottom-nav-eye${cleanView && activeCategory === "online" ? " is-on" : ""}`}
                aria-pressed={cleanView && activeCategory === "online"}
                onClick={() => {
                  if (activeCategory !== "online") { openTab("online"); setCleanView(true); return; }
                  setCleanView((value) => !value);
                }}
              >
                <span className="bottom-nav-icon" aria-hidden="true">
                  {cleanView && activeCategory === "online" ? <EyeOff size={21} strokeWidth={2.2} /> : <Eye size={21} strokeWidth={2.2} />}
                </span>
                <span>{cleanView && activeCategory === "online" ? tabText.view_show : tabText.view_hide}</span>
              </button>
            ) : null;
            return [eye, (
              <button
                type="button"
                key={tab.key}
                className={`bottom-nav-item${tab.key === "online" ? (showWishes ? " is-active" : "") : isActive ? " is-active" : ""}`}
                onClick={() => (tab.key === "online" ? setShowWishes(true) : openTab(tab.key))}
                aria-current={tab.key !== "online" && isActive ? "page" : undefined}
              >
                {tab.key === "online" ? (
                  <>
                    <span className="bottom-nav-icon" aria-hidden="true">{"\u{1F6CD}\uFE0F"}</span>
                    <span className="bottom-nav-wish">{tabText.wish_menu}</span>
                  </>
                ) : (
                  <>
                    <span className="bottom-nav-icon" aria-hidden="true">{tab.emoji}</span>
                    <span>{tab.key === "social-life" ? tabText.tab_friends : tab.label}</span>
                  </>
                )}
              </button>
            )];
          })}
        </div>
      </nav>
      <HomeStyles />
    </div>
    </GwamoLangContext.Provider>
  );
}

// ---- Live visitors: a red dot with how many people have Gwamo open right now ----
const GWAMO_PRESENCE_KEY = "gwamo-presence-id";
const GWAMO_PRESENCE_EVERY_MS = 30000;
function gwamoPresenceId() {
  try {
    let id = localStorage.getItem(GWAMO_PRESENCE_KEY);
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(id || "")) {
      id = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, "");
      localStorage.setItem(GWAMO_PRESENCE_KEY, id);
    }
    return id;
  } catch (error) { return ""; }
}
function useGwamoPresence(page) {
  const [counts, setCounts] = useState(null);
  const pageRef = useRef(page);
  pageRef.current = page;
  const beat = useCallback(async () => {
    if (typeof document !== "undefined" && document.hidden) return;
    const id = gwamoPresenceId();
    if (!id) return;
    try {
      const res = await fetch(`${API_URL}/api/presence`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, page: pageRef.current }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) setCounts({ total: Number(data.total) || 0, rooms: Number(data.rooms) || 0, friends: Number(data.friends) || 0 });
    } catch (error) { /* offline: keep the last number */ }
  }, []);
  useEffect(() => {
    beat();
    const timer = setInterval(beat, GWAMO_PRESENCE_EVERY_MS);
    const onShow = () => { if (!document.hidden) beat(); };
    // Closing the page removes this visitor at once instead of waiting for the timeout.
    const onLeave = () => {
      const id = gwamoPresenceId();
      try { if (id && navigator.sendBeacon) navigator.sendBeacon(`${API_URL}/api/presence`, JSON.stringify({ id, leave: true })); } catch (error) { /* ignore */ }
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("pagehide", onLeave);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", onShow); window.removeEventListener("pagehide", onLeave); };
  }, [beat]);
  useEffect(() => { beat(); }, [page, beat]); // switching tab updates the room/friends split right away
  return counts;
}
function GwamoPresence({ page }) {
  const t = useT();
  const counts = useGwamoPresence(page);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const lastRef = useRef(null);
  useEffect(() => {
    if (!counts) return undefined;
    const before = lastRef.current;
    lastRef.current = counts.total;
    if (before === null || counts.total <= before) return undefined;
    setBump(true); // someone new arrived: the number pops once
    const timer = setTimeout(() => setBump(false), 900);
    return () => clearTimeout(timer);
  }, [counts]);
  if (!counts || counts.total < 1) return null;
  return (
    <span className="gw-presence-wrap">
      <button type="button" className={`gw-presence${bump ? " is-new" : ""}`} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={t("online_now", { n: counts.total })}>
        <span className="gw-presence-dot" aria-hidden="true"></span>
        <span className="gw-presence-n" aria-live="polite">{counts.total}</span>
      </button>
      {open && <span className="dropdown-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}
      {open && (
        <span className="gw-presence-pop" role="status">
          <strong><span className="gw-presence-dot" aria-hidden="true"></span>{t("online_now", { n: counts.total })}</strong>
          <span className="gw-presence-split">
            <span>{"\u{1F399}\uFE0F"} {counts.rooms} {t("online_rooms")}</span>
            <span>{"\u{1F44B}"} {counts.friends} {t("online_friends")}</span>
          </span>
          <small>{t("online_you")}</small>
        </span>
      )}
    </span>
  );
}

const GwamoTopBar = memo(function GwamoTopBar({ onOpenInfo, lang, onLang, page, onAddMedia, onOpenWishes, onHome }) {
  const t = useT();
  const [showMenu, setShowMenu] = useState(false);
  const closeMenu = () => setShowMenu(false);
  const open = (topic) => () => { closeMenu(); onOpenInfo(topic); };
  return (
    <header className="feedx-topbar">
      <div className="feedx-topbar-inner">
        <div className="gwamo-brand">
          <h1 className="feedx-logo" onClick={onHome} style={onHome ? { cursor: "pointer" } : undefined}>Gwamo</h1>
          <GwamoPresence page={page} />
          <span className="gwamo-tagline">{t("tagline")}</span>
        </div>
        <div className="topbar-actions">
          <GwamoChatLamp onHome={onHome} page={page} />
          <button type="button" className="menu-button" onClick={() => setShowMenu((value) => !value)} aria-label="Menu" aria-haspopup="true" aria-expanded={showMenu}>
            <Menu size={24} strokeWidth={2} />
          </button>
          {showMenu && <div className="dropdown-backdrop" onClick={closeMenu} aria-hidden="true" />}
          {showMenu && (
            <div className="dropdown-menu account-dropdown">
              <div className="gwamo-lang-row" role="group" aria-label={t("menu_language")}>
                <span aria-hidden="true">{"\u{1F310}"}</span>
                {GWAMO_LANGS.map((l) => (
                  <button type="button" key={l.code} className={`gwamo-lang-btn${lang === l.code ? " is-active" : ""}`} aria-pressed={lang === l.code} onClick={() => { onLang(l.code); closeMenu(); }}>{l.label}</button>
                ))}
              </div>
              {onAddMedia && <button type="button" className="dropdown-item" onClick={() => { closeMenu(); onAddMedia(); }}><Music size={18} aria-hidden="true" />{t("add_media")}</button>}
              <button type="button" className="dropdown-item" onClick={() => { closeMenu(); window.dispatchEvent(new Event("gwamo-reset-layout")); }}><RotateCcw size={18} aria-hidden="true" />{t("reset_layout")}</button>
              <button type="button" className="dropdown-item" onClick={open("about")}><Info size={18} aria-hidden="true" />{t("menu_about")}</button>
              <button type="button" className="dropdown-item" onClick={open("help")}><HelpCircle size={18} aria-hidden="true" />{t("menu_help")}</button>
              <button type="button" className="dropdown-item" onClick={open("privacy")}><ShieldCheck size={18} aria-hidden="true" />{t("menu_privacy")}</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});

// 💬 in the top bar, next to the menu: opens the live group chat. It glows like a lamp while someone writes,
// and shows how many new messages came while the chat was closed.
function GwamoChatLamp({ onHome, page }) {
  const [sig, setSig] = useState({ unread: 0, typing: false });
  useEffect(() => {
    const on = (e) => setSig({ unread: Number(e.detail?.unread) || 0, typing: Boolean(e.detail?.typing) });
    window.addEventListener("gwamo-chat-signal", on);
    return () => window.removeEventListener("gwamo-chat-signal", on);
  }, []);
  const lit = sig.unread > 0 || sig.typing;
  const open = () => {
    if (page !== "online" && onHome) { onHome(); setTimeout(() => window.dispatchEvent(new Event("gwamo-open-chat")), 250); return; }
    window.dispatchEvent(new Event("gwamo-open-chat"));
  };
  return (
    <button type="button" className={`gw-chat-lamp${lit ? " is-lit" : ""}${sig.typing ? " is-typing" : ""}`} onClick={open} aria-label={sig.unread ? `Chat, ${sig.unread} new` : "Chat"}>
      <span aria-hidden="true">{"\u{1F4AC}"}</span>
      {sig.unread > 0 && <b className="gw-chat-lamp-count">{sig.unread > 9 ? "9+" : sig.unread}</b>}
    </button>
  );
}

const VOICE_PROFILE_KEY = "gwamo-voice-profile";
// While this browser is talking in the room (any tab), other Gwamo tabs of this browser stay silent,
// so nobody hears their own voice played back by a second tab.
const VOICE_LIVE_TAB_KEY = "gwamo-voice-live-at";
const VOICE_LIVE_TAB_FRESH_MS = 12000;
function voiceOtherTabLive() {
  try { return Date.now() - Number(localStorage.getItem(VOICE_LIVE_TAB_KEY) || 0) < VOICE_LIVE_TAB_FRESH_MS; } catch (e) { return false; }
}
const VOICE_ROOM_KEY = "gwamo-voice-room";
const VOICE_FALLBACK_ROOM = { slug: "general", name: "Love", emoji: "\u2764\uFE0F", count: 0, sort_order: 0 };
// Room names are saved in English; in Kinyarwanda these known names are shown translated.
// A name typed in King that is not in this list is shown as typed.
const VOICE_ROOM_NAMES_RW = {
  "love": "Urukundo",
  "friendship": "Ubucuti",
  "money": "Amafaranga",
  "success": "Intsinzi",
  "recognition": "Kumenyekana",
  "happiness": "Ibyishimo",
  "movie": "Filimi",
  "opportunities": "Amahirwe"
};
function voiceRoomLabel(room, lang) {
  if (!room || lang !== "rw") return room;
  const rw = VOICE_ROOM_NAMES_RW[String(room.name || "").trim().toLowerCase()];
  return rw ? { ...room, name: rw } : room;
}
// Busiest rooms first; rooms with the same number keep the order set in King.
function voiceSortRooms(rooms) {
  return [...(rooms || [])].sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0) || (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
}
const VOICE_VISITOR_KEY = "gwamo-voice-visitor";
// Shared music/video playlist (managed with the Romantic Stories PIN). Media is silenced while anyone speaks.
const VOICE_MEDIA_LEVEL = 0.85;
const VOICE_DUCK_RESTORE_MS = 100; // the detector already waits 0.8 s for the end of talking
const VOICE_UPLOAD_PIECE = 20 * 1024 * 1024; // big files go up in 20 MB pieces, so any size works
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

// The live camera picture of a person, if their camera is on.
function voiceCameraTrack(p) {
  try {
    const pubs = p.videoTrackPublications ? Array.from(p.videoTrackPublications.values()) : [];
    const pub = pubs.find((x) => x.source === "camera" && x.track && !x.isMuted);
    return pub ? pub.track : null;
  } catch (e) { return null; }
}

// ---- Intel camera ----
// The camera goes straight to LiveKit through the phone's own video encoder, like video-call apps, so the
// picture follows every move with no extra delay. Litho (light lift + clarity) is done where the picture is
// shown: a tiny light reading once a second sets a brightness/contrast on the video, which costs almost nothing.
function voiceCameraMessage(err) {
  const name = err?.name || "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Camera access is blocked. Allow the camera for this site in your browser settings, then tap the camera again.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No camera was found on this device.";
  if (name === "NotReadableError") return "Your camera is being used by another app. Close it and try again.";
  return "The camera could not be started.";
}

// ---- Who is talking, measured on this phone ----
// Decides "someone is talking" the way a person hears it, so the background media never guesses:
// - only the voice band (about 250-3500 Hz) is measured, so drums and bass in music don't count;
// - a voice has to last about 0.3 s before the media goes quiet, so a cough, a click or a
//   tap on the phone never pauses it;
// - the media stays quiet through the short gaps between words, and comes back 0.7 s after the voice ends;
// - each line learns its own steady background level (a fan, or music leaking from someone's speaker) within
//   a few seconds, so steady sound never counts as talking;
// - my own microphone is not used here, so my media can't hear itself through my mic and pause itself.
const VAD_TICK_MS = 50;
const VAD_WINDOW = 8;       // look at the last 8 readings (0.4 s)
const VAD_NEEDED = 6;       // 6 of them must be voice (about 0.3 s of real talking)
const VAD_RELEASE_MS = 700; // quiet this long = the person has finished
class VoiceActivityMeter {
  constructor(onChange) {
    this.onChange = onChange;
    this.items = new Map();
    this.ctx = null;
    this.timer = null;
    this.lastVoice = 0;
    this.state = { speaking: false, working: false };
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { this.ctx = new AC(); } catch (e) { return false; }
      const wake = () => { this.ctx?.resume().catch(() => {}); };
      document.addEventListener("pointerdown", wake, { capture: true, passive: true });
      document.addEventListener("keydown", wake, { capture: true });
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return true;
  }
  add(id, mst) {
    if (!id || !mst || this.items.has(id) || !this.ensure()) return;
    try {
      const src = this.ctx.createMediaStreamSource(new MediaStream([mst]));
      // two high-pass steps remove bass and drums strongly; a low-pass removes cymbals and hiss
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 280;
      const hp2 = this.ctx.createBiquadFilter();
      hp2.type = "highpass"; hp2.frequency.value = 280;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 3400;
      const an = this.ctx.createAnalyser();
      an.fftSize = 1024;
      src.connect(hp); hp.connect(hp2); hp2.connect(lp); lp.connect(an);
      this.items.set(id, { src, an, buf: new Float32Array(an.fftSize), floor: 0.004, hist: [] });
      if (!this.timer) this.timer = setInterval(() => this.tick(), VAD_TICK_MS);
    } catch (e) { /* this browser can't meter this track; the server signal is used */ }
  }
  remove(id) {
    const it = this.items.get(id);
    if (!it) return;
    try { it.src.disconnect(); } catch (e) { /* ignore */ }
    this.items.delete(id);
    if (!this.items.size) this.clear();
  }
  clear() {
    for (const it of this.items.values()) { try { it.src.disconnect(); } catch (e) { /* ignore */ } }
    this.items.clear();
    clearInterval(this.timer);
    this.timer = null;
    this.lastVoice = 0;
    this.emit(false, false);
  }
  tick() {
    let started = false;
    let anyLoud = false;
    for (const it of this.items.values()) {
      it.an.getFloatTimeDomainData(it.buf);
      let s = 0;
      for (let i = 0; i < it.buf.length; i += 2) s += it.buf[i] * it.buf[i];
      const rms = Math.sqrt(s / (it.buf.length / 2));
      const loud = rms > Math.max(0.012, it.floor * 3);
      // background level: drops quickly in silences, rises within about 3 s under steady sound
      it.floor += (rms - it.floor) * (rms < it.floor ? 0.3 : loud ? 0.009 : 0.03);
      it.hist.push(loud);
      if (it.hist.length > VAD_WINDOW) it.hist.shift();
      if (loud) anyLoud = true;
      if (it.hist.filter(Boolean).length >= VAD_NEEDED) started = true;
    }
    const now = Date.now();
    // Start only on real talking; once talking, any voice reading keeps it going (gaps between words).
    if (started || (this.state.speaking && anyLoud)) this.lastVoice = now;
    const speaking = this.lastVoice > 0 && now - this.lastVoice < VAD_RELEASE_MS;
    this.emit(speaking, this.ctx?.state === "running");
  }
  emit(speaking, working) {
    if (speaking === this.state.speaking && working === this.state.working) return;
    this.state = { speaking, working };
    this.onChange(this.state);
  }
}

// Profile photo before upload: kept exactly as taken (no light, colour, contrast or sharpness changes).
// Only a very big photo is made smaller so it uploads and opens fast; the picture itself stays the same.
async function voiceCleanPhoto(file) {
  if (!file || file.type === "image/gif") return file;
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise((resolve, reject) => { const im = new Image(); im.onload = () => resolve(im); im.onerror = reject; im.src = url; });
    URL.revokeObjectURL(url);
    const side = Math.max(img.naturalWidth, img.naturalHeight);
    if (side <= 1600 && file.size <= 2.5 * 1024 * 1024) return file; // already fine: upload the original
    const scale = Math.min(1, 1600 / side);
    const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.94));
    if (!blob) return file;
    return new File([blob], (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch (e) {
    return file;
  }
}

// Reads a picked profile video: its length, and a still picture from it (used where video can't play).
const VOICE_MAX_PROFILE_VIDEO_BYTES = 20 * 1024 * 1024;
const VOICE_MAX_PROFILE_VIDEO_SECONDS = 15;
function voiceVideoInfo(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    let done = false;
    const finish = (fn) => { if (done) return; done = true; clearTimeout(timer); fn(); };
    const timer = setTimeout(() => finish(() => { URL.revokeObjectURL(url); reject(new Error("This video could not be read.")); }), 15000);
    v.onerror = () => finish(() => { URL.revokeObjectURL(url); reject(new Error("This video could not be read on this phone.")); });
    v.onloadedmetadata = () => { try { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); } catch (e) { /* ignore */ } };
    v.onseeked = () => finish(() => {
      const duration = v.duration || 0;
      const scale = Math.min(1, 480 / Math.max(v.videoWidth || 1, v.videoHeight || 1));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((v.videoWidth || 1) * scale));
      c.height = Math.max(1, Math.round((v.videoHeight || 1) * scale));
      try { c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); } catch (e) { /* ignore */ }
      c.toBlob((blob) => {
        URL.revokeObjectURL(url);
        resolve({ duration, poster: blob ? new File([blob], "badge.jpg", { type: "image/jpeg" }) : null });
      }, "image/jpeg", 0.88);
    });
    v.src = url;
  });
}

// A short looping profile video in the round badge (muted). Low-memory phones show its still picture.
function VoiceAvatarVideo({ src, poster, onFail }) {
  return <video className="vr-avatar-video" src={src} poster={poster || undefined} autoPlay muted loop playsInline preload="metadata"
    disablePictureInPicture controlsList="nodownload noplaybackrate" draggable={false} onContextMenu={(e) => e.preventDefault()} onError={onFail} />;
}

// A live camera picture inside a round bubble.
function VoiceVideo({ track, mirror }) {
  const ref = useRef(null);
  const [gain, setGain] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || !track) return undefined;
    try { track.attach(el); } catch (e) { /* ignore */ }
    return () => { try { track.detach(el); } catch (e) { /* already gone */ } };
  }, [track]);
  // Litho: read the picture's light once a second and lift dark pictures evenly (skin tone kept).
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const probe = document.createElement("canvas");
    probe.width = 12;
    probe.height = 12;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    let g = 1;
    const read = () => {
      if (!el.videoWidth || document.hidden) return;
      try {
        pctx.drawImage(el, 0, 0, 12, 12);
        const d = pctx.getImageData(0, 0, 12, 12).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        const mean = sum / (d.length / 4) / 255;
        const want = Math.min(1.6, Math.max(1, 0.48 / Math.max(0.05, mean)));
        g += (want - g) * 0.5;
        setGain((old) => (Math.abs(old - g) > 0.02 ? Math.round(g * 100) / 100 : old));
      } catch (e) { /* keep last */ }
    };
    const timer = setInterval(read, voiceLiteDevice() ? 1500 : 1000);
    return () => clearInterval(timer);
  }, [track]);
  return <video ref={ref} className={`vr-video${mirror ? " is-mirror" : ""}`} autoPlay muted playsInline
    style={{ filter: `brightness(${gain}) contrast(1.06) saturate(1.06)` }} />;
}

const VOICE_CHAT_MAX = 1000;      // characters per message (long ones open in the ⚡ reader)
const VOICE_CHAT_KEEP = 40;       // people whose latest message is kept
const VOICE_REACTIONS = ["\u2764\uFE0F", "\u{1F602}", "\u{1F44F}", "\u{1F525}", "\u{1F44B}"];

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
      videoTrack: voiceCameraTrack(p),
      avatarVideo: m.v || (isLocal ? fallbackProfile?.video : "") || "",
      isLocal
    };
  };
  return [make(room.localParticipant, true), ...Array.from(room.remoteParticipants.values()).map((p) => make(p, false))];
}

function VoiceAvatar({ avatar, flag, size = 60, label = "", onZoom, videoTrack = null, mirror = false, avatarVideo = "", playVideo = true }) {
  const [broken, setBroken] = useState(false);
  const [videoBroken, setVideoBroken] = useState(false);
  useEffect(() => { setBroken(false); }, [avatar]);
  useEffect(() => { setVideoBroken(false); }, [avatarVideo]);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.5) };
  if (videoTrack) {
    if (onZoom) {
      return (
        <button type="button" className="online-person-avatar has-video is-zoomable" style={style} aria-label={`View ${label || "live"} camera`}
          onClick={(e) => { e.stopPropagation(); onZoom({ track: videoTrack, mirror, name: label }); }}>
          <VoiceVideo track={videoTrack} mirror={mirror} />
        </button>
      );
    }
    return <span className="online-person-avatar has-video" style={style} aria-label={label || undefined}><VoiceVideo track={videoTrack} mirror={mirror} /></span>;
  }
  if (avatarVideo && playVideo && !videoBroken) {
    const inner = <VoiceAvatarVideo src={avatarVideo} poster={avatar} onFail={() => setVideoBroken(true)} />;
    if (onZoom) {
      return (
        <button type="button" className="online-person-avatar is-zoomable has-avatar-video" style={style} aria-label={`View ${label || "profile"} video`}
          onClick={(e) => { e.stopPropagation(); onZoom({ src: avatarVideo, poster: avatar, video: true, name: label }); }}>
          {inner}
        </button>
      );
    }
    return <span className="online-person-avatar has-avatar-video" style={style} aria-label={label || undefined}>{inner}</span>;
  }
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

// ---- Live group chat, full screen (works like a WhatsApp group, in Gwamo's neon look) ----
// Opens from 💬. Everything else on the screen is hidden while it is open. Swipe a message right (or hold it,
// or tap ↩ on a computer) to reply to it. 🖼 sends a picture or a GIF. Phone "back" closes the chat.
const GW_GC_TEXT = {
  en: { title: "Gwamo Live chat", online: (n) => `${n} online`, typing: (n) => `${n} is typing\u2026`, typing2: (n) => `${n} are typing\u2026`,
    reply: "Reply", copy: "Copy", photo: "Photo", empty: "No messages yet. Say hi \u{1F44B}", fresh: "new", replying: "Replying to", sending: "Sending\u2026",
    you: "You", today: "Today", yesterday: "Yesterday", place: "Message", failed: "Could not send. Tap to try again.", pic: "Picture or GIF",
    del: "Delete", watching: "You're watching. Connect to write and reply.", connect: "Connect now", expire: "Messages delete themselves after 10 hours" },
  rw: { title: "Ikiganiro cya Gwamo Live", online: (n) => `${n} bari kumurongo`, typing: (n) => `${n} arandika\u2026`, typing2: (n) => `${n} barandika\u2026`,
    reply: "Subiza", copy: "Koporora", photo: "Ifoto", empty: "Nta butumwa buraza. Suhuza abandi \u{1F44B}", fresh: "bishya", replying: "Usubiza", sending: "Biroherezwa\u2026",
    you: "Wowe", today: "Uyu munsi", yesterday: "Ejo hashize", place: "Ubutumwa", failed: "Ntibyoherejwe. Kanda wongere ugerageze.", pic: "Ifoto cyangwa GIF",
    del: "Siba", watching: "Urareba gusa. Injira kugira ngo wandike kandi usubize.", connect: "Injira ubu", expire: "Ubutumwa bwisiba nyuma y'amasaha 10" },
};
const GW_GC_MAX = 200; // messages kept on screen
const GW_GC_LIFE_MS = 10 * 3600 * 1000; // a message deletes itself after 10 hours
function gwGcDay(at, g) {
  const d = new Date(at), now = new Date();
  const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (same(d, now)) return g.today;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (same(d, y)) return g.yesterday;
  return d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" });
}
function GwGroupChat({ thread, myId, myOwner = "", online, typingNames, text, setText, onSend, onClose, onImage, lang, canWrite = true, onConnect, onDelete }) {
  const g = GW_GC_TEXT[lang] || GW_GC_TEXT.en;
  const listRef = useRef(null);
  const fileRef = useRef(null);
  const inputRef = useRef(null);
  const [reply, setReply] = useState(null);
  const [pick, setPick] = useState(null); // { file, src }
  const [menuFor, setMenuFor] = useState("");
  const [fresh, setFresh] = useState(0);
  const [flash, setFlash] = useState("");
  const atBottomRef = useRef(true);
  const lastLenRef = useRef(0);
  const swipe = useRef(null);
  const heldAtRef = useRef(0); // the click that follows a hold must not close the menu
  // phone back button closes the chat
  useEffect(() => {
    document.documentElement.classList.add("gw-chatting");
    try { window.history.pushState({ gwChat: 1 }, ""); } catch (e) { /* ignore */ }
    const onPop = () => onClose(true);
    const onKey = (e) => { if (e.key === "Escape" && !document.querySelector(".voice-zoom")) onClose(); };
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.classList.remove("gw-chatting"); window.removeEventListener("popstate", onPop); window.removeEventListener("keydown", onKey); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const toBottom = (smooth) => { const el = listRef.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" }); setFresh(0); };
  useEffect(() => { toBottom(false); setTimeout(() => toBottom(false), 120); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const added = thread.length - lastLenRef.current;
    lastLenRef.current = thread.length;
    if (added <= 0) return;
    const last = thread[thread.length - 1];
    if (atBottomRef.current || (last && (last.pid === myId || (myOwner && last.o === myOwner)))) requestAnimationFrame(() => toBottom(true));
    else setFresh((n) => n + added);
  }, [thread.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
    if (atBottomRef.current && fresh) setFresh(0);
  };
  useEffect(() => () => { if (pick?.src) URL.revokeObjectURL(pick.src); }, [pick]);
  const choose = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!gwamoIsImageFile(f)) return;
    setPick({ file: f, src: URL.createObjectURL(f) });
    setTimeout(() => inputRef.current && inputRef.current.focus(), 50);
  };
  const send = () => {
    const body = text.replace(/[ \t]+/g, " ").trim().slice(0, VOICE_CHAT_MAX);
    if (!body && !pick) return;
    onSend({ text: body, file: pick ? pick.file : null, reply });
    setText(""); setReply(null); setPick(null);
    if (inputRef.current) inputRef.current.style.height = "";
    atBottomRef.current = true;
  };
  const startReply = (m) => {
    if (!canWrite) return;
    setReply({ id: m.id, n: (m.pid === myId || (myOwner && m.o === myOwner)) ? g.you : m.name, x: String(m.text || "").slice(0, 140), img: m.img ? 1 : 0 });
    setMenuFor("");
    setTimeout(() => inputRef.current && inputRef.current.focus(), 30);
  };
  const jumpTo = (id) => {
    const el = listRef.current && listRef.current.querySelector(`[data-mid="${CSS.escape(id)}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setFlash(id); setTimeout(() => setFlash(""), 1400);
  };
  // swipe right to reply (touch), hold for the menu
  const down = (e, m) => {
    if (e.button > 0) return;
    const el = e.currentTarget;
    swipe.current = { m, el, x: e.clientX, y: e.clientY, dx: 0, moved: false, timer: setTimeout(() => { if (swipe.current && !swipe.current.moved) { heldAtRef.current = Date.now(); setMenuFor(m.id); if (navigator.vibrate) try { navigator.vibrate(25); } catch (er) { /* ignore */ } } }, 480) };
  };
  const move = (e) => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.moved && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { clearTimeout(s.timer); swipe.current = null; return; } // scrolling
    if (Math.abs(dx) > 6) { s.moved = true; clearTimeout(s.timer); }
    s.dx = Math.max(0, Math.min(80, dx));
    s.el.style.transform = `translateX(${s.dx}px)`;
  };
  const up = () => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    clearTimeout(s.timer);
    s.el.style.transform = "";
    if (s.moved) heldAtRef.current = Date.now(); // a swipe is not a tap
    if (s.dx > 56) startReply(s.m);
  };
  const names = typingNames.slice(0, 2);
  const sub = names.length ? (typingNames.length > 1 ? g.typing2(names.join(", ")) : g.typing(names[0])) : g.online(online);
  let lastDay = "", prev = null;
  return createPortal(
    <div className="vrg" role="dialog" aria-modal="true" aria-label={g.title}>
      <header className="vrg-head">
        <button type="button" className="vrg-back" onClick={() => onClose()} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.4} aria-hidden="true" /></button>
        <span className="vrg-head-icon" aria-hidden="true">{"\u{1F4AC}"}</span>
        <span className="vrg-head-text">
          <strong>{g.title}</strong>
          <small className={names.length ? "is-typing" : ""}>{sub}</small>
        </span>
      </header>
      <div className="vrg-list" ref={listRef} onScroll={onScroll} onClick={() => { if (menuFor && Date.now() - heldAtRef.current > 450) setMenuFor(""); }}>
        {!thread.length && <p className="vrg-empty">{g.empty}</p>}
        <p className="vrg-expire">{"\u23F3"} {g.expire}</p>
        {thread.map((m) => {
          const mine = m.pid === myId || Boolean(myOwner && m.o === myOwner);
          const day = gwGcDay(m.at, g);
          const showDay = day !== lastDay;
          lastDay = day;
          const first = showDay || !prev || prev.pid !== m.pid || m.at - prev.at > 5 * 60000;
          prev = m;
          const time = new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          return (
            <Fragment key={m.id}>
              {showDay && <div className="vrg-day"><span>{day}</span></div>}
              <div className={`vrg-row${mine ? " is-mine" : ""}${first ? " is-first" : ""}${flash === m.id ? " is-flash" : ""}`} data-mid={m.id} style={mine ? undefined : vrNeon(m.pid)}>
                {!mine && (first
                  ? <span className="vrg-ava">{m.avatar ? <img src={m.avatar} alt="" loading="lazy" /> : <RoundFlag className="voice-flag-avatar" flag={m.flag || "\u{1F30D}"} />}</span>
                  : <span className="vrg-ava is-gap" aria-hidden="true"></span>)}
                <div className={`vrg-bubble${m.img ? " has-img" : ""}${m.failed ? " is-failed" : ""}`}
                  onPointerDown={(e) => down(e, m)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => swipe.current && up()}
                  onContextMenu={(e) => { e.preventDefault(); setMenuFor(m.id); }}
                  onClick={(e) => {
                    if (m.failed) { onSend({ retry: m }); return; }
                    if (Date.now() - heldAtRef.current < 450) return; // a hold just opened it
                    e.stopPropagation();
                    setMenuFor(menuFor === m.id ? "" : m.id);
                  }}>
                  {!mine && first && <span className="vrg-name">{m.name}{m.flag ? ` ${m.flag}` : ""}{/^host_\d+$/.test(String(m.pid || "")) && <i className="vrg-host">{"\u{1F916}"} Host</i>}</span>}
                  {m.reply && (
                    <button type="button" className="vrg-quote" onClick={(e) => { e.stopPropagation(); jumpTo(m.reply.id); }}>
                      <strong>{m.reply.n}</strong>
                      <span>{m.reply.img ? `\u{1F4F7} ${m.reply.x || g.photo}` : m.reply.x}</span>
                    </button>
                  )}
                  {m.img && (
                    <img className="vrg-img" src={m.img} alt={g.photo} loading="lazy" draggable={false} onClick={(e) => { e.stopPropagation(); if (!m.pending) onImage(m.img, m.name); }} />
                  )}
                  {m.text && <p className="vrg-text"><VrNeon text={m.text} /></p>}
                  <span className="vrg-time">{m.failed ? g.failed : m.pending ? g.sending : time}</span>
                  {canWrite && <button type="button" className="vrg-reply-btn" onClick={(e) => { e.stopPropagation(); startReply(m); }} aria-label={g.reply}>{"\u21A9"}</button>}
                  {menuFor === m.id && (
                    <span className="vrg-menu" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
                      {mine && onDelete && <button type="button" className="vrg-menu-del" onClick={() => { setMenuFor(""); onDelete(m); }}>{"\u{1F5D1}"} {g.del}</button>}
                      {canWrite && <button type="button" onClick={() => startReply(m)}>{"\u21A9"} {g.reply}</button>}
                      {m.text && <button type="button" onClick={() => { try { navigator.clipboard.writeText(m.text); } catch (er) { /* ignore */ } setMenuFor(""); }}>{"\u29C9"} {g.copy}</button>}
                    </span>
                  )}
                </div>
              </div>
            </Fragment>
          );
        })}
      </div>
      {fresh > 0 && <button type="button" className="vrg-fresh" onClick={() => toBottom(true)}>{"\u2193"} {fresh} {g.fresh}</button>}
      <div className="vrg-foot">
        {!canWrite && (
          <div className="vrg-watch">
            <span>{"\u{1F440}"} {g.watching}</span>
            <button type="button" onClick={onConnect}>{g.connect}</button>
          </div>
        )}
        {canWrite && reply && (
          <div className="vrg-replybar">
            <span><strong>{g.replying} {reply.n}</strong><small>{reply.img ? `\u{1F4F7} ${reply.x || g.photo}` : reply.x}</small></span>
            <button type="button" onClick={() => setReply(null)} aria-label="Cancel reply"><X size={16} strokeWidth={2.6} aria-hidden="true" /></button>
          </div>
        )}
        {canWrite && pick && (
          <div className="vrg-pick">
            <img src={pick.src} alt="" />
            <span>{pick.file.name}</span>
            <button type="button" onClick={() => setPick(null)} aria-label="Remove picture"><X size={16} strokeWidth={2.6} aria-hidden="true" /></button>
          </div>
        )}
        {canWrite && <div className="vrg-compose">
          <button type="button" className="vrg-attach" onClick={() => fileRef.current && fileRef.current.click()} aria-label={g.pic}><ImageIcon size={21} strokeWidth={2.2} aria-hidden="true" /></button>
          <input ref={fileRef} type="file" accept="image/*,.gif,.heic,.heif" hidden onChange={choose} />
          <div className="vr-neon-field vrg-field">
            <div className="vr-neon-glow" aria-hidden="true">{text ? <VrNeon text={text} pop /> : null}{"\u200b"}</div>
            <textarea ref={inputRef} rows={1} value={text} maxLength={VOICE_CHAT_MAX} placeholder={g.place} aria-label={g.place} spellCheck={false} enterKeyHint="send"
              onChange={(e) => { setText(e.target.value); const el = e.target; el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 110)}px`; }}
              onScroll={(e) => { const gl = e.target.previousSibling; if (gl) gl.scrollTop = e.target.scrollTop; }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !("ontouchstart" in window)) { e.preventDefault(); send(); } }} />
          </div>
          <button type="button" className="vrg-send" onClick={send} disabled={!text.trim() && !pick} aria-label="Send"><SendHorizontal size={20} strokeWidth={2.4} aria-hidden="true" /></button>
        </div>}
      </div>
    </div>,
    document.body
  );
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
        {zoom.track
          ? <div className="voice-zoom-live" onClick={(e) => e.stopPropagation()}>
              <VoiceVideo track={zoom.track} mirror={zoom.mirror} />
              <span className="voice-zoom-live-tag"><i></i>LIVE</span>
            </div>
          : zoom.video
          ? <video src={zoom.src} poster={zoom.poster || undefined} autoPlay loop playsInline controls controlsList="nodownload noplaybackrate" disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()} onClick={(e) => e.stopPropagation()} className="voice-zoom-video" />
          : <img src={zoom.src} alt={`${zoom.name || "Visitor"} full photo`} onClick={(e) => e.stopPropagation()} />}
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

// Shared links: gwamo.com/live opens the live room; gwamo.com/i/<name> says who invited you.
function gwamoInviteSlug(name) {
  return String(name || "").normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 30);
}
function gwamoInviterFromUrl() {
  try {
    const m = window.location.pathname.match(/^\/i\/([^/?#]{1,40})/);
    if (!m) return "";
    return decodeURIComponent(m[1]).replace(/[-_]+/g, " ").replace(/[<>"'`\\]/g, "").trim().slice(0, 30);
  } catch (e) { return ""; }
}
const GWAMO_GUIDE_KEY = "gwamo-guide-done";

// Each person gets their own neon colour for their message cards.
const VR_NEON = [
  ["#ff7a1a", "rgba(255, 122, 26, 0.6)"],
  ["#ff3b30", "rgba(255, 59, 48, 0.55)"],
  ["#ffb347", "rgba(255, 179, 71, 0.55)"],
  ["#ff5e7e", "rgba(255, 94, 126, 0.55)"],
  ["#ffd166", "rgba(255, 209, 102, 0.55)"],
  ["#ff8f5a", "rgba(255, 143, 90, 0.55)"],
];
function vrNeon(id) {
  const [c, g] = VR_NEON[vrHash(String(id || "x")) % VR_NEON.length];
  return { "--neon": c, "--neon-glow": g };
}
function vrCountryName(flag) {
  const code = flagCodeFromEmoji(flag);
  if (!code) return "";
  try { return new Intl.DisplayNames([document.documentElement.lang || "en"], { type: "region" }).of(code.toUpperCase()) || ""; } catch (e) { return code.toUpperCase(); }
}

// Long messages play as short pages of word bricks so they never cover much of the media.
function vrBrickPages(text) {
  const pages = [];
  let cur = [], len = 0;
  String(text || "").split(" ").filter(Boolean).forEach((w) => {
    if (cur.length && (cur.length >= 8 || len + w.length > 48)) { pages.push(cur); cur = []; len = 0; }
    cur.push(w); len += w.length + 1;
  });
  if (cur.length) pages.push(cur);
  return pages;
}
const vrPageMs = (words) => words.length * 85 + 1900;
const VR_BRICK_MAX_PAGES = 2; // longer messages end with "....." and ⚡ (tap to read all)
const VR_SHORT_CHARS = 22;    // what fits on the small card
function vrBrickTotalMs(text) {
  return Math.min(16000, vrBrickPages(text).slice(0, VR_BRICK_MAX_PAGES).reduce((sum, pg) => sum + vrPageMs(pg), 0) + 500);
}
function vrShort(text) {
  const t0 = String(text || "");
  if (t0.length <= VR_SHORT_CHARS) return { short: t0, more: false };
  const cut = t0.slice(0, VR_SHORT_CHARS);
  const sp = cut.lastIndexOf(" ");
  return { short: (sp > 10 ? cut.slice(0, sp) : cut).replace(/[\s.,!?;:]+$/, ""), more: true };
}
// Neon letters in mixed colours (same look as the invite SMS bubble).
function VrNeon({ text, start = 0, pop = false }) {
  return vrSmsWords(text).map((part, w) => (/^\s+$/.test(part.text)
    ? <span key={w}>{part.text}</span>
    : <span key={w} className="vr-sms-word">{Array.from(part.text).map((ch, k) => (
      <span key={k} className={pop ? "vr-sms-ch" : "vr-neon-ch"} style={{ "--c": VR_SMS_COLORS[(start + part.at + k) % VR_SMS_COLORS.length] }}>{ch}</span>
    ))}</span>));
}
function VrBricks({ text }) {
  const all = useMemo(() => vrBrickPages(text), [text]);
  const pages = useMemo(() => {
    if (all.length <= VR_BRICK_MAX_PAGES) return all;
    const p = all.slice(0, VR_BRICK_MAX_PAGES).map((pg) => [...pg]);
    p[p.length - 1].push(".....");
    return p;
  }, [all]);
  const cut = all.length > VR_BRICK_MAX_PAGES;
  const [page, setPage] = useState(0);
  useEffect(() => {
    if (page >= pages.length - 1) return undefined;
    const timer = setTimeout(() => setPage((n) => n + 1), vrPageMs(pages[page]));
    return () => clearTimeout(timer);
  }, [page, pages]);
  const words = pages[Math.min(page, pages.length - 1)] || [];
  return (
    <span className="vr-bricks" key={page} aria-hidden="true">
      {words.map((w, k) => <span className="vr-brick" key={k} style={{ "--k": k }}><VrNeon text={w} start={k * 3} /></span>)}
      {cut && page === pages.length - 1 && <span className="vr-brick vr-bolt" style={{ "--k": words.length }}>{"\u26A1"}</span>}
      {pages.length > 1 && !cut && <span className="vr-brick-page">{page + 1}/{pages.length}</span>}
    </span>
  );
}

// ---- Drag anything anywhere: reactions row, voice controls, profile badges (with their messages) ----
// A tap still works as a tap; moving the finger more than a few pixels starts the drag.
// Positions are kept on this phone/computer; "Reset button positions" in the ☰ menu puts everything back.
const VR_DRAG_KEY = "gwamo-drag-layout";
function useDragMap(storeKey = VR_DRAG_KEY) {
  const [offs, setOffs] = useState(() => { try { return JSON.parse(localStorage.getItem(storeKey) || "{}") || {}; } catch (e) { return {}; } });
  const offsRef = useRef(offs);
  offsRef.current = offs;
  const drag = useRef(null);
  useEffect(() => {
    const reset = () => { setOffs({}); try { localStorage.removeItem(storeKey); } catch (e) { /* ignore */ } };
    window.addEventListener("gwamo-reset-layout", reset);
    return () => window.removeEventListener("gwamo-reset-layout", reset);
  }, []);
  const bind = useCallback((id) => {
    const o = offsRef.current[id] || { x: 0, y: 0 };
    return {
      style: o.x || o.y ? { translate: `${o.x}px ${o.y}px` } : undefined,
      onPointerDown: (e) => {
        if (e.button > 0 || drag.current) return;
        const el = e.currentTarget;
        const start = offsRef.current[id] || { x: 0, y: 0 };
        const d = { id, el, pid: e.pointerId, sx: e.clientX, sy: e.clientY, ox: start.x, oy: start.y, rect: el.getBoundingClientRect(), moving: false, last: null };
        drag.current = d;
        const move = (ev) => {
          if (ev.pointerId !== d.pid) return;
          let dx = ev.clientX - d.sx, dy = ev.clientY - d.sy;
          if (!d.moving) {
            if (Math.hypot(dx, dy) < 9) return;
            d.moving = true;
            d.el.classList.add("is-dragging");
          }
          if (ev.cancelable) ev.preventDefault();
          const W = window.innerWidth, H = window.innerHeight, r = d.rect;
          dx = Math.max(-r.left, Math.min(W - r.right, dx));
          dy = Math.max(-r.top, Math.min(H - r.bottom, dy));
          d.last = { x: Math.round(d.ox + dx), y: Math.round(d.oy + dy) };
          d.el.style.translate = `${d.last.x}px ${d.last.y}px`;
        };
        const end = (ev) => {
          if (ev.pointerId !== d.pid) return;
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", end);
          window.removeEventListener("pointercancel", end);
          drag.current = null;
          if (!d.moving) return;
          d.el.classList.remove("is-dragging");
          // the finger was dragging, not tapping: swallow the click that follows
          const block = (ce) => { ce.stopPropagation(); ce.preventDefault(); };
          window.addEventListener("click", block, true);
          setTimeout(() => window.removeEventListener("click", block, true), 350);
          if (d.last) {
            setOffs((cur) => {
              const n = { ...cur, [id]: d.last };
              try { localStorage.setItem(storeKey, JSON.stringify(n)); } catch (err) { /* ignore */ }
              return n;
            });
          }
        };
        window.addEventListener("pointermove", move, { passive: false });
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
      },
    };
  }, [offs]); // eslint-disable-line react-hooks/exhaustive-deps
  return bind;
}

function VoicePeople({ people, live, onZoom, messages = {}, typing = {} }) {
  const dragBadge = useDragMap("gwamo-drag-badges");
  const [openPid, setOpenPid] = useState("");
  const reading = openPid && messages[openPid] ? { m: messages[openPid], p: people.find((x) => x.id === openPid) || {} } : null;
  useEffect(() => {
    if (!reading) return undefined;
    document.documentElement.classList.add("gw-reading");
    const onKey = (e) => { if (e.key === "Escape") setOpenPid(""); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.classList.remove("gw-reading"); window.removeEventListener("keydown", onKey); };
  }, [Boolean(reading)]); // eslint-disable-line react-hooks/exhaustive-deps
  // A new message first plays in full as word bricks, then shrinks back to the small card.
  const [fresh, setFresh] = useState({});
  const seenMsgRef = useRef(null);
  useEffect(() => {
    const seen = seenMsgRef.current;
    const ids = Object.values(messages).map((m) => m && m.id).filter(Boolean);
    if (!seen) { seenMsgRef.current = new Set(ids); return undefined; } // old messages on first view stay small
    const timers = [];
    Object.values(messages).forEach((m) => {
      if (!m || seen.has(m.id)) return;
      seen.add(m.id);
      if (m.mine) return; // your own message goes straight to the small card
      const ms = vrBrickTotalMs(m.text);
      setFresh((f) => ({ ...f, [m.id]: true }));
      timers.push(setTimeout(() => setFresh((f) => { const n = { ...f }; delete n[m.id]; return n; }), ms));
    });
    return () => timers.forEach(clearTimeout);
  }, [messages]);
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
  const badgeVideoIds = new Set(people.filter((p) => !p.videoTrack && (p.avatarVideo || p.video)).sort((a, b) => (b.speaking ? 1 : 0) - (a.speaking ? 1 : 0)).slice(0, 3).map((p) => p.id));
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
          <div role="listitem" className={`vr-person vr-draggable${p.speaking ? " is-speaking" : ""}${p.videoTrack ? " has-video" : ""}`} key={key} data-pid={p.id || ""}
            {...(() => { const dg = dragBadge(`badge:${p.id || key}`); return { ...dg, style: { ...(p.videoTrack ? { ...(pos || {}), "--vr-size": `${Math.round(px * (grid ? 1.25 : 1.6))}px` } : (pos || {})), ...(dg.style || {}) } }; })()}>
            <div className="vr-float">
              <div className="vr-avatar-wrap">
                <VoiceAvatar avatar={p.avatar} flag={p.flag} size={p.videoTrack ? Math.round(px * (grid ? 1.25 : 1.6)) : px} label={p.name} onZoom={onZoom} videoTrack={p.videoTrack} mirror={p.isLocal}
                  avatarVideo={p.avatarVideo || p.video || ""} playVideo={!voiceLiteDevice() && n <= 12 && badgeVideoIds.has(p.id)} />
                {(p.avatar || p.videoTrack || p.avatarVideo || p.video) && flagCodeFromEmoji(p.flag) && (
                  <img className="vr-flag-chip" src={`https://flagcdn.com/w40/${flagCodeFromEmoji(p.flag)}.png`} alt="" draggable={false} />
                )}
                {live && (
                  <span className={`vr-badge ${state}`} aria-label={p.speaking ? "Speaking" : p.muted ? "Muted" : "Mic on"}>
                    {p.speaking
                      ? <span className="vr-bars" aria-hidden="true"><i></i><i></i><i></i></span>
                      : p.muted ? <VrMicIcon off small /> : <span className="vr-dot" aria-hidden="true"></span>}
                  </span>
                )}
              </div>
              <span className="vr-name">{p.name}{p.isLocal ? " (you)" : ""}</span>
              {typing[p.id] && !(messages[p.id] && fresh[messages[p.id].id]) && openPid !== p.id && (
                <span className={`vr-typing${!grid && slots[i] ? (slots[i].x < 32 ? " is-left" : slots[i].x > 68 ? " is-right" : "") : ""}`} style={vrNeon(p.id)} aria-label={`${p.name} is typing`}>
                  <i></i><i></i><i></i>
                </span>
              )}
              {messages[p.id] && !(typing[p.id] && !fresh[messages[p.id].id] && openPid !== p.id) && (() => {
                const m = messages[p.id];
                const open = false; // tapping opens the ⚡ reader instead of growing the card
                const isFresh = fresh[m.id];
                const sh = vrShort(m.text);
                const code = flagCodeFromEmoji(p.flag);
                const side = !grid && slots[i] ? (slots[i].x < 32 ? " is-left" : slots[i].x > 68 ? " is-right" : "") : "";
                return (
                  <button type="button" key={m.id} className={`vr-msg-card${side}${open ? " is-open" : ""}${isFresh ? " is-fresh" : ""}`} style={vrNeon(p.id)} aria-expanded={open}
                    onClick={(e) => { e.stopPropagation(); setOpenPid(p.id); }} aria-label={`Message from ${p.name}: ${m.text}`}>
                    {open && (
                      <span className="vr-msg-head">
                        <span className="vr-msg-photo">
                          {p.avatar ? <img src={p.avatar} alt="" /> : <RoundFlag className="voice-flag-avatar" flag={p.flag || "\u{1F30D}"} />}
                        </span>
                        <span className="vr-msg-who">
                          <strong>{p.name}</strong>
                          <small>{code && <img src={`https://flagcdn.com/w40/${code}.png`} alt="" />}{vrCountryName(p.flag)}</small>
                        </span>
                      </span>
                    )}
                    {isFresh
                      ? <VrBricks text={m.text} />
                      : <span className="vr-msg-text"><VrNeon text={sh.short} />{sh.more && <>{"....."}<span className="vr-msg-bolt" aria-hidden="true">{"\u26A1"}</span></>}</span>}
                    {open && <span className="vr-msg-time">{new Date(m.at || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} {"\u00b7"} gwamo.com</span>}
                  </button>
                );
              })()}
            </div>
          </div>
        );
      })}
      {reading && createPortal(
        <div className="vr-reader-back" onClick={() => setOpenPid("")}>
          <div className="vr-reader" style={vrNeon(openPid)} role="dialog" aria-modal="true" aria-label={`Message from ${reading.p.name || ""}`} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="vr-reader-close" onClick={() => setOpenPid("")} aria-label="Close"><X size={20} strokeWidth={2.6} aria-hidden="true" /></button>
            <div className="vr-reader-head">
              <span className="vr-msg-photo">
                {reading.p.avatar ? <img src={reading.p.avatar} alt="" /> : <RoundFlag className="voice-flag-avatar" flag={reading.p.flag || "\u{1F30D}"} />}
              </span>
              <span className="vr-msg-who">
                <strong>{reading.p.name || reading.m.name}</strong>
                <small>{flagCodeFromEmoji(reading.p.flag) && <img src={`https://flagcdn.com/w40/${flagCodeFromEmoji(reading.p.flag)}.png`} alt="" />}{vrCountryName(reading.p.flag)}</small>
              </span>
              <span className="vr-reader-bolt" aria-hidden="true">{"\u26A1"}</span>
            </div>
            <p className="vr-reader-text"><VrNeon text={reading.m.text} /></p>
            <span className="vr-msg-time">{new Date(reading.m.at || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} {"\u00b7"} gwamo.com</span>
          </div>
        </div>,
        document.body
      )}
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

// ---- Pictures for the background: every format works ----
// Phones and browsers show JPG/PNG/WebP/GIF/AVIF/SVG directly. iPhone HEIC/HEIF and TIFF are turned into JPEG here first,
// and very big photos are made smaller so they open fast.
const GW_PIC_MAX_SIDE = 2560;
function gwamoIsImageFile(f) {
  return Boolean(f) && (String(f.type || "").startsWith("image/") || /\.(jpe?g|jfif|png|webp|gif|avif|heic|heif|bmp|tiff?|svg|ico)$/i.test(f.name || ""));
}
async function gwamoDecodePicture(f) {
  const name = String(f.name || "").toLowerCase();
  const type = String(f.type || "").toLowerCase();
  try { return await createImageBitmap(f); } catch (e) { /* not a format this browser opens by itself */ }
  if (/heic|heif/.test(type) || /\.(heic|heif)$/.test(name)) {
    const mod = await import("heic2any");
    const out = await (mod.default || mod)({ blob: f, toType: "image/jpeg", quality: 0.9 });
    return createImageBitmap(Array.isArray(out) ? out[0] : out);
  }
  if (/tiff?/.test(type) || /\.tiff?$/.test(name)) {
    const mod = await import("utif");
    const UTIF = mod.default || mod;
    const buf = await f.arrayBuffer();
    const ifds = UTIF.decode(buf);
    UTIF.decodeImage(buf, ifds[0]);
    const rgba = UTIF.toRGBA8(ifds[0]);
    return createImageBitmap(new ImageData(new Uint8ClampedArray(rgba), ifds[0].width, ifds[0].height));
  }
  // last try: let an <img> open it
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("This picture format can't be opened. Try JPG or PNG.")); };
    img.src = url;
  });
}
// Some phone galleries hand over pictures with no type: give the file its proper type from the name.
function gwamoTypedPicture(f) {
  if (f.type) return f;
  const ext = String(f.name || "").toLowerCase().split(".").pop();
  const t = { jpg: "image/jpeg", jpeg: "image/jpeg", jfif: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" }[ext];
  return t ? new File([f], f.name, { type: t }) : f;
}
async function gwamoPreparePicture(f) {
  const type = String(f.type || "").toLowerCase();
  const name = String(f.name || "picture");
  // Moving GIFs and SVG drawings stay as they are (turning them into JPEG would stop them moving / blur them).
  if (type === "image/gif" || /\.gif$/i.test(name) || type === "image/svg+xml" || /\.svg$/i.test(name)) return gwamoTypedPicture(f);
  try {
    // Very big photos (50–200 megapixels) can be too much for a phone to shrink: allow 25 s, then send the original.
    return await Promise.race([
      gwamoShrinkPicture(f, type, name),
      new Promise((_, reject) => setTimeout(() => reject(new Error("slow")), 25000)),
    ]);
  } catch (e) {
    const orig = gwamoTypedPicture(f);
    if (/^image\/(jpeg|png|webp)$/.test(orig.type)) return orig; // the server takes the original as it is
    throw e;
  }
}
async function gwamoShrinkPicture(f, type, name) {
  const pic = await gwamoDecodePicture(f);
  const w = pic.width || pic.naturalWidth, h = pic.height || pic.naturalHeight;
  const easy = /^image\/(jpeg|png|webp)$/.test(type) && Math.max(w, h) <= GW_PIC_MAX_SIDE && f.size <= 2.5 * 1024 * 1024;
  if (easy) return f; // already a small, common picture
  const scale = Math.min(1, GW_PIC_MAX_SIDE / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(pic, 0, 0, c.width, c.height);
  const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.88));
  if (pic.close) try { pic.close(); } catch (e) { /* free the memory now */ }
  c.width = 0; c.height = 0;
  if (!blob) throw new Error("Could not prepare this picture.");
  return new File([blob], name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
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
  const [mode, setMode] = useState("file"); // "file" | "link"
  const [link, setLink] = useState("");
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
    const isImage = gwamoIsImageFile(f);
    if (!isVideo && !isAudio && !isImage) { setErr("Choose a video (MP4, WebM, MOV), a music file (MP3, M4A, AAC, OGG, WAV) or a picture (JPG, PNG, WebP, GIF, HEIC, AVIF…)."); setFile(null); return; }
    setFile(f);
    if (!name) setName(f.name.replace(/\.[^.]+$/, "").slice(0, 80));
  };

  // Sends one piece and reports its progress; tries again up to 3 times if the network drops.
  const sendPiece = (query, blob, onBytes) => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/voice/media/upload/part?${query}`);
    xhr.setRequestHeader("X-Admin-Pin", pin.trim());
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) onBytes(ev.loaded); };
    xhr.onerror = () => reject(new Error("network"));
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch (e) { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300 && data.success) resolve(data);
      else reject(new Error(data.error || data.message || `Upload failed (${xhr.status}).`));
    };
    xhr.send(blob);
  });

  const upload = async () => {
    const fileRaw = file;
    if (!file) { setErr("Choose a video, music or picture first."); return; }
    setBusy(true); setErr(""); setPct(0);
    let started = null;
    try {
      const file = gwamoIsImageFile(fileRaw) ? await gwamoPreparePicture(fileRaw) : fileRaw;
      started = await call("/api/voice/media/upload/start", { filename: file.name, type: file.type, room: roomSlug || "general" }, true);
      const total = file.size;
      const count = Math.max(1, Math.ceil(total / VOICE_UPLOAD_PIECE));
      const parts = [];
      let done = 0;
      for (let i = 0; i < count; i++) {
        const blob = file.slice(i * VOICE_UPLOAD_PIECE, Math.min(total, (i + 1) * VOICE_UPLOAD_PIECE));
        const query = `key=${encodeURIComponent(started.key)}&upload_id=${encodeURIComponent(started.upload_id)}&part=${i + 1}`;
        let result = null;
        for (let attempt = 1; attempt <= 3 && !result; attempt++) {
          try {
            result = await sendPiece(query, blob, (loaded) => setPct(Math.min(99, Math.round(((done + loaded) / total) * 100))));
          } catch (ex) {
            if (attempt === 3) throw new Error(ex.message === "network" ? "Upload failed. Check your connection and try again." : ex.message);
            await new Promise((r) => setTimeout(r, 1500 * attempt));
          }
        }
        parts.push({ part: result.part, etag: result.etag });
        done += blob.size;
        setPct(Math.min(99, Math.round((done / total) * 100)));
      }
      const data = await call("/api/voice/media/upload/complete", { key: started.key, upload_id: started.upload_id, parts, kind: started.kind, name: name.trim(), room: roomSlug || "general" }, true);
      setFile(null); setName(""); setPct(0);
      onChanged(data.item?.id);
    } catch (ex) {
      if (started?.key) call("/api/voice/media/upload/complete", { key: started.key, upload_id: started.upload_id, parts: [{ part: 1, etag: "x" }], abort: true }, true).catch(() => {});
      setErr(ex.message || "Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const addLink = async () => {
    const url = link.trim();
    if (!/^https:\/\//i.test(url)) { setErr("Paste a full link that starts with https://"); return; }
    setBusy(true); setErr("");
    try {
      const data = await call("/api/voice/media", { url, name: name.trim(), room: roomSlug || "general" }, true);
      setLink(""); setName("");
      onChanged(data.item?.id);
    } catch (ex) { setErr(ex.message || "Could not add that link."); }
    finally { setBusy(false); }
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
            <h2>Add media</h2>
            <button type="button" className="voice-sheet-close" aria-label="Close" onClick={onClose} disabled={busy}>{"\u2715"}</button>
          </div>
          <div className="voice-sheet-body">
            {!authed ? (
              <form className="voice-form" onSubmit={verify}>
                <label className="voice-label" htmlFor="vr-pin">Enter the PIN used for Romantic Stories media</label>
                <input id="vr-pin" className="voice-input" type="password" inputMode="numeric" autoComplete="off" autoFocus value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" />
                <p className="voice-privacy">Only people with this PIN can add or remove media.</p>
              </form>
            ) : (
              <div className="voice-form">
                <div className="vr-mode-row" role="group" aria-label="How to add">
                  <button type="button" className={`vr-mode${mode === "file" ? " is-active" : ""}`} aria-pressed={mode === "file"} onClick={() => { setMode("file"); setErr(""); }}>{"\u{1F4C1}"} Upload a file</button>
                  <button type="button" className={`vr-mode${mode === "link" ? " is-active" : ""}`} aria-pressed={mode === "link"} onClick={() => { setMode("link"); setErr(""); }}>{"\u{1F517}"} Paste a link</button>
                </div>
                {mode === "file" ? (
                  <>
                    <label className="voice-photo-btn vr-file-btn" htmlFor={fileId}>{file ? `\u2713 ${file.name}` : "\uFF0B Choose video, music or picture"}</label>
                    <input id={fileId} type="file" accept="video/mp4,video/webm,video/quicktime,audio/*,.mp3,.m4a,.aac,.ogg,.wav,image/*,.heic,.heif,.avif,.tif,.tiff,.bmp,.svg,.jfif,.ico" onChange={pick} hidden />
                  </>
                ) : (
                  <>
                    <label className="voice-label" htmlFor="vr-link">YouTube link, or a link to a music, video or picture file</label>
                    <input id="vr-link" className="voice-input" type="url" inputMode="url" autoComplete="off" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/… or https://…/photo.jpg" />
                  </>
                )}
                <label className="voice-label" htmlFor="vr-name">Title <small>(optional)</small></label>
                <input id="vr-name" className="voice-input" type="text" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Shown under the player" />
                {busy && pct > 0 && <div className="vr-progress" aria-label="Upload progress"><span style={{ width: `${pct}%` }} /></div>}
                {items.length > 0 && (
                  <div className="vr-media-list">
                    <strong>Playing now ({items.length})</strong>
                    {items.map((it) => (
                      <div className="vr-media-row" key={it.id}>
                        <span aria-hidden="true">{it.kind === "youtube" ? "\u25B6\uFE0F" : it.kind === "video" ? "\u{1F3AC}" : it.kind === "image" ? "\u{1F5BC}\uFE0F" : "\u{1F3B5}"}</span>
                        <span className="vr-media-row-name">{it.name || (it.kind === "audio" ? "Music" : it.kind === "image" ? "Picture" : "Video")}</span>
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
              : mode === "link"
                ? <button type="button" className="online-join-button" onClick={addLink} disabled={busy || !link.trim()}>{busy ? "Adding…" : "Add link"}</button>
                : <button type="button" className="online-join-button" onClick={upload} disabled={busy || !file}>{busy ? (pct > 0 && pct < 100 ? `Uploading ${pct}%` : file && file.type.startsWith("image/") && pct === 0 ? "Preparing picture…" : "Uploading…") : "Add"}</button>}
          </div>
        </div>
      </div>
    </VoicePortal>
  );
}

// ---- YouTube links as room background ----
let gwamoYouTubePromise = null;
// ---- Background media kept on the phone: downloaded once, then played from memory (no network stops) ----
const GW_MEDIA_CACHE = "gwamo-media-v1";
const GW_MEDIA_CACHE_MAX = 160 * 1024 * 1024; // bigger files keep streaming
async function gwamoMediaFromCache(url) {
  try {
    if (!("caches" in window)) return null;
    const cache = await caches.open(GW_MEDIA_CACHE);
    const hit = await cache.match(url);
    return hit ? await hit.blob() : null;
  } catch (e) { return null; }
}
async function gwamoMediaDownload(url, signal) {
  try {
    const res = await fetch(url, { signal, mode: "cors", priority: "low" });
    if (!res.ok || res.status !== 200) return null;
    const size = Number(res.headers.get("content-length")) || 0;
    if (size > GW_MEDIA_CACHE_MAX) return null;
    const blob = await res.blob();
    if (!blob.size || blob.size > GW_MEDIA_CACHE_MAX) return null;
    try {
      const cache = await caches.open(GW_MEDIA_CACHE);
      await cache.put(url, new Response(blob, { headers: { "Content-Type": blob.type || res.headers.get("content-type") || "video/mp4" } }));
    } catch (e) { /* storage full or private mode: still play from memory this time */ }
    return blob;
  } catch (e) { return null; }
}
async function gwamoMediaPrune(keepUrls) {
  try {
    if (!("caches" in window)) return;
    const cache = await caches.open(GW_MEDIA_CACHE);
    const keys = await cache.keys();
    await Promise.all(keys.filter((r) => !keepUrls.includes(r.url)).map((r) => cache.delete(r)));
  } catch (e) { /* ignore */ }
}

// ---- Invite card picture (shared to WhatsApp etc. with the visitor's own words + their link) ----
const GW_CARD_W = 1600, GW_CARD_H = 1000;
const GW_CARD_FONT = '"DM Sans", "Poppins", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const GW_CARD_TEXT = {
  en: { t1: "Talk Live or", t2: "Chat by SMS!", sub1: "Enter your phone number, upload a photo", sub2: "or let it, and connect." },
  rw: { t1: "Vugana live ukoresheje", t2: "telefoni", sub1: "shyiramo nomero:", sub2: "shyiraho ifoto cg ubyihorere ubundi u connect." },
};
function gwRound(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function gwFit(ctx, text, maxW, size, weight, minSize, italic) {
  let s = size;
  for (; s > minSize; s -= 2) {
    ctx.font = `${italic ? "italic " : ""}${weight} ${s}px ${GW_CARD_FONT}`;
    if (ctx.measureText(text).width <= maxW) return s;
  }
  ctx.font = `${italic ? "italic " : ""}${weight} ${minSize}px ${GW_CARD_FONT}`;
  return minSize;
}
function gwEllipsis(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}\u2026`).width > maxW) t = t.slice(0, -1);
  return `${t.trimEnd()}\u2026`;
}
function gwPepper(ctx, pts, body, light, dark) {
  // pts: [stemX, stemY] shoulders and tip, drawn as a curved chili
  const [sx, sy, tx, ty, bend, width] = pts;
  const dx = tx - sx, dy = ty - sy, len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const cx = sx + dx * 0.5 + nx * bend, cy = sy + dy * 0.5 + ny * bend;
  ctx.save();
  const g = ctx.createLinearGradient(sx + nx * width, sy + ny * width, sx - nx * width, sy - ny * width);
  g.addColorStop(0, light); g.addColorStop(0.45, body); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  // full near the shoulders, then a smooth taper to a curled tip
  const P = (f, o) => [sx + dx * f + nx * o, sy + dy * f + ny * o];
  const a1 = P(0.28, width * 1.12 + bend * 0.55), a2 = P(0.72, width * 0.55 + bend * 1.05);
  const b2 = P(0.30, -width * 1.05 + bend * 0.55), b1 = P(0.74, -width * 0.25 + bend * 1.0);
  ctx.beginPath();
  ctx.moveTo(sx + nx * width, sy + ny * width);
  ctx.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], tx, ty);
  ctx.bezierCurveTo(b1[0], b1[1], b2[0], b2[1], sx - nx * width, sy - ny * width);
  ctx.quadraticCurveTo(sx - dx * 0.08, sy - dy * 0.08, sx + nx * width, sy + ny * width);
  ctx.closePath();
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.shadowColor = "transparent";
  // shine
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = width * 0.16; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sx + nx * width * 0.45 + dx * 0.12, sy + ny * width * 0.45 + dy * 0.12);
  ctx.quadraticCurveTo(cx + nx * width * 0.5, cy + ny * width * 0.5, sx + dx * 0.72 + nx * width * 0.25 + nx * bend * 0.35, sy + dy * 0.72 + ny * width * 0.25 + ny * bend * 0.35);
  ctx.stroke();
  // green cap + stem
  ctx.fillStyle = "#2f8a2a";
  ctx.beginPath(); ctx.ellipse(sx, sy, width * 0.75, width * 0.45, Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3f9e2f"; ctx.lineWidth = width * 0.28;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx - dx * 0.12 - nx * 10, sy - dy * 0.12 - ny * 10, sx - dx * 0.2 + nx * 18, sy - dy * 0.2 + ny * 18); ctx.stroke();
  ctx.restore();
}
function gwMic(ctx, x, y, s) {
  // x,y = centre top of the microphone head, s = scale
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  // glow behind
  const glow = ctx.createRadialGradient(0, 140, 10, 0, 140, 260);
  glow.addColorStop(0, "rgba(255,120,20,0.35)"); glow.addColorStop(1, "rgba(255,120,20,0)");
  ctx.fillStyle = glow; ctx.fillRect(-300, -120, 600, 560);
  // yoke
  ctx.strokeStyle = "#1d1410"; ctx.lineWidth = 26; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, 205, 118, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
  ctx.strokeStyle = "rgba(255,140,40,0.55)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 205, 131, Math.PI * 0.08, Math.PI * 0.45); ctx.stroke();
  // pivot knobs
  for (const px of [-118, 118]) {
    const kg = ctx.createRadialGradient(px - 6, 215, 2, px, 220, 30);
    kg.addColorStop(0, "#5a4335"); kg.addColorStop(1, "#140c08");
    ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(px, 222, 30, 0, Math.PI * 2); ctx.fill();
  }
  // head (capsule)
  const hw = 92, hh = 250;
  gwRound(ctx, -hw, 0, hw * 2, hh, hw);
  const hg = ctx.createLinearGradient(-hw, 0, hw, 0);
  hg.addColorStop(0, "#2a1d16"); hg.addColorStop(0.35, "#5a4436"); hg.addColorStop(0.7, "#2a1c14"); hg.addColorStop(1, "#ff8a2a");
  ctx.fillStyle = hg; ctx.fill();
  // mesh
  ctx.save(); gwRound(ctx, -hw + 8, 8, hw * 2 - 16, hh - 70, hw - 8); ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(-hw, 0, hw * 2, hh);
  ctx.fillStyle = "rgba(255,200,150,0.22)";
  for (let yy = 12; yy < hh; yy += 11) for (let xx = -hw + ((yy / 11) % 2 ? 5 : 0); xx < hw; xx += 11) { ctx.beginPath(); ctx.arc(xx, yy, 2.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // orange glowing ring
  ctx.shadowColor = "#ff7a1a"; ctx.shadowBlur = 30;
  ctx.fillStyle = "#ff8f2e"; gwRound(ctx, -hw - 4, hh - 72, hw * 2 + 8, 16, 8); ctx.fill();
  ctx.shadowBlur = 0;
  // lower collar
  const cg = ctx.createLinearGradient(-hw, 0, hw, 0);
  cg.addColorStop(0, "#1a110c"); cg.addColorStop(0.5, "#3c2b21"); cg.addColorStop(1, "#140c08");
  ctx.fillStyle = cg; gwRound(ctx, -hw + 6, hh - 52, hw * 2 - 12, 66, 26); ctx.fill();
  // rim light on the right edge
  ctx.strokeStyle = "rgba(255,150,60,0.9)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, hw, hw - 3, -Math.PI * 0.45, Math.PI * 0.05); ctx.lineTo(hw - 3, hh - 70); ctx.stroke();
  // stem + base
  const sg = ctx.createLinearGradient(-20, 0, 20, 0);
  sg.addColorStop(0, "#120b07"); sg.addColorStop(0.5, "#3a2a20"); sg.addColorStop(1, "#120b07");
  ctx.fillStyle = sg; ctx.fillRect(-22, hh + 10, 44, 190);
  ctx.fillStyle = "#1c130e"; gwRound(ctx, -48, hh + 40, 96, 36, 12); ctx.fill();
  const bg = ctx.createLinearGradient(0, hh + 190, 0, hh + 250);
  bg.addColorStop(0, "#3b2a20"); bg.addColorStop(1, "#0d0705");
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, hh + 222, 150, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,140,40,0.7)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, hh + 216, 140, 32, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
}
async function gwamoDrawInviteCard({ message, url, lang }) {
  const T = GW_CARD_TEXT[lang] || GW_CARD_TEXT.en;
  try { if (document.fonts) { await Promise.all([document.fonts.load(`800 80px ${GW_CARD_FONT}`), document.fonts.load(`italic 800 80px ${GW_CARD_FONT}`), document.fonts.load(`600 40px ${GW_CARD_FONT}`)]); } } catch (e) { /* use system font */ }
  const c = document.createElement("canvas");
  c.width = GW_CARD_W; c.height = GW_CARD_H;
  const ctx = c.getContext("2d");
  const W = GW_CARD_W, H = GW_CARD_H, R = 64;
  // card body
  ctx.save();
  gwRound(ctx, 0, 0, W, H, R); ctx.clip();
  const base = ctx.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, "#0d0806"); base.addColorStop(0.55, "#120806"); base.addColorStop(1, "#2a0d05");
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  const warm = ctx.createRadialGradient(W * 0.86, H * 0.42, 30, W * 0.86, H * 0.42, 620);
  warm.addColorStop(0, "rgba(255,110,20,0.42)"); warm.addColorStop(1, "rgba(255,90,20,0)");
  ctx.fillStyle = warm; ctx.fillRect(0, 0, W, H);
  // light streaks
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const [a, w, al] of [[0, 5, 0.9], [26, 2, 0.6]]) {
    const lg = ctx.createLinearGradient(W * 0.68, H * 0.95, W, H * 0.25);
    lg.addColorStop(0, "rgba(255,120,20,0)"); lg.addColorStop(0.5, `rgba(255,150,50,${al})`); lg.addColorStop(1, "rgba(255,120,20,0)");
    ctx.strokeStyle = lg; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(W * 0.68 + a, H * 0.98); ctx.quadraticCurveTo(W * 0.86 + a, H * 0.55, W + 10, H * 0.28 + a); ctx.stroke();
  }
  ctx.restore();
  // bottom waves
  const wave = (y0, amp, col) => {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
    ctx.lineTo(0, y0);
    ctx.bezierCurveTo(W * 0.25, y0 + amp, W * 0.45, y0 - amp * 1.2, W * 0.7, y0 + amp * 0.2);
    ctx.bezierCurveTo(W * 0.85, y0 + amp * 0.8, W * 0.95, y0 - amp * 0.4, W, y0 - amp);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  };
  const w1 = ctx.createLinearGradient(0, 0, W, 0); w1.addColorStop(0, "#ff7a1a"); w1.addColorStop(1, "#ff9a2e");
  wave(H - 118, 46, w1);
  const w2 = ctx.createLinearGradient(0, 0, W, 0); w2.addColorStop(0, "#e5401f"); w2.addColorStop(1, "#ff6a1a");
  wave(H - 70, 40, w2);
  ctx.strokeStyle = "rgba(255,210,120,0.9)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, H - 128); ctx.bezierCurveTo(W * 0.25, H - 82, W * 0.45, H - 190, W * 0.7, H - 118); ctx.bezierCurveTo(W * 0.85, H - 80, W * 0.95, H - 150, W, H - 170); ctx.stroke();
  // glossy top sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, H * 0.35);
  sheen.addColorStop(0, "rgba(255,255,255,0.10)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H * 0.35);
  ctx.restore();
  // rim
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 3; gwRound(ctx, 1.5, 1.5, W - 3, H - 3, R); ctx.stroke();

  // ---- logo row ----
  const ly = 120;
  ctx.save();
  const pg = ctx.createLinearGradient(140, ly - 60, 230, ly + 60); pg.addColorStop(0, "#ff9a2e"); pg.addColorStop(1, "#e5301f");
  ctx.fillStyle = pg; ctx.lineJoin = "round"; ctx.strokeStyle = pg; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(150, ly - 52); ctx.lineTo(232, ly); ctx.lineTo(150, ly + 52); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#0d0806"; ctx.beginPath(); ctx.moveTo(168, ly - 22); ctx.lineTo(205, ly); ctx.lineTo(168, ly + 22); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#fff"; ctx.font = `800 104px ${GW_CARD_FONT}`; ctx.textBaseline = "middle";
  ctx.fillText("Gwamo", 270, ly + 4);
  const gw = ctx.measureText("Gwamo").width;
  const lx = 270 + gw + 34;
  ctx.font = `800 54px ${GW_CARD_FONT}`;
  const lw = ctx.measureText("LIVE").width + 44;
  const lgp = ctx.createLinearGradient(lx, 0, lx + lw, 0); lgp.addColorStop(0, "#ff6a1a"); lgp.addColorStop(1, "#f0401f");
  ctx.fillStyle = lgp; gwRound(ctx, lx, ly - 40, lw, 80, 18); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.fillText("LIVE", lx + 22, ly + 3);
  // broadcast (( • ))
  const bx = lx + lw + 62;
  ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(bx, ly, 10, 0, Math.PI * 2); ctx.fill();
  for (const r of [26, 44]) {
    ctx.beginPath(); ctx.arc(bx, ly, r, -Math.PI * 0.3, Math.PI * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, ly, r, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
  }

  // ---- chili tile ----
  const tx = 110, ty = 250, ts = 320;
  ctx.save();
  ctx.shadowColor = "rgba(255,130,30,0.9)"; ctx.shadowBlur = 34;
  ctx.fillStyle = "#050302"; gwRound(ctx, tx, ty, ts, ts, 34); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#ff9a3c"; ctx.lineWidth = 6; ctx.stroke();
  ctx.save(); gwRound(ctx, tx, ty, ts, ts, 34); ctx.clip();
  gwPepper(ctx, [tx + 118, ty + 92, tx + ts - 38, ty + ts - 118, 26, 40], "#ff7a12", "#ffb757", "#c04606");
  gwPepper(ctx, [tx + 82, ty + 128, tx + ts - 112, ty + ts - 42, 30, 42], "#e0141c", "#ff6a55", "#80050e");
  ctx.restore(); ctx.restore();

  // ---- headline ----
  const hx = 480, maxTitleW = 690;
  ctx.fillStyle = "#fff";
  gwFit(ctx, T.t1, maxTitleW, 96, 800, 60, true);
  ctx.fillText(T.t1, hx, 318);
  const t2size = gwFit(ctx, T.t2, maxTitleW, 96, 800, 60, true);
  const t2g = ctx.createLinearGradient(hx, 0, hx + 500, 0); t2g.addColorStop(0, "#ff8a1f"); t2g.addColorStop(1, "#ff6a12");
  ctx.fillStyle = t2g; ctx.fillText(T.t2, hx, 318 + t2size * 1.02);
  const t2w = ctx.measureText(T.t2).width;
  // underline swoosh
  const uy = 318 + t2size * 1.02 + 58;
  const ug = ctx.createLinearGradient(hx, 0, hx + t2w + 40, 0); ug.addColorStop(0, "rgba(255,120,20,0.2)"); ug.addColorStop(0.5, "#ff7a1a"); ug.addColorStop(1, "rgba(255,120,20,0.1)");
  ctx.strokeStyle = ug; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hx + 10, uy + 6); ctx.quadraticCurveTo(hx + t2w * 0.5, uy - 6, hx + t2w + 30, uy); ctx.stroke();
  ctx.fillStyle = "#fff";
  gwFit(ctx, T.sub1, 700, 42, 600, 30);
  ctx.fillText(T.sub1, hx, uy + 56);
  gwFit(ctx, T.sub2, 700, 42, 600, 30);
  ctx.fillText(T.sub2, hx, uy + 108);

  // ---- microphone ----
  gwMic(ctx, 1368, 225, 0.9);

  // ---- message pill ----
  const px = 120, pw = 1010;
  const msg = String(message || "").replace(/\s+/g, " ").trim();
  const textX = px + 120, textMax = pw - 160;
  ctx.font = `800 52px ${GW_CARD_FONT}`;
  let lines = [msg], size = 0;
  if (ctx.measureText(msg).width <= textMax) size = gwFit(ctx, msg, textMax, 64, 800, 52);
  else {
    size = 46; ctx.font = `800 ${size}px ${GW_CARD_FONT}`;
    const words = msg.split(" "); let first = "";
    for (const wd of words) { const tryLine = first ? `${first} ${wd}` : wd; if (ctx.measureText(tryLine).width > textMax && first) break; first = tryLine; }
    const rest = msg.slice(first.length).trim();
    lines = rest ? [gwEllipsis(ctx, first, textMax), gwEllipsis(ctx, rest, textMax)] : [gwEllipsis(ctx, first, textMax)];
  }
  const ph = lines.length > 1 ? 150 : 116;
  const py = lines.length > 1 ? 606 : 625;
  ctx.save();
  ctx.shadowColor = "rgba(255,110,20,0.75)"; ctx.shadowBlur = 30;
  const mg = ctx.createLinearGradient(px, 0, px + pw, 0); mg.addColorStop(0, "#ff6a1a"); mg.addColorStop(0.6, "#f0521c"); mg.addColorStop(1, "#c93a12");
  ctx.fillStyle = mg; gwRound(ctx, px, py, pw, ph, ph / 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,200,120,0.8)"; ctx.lineWidth = 3; gwRound(ctx, px, py, pw, ph, ph / 2); ctx.stroke();
  // calendar icon
  const ix = px + 56, iy = py + ph / 2;
  ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineWidth = 6;
  gwRound(ctx, ix - 34, iy - 28, 68, 62, 12); ctx.stroke();
  ctx.fillRect(ix - 34, iy - 28, 68, 16);
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ix - 18, iy - 40); ctx.lineTo(ix - 18, iy - 22); ctx.moveTo(ix + 18, iy - 40); ctx.lineTo(ix + 18, iy - 22); ctx.stroke();
  for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) ctx.fillRect(ix - 22 + k * 18, iy + 2 + r * 15, 9, 8);
  // text: times like 20h, 8pm, 20:00 in yellow
  ctx.font = `800 ${size}px ${GW_CARD_FONT}`;
  lines.forEach((line, li) => {
    const ly2 = lines.length > 1 ? iy - 26 + li * 54 : iy + 3;
    const parts = line.split(/(\b\d{1,2}(?::\d{2})?\s?(?:h|H|am|pm|AM|PM)\b|\b\d{1,2}:\d{2}\b)/);
    let cx = textX;
    for (let i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      ctx.fillStyle = i % 2 ? "#ffd60a" : "#fff";
      ctx.fillText(parts[i], cx, ly2);
      cx += ctx.measureText(parts[i]).width;
    }
  });
  // ---- link pill ----
  const qy = py + ph + (lines.length > 1 ? 20 : 28), qh = lines.length > 1 ? 96 : 104;
  ctx.fillStyle = "rgba(8,4,2,0.78)"; gwRound(ctx, px + 6, qy, pw - 12, qh, qh / 2); ctx.fill();
  ctx.save(); ctx.shadowColor = "rgba(255,120,20,0.8)"; ctx.shadowBlur = 16;
  ctx.strokeStyle = "#ff8a2a"; ctx.lineWidth = 4; gwRound(ctx, px + 6, qy, pw - 12, qh, qh / 2); ctx.stroke(); ctx.restore();
  // chain icon
  const cxi = px + 62, cyi = qy + qh / 2;
  ctx.save(); ctx.translate(cxi, cyi); ctx.rotate(-Math.PI / 4); ctx.strokeStyle = "#fff"; ctx.lineWidth = 7;
  gwRound(ctx, -34, -13, 40, 26, 13); ctx.stroke(); gwRound(ctx, -6, -13, 40, 26, 13); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "#fff";
  gwFit(ctx, url, pw - 170, 58, 800, 32);
  ctx.fillText(gwEllipsis(ctx, url, pw - 170), px + 120, cyi + 3);
  return c;
}

function gwamoLoadYouTube() {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (gwamoYouTubePromise) return gwamoYouTubePromise;
  gwamoYouTubePromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("YouTube did not load")), 12000);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof previous === "function") previous();
      resolve(window.YT);
    };
    if (!document.getElementById("gwamo-youtube-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "gwamo-youtube-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => { clearTimeout(timeout); reject(new Error("YouTube did not load")); };
      document.head.appendChild(tag);
    }
  }).catch((error) => { gwamoYouTubePromise = null; throw error; });
  return gwamoYouTubePromise;
}
function voiceYouTubeId(url) {
  const str = String(url || "");
  const patterns = [/[?&]v=([A-Za-z0-9_-]{6,})/, /youtu\.be\/([A-Za-z0-9_-]{6,})/, /youtube\.com\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/];
  for (const re of patterns) { const m = str.match(re); if (m) return m[1]; }
  return "";
}
// Plays a YouTube video behind the room: starts muted, follows "Tap for sound", and goes quiet while people talk.
function VoiceYouTubeBg({ url, soundOn, quiet, loop, onEnded, onError, paused = false, apiRef }) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const latest = useRef({ soundOn, quiet, onEnded, onError, paused });
  latest.current = { soundOn, quiet, onEnded, onError, paused };
  const videoId = voiceYouTubeId(url);
  const apply = useCallback(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      if (!latest.current.soundOn || latest.current.quiet) player.mute();
      else { player.unMute(); player.setVolume(Math.round(VOICE_MEDIA_LEVEL * 100)); }
      if (latest.current.paused) player.pauseVideo();
      else player.playVideo();
    } catch (e) { /* player not ready */ }
  }, []);
  useEffect(() => {
    if (!videoId || !hostRef.current) return undefined;
    let cancelled = false;
    const target = document.createElement("div");
    hostRef.current.appendChild(target);
    gwamoLoadYouTube().then((YT) => {
      if (cancelled) return;
      playerRef.current = new YT.Player(target, {
        videoId,
        playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, modestbranding: 1, ...(loop ? { loop: 1, playlist: videoId } : {}) },
        events: {
          onReady: () => { readyRef.current = true; if (apiRef) apiRef.current = playerRef.current; apply(); },
          onStateChange: (e) => { if (e.data === 0 && !loop && latest.current.onEnded) latest.current.onEnded(); },
          onError: () => { if (latest.current.onError) latest.current.onError(); },
        },
      });
    }).catch(() => { if (latest.current.onError) latest.current.onError(); });
    return () => {
      cancelled = true;
      readyRef.current = false;
      try { if (playerRef.current) playerRef.current.destroy(); } catch (e) { /* already gone */ }
      if (apiRef && apiRef.current === playerRef.current) apiRef.current = null;
      playerRef.current = null;
      target.remove();
    };
  }, [videoId, loop, apply]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { apply(); }, [soundOn, quiet, paused, apply]);
  return <div className="vr-media-yt" ref={hostRef} aria-hidden="true" />;
}

// Media controls shown at the very bottom while everything else is hidden (eye button):
// play / pause, back 10 s, forward 10 s, a seek bar, next, and sound on/off. Only this viewer's player changes.
function voiceTime(sec) {
  const n = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = n % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}
function VoiceMediaControls({ kind, mediaRef, ytApiRef, paused, onTogglePlay, canNext, onNext, muted = false, onToggleMute, visible = true, onHide, onTouch }) {
  const [pos, setPos] = useState({ t: 0, d: 0 });
  const [drag, setDrag] = useState(null);
  const read = useCallback(() => {
    try {
      if (kind === "youtube") {
        const p = ytApiRef.current;
        if (p && p.getCurrentTime) return { t: p.getCurrentTime() || 0, d: p.getDuration() || 0 };
      } else {
        const el = mediaRef.current;
        if (el) return { t: el.currentTime || 0, d: Number.isFinite(el.duration) ? el.duration : 0 };
      }
    } catch (e) { /* player not ready */ }
    return { t: 0, d: 0 };
  }, [kind, mediaRef, ytApiRef]);
  useEffect(() => {
    const tick = () => setPos(read());
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [read]);
  const seek = (sec) => {
    const target = Math.max(0, pos.d ? Math.min(pos.d - 0.5, sec) : sec);
    try {
      if (kind === "youtube") ytApiRef.current?.seekTo(target, true);
      else if (mediaRef.current) mediaRef.current.currentTime = target;
    } catch (e) { /* ignore */ }
    setPos((p) => ({ ...p, t: target }));
  };
  const shown = drag ?? pos.t;
  const pct = pos.d ? Math.min(100, (shown / pos.d) * 100) : 0;
  return (
    <div className={`vr-player${visible ? "" : " is-hidden"}`} role="group" aria-label="Media controls" aria-hidden={!visible} onPointerDown={onTouch}>
      {pos.d > 0 && (
        <div className="vr-player-seek">
          <span>{voiceTime(shown)}</span>
          <input type="range" min={0} max={Math.floor(pos.d)} step={1} value={Math.floor(shown)} aria-label="Seek" style={{ "--vr-pct": `${pct}%` }}
            onChange={(e) => setDrag(Number(e.target.value))}
            onPointerUp={() => { if (drag !== null) { seek(drag); setDrag(null); } }}
            onKeyUp={() => { if (drag !== null) { seek(drag); setDrag(null); } }} />
          <span>{voiceTime(pos.d)}</span>
        </div>
      )}
      <div className="vr-player-row">
        <button type="button" onClick={onHide} aria-label="Hide controls"><EyeOff size={20} /></button>
        {pos.d > 0 && <button type="button" onClick={() => seek(pos.t - 10)} aria-label="Back 10 seconds"><RotateCcw size={20} /><small>10</small></button>}
        <button type="button" className="vr-player-main" onClick={onTogglePlay} aria-label={paused ? "Play" : "Pause"}>{paused ? <Play size={26} fill="currentColor" /> : <Pause size={26} fill="currentColor" />}</button>
        {pos.d > 0 && <button type="button" onClick={() => seek(pos.t + 10)} aria-label="Forward 10 seconds"><RotateCw size={20} /><small>10</small></button>}
        <button type="button" onClick={onNext} disabled={!canNext} aria-label="Next"><SkipForward size={20} /></button>
        {onToggleMute && <button type="button" className={`vr-player-mute${muted ? " is-muted" : ""}`} onClick={onToggleMute} aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>}
      </div>
    </div>
  );
}

// "Choose a room": every open interest room with how many people are talking in it.
function VoiceRoomSheet({ rooms, current, total, live, onPick, onClose }) {
  const t = useT();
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
        <div className="voice-sheet vr-room-sheet" role="dialog" aria-modal="true" aria-label={t("choose_room")}>
          <div className="voice-sheet-head">
            <h2>{t("choose_room")}</h2>
            <button type="button" className="voice-sheet-close" aria-label="Close" onClick={onClose}>{"\u2715"}</button>
          </div>
          <div className="voice-sheet-body">
            <p className="vr-room-sheet-note">
              {t("talking_all_sheet", { n: total })}{live ? t("moves_you") : ""}
            </p>
            <div className="vr-room-grid">
              {sorted.map((r) => (
                <button type="button" key={r.slug} className={`vr-room-card${r.slug === current ? " is-current" : ""}`} onClick={() => onPick(r.slug)} aria-pressed={r.slug === current}>
                  <span className="vr-room-emoji" aria-hidden="true">{r.emoji || "\u{1F4AC}"}</span>
                  <span className="vr-room-name">{r.name}</span>
                  <span className="vr-room-count">{r.count > 0 ? t("n_talking", { n: r.count }) : t("be_first")}</span>
                  {r.slug === current && <span className="vr-room-here">{live ? t("youre_here") : t("selected")}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </VoicePortal>
  );
}

// Admin notes, shown like a film subtitle. Numbers of 4-8 digits (a PIN, a code) are highlighted.
function VoiceSubtitleText({ text }) {
  return String(text).split(/(\d{4,8})/).map((part, i) => (
    /^\d{4,8}$/.test(part) ? <b key={i} className="vr-subtitle-code">{part}</b> : <span key={i}>{part}</span>
  ));
}

// The media-name box doubles as a ticker: each line (media name, then admin notes) glides in, glows,
// rests 2 s, glides along if it is longer than the box, rests 2 s, glides out, and the next line follows.
const VR_TICKER_REST_MS = 2000;
const VR_TICKER_SPEED = 42; // px per second while gliding along a long line
function VoiceTicker({ items }) {
  const boxRef = useRef(null);
  const textRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [style, setStyle] = useState({ transform: "translateX(0)", opacity: 1, transition: "none" });
  const key = items.map((it) => it.text).join("\u0001");
  const reduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => { setIndex(0); }, [key]);

  useEffect(() => {
    if (!items.length) return undefined;
    const box = boxRef.current, text = textRef.current;
    if (!box || !text) return undefined;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const next = () => setIndex((i) => (i + 1) % items.length);
    const single = items.length === 1;
    const overflow = Math.max(0, text.scrollWidth - box.clientWidth);
    if (reduced) {
      setStyle({ transform: "translateX(0)", opacity: 1, transition: "none" });
      if (!single) later(next, VR_TICKER_REST_MS * 2);
      return () => timers.forEach(clearTimeout);
    }
    if (single && !overflow) { setStyle({ transform: "translateX(0)", opacity: 1, transition: "none" }); return undefined; }
    const glide = overflow ? Math.max(1200, (overflow / VR_TICKER_SPEED) * 1000) : 0;
    // 1) start just off the right edge, 2) glide in
    setStyle({ transform: `translateX(${box.clientWidth}px)`, opacity: 0, transition: "none" });
    later(() => setStyle({ transform: "translateX(0)", opacity: 1, transition: "transform 700ms cubic-bezier(.2,.8,.2,1), opacity 400ms ease" }), 40);
    // 3) rest, 4) glide along a long line, 5) rest, 6) glide out
    let t = 40 + 700 + VR_TICKER_REST_MS;
    if (overflow) {
      later(() => setStyle({ transform: `translateX(-${overflow}px)`, opacity: 1, transition: `transform ${glide}ms linear` }), t);
      t += glide + VR_TICKER_REST_MS;
    }
    later(() => setStyle({ transform: `translateX(-${overflow + 60}px)`, opacity: 0, transition: "transform 600ms ease-in, opacity 600ms ease-in" }), t);
    later(next, t + 650);
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, key, reduced]);

  const item = items[index % Math.max(1, items.length)];
  if (!item) return null;
  return (
    <span className="vr-ticker" ref={boxRef} aria-live="polite">
      <span key={`${index}-${key}`} ref={textRef} className={`vr-ticker-text${item.note ? " is-note" : ""}`} style={style}>
        <span aria-hidden="true">{item.icon}</span> {item.note ? <VoiceSubtitleText text={item.text} /> : item.text}
      </span>
    </span>
  );
}

function vrSmsWords(text) {
  const out = []; let at = 0;
  for (const m of String(text).matchAll(/\s+|[^\s]+/g)) { out.push({ text: m[0], at }); at += m[0].length; }
  return out;
}
const VR_SMS_COLORS = ["#ff8a1f", "#ffd60a", "#ff4d6d", "#ffb347", "#ff9ecd", "#ff5a1f", "#ffe08a", "#ff6fae"];
function OnlineVoiceLanding({ mediaAsk = false, onMediaAskDone, clean = false }) {
  const roomLang = useContext(GwamoLangContext);
  const t = useT();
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
  const [videoUrl, setVideoUrl] = useState(saved?.videoUrl || "");
  const [videoPreview, setVideoPreview] = useState(saved?.videoUrl || "");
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
  const [mediaMuted, setMediaMuted] = useState(false); // mute button on the media controls (music/video only)
  const mediaOn = soundOn && !mediaMuted;
  const [mediaAdminOpen, setMediaAdminOpen] = useState(false);
  useEffect(() => {
    if (!mediaAsk) return;
    setMediaAdminOpen(true);
    if (onMediaAskDone) onMediaAskDone();
  }, [mediaAsk, onMediaAskDone]);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [noPicture, setNoPicture] = useState(false);
  // Interest rooms
  const [roomsSaved, setRooms] = useState([]);
  const rooms = useMemo(() => roomsSaved.map((r) => voiceRoomLabel(r, roomLang)), [roomsSaved, roomLang]);
  const [roomsTotal, setRoomsTotal] = useState(null);
  const [noteAll, setNoteAll] = useState("");
  const [roomSlug, setRoomSlug] = useState(() => { try { return localStorage.getItem(VOICE_ROOM_KEY) || "general"; } catch (e) { return "general"; } });
  const roomSlugRef = useRef(roomSlug);
  const [joinedRoom, setJoinedRoom] = useState(null);
  const [roomSheetOpen, setRoomSheetOpen] = useState(false);
  const [micLocked, setMicLocked] = useState(false); // an admin stopped this visitor from talking
  const [ytQuiet, setYtQuiet] = useState(false);
  const [userPaused, setUserPaused] = useState(false); // this viewer paused the media with the controls
  const ytApiRef = useRef(null);
  const [ctlShown, setCtlShown] = useState(true); // media controls: hide after a few seconds, tap the video to bring them back
  const [ctlPoke, setCtlPoke] = useState(0);
  useEffect(() => { if (clean) setCtlShown(true); }, [clean]);
  useEffect(() => {
    if (!clean || !ctlShown || userPaused) return undefined;
    const timer = setTimeout(() => setCtlShown(false), 4000);
    return () => clearTimeout(timer);
  }, [clean, ctlShown, ctlPoke, userPaused]);
  // Listen without joining (hidden, hear-only)
  const listenRef = useRef(null);
  const listenHostRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [listenSpeaking, setListenSpeaking] = useState(false);
  const [listenPeople, setListenPeople] = useState(null); // people seen by the hear-only connection (with talking sign)
  const [listenBlocked, setListenBlocked] = useState(false); // browser wants one tap before playing sound
  const listenGenRef = useRef(0);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("vr-room-active");
    if (voiceLiteDevice()) root.classList.add("gw-lite");
    return () => root.classList.remove("vr-room-active");
  }, []);
  const [zoom, setZoom] = useState(null);
  const roomRef = useRef(null);
  // Intel camera
  // Instant talk detection for the background media
  const meterRef = useRef(null);
  const [fastTalk, setFastTalk] = useState({ speaking: false, working: false });
  const meter = useCallback(() => {
    if (!meterRef.current) meterRef.current = new VoiceActivityMeter(setFastTalk);
    return meterRef.current;
  }, []);
  useEffect(() => () => { meterRef.current?.clear(); }, []);
  const [camOn, setCamOn] = useState(false);
  const [camBusy, setCamBusy] = useState(false);
  // Floating reactions
  const voicePageRef = useRef(null);
  const lastReactRef = useRef(0);
  const [floats, setFloats] = useState([]);
  // Who just joined (short shout-outs), first-visit guide, invite banner, share feedback
  const [joinToasts, setJoinToasts] = useState([]);
  const [guideStep, setGuideStep] = useState(() => { try { return localStorage.getItem(GWAMO_GUIDE_KEY) ? 0 : 1; } catch (e) { return 0; } });
  const [inviter, setInviter] = useState(() => (typeof window !== "undefined" ? gwamoInviterFromUrl() : ""));
  const [shareNote, setShareNote] = useState("");
  const [inviteText, setInviteText] = useState("");
  const dragUi = useDragMap("gwamo-drag-buttons");
  const [inviteHidden, setInviteHidden] = useState(() => { try { return sessionStorage.getItem("gwamo-invite-hidden") === "1"; } catch (e) { return false; } });
  const [inviteOpen, setInviteOpen] = useState(false); // opened with the Share button (works when people are in the room too)
  const hideInvite = () => { setInviteHidden(true); setInviteOpen(false); try { sessionStorage.setItem("gwamo-invite-hidden", "1"); } catch (e) { /* ignore */ } };
  const openInvite = () => {
    setInviteOpen(true);
    setTimeout(() => { const el = document.querySelector(".vr-sms-input"); if (el) el.focus(); }, 80);
  };
  const [inviteCard, setInviteCard] = useState(null); // { src, file, text } picture card to share
  const [cardBusy, setCardBusy] = useState(false);
  // Live chat (messages on screen, real time, nothing stored)
  const [chat, setChat] = useState([]);
  const [thread, setThread] = useState([]); // full group chat (every message, oldest first)
  const joinTokenRef = useRef("");
  const myOwnerRef = useRef(""); // stays the same on every visit, so old messages are still "mine"
  const addThread = useCallback((m) => {
    if (!m || !m.id) return;
    setThread((list) => {
      const i = list.findIndex((x) => x.id === m.id);
      if (i >= 0) { const n = list.slice(); n[i] = { ...list[i], ...m }; return n; }
      if (!m.text && !m.img) return list;
      const n = [...list, m];
      if (n.length > 1 && n[n.length - 2].at > m.at) n.sort((a, b) => a.at - b.at);
      return n.slice(-GW_GC_MAX);
    });
  }, []);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatText, setChatText] = useState("");
  const lastChatRef = useRef(0);
  const [typing, setTyping] = useState({}); // who is writing a message right now (pid -> time)
  const lastTypingSentRef = useRef(0);
  const typingTimersRef = useRef({});
  const audioHostRef = useRef(null);
  const leavingRef = useRef(false);
  const sessionRef = useRef(null);
  const profileRef = useRef(null);
  const mediaRef = useRef(null);
  const rampRef = useRef({ timer: null, restore: null });
  const spokeRef = useRef(false);
  const photoInputId = useId();
  const videoInputId = useId();

  const me = participants.find((p) => p.isLocal);
  const muted = me ? me.muted : true;
  const serverSpeaking = participants.some((p) => p.speaking) || (listening && listenSpeaking);
  const anySpeaking = fastTalk.working ? fastTalk.speaking : serverSpeaking;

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
          setNoteAll(String(data.note_all || ""));
          // Everyone meets in one place: the first open room in the order set in King.
          if (data.rooms.length && data.rooms[0].slug !== roomSlugRef.current && phase !== "live") {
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
    setCamOn(false); // leaving the room also stops the camera
    const room = roomRef.current;
    roomRef.current = null;
    if (room) {
      try { room.removeAllListeners(); room.disconnect(); } catch (e) { /* ignore */ }
    }
    if (audioHostRef.current) audioHostRef.current.innerHTML = "";
    meterRef.current?.clear();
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

  // A reaction floats up from the person who sent it, on everyone's screen.
  const showReaction = useCallback((identity, emoji) => {
    if (!VOICE_REACTIONS.includes(emoji)) return;
    const host = voicePageRef.current;
    if (!host) return;
    const hr = host.getBoundingClientRect();
    let x = hr.width / 2, y = hr.height * 0.62;
    try {
      const el = identity ? host.querySelector(`[data-pid="${CSS.escape(identity)}"] .vr-avatar-wrap`) : null;
      if (el) { const r = el.getBoundingClientRect(); x = r.left - hr.left + r.width / 2; y = r.top - hr.top + 4; }
    } catch (e) { /* keep the middle */ }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setFloats((list) => [...list.slice(-24), { id, emoji, x, y, dx: Math.round(Math.random() * 50 - 25) }]);
    setTimeout(() => setFloats((list) => list.filter((r) => r.id !== id)), 2500);
  }, []);
  // A chat line appears on everyone's screen and fades away after a while (the last few stay visible).
  const addChat = useCallback((from, text, tid = "") => {
    const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, VOICE_CHAT_MAX);
    if (!clean) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    // Each person's newest message stays under their badge until they write again or leave.
    setChat((list) => [...list.filter((m) => m.pid !== from.pid).slice(-(VOICE_CHAT_KEEP - 1)), { id, tid, ...from, text: clean, at: Date.now() }]);
  }, []);
  const clearTyping = useCallback((pid) => {
    if (!pid) return;
    clearTimeout(typingTimersRef.current[pid]);
    setTyping((t0) => { if (!t0[pid]) return t0; const n = { ...t0 }; delete n[pid]; return n; });
  }, []);
  const markTyping = useCallback((pid) => {
    if (!pid) return;
    setTyping((t0) => (t0[pid] ? t0 : { ...t0, [pid]: true }));
    clearTimeout(typingTimersRef.current[pid]);
    typingTimersRef.current[pid] = setTimeout(() => clearTyping(pid), 3800);
  }, [clearTyping]);
  const announceJoin = useCallback((participant) => {
    if (!participant || participant.isLocal) return;
    const m = voiceParseMeta(participant.metadata);
    const name = String(participant.name || m.u || "Guest").slice(0, 24);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setJoinToasts((list) => [...list.slice(-2), { id, name, flag: m.f || "" }]);
    setTimeout(() => setJoinToasts((list) => list.filter((x) => x.id !== id)), 3200);
  }, []);
  const onReactionData = useCallback((payload, participant, kind, topic) => {
    if (topic && topic !== "react" && topic !== "chat") return;
    try {
      const msg = JSON.parse(new TextDecoder().decode(payload));
      if (msg && msg.t === "r") showReaction(participant?.identity || "", String(msg.e || ""));
      if (msg && msg.t === "y") markTyping(participant?.identity || "");
      if (msg && msg.t === "d" && msg.i) {
        // the writer deleted their message: remove it everywhere (only their own)
        const who = participant?.identity || "";
        const whoOwner = String(voiceParseMeta(participant?.metadata).o || "");
        const theirs = (x) => x.pid === who || (whoOwner && x.o === whoOwner);
        setThread((list) => list.filter((x) => !(x.id === msg.i && theirs(x))));
        setChat((list) => list.filter((x) => !(x.tid === msg.i && theirs(x))));
      }
      if (msg && msg.t === "m") {
        clearTyping(participant?.identity || "");
        const m = voiceParseMeta(participant?.metadata);
        // 🤖 Host messages come from Gwamo's server (no participant): their name and flag travel in msg.h
        const hostMsg = !participant && msg.h && /^host_\d+$/.test(String(msg.h.id || ""));
        const from = hostMsg
          ? { pid: String(msg.h.id), o: "", name: String(msg.h.n || "Host").slice(0, 40), flag: String(msg.h.f || "").slice(0, 16), avatar: /^https:\/\//.test(String(msg.h.a || "")) ? String(msg.h.a) : "" }
          : { pid: participant?.identity || "", o: String(m.o || ""), name: participant?.name || m.u || "Guest", flag: m.f || "", avatar: m.a || "" };
        if (!participant && !hostMsg) return; // ignore anything else without a sender
        addChat(from, msg.x || (msg.g ? "\u{1F4F7}" : ""), String(msg.i || ""));
        const img = typeof msg.g === "string" && /\/feedx\/live_chat_image\//.test(msg.g) ? msg.g : "";
        const reply = msg.rp && typeof msg.rp === "object" ? { id: String(msg.rp.id || ""), n: String(msg.rp.n || "").slice(0, 40), x: String(msg.rp.x || "").slice(0, 140), img: msg.rp.img ? 1 : 0 } : null;
        addThread({ id: String(msg.i || `${from.pid}-${Date.now()}`), ...from, text: String(msg.x || "").slice(0, VOICE_CHAT_MAX), img, reply: reply && reply.id ? reply : null, at: Date.now() });
      }
    } catch (e) { /* not ours */ }
  }, [showReaction, addChat, addThread, markTyping, clearTyping]);

  const stopListening = useCallback(() => {
    listenGenRef.current += 1;
    const room = listenRef.current;
    listenRef.current = null;
    if (room) { try { room.removeAllListeners(); room.disconnect(); } catch (e) { /* already closed */ } }
    if (listenHostRef.current) listenHostRef.current.innerHTML = "";
    meterRef.current?.clear();
    setListening(false);
    setListenSpeaking(false);
    setListenBlocked(false);
    setListenPeople(null);
  }, []);

  // Visitors hear the live talk automatically: a hidden, hear-only connection to the room on screen.
  const startListening = useCallback(async () => {
    const gen = ++listenGenRef.current;
    try {
      const res = await fetch(`${API_URL}/api/voice/listen`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomSlugRef.current })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || data.message || "");
      const { Room, RoomEvent, Track } = await import("livekit-client");
      if (gen !== listenGenRef.current) return; // room changed or visitor joined meanwhile
      const room = new Room({ adaptiveStream: true });
      const syncPeople = () => {
        if (listenRef.current !== room) return;
        setListenPeople(voiceSnapshot(room, null).filter((p) => !p.isLocal));
      };
      room
        .on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
          if (listenRef.current !== room) return;
          if (track.kind === Track.Kind.Video) { syncPeople(); return; }
          if (track.kind !== Track.Kind.Audio) return;
          syncPeople();
          if (roomRef.current) return; // joined in this tab: the hear-only line must never play anything
          // The same person talking from another phone/computer: don't play their own voice back to them.
          const mine = String(voiceReadJson(VOICE_PROFILE_KEY)?.username || "").trim().toLowerCase();
          if (mine && String(participant?.name || "").trim().toLowerCase() === mine) return;
          const el = track.attach();
          el.muted = voiceOtherTabLive();
          if (listenHostRef.current) listenHostRef.current.appendChild(el);
          meter().add(track.sid || track.mediaStreamTrack?.id, track.mediaStreamTrack);
        })
        .on(RoomEvent.TrackUnsubscribed, (track) => { track.detach().forEach((el) => el.remove()); syncPeople(); })
        .on(RoomEvent.ActiveSpeakersChanged, (speakers) => { if (listenRef.current === room) { setListenSpeaking(speakers.length > 0); syncPeople(); } })
        .on(RoomEvent.ParticipantConnected, (p) => { if (listenRef.current === room) announceJoin(p); syncPeople(); })
        .on(RoomEvent.ParticipantDisconnected, syncPeople)
        .on(RoomEvent.DataReceived || "dataReceived", (...args) => { if (listenRef.current === room) onReactionData(...args); })
        .on(RoomEvent.TrackPublished, syncPeople)
        .on(RoomEvent.TrackUnpublished, syncPeople)
        .on(RoomEvent.ParticipantMetadataChanged, syncPeople)
        .on(RoomEvent.TrackMuted, syncPeople)
        .on(RoomEvent.TrackUnmuted, syncPeople)
        .on(RoomEvent.AudioPlaybackStatusChanged, () => { if (listenRef.current === room) setListenBlocked(!room.canPlaybackAudio); })
        .on(RoomEvent.Disconnected, () => {
          if (listenRef.current === room) { listenRef.current = null; setListening(false); setListenSpeaking(false); setListenBlocked(false); }
        });
      listenRef.current = room;
      await room.connect(data.url, data.token, { autoSubscribe: true });
      if (gen !== listenGenRef.current || roomRef.current) { try { room.removeAllListeners(); room.disconnect(); } catch (e) { /* ignore */ } return; }
      await room.startAudio().catch(() => {});
      setListenBlocked(!room.canPlaybackAudio);
      setListening(true);
      syncPeople();
    } catch (e) {
      if (gen === listenGenRef.current) {
        const room = listenRef.current;
        listenRef.current = null;
        if (room) { try { room.removeAllListeners(); room.disconnect(); } catch (er) { /* ignore */ } }
        setListening(false);
      }
    }
  }, [onReactionData, announceJoin]);

  // Start hearing the room on screen as soon as the visitor is on the Rooms screen (not joined).
  const roomsConfigured = roomInfo.configured !== false;
  useEffect(() => {
    if (phase !== "entry" || !roomsConfigured) return undefined;
    startListening();
    return () => stopListening();
  }, [phase, roomSlug, roomsConfigured, startListening, stopListening]);

  // This tab is in the room: tell the other tabs of this browser (they go silent).
  useEffect(() => {
    if (phase !== "live") return undefined;
    const beat = () => { try { localStorage.setItem(VOICE_LIVE_TAB_KEY, String(Date.now())); } catch (e) { /* private mode */ } };
    beat();
    const timer = setInterval(beat, 4000);
    return () => { clearInterval(timer); try { localStorage.removeItem(VOICE_LIVE_TAB_KEY); } catch (e) { /* ignore */ } };
  }, [phase]);
  // A listening tab mutes itself while another tab of this browser is talking in the room.
  useEffect(() => {
    if (!listening) return undefined;
    const apply = () => {
      const quiet = voiceOtherTabLive();
      listenHostRef.current?.querySelectorAll("audio").forEach((el) => { el.muted = quiet; });
    };
    apply();
    const timer = setInterval(apply, 2000);
    window.addEventListener("storage", apply);
    return () => { clearInterval(timer); window.removeEventListener("storage", apply); };
  }, [listening]);

  // Browsers only play sound after the visitor touches the page once: the first touch anywhere turns the talk on.
  useEffect(() => {
    if (!listenBlocked) return undefined;
    const unlock = () => { listenRef.current?.startAudio().then(() => setListenBlocked(!listenRef.current?.canPlaybackAudio)).catch(() => {}); };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    return () => { document.removeEventListener("pointerdown", unlock, true); document.removeEventListener("keydown", unlock, true); };
  }, [listenBlocked]);

  // Leaving the page stops listening.
  useEffect(() => () => stopListening(), [stopListening]);

  const connectRoom = useCallback(async () => {
    stopListening();
    const s = sessionRef.current;
    const res = await fetch(`${API_URL}/api/voice/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: s.phone, username: s.username, photo_url: s.photoUrl || "", video_url: s.videoUrl || "", visitor_token: voiceReadVisitor(), room: roomSlugRef.current })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      const err = new Error(data.message || "Could not join the conversation. Please try again.");
      err.status = res.status;
      throw err;
    }
    voiceWriteVisitor(data.visitor_token);
    profileRef.current = { username: data.profile.username, flag: data.profile.flag, avatar: data.profile.avatar, video: data.profile.video || "" };
    if (data.room_info) setJoinedRoom(data.room_info);
    setMicLocked(Boolean(data.speak_locked));

    const lk = await import("livekit-client");
    const { Room, RoomEvent, Track, DisconnectReason } = lk;
    const room = new Room({
      dynacast: true,
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      // Keep the mic open while muted: unmuting is instant and the first words are not lost
      // (re-opening the mic on every unmute is slow and can fail on low-memory phones).
      // Speech quality, DTX (no data during silence) and RED (repairs lost sound on weak networks).
      publishDefaults: { stopMicTrackOnMute: false, audioPreset: { maxBitrate: 32000 }, dtx: true, red: true }
    });
    const sync = () => { if (roomRef.current === room) setParticipants(voiceSnapshot(room, profileRef.current)); };
    room
      .on(RoomEvent.ParticipantConnected, (p) => { announceJoin(p); sync(); })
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
        if (track.kind === Track.Kind.Audio && audioHostRef.current) {
          audioHostRef.current.appendChild(track.attach());
          meter().add(track.sid || track.mediaStreamTrack?.id, track.mediaStreamTrack);
        }
        sync();
      })
      .on(RoomEvent.TrackUnsubscribed, (track) => { track.detach().forEach((el) => el.remove()); meterRef.current?.remove(track.sid || track.mediaStreamTrack?.id); sync(); })
      .on(RoomEvent.AudioPlaybackStatusChanged, () => setNeedsAudioTap(!room.canPlaybackAudio))
      .on(RoomEvent.Reconnecting, () => setStatus("reconnecting"))
      .on(RoomEvent.Reconnected, () => { setStatus("connected"); sync(); })
      .on(RoomEvent.MediaDevicesError, (err) => setRoomError(voiceMicMessage(err)))
      .on(RoomEvent.DataReceived || "dataReceived", onReactionData)
      .on(RoomEvent.ParticipantPermissionsChanged || "participantPermissionsChanged", (prev, participant) => {
        if (!participant || participant === room.localParticipant || participant.isLocal) {
          const locked = room.localParticipant?.permissions ? room.localParticipant.permissions.canPublish === false : false;
          setMicLocked(locked);
          if (locked) setRoomError("");
          if (locked) { setCamOn(false); room.localParticipant.setCameraEnabled(false).catch(() => {}); }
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
    joinTokenRef.current = data.token || "";
    try { myOwnerRef.current = String(JSON.parse(JSON.parse(atob(String(data.token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).metadata || "{}").o || ""); } catch (e) { myOwnerRef.current = ""; }
    await room.connect(data.url, data.token);
    if (room.localParticipant?.permissions) setMicLocked(room.localParticipant.permissions.canPublish === false);
    setStatus("connected");
    setNeedsAudioTap(!room.canPlaybackAudio);
    try { await room.startAudio(); } catch (e) { /* needs a tap; banner shown */ }
    sync();
    return data;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedExit, onReactionData, announceJoin]);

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

  const uploadBadgeFile = async (file) => {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(`${API_URL}/api/voice/photo`, { method: "POST", body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.message || data.error || "Upload failed.");
    return data.url;
  };

  const onPhotoPick = async (event) => {
    let file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    // A short video as the profile badge
    if (String(file.type || "").startsWith("video/")) {
      if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)) { setFormError("Video must be MP4, WebM or MOV."); return; }
      if (file.size > VOICE_MAX_PROFILE_VIDEO_BYTES) { setFormError("Video must be 20 MB or smaller. Record a shorter clip."); return; }
      setFormError("");
      setPhotoBusy(true);
      try {
        const info = await voiceVideoInfo(file);
        if (info.duration > VOICE_MAX_PROFILE_VIDEO_SECONDS + 0.5) throw new Error(`Video must be ${VOICE_MAX_PROFILE_VIDEO_SECONDS} seconds or shorter.`);
        setVideoPreview(URL.createObjectURL(file));
        if (info.poster) setPhotoPreview(URL.createObjectURL(info.poster));
        const [vUrl, pUrl] = await Promise.all([uploadBadgeFile(file), info.poster ? uploadBadgeFile(info.poster) : Promise.resolve("")]);
        setVideoUrl(vUrl);
        setPhotoUrl(pUrl);
      } catch (e) {
        setVideoUrl(""); setVideoPreview(""); setPhotoUrl(""); setPhotoPreview("");
        setFormError(`${e.message} You can still join with your country flag.`);
      } finally { setPhotoBusy(false); }
      return;
    }
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) { setFormError("Choose a photo (JPG, PNG, WebP, GIF) or a short video (MP4, WebM, MOV)."); return; }
    if (file.size > VOICE_MAX_PHOTO_BYTES) { setFormError("Photo must be 5 MB or smaller."); return; }
    setFormError("");
    setPhotoBusy(true);
    setVideoUrl(""); setVideoPreview("");
    const original = file;
    file = await voiceCleanPhoto(original);
    setPhotoPreview(URL.createObjectURL(file));
    try {
      setPhotoUrl(await uploadBadgeFile(file));
    } catch (e) {
      setPhotoUrl("");
      setPhotoPreview("");
      setFormError(`${e.message} You can still join with your country flag.`);
    } finally { setPhotoBusy(false); }
  };

  const removePhoto = () => { setPhotoUrl(""); setPhotoPreview(""); setVideoUrl(""); setVideoPreview(""); };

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
    sessionRef.current = { phone, username: name, photoUrl, videoUrl };
    try {
      const mic = await micProbe;
      const data = await connectRoom();
      voiceWriteJson(VOICE_PROFILE_KEY, { iso: effIso, national: effNational, username: data.profile.username, photoUrl: data.profile.avatar || photoUrl || "", videoUrl: data.profile.video || videoUrl || "" });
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
    if (micLocked) { setRoomError(t("mic_paused_msg")); return; }
    try {
      await room.localParticipant.setMicrophoneEnabled(muted);
      setRoomError("");
    } catch (e) {
      setRoomError(voiceMicMessage(e));
    }
    setParticipants(voiceSnapshot(room, profileRef.current));
  };

  const toggleCamera = async () => {
    const room = roomRef.current;
    if (!room || status !== "connected" || camBusy) return;
    const lp = room.localParticipant;
    if (camOn) {
      setCamOn(false);
      try { await lp.setCameraEnabled(false); } catch (e) { /* already off */ }
      setParticipants(voiceSnapshot(room, profileRef.current));
      return;
    }
    if (micLocked) { setRoomError(t("mic_paused_msg")); return; }
    setCamBusy(true);
    try {
      const lite = voiceLiteDevice();
      await lp.setCameraEnabled(
        true,
        { facingMode: "user", resolution: lite ? { width: 480, height: 360, frameRate: 20 } : { width: 640, height: 480, frameRate: 24 } },
        { simulcast: !lite, videoEncoding: { maxBitrate: lite ? 300000 : 600000, maxFramerate: lite ? 20 : 24 } }
      );
      if (roomRef.current !== room) return;
      setCamOn(true);
      setRoomError("");
    } catch (e) {
      try { await lp.setCameraEnabled(false); } catch (er) { /* ignore */ }
      setRoomError(voiceCameraMessage(e));
    } finally {
      setCamBusy(false);
      if (roomRef.current) setParticipants(voiceSnapshot(roomRef.current, profileRef.current));
    }
  };
  const shareLive = async (message) => {
    const note = typeof message === "string" ? message : ""; // the visitor's own invite words (empty-room box)
    const slug = gwamoInviteSlug(username || profileRef.current?.username || "");
    const url = `${window.location.origin}${slug ? `/i/${encodeURIComponent(slug)}` : "/live"}`;
    // Share the link only (no extra text).
    try {
      if (navigator.share) { await navigator.share(note ? { text: note, url } : { url }); return; }
    } catch (e) { if (e?.name === "AbortError") return; }
    try {
      await navigator.clipboard.writeText(note ? `${note} ${url}` : url);
      setShareNote(t("share_copied"));
      setTimeout(() => setShareNote(""), 2200);
    } catch (e) { /* ignore */ }
    window.open(`https://wa.me/?text=${encodeURIComponent(note ? `${note} ${url}` : url)}`, "_blank", "noopener");
  };
  // Moon box: turn the visitor's words + their invite link into a picture card, then share it.
  const makeInviteCard = async () => {
    const note = inviteText.trim();
    if (!note || cardBusy) return;
    setCardBusy(true);
    try {
      const slug = gwamoInviteSlug(username || profileRef.current?.username || "");
      const url = `${window.location.origin}${slug ? `/i/${encodeURIComponent(slug)}` : "/live"}`;
      const canvas = await gwamoDrawInviteCard({ message: note, url, lang: roomLang });
      const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      if (!blob) throw new Error("no picture");
      const file = new File([blob], "gwamo-invite.png", { type: "image/png" });
      setInviteCard((old) => { if (old?.src) URL.revokeObjectURL(old.src); return { src: URL.createObjectURL(blob), file, text: `${note}\n${url}` }; });
    } catch (e) {
      shareLive(note); // could not draw the card: share the words and link as before
    }
    setCardBusy(false);
  };
  const closeInviteCard = () => setInviteCard((old) => { if (old?.src) URL.revokeObjectURL(old.src); return null; });
  const saveInviteCard = () => {
    if (!inviteCard) return;
    const a = document.createElement("a");
    a.href = inviteCard.src; a.download = "gwamo-invite.png";
    document.body.appendChild(a); a.click(); a.remove();
  };
  const shareInviteCard = async () => {
    if (!inviteCard) return;
    const data = { files: [inviteCard.file], text: inviteCard.text };
    try {
      if (navigator.canShare && navigator.canShare(data)) { await navigator.share(data); return; }
    } catch (e) { if (e?.name === "AbortError") return; }
    // This browser can't share pictures (most computers): save the card and open WhatsApp with the words + link.
    saveInviteCard();
    try { await navigator.clipboard.writeText(inviteCard.text); } catch (e) { /* ignore */ }
    window.open(`https://wa.me/?text=${encodeURIComponent(inviteCard.text)}`, "_blank", "noopener");
  };
  const finishGuide = () => { setGuideStep(0); try { localStorage.setItem(GWAMO_GUIDE_KEY, "1"); } catch (e) { /* ignore */ } };

  const sendGroup = async ({ text = "", file = null, reply = null, retry = null }) => {
    const room = roomRef.current;
    if (!room || status !== "connected") return;
    const me = profileRef.current || {};
    const pid = room.localParticipant.identity;
    let m = retry ? { ...retry, failed: false, pending: true } : {
      id: `${pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      pid, o: myOwnerRef.current, name: me.username || username, flag: me.flag || "", avatar: me.avatar || "", mine: true,
      text, img: "", reply, at: Date.now(), pending: true, localFile: file,
    };
    if (file && !m.img) m.img = URL.createObjectURL(file); // show it at once while it uploads
    addThread(m);
    clearTyping(pid);
    lastTypingSentRef.current = 0;
    try {
      let img = retry && retry.uploaded ? retry.uploaded : "";
      const f = m.localFile;
      if (f && !img) {
        const ready = await gwamoPreparePicture(f);
        const form = new FormData();
        form.append("token", joinTokenRef.current);
        form.append("file", ready, ready.name || "picture.jpg");
        const res = await fetch(`${API_URL}/api/voice/chat/image`, { method: "POST", body: form });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.url) throw new Error(json.error || "upload failed");
        img = json.url;
      }
      const payload = { t: "m", x: m.text || "", i: m.id };
      if (img) payload.g = img;
      if (m.reply) payload.rp = m.reply;
      await room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(payload)), { reliable: true, topic: "chat" });
      addChat({ pid, name: m.name, flag: m.flag, avatar: m.avatar, mine: true }, m.text || (img ? "\u{1F4F7}" : ""), m.id);
      addThread({ id: m.id, img: img || m.img, uploaded: img, pending: false, failed: false });
      // kept 24 h on the server, so people who join later can read it
      fetch(`${API_URL}/api/voice/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: joinTokenRef.current, id: m.id, text: m.text || "", img, reply: m.reply || null }) }).catch(() => {});
    } catch (e) {
      addThread({ id: m.id, pending: false, failed: true });
    }
  };
  const deleteGroup = (m) => {
    const room = roomRef.current;
    setThread((list) => list.filter((x) => x.id !== m.id));
    setChat((list) => list.filter((x) => x.tid !== m.id));
    if (room && status === "connected") {
      try { room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ t: "d", i: m.id })), { reliable: true, topic: "chat" }).catch(() => {}); } catch (e) { /* ignore */ }
    }
    if (joinTokenRef.current) fetch(`${API_URL}/api/voice/chat/delete`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: joinTokenRef.current, id: m.id }) }).catch(() => {});
  };
  // Messages delete themselves after 10 hours (also on screen).
  useEffect(() => {
    const prune = () => {
      const edge = Date.now() - GW_GC_LIFE_MS;
      setThread((list) => (list.some((x) => x.at < edge) ? list.filter((x) => x.at >= edge) : list));
      setChat((list) => (list.some((x) => x.at < edge) ? list.filter((x) => x.at >= edge) : list));
    };
    prune();
    const timer = setInterval(prune, 60000);
    return () => clearInterval(timer);
  }, []);
  // 💬 lamp in the top bar: opens the chat, and lights up when someone writes or a new message comes.
  const [unread, setUnread] = useState(0);
  const seenThreadRef = useRef(0);
  useEffect(() => {
    const added = thread.slice(seenThreadRef.current).filter((x) => !x.mine && x.pid !== (roomRef.current?.localParticipant?.identity || "")).length;
    seenThreadRef.current = thread.length;
    if (chatOpen) { setUnread(0); return; }
    if (added > 0) setUnread((n) => Math.min(99, n + added));
  }, [thread.length, chatOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  const someoneTyping = Object.keys(typing).some((pid) => pid !== (roomRef.current?.localParticipant?.identity || ""));
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("gwamo-chat-signal", { detail: { unread: chatOpen ? 0 : unread, typing: someoneTyping } }));
  }, [unread, someoneTyping, chatOpen]);
  useEffect(() => {
    const open = () => { setUnread(0); setChatOpen(true); };
    window.addEventListener("gwamo-open-chat", open);
    return () => window.removeEventListener("gwamo-open-chat", open);
  }, []);
  // Earlier messages (last 10 h) when the chat opens.
  useEffect(() => {
    if (!chatOpen) return;
    let gone = false;
    fetch(`${API_URL}/api/voice/chat?room=${encodeURIComponent(roomSlug || "general")}`, { cache: "no-store" })
      .then((r) => r.json()).then((json) => { if (!gone && json && Array.isArray(json.messages)) json.messages.forEach((m) => addThread(m)); })
      .catch(() => {});
    return () => { gone = true; };
  }, [chatOpen, roomSlug, addThread]);
  const sendChat = (event) => {
    event?.preventDefault();
    const room = roomRef.current;
    const text = chatText.replace(/\s+/g, " ").trim().slice(0, VOICE_CHAT_MAX);
    if (!room || status !== "connected" || !text) return;
    const now = Date.now();
    if (now - lastChatRef.current < 1200) return; // one message a little over a second, against spam
    lastChatRef.current = now;
    try { room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ t: "m", x: text })), { reliable: true, topic: "chat" }).catch(() => {}); } catch (e) { /* ignore */ }
    clearTyping(room.localParticipant.identity);
    lastTypingSentRef.current = 0;
    const me = profileRef.current || {};
    addChat({ pid: room.localParticipant.identity, name: me.username || username, flag: me.flag || "", avatar: me.avatar || "", mine: true }, text);
    setChatText("");
  };
  useEffect(() => {
    const room = roomRef.current;
    if (!room || status !== "connected") return;
    const me = room.localParticipant?.identity || "";
    if (!chatText.trim()) { clearTyping(me); return; }
    markTyping(me);
    const now = Date.now();
    if (now - lastTypingSentRef.current < 2500) return;
    lastTypingSentRef.current = now;
    try { room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ t: "y" })), { reliable: false, topic: "chat" }).catch(() => {}); } catch (e) { /* ignore */ }
  }, [chatText, status, markTyping, clearTyping]);
  const sendReaction = (emoji) => {
    const room = roomRef.current;
    if (!room || status !== "connected") return;
    const now = Date.now();
    if (now - lastReactRef.current < 350) return;
    lastReactRef.current = now;
    try { room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ t: "r", e: emoji })), { reliable: false, topic: "react" }).catch(() => {}); } catch (e) { /* ignore */ }
    showReaction(room.localParticipant.identity, emoji);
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
    if (phase !== "live") return; // hearing follows the room automatically
    if (already) return;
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
  useEffect(() => { setMediaFailed(false); setUserPaused(false); }, [currentMedia && currentMedia.id]);

  // ---- Smooth playback: show a small spinner while the video waits for data, and un-stick it if it hangs ----
  const [mediaBuffering, setMediaBuffering] = useState(false);
  useEffect(() => {
    const el = mediaRef.current;
    setMediaBuffering(false);
    if (!el || !currentMedia || currentMedia.kind === "youtube") return undefined;
    let showTimer = 0, rescueTimer = 0, rescues = 0;
    const clear = () => { clearTimeout(showTimer); clearTimeout(rescueTimer); };
    const onWait = () => {
      clear();
      showTimer = setTimeout(() => setMediaBuffering(true), 600);
      rescueTimer = setTimeout(() => {
        // Stuck for 6 s: reconnect to the file at the same spot (keeps mute / volume as they are).
        if (el.paused && userPausedRef.current) return;
        if (el.readyState >= 3 || rescues >= 3) return;
        rescues += 1;
        const at = el.currentTime;
        try { el.load(); el.currentTime = at; } catch (e) { /* ignore */ }
        const p = el.play && el.play();
        if (p && p.catch) p.catch(() => {});
      }, 6000);
    };
    const onGo = () => { clear(); setMediaBuffering(false); };
    el.addEventListener("waiting", onWait);
    el.addEventListener("playing", onGo);
    el.addEventListener("canplay", onGo);
    el.addEventListener("seeked", onGo);
    return () => {
      clear();
      el.removeEventListener("waiting", onWait);
      el.removeEventListener("playing", onGo);
      el.removeEventListener("canplay", onGo);
      el.removeEventListener("seeked", onGo);
    };
  }, [currentMedia && currentMedia.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const userPausedRef = useRef(false);
  userPausedRef.current = userPaused;
  const debugMedia = typeof window !== "undefined" && /[?&]debug\b/.test(window.location.search);
  const [dbg, setDbg] = useState("");
  useEffect(() => {
    if (!debugMedia) return undefined;
    let waits = 0;
    const onW = () => { waits += 1; };
    let bound = null;
    const timer = setInterval(() => {
      const el = mediaRef.current;
      if (el !== bound) { if (bound) bound.removeEventListener("waiting", onW); if (el) el.addEventListener("waiting", onW); bound = el; }
      if (!el) { setDbg("no media element"); return; }
      const q = el.getVideoPlaybackQuality ? el.getVideoPlaybackQuality() : {};
      let ahead = 0;
      try { for (let i = 0; i < el.buffered.length; i++) if (el.buffered.start(i) <= el.currentTime && el.buffered.end(i) >= el.currentTime) ahead = el.buffered.end(i) - el.currentTime; } catch (e) { /* ignore */ }
      setDbg([
        `src: ${String(el.currentSrc || el.src).startsWith("blob:") ? "PHONE COPY" : "internet"}`,
        `t ${el.currentTime.toFixed(1)}s · ready ${el.readyState} · net ${el.networkState} · ${el.paused ? "PAUSED" : "playing"} · ${el.muted ? "muted" : "sound"}`,
        `buffer ahead ${ahead.toFixed(1)}s · waits ${waits}`,
        `frames ${q.totalVideoFrames || 0} · dropped ${q.droppedVideoFrames || 0}`,
        `${el.videoWidth}x${el.videoHeight} · cores ${navigator.hardwareConcurrency || "?"} · mem ${navigator.deviceMemory || "?"} · lite ${voiceLiteDevice() ? "yes" : "no"}`,
      ].join("\n"));
    }, 1000);
    return () => { clearInterval(timer); if (bound) bound.removeEventListener("waiting", onW); };
  }, [debugMedia]);
  const videoBg = Boolean(currentMedia && currentMedia.kind !== "audio");
  useEffect(() => {
    document.documentElement.classList.toggle("gw-has-video-bg", videoBg);
    return () => document.documentElement.classList.remove("gw-has-video-bg");
  }, [videoBg]);
  const [mediaLocal, setMediaLocal] = useState(""); // id of the item now playing from the phone's memory
  useEffect(() => {
    const el = mediaRef.current;
    const item = currentMedia;
    setMediaLocal("");
    if (!el || !item || item.kind === "youtube" || !/^https?:/i.test(item.url || "")) return undefined;
    let dead = false, objectUrl = "", startTimer = 0;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const useBlob = (blob) => {
      if (dead || !blob || mediaRef.current !== el) return;
      objectUrl = URL.createObjectURL(blob);
      const at = el.currentTime || 0;
      const wasPaused = el.paused && userPausedRef.current;
      const restore = () => {
        el.removeEventListener("loadedmetadata", restore);
        try { if (at > 0 && (!el.duration || at < el.duration - 0.3)) el.currentTime = at; } catch (e) { /* ignore */ }
        if (!wasPaused) { const p = el.play && el.play(); if (p && p.catch) p.catch(() => {}); }
      };
      el.addEventListener("loadedmetadata", restore);
      el.src = objectUrl; // muted / volume stay as they are, so the auto-mute keeps working
      setMediaLocal(item.id);
    };
    gwamoMediaFromCache(item.url).then((blob) => {
      if (dead) return;
      if (blob) { useBlob(blob); return; }
      // Not on the phone yet: let the video start first, then download the whole file quietly once.
      const begin = () => {
        el.removeEventListener("playing", begin);
        clearTimeout(startTimer);
        startTimer = setTimeout(() => { if (!dead) gwamoMediaDownload(item.url, ctrl && ctrl.signal).then(useBlob); }, 1500);
      };
      if (!el.paused && el.readyState >= 3) begin();
      else { el.addEventListener("playing", begin); startTimer = setTimeout(begin, 8000); }
    });
    return () => {
      dead = true;
      clearTimeout(startTimer);
      if (ctrl) ctrl.abort();
      if (objectUrl) setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
    };
  }, [currentMedia && currentMedia.id, currentMedia && currentMedia.url]); // eslint-disable-line react-hooks/exhaustive-deps
  // Keep only this room's files on the phone.
  useEffect(() => {
    const keep = mediaItems.filter((m) => m.kind !== "youtube").map((m) => m.url);
    if (keep.length) gwamoMediaPrune(keep);
  }, [mediaItems]);
  // Get the next item ready in the background so "Next" and the change at the end start at once (like TikTok).
  const nextUp = mediaItems.length > 1 && currentMedia
    ? mediaItems[(Math.max(0, mediaItems.findIndex((m) => m.id === currentMedia.id)) + 1) % mediaItems.length]
    : null;
  const saveData = typeof navigator !== "undefined" && navigator.connection && navigator.connection.saveData;
  const warmNext = false;
  useEffect(() => {
    if (!nextUp || nextUp.kind === "youtube" || !currentMedia || nextUp.id === currentMedia.id || saveData) return undefined;
    if (mediaLocal !== currentMedia.id) return undefined; // first finish the one that plays now
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    gwamoMediaFromCache(nextUp.url).then((hit) => { if (!hit) gwamoMediaDownload(nextUp.url, ctrl && ctrl.signal); });
    return () => { if (ctrl) ctrl.abort(); };
  }, [nextUp && nextUp.id, mediaLocal]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (mediaItems.some((m) => m.kind === "youtube")) gwamoLoadYouTube().catch(() => {});
  }, [mediaItems]);

  // YouTube backgrounds go quiet while someone talks and come back a moment after it is quiet again.
  useEffect(() => {
    if (anySpeaking) { setYtQuiet(true); return undefined; }
    const timer = setTimeout(() => setYtQuiet(false), VOICE_DUCK_RESTORE_MS);
    return () => clearTimeout(timer);
  }, [anySpeaking]);

  // ---- Media follows the room: silent while anybody talks, back (as background) when it is quiet ----
  useEffect(() => {
    const el = mediaRef.current;
    const ramp = rampRef.current;
    if (!el) return undefined;
    clearInterval(ramp.timer);
    clearTimeout(ramp.restore);
    const rampTo = (target) => {
      clearInterval(ramp.timer);
      if (target > 0) el.muted = !mediaOn;
      let guard = 0;
      ramp.timer = setInterval(() => {
        guard += 1;
        let diff = target - el.volume;
        if (Math.abs(diff) < 0.05 || guard > 6) {
          clearInterval(ramp.timer);
          try { el.volume = target; } catch (e) { /* iOS keeps volume fixed */ }
          el.muted = !mediaOn || target === 0; // muting is what really works on iPhones
          return;
        }
        try { el.volume = Math.min(1, Math.max(0, el.volume + Math.sign(diff) * 0.3)); } catch (e) { /* ignore */ }
      }, 25);
    };
    if (userPaused) { el.pause(); return undefined; }
    if (!mediaOn) { el.muted = true; const p0 = el.play && el.play(); if (p0 && p0.catch) p0.catch(() => {}); return undefined; }
    if (anySpeaking) { spokeRef.current = true; rampTo(0); }
    else if (spokeRef.current) {
      ramp.restore = setTimeout(() => { spokeRef.current = false; rampTo(VOICE_MEDIA_LEVEL); }, VOICE_DUCK_RESTORE_MS);
    } else rampTo(VOICE_MEDIA_LEVEL);
    const p = el.play && el.play();
    if (p && p.catch) p.catch(() => {});
    return () => { clearTimeout(ramp.restore); };
  }, [anySpeaking, mediaOn, currentMedia && currentMedia.id, phase, userPaused]);
  useEffect(() => () => { clearInterval(rampRef.current.timer); clearTimeout(rampRef.current.restore); }, []);

  const selectedOpt = VOICE_DIAL_OPTIONS.find((o) => o.iso === effIso);
  const live = phase === "live";
  const configured = roomInfo.configured !== false;
  const savedFlag = voiceFlagFromIso(effIso);
  const showWelcomeBack = phase !== "live" && !editing && hasSaved;

  const people = live ? participants : (listening && listenPeople ? listenPeople : roomInfo.participants);
  const latestByPerson = useMemo(() => {
    const map = {};
    for (const m of chat) if (m.pid) map[m.pid] = m;
    return map;
  }, [chat]);
  const roomFromList = rooms.find((r) => r.slug === roomSlug);
  const currentRoom = roomFromList || voiceRoomLabel((joinedRoom && joinedRoom.slug === roomSlug ? joinedRoom : null) || (roomSlug === "general" ? VOICE_FALLBACK_ROOM : { ...VOICE_FALLBACK_ROOM, slug: roomSlug, name: roomSlug }), roomLang);
  const roomLabel = `${currentRoom.emoji ? `${currentRoom.emoji} ` : ""}${currentRoom.name}`;
  const roomCount = live ? participants.length : (roomInfo.count ?? roomFromList?.count ?? null);
  const mediaIcon = currentMedia && currentMedia.kind === "image" ? "\u{1F5BC}\uFE0F" : currentMedia && currentMedia.kind !== "audio" ? "\u{1F3AC}" : "\u{1F3B5}";
  // A picture stays 12 s, then the next item comes (when there is more than one, and not paused).
  useEffect(() => {
    if (!currentMedia || currentMedia.kind !== "image" || mediaItems.length < 2 || userPaused) return undefined;
    const timer = setTimeout(nextMedia, 12000);
    return () => clearTimeout(timer);
  }, [currentMedia && currentMedia.id, mediaItems.length, userPaused]); // eslint-disable-line react-hooks/exhaustive-deps

  const entrySheet = (
    <VoicePortal>
      <div className={`voice-sheet-backdrop${sheetVp && sheetVp.height < 430 ? " is-compact" : ""}`} style={sheetVp} onFocus={sheetFocusIn} onMouseDown={(e) => { if (e.target === e.currentTarget && phase !== "connecting") setAskOpen(false); }}>
        <div className="voice-entry voice-sheet" role="dialog" aria-modal="true" aria-label={t("meet_now")}>
          <div className="voice-sheet-head">
            <h2>{showWelcomeBack ? t("welcome_back_room", { room: t("meeting") }) : t("meet_now")}</h2>
            <button type="button" className="voice-sheet-close" aria-label="Close" onClick={() => setAskOpen(false)} disabled={phase === "connecting"}>{"\u2715"}</button>
          </div>
          <div className="voice-sheet-body">
            {showWelcomeBack ? (
              <div className="voice-welcome-back">
                <VoiceAvatar avatar={photoPreview} avatarVideo={videoPreview} flag={savedFlag} size={64} label={username} />
                <div>
                  <strong>{t("welcome_back_name", { name: username })}</strong>
                  <small>{selectedOpt?.flag} {selectedOpt?.dial} {"\u2022\u2022\u2022"} {String(effNational).slice(-3)}</small>
                </div>
                <button type="button" className="voice-link" onClick={switchUser}>{t("not_you")}</button>
              </div>
            ) : (
              <form className="voice-form" onSubmit={(e) => { e.preventDefault(); join(); }} noValidate>
                <label className="voice-label" htmlFor="voice-phone">{t("phone")}</label>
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

                <label className="voice-label" htmlFor="voice-username">{t("username")} <small>{t("shown_to_others")}</small></label>
                <input id="voice-username" className="voice-input" type="text" maxLength={30} autoComplete="nickname" placeholder={t("your_name")} value={username} onChange={(e) => setUsername(e.target.value)} />

                <div className="voice-photo-row">
                  <VoiceAvatar avatar={photoPreview} avatarVideo={videoPreview} flag={savedFlag} size={52} label="Your avatar" />
                  <div className="voice-photo-copy">
                    <strong>{t("profile_photo")} <small>{t("optional")}</small></strong>
                    <span>{photoPreview ? t("looks_good") : t("no_photo")}</span>
                  </div>
                  {photoBusy ? <span className="voice-photo-btn">{t("uploading")}</span> : (
                    <span className="voice-badge-choice" role="group" aria-label={t("profile_photo")}>
                      <label className={`voice-photo-btn${photoPreview && !videoPreview ? " is-chosen" : ""}`} htmlFor={photoInputId}>{"\u{1F4F7}"} {t("badge_photo")}</label>
                      <label className={`voice-photo-btn${videoPreview ? " is-chosen" : ""}`} htmlFor={videoInputId}>{"\u{1F3AC}"} {t("badge_video")}</label>
                    </span>
                  )}
                  <input id={photoInputId} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onPhotoPick} hidden />
                  <input id={videoInputId} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={onPhotoPick} hidden />
                  {photoPreview && !photoBusy && <button type="button" className="voice-link" onClick={removePhoto}>{t("remove")}</button>}
                </div>
                <p className="voice-privacy">{t("privacy_note")}</p>
              </form>
            )}
            {formError && <div className="voice-banner is-bad" role="alert">{formError}</div>}
          </div>
          <div className="voice-sheet-foot">
            <button type="button" className="online-join-button" onClick={join} disabled={phase === "connecting" || photoBusy || !configured}>
              {phase === "connecting" ? t("connecting") : !configured ? t("opening_soon") : showWelcomeBack ? `\u{1F399}\uFE0F ${t("continue_as", { name: username })}` : `\u{1F399}\uFE0F ${t("join_now")}`}
            </button>
            <small className="voice-mic-note">{t("muted_note")}</small>
          </div>
        </div>
      </div>
    </VoicePortal>
  );

  return (
    <section ref={voicePageRef} className={`online-voice-page vr-full${clean ? " is-clean" : ""}${live ? " is-joined" : ""}${currentMedia && currentMedia.kind !== "audio" ? " has-video-bg" : ""}`}>
      <div className="vr-bg" onContextMenu={(e) => e.preventDefault()}>
        {currentMedia ? (
          currentMedia.kind === "youtube" ? (
            <VoiceYouTubeBg key={currentMedia.id} url={currentMedia.url} soundOn={mediaOn} quiet={ytQuiet}
              loop={mediaItems.length < 2} onEnded={nextMedia} onError={() => setMediaFailed(true)} paused={userPaused} apiRef={ytApiRef} />
          ) : currentMedia.kind === "image" ? (
            <img key={currentMedia.id} className="vr-media-image" src={currentMedia.url} alt="" draggable={false} decoding="async"
              onContextMenu={(e) => e.preventDefault()} onError={() => setMediaFailed(true)} />
          ) : currentMedia.kind === "video" ? (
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
        {mediaBuffering && !mediaFailed && <span className="vr-media-spin" aria-label="Loading" />}
        {debugMedia && <pre className="vr-media-debug">{dbg}</pre>}
        {warmNext && (nextUp.kind === "video"
          ? <video key={`warm-${nextUp.id}`} className="vr-media-warm" src={nextUp.url} preload="auto" muted playsInline aria-hidden="true" tabIndex={-1} />
          : <audio key={`warm-${nextUp.id}`} className="vr-media-warm" src={nextUp.url} preload="auto" muted aria-hidden="true" />)}
        {mediaFailed && (
          <div className="vr-media-error" role="status">
            This {currentMedia && currentMedia.kind === "video" ? "video" : currentMedia && currentMedia.kind === "image" ? "picture" : "music"} could not {currentMedia && currentMedia.kind === "image" ? "open" : "play"}.
            {mediaItems.length > 1 && <button type="button" onClick={nextMedia}>Play next</button>}
          </div>
        )}
      </div>
      <div className="vr-shade" aria-hidden="true"></div>

      <header className="vr-top">
        <h1 className="vr-sr">Open Conversation</h1>
        <div className="online-live-status">
          <span className="online-live-dot"></span>
          {configured ? t("live") : t("opening_soon_caps")}
        </div>
        <div className="vr-top-row">
        <div className="online-participant-count vr-room-pill vr-meeting-pill" aria-label={`${t("meeting")}: ${roomCount ?? 0}`}>
          <span className="vr-room-pill-name">{t("meeting")}</span>
          <span className="vr-room-pill-sep" aria-hidden="true">{"\u00b7"}</span>
          <span aria-hidden="true">{"\u{1F465}"}</span>
          <span className="vr-count-n" aria-live="polite">{roomCount === null || roomCount === undefined ? "\u2013" : roomCount}</span>
        </div>
        <button type="button" className="vr-share-btn" onClick={openInvite} aria-label={t("share")}><Share2 size={15} strokeWidth={2.4} aria-hidden="true" /><span>{shareNote || t("share")}</span></button>
        </div>
        <p className="vr-status" aria-live="polite">
          {live
            ? (micLocked ? t("mic_paused") : muted ? t("status_in") : t("status_speaking"))
            : (roomCount ? t("status_listen", { n: roomCount }) : roomCount === 0 ? t("status_empty") : "")}
        </p>
        {inviter && !live && (
          <button type="button" className="vr-invited" onClick={() => setInviter("")}>{t("invited", { name: inviter })} <span aria-hidden="true">{"\u00d7"}</span></button>
        )}
        {joinToasts.length > 0 && (
          <div className="vr-join-toasts" aria-live="polite">
            {joinToasts.map((j) => <span key={j.id} className="vr-join-toast">{"\u{1F44B}"} {t("joined", { name: j.name })} {j.flag}</span>)}
          </div>
        )}
      </header>

      <div className="vr-notices">
        {noPicture && currentMedia && currentMedia.kind === "video" && (
          <div className="voice-banner is-warn vr-novideo" role="status">{t("no_video")}</div>
        )}
        {live && status !== "connected" && (
          <div className={`voice-banner ${status === "lost" ? "is-bad" : "is-warn"}`} role="status">
            <span>{status === "reconnecting" ? t("reconnecting") : t("connection_lost")}</span>
            {status === "lost" && <button type="button" onClick={manualRejoin}>{t("rejoin")}</button>}
          </div>
        )}
        {live && needsAudioTap && (
          <button type="button" className="voice-banner is-info voice-tap-audio" onClick={enableSound}>
            {"\u{1F50A}"} {t("tap_sound_on")}
          </button>
        )}
        {roomError && <div className="voice-banner is-warn" role="alert">{roomError}</div>}
      </div>

      <div className="vr-field">
        {((!live && roomCount === 0 && people.length === 0 && !inviteHidden) || inviteOpen) && (
          (
          // Invite as an incoming SMS: the visitor types, each letter lights up in neon colours.
          <div className="vr-sms">
            <div className="vr-sms-bubble">
              <div className="vr-sms-field">
                <div className="vr-sms-glow" aria-hidden="true">
                  {inviteText
                    ? vrSmsWords(inviteText).map((part, w) => (/^\s+$/.test(part.text)
                        ? <span key={w}>{part.text.replace(/\n/g, "\n")}</span>
                        : <span key={w} className="vr-sms-word">{Array.from(part.text).map((ch, k) => <span key={k} className="vr-sms-ch" style={{ "--c": VR_SMS_COLORS[(part.at + k) % VR_SMS_COLORS.length] }}>{ch}</span>)}</span>))
                    : <span className="vr-sms-dots"><i></i><i></i><i></i></span>}
                  {"\u200b"}
                </div>
                <textarea className="vr-sms-input" rows={2} maxLength={300} value={inviteText} onChange={(e) => setInviteText(e.target.value)} aria-label={t("share_invite")} spellCheck={false} />
              </div>
            </div>
            <div className="vr-sms-side">
              <button type="button" className="vr-sms-x" onClick={hideInvite} aria-label="Close"><X size={15} strokeWidth={2.8} aria-hidden="true" /></button>
              <button type="button" className="vr-sms-send" onClick={makeInviteCard} disabled={cardBusy || !inviteText.trim()} aria-label={t("share_invite")}><Share2 size={17} aria-hidden="true" /></button>
            </div>
          </div>
          )
        )}
        <VoicePeople people={people} live={live || (listening && Boolean(listenPeople))} onZoom={setZoom} messages={latestByPerson} typing={typing} />
        {(inviteCard || cardBusy) && createPortal(
          <div className="vr-card-back" onClick={closeInviteCard}>
            <div className="vr-card-sheet" role="dialog" aria-modal="true" aria-label={t("card_title")} onClick={(e) => e.stopPropagation()}>
              <button type="button" className="vr-reader-close" onClick={closeInviteCard} aria-label="Close"><X size={20} strokeWidth={2.6} aria-hidden="true" /></button>
              <strong className="vr-card-title">{t("card_title")}</strong>
              {inviteCard ? <img className="vr-card-img" src={inviteCard.src} alt={t("card_title")} /> : <div className="vr-card-wait"><span className="vr-media-spin" />{t("card_making")}</div>}
              <div className="vr-card-actions">
                <button type="button" className="vr-card-share" onClick={shareInviteCard} disabled={!inviteCard}><Share2 size={18} aria-hidden="true" /> {t("card_share")}</button>
                <button type="button" className="vr-card-save" onClick={saveInviteCard} disabled={!inviteCard}>{t("card_save")}</button>
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>


      {((currentMedia && currentMedia.kind !== "image" && !soundOn && !mediaFailed) || (listenBlocked && phase === "entry")) && (
        <div className="vr-sound-row"><button type="button" className="vr-sound-btn" onClick={() => { setSoundOn(true); listenRef.current?.startAudio().catch(() => {}); }}>{"\u{1F50A}"} {t("tap_for_sound")}</button></div>
      )}

      <div className="vr-media-bar" title={currentMedia && soundOn ? "Media goes quiet while someone is talking." : undefined}>
        <span className="vr-now">
          <VoiceTicker items={[
            { icon: currentMedia ? mediaIcon : "\u{1F3B5}", text: currentMedia ? (currentMedia.name || (currentMedia.kind === "audio" ? t("music") : t("video"))) : t("music_video") },
            ...(noteAll ? [{ icon: "\u{1F4E2}", text: noteAll.replace(/\s*\n+\s*/g, " \u00b7 "), note: true }] : []),
            ...(currentRoom.note ? [{ icon: "\u{1F4E2}", text: currentRoom.note.replace(/\s*\n+\s*/g, " \u00b7 "), note: true }] : []),
          ]} />
        </span>
        {mediaItems.length > 1 && <button type="button" className="vr-chip" onClick={nextMedia}>{"\u23ED"} {t("next")}</button>}
      </div>

      {clean && currentMedia && !mediaFailed && (
        <>
          <div className="vr-tap-zone" aria-hidden="true" onClick={() => { setCtlShown(true); setCtlPoke((n) => n + 1); }} />
          <VoiceMediaControls kind={currentMedia.kind} mediaRef={mediaRef} ytApiRef={ytApiRef} paused={userPaused}
            onTogglePlay={() => {
              // Pressing play also turns the sound on (the "Tap for sound" button is hidden here).
              if (!soundOn) { setSoundOn(true); listenRef.current?.startAudio().catch(() => {}); }
              setUserPaused((v) => !v);
            }}
            canNext={mediaItems.length > 1} onNext={nextMedia}
            muted={!mediaOn}
            onToggleMute={currentMedia.kind === "image" ? undefined : () => {
              if (!soundOn) { setSoundOn(true); setMediaMuted(false); listenRef.current?.startAudio().catch(() => {}); return; }
              setMediaMuted((v) => !v);
            }}
            visible={ctlShown} onHide={() => setCtlShown(false)} onTouch={() => setCtlPoke((n) => n + 1)} />
        </>
      )}

      <div className="vr-reactions" aria-hidden="true">
        {floats.map((r) => <span key={r.id} className="vr-react" style={{ left: r.x, top: r.y, "--dx": `${r.dx}px` }}>{r.emoji}</span>)}
      </div>

      {/* Remote audio elements are attached here (kept in the DOM, visually hidden). */}
      <div ref={audioHostRef} className="voice-audio-host" aria-hidden="true"></div>
      <div ref={listenHostRef} className="voice-audio-host" aria-hidden="true"></div>

      <div className="vr-sr" aria-live="polite">{chat.length ? `${chat[chat.length - 1].name}: ${chat[chat.length - 1].text}` : ""}</div>
      {chatOpen && (
        <GwGroupChat
          thread={thread}
          myId={roomRef.current?.localParticipant?.identity || ""}
          myOwner={live ? myOwnerRef.current : ""}
          online={participants.length || 1}
          typingNames={Object.keys(typing).filter((pid) => pid !== (roomRef.current?.localParticipant?.identity || "")).map((pid) => (participants.find((p) => p.id === pid) || {}).name).filter(Boolean)}
          text={chatText}
          setText={setChatText}
          onSend={sendGroup}
          onImage={(src, name) => setZoom({ src, name })}
          canWrite={live}
          onDelete={live ? deleteGroup : undefined}
          onConnect={() => { setChatOpen(false); try { if (window.history.state && window.history.state.gwChat) window.history.back(); } catch (e) { /* ignore */ } setFormError(""); setAskOpen(true); }}
          onClose={(fromBack) => { setChatOpen(false); if (!fromBack) { try { if (window.history.state && window.history.state.gwChat) window.history.back(); } catch (e) { /* ignore */ } } }}
          lang={roomLang}
        />
      )}
      {live && (
        <div className="vr-react-bar" role="group" aria-label="Reactions">
          {VOICE_REACTIONS.map((e) => <button type="button" key={e} className="vr-draggable" onClick={() => sendReaction(e)} aria-label={`Send ${e}`} {...dragUi(`react:${e}`)}>{e}</button>)}
        </div>
      )}
      {live ? (
        <div className="voice-controls vr-draggable" role="group" aria-label="Microphone controls" {...dragUi("controls")}>
          <div className="vr-ctl">
            <button type="button" className="online-leave-button vr-leave" onClick={leave} aria-label="Leave conversation">{"\u2715"}</button>
            <span>{t("leave")}</span>
          </div>
          <div className="vr-ctl">
            <button type="button" className={`online-mic-button${micLocked ? " is-locked is-muted" : muted ? " is-muted" : " is-live"}`} onClick={toggleMic} disabled={status !== "connected" || micLocked} aria-pressed={!muted && !micLocked} aria-label={micLocked ? "Microphone paused by an admin" : muted ? "Unmute microphone" : "Mute microphone"}>
              <VrMicIcon off={muted || micLocked} />
            </button>
            <span className={micLocked ? "is-locked" : muted ? "" : "is-live"}>{micLocked ? t("mic_paused") : muted ? t("tap_to_talk") : t("mic_live")}</span>
          </div>
          <div className="vr-ctl">
            <button type="button" className={`vr-cam-btn${camOn ? " is-on" : ""}`} onClick={toggleCamera} disabled={status !== "connected" || camBusy || micLocked} aria-pressed={camOn} aria-label={camOn ? "Turn camera off" : "Turn camera on"}>
              {camOn ? <Video size={24} strokeWidth={2.2} /> : <VideoOff size={24} strokeWidth={2.2} />}
            </button>
            <span className={camOn ? "is-live" : ""}>{camBusy ? t("camera_opening") : camOn ? t("camera_on") : t("camera")}</span>
          </div>
        </div>
      ) : (
        <div className="voice-controls vr-join-dock">
          {formError && !askOpen && <div className="voice-banner is-bad" role="alert">{formError}</div>}
          <button type="button" className="online-join-button vr-meet-now" onClick={() => { setFormError(""); setAskOpen(true); }} disabled={!configured || phase === "connecting"}>
            {!configured ? t("opening_soon") : phase === "connecting" ? t("connecting") : <><Users size={15} strokeWidth={2.4} aria-hidden="true" /><span>{t("meet_now")}</span></>}
          </button>
          <small className="voice-mic-note">{hasSaved ? t("welcome_back_user", { name: username }) : t("quick_join")}</small>
        </div>
      )}

      {!live && askOpen && entrySheet}
      {!live && !askOpen && guideStep > 0 && (
        <div className={`vr-guide vr-guide-${guideStep}`} role="dialog" aria-label="Quick guide">
          <p>{t(`guide${guideStep}`)}</p>
          <div className="vr-guide-row">
            <span className="vr-guide-dots" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n === guideStep ? "is-on" : ""} />)}</span>
            {guideStep < 3
              ? <button type="button" onClick={() => setGuideStep((n) => n + 1)}>{t("guide_next")}</button>
              : <button type="button" onClick={finishGuide}>{t("guide_done")}</button>}
          </div>
        </div>
      )}
      {mediaAdminOpen && (
        <VoiceMediaAdmin items={mediaItems} roomSlug={roomSlug} roomLabel={currentRoom.name} onClose={() => setMediaAdminOpen(false)}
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

// ---- Market wall: visitors enter as Seller or Buyer, describe it, add a photo or video (up to 50 MB).
// Shown like a colour-printed newspaper front page. In a description, #Title# becomes a headline and a link becomes "Learn more". ----
const WISH_TEXT = {
  en: {
    title: "Market wall", paper: "The Gwamo Market", edition: "Daily edition", free: "Free", ribbon: "Buy \u00b7 Sell \u00b7 Connect",
    place: "Place your ad", sell: "Enter as Seller", buy: "Enter as Buyer",
    kinds: { sell: "For sale", buy: "Wanted", need: "Wish", wish: "Wish", fear: "Wish", enjoy: "Wish", pay: "Wish" },
    ph_sell: "Describe what you are selling\u2026", ph_buy: "Describe what you are buying\u2026", ph_none: "First choose Seller or Buyer",
    tip: "Tip: #Your title# becomes a headline. Links become \u201cLearn more\u201d.",
    attach: "Photo or video", attach_limit: "up to 50 MB", too_big: "The file must be 50 MB or smaller.", bad_file: "Add a photo or a video.",
    uploading: (p) => `Uploading ${p}%`, preparing: "Preparing\u2026",
    post: "Publish ad", posting: "Publishing\u2026", as: (who) => `Ad by ${who}`, anon: "Ad without a name",
    top: "Top", newest: "New", all: "All", metoo: "Interested", empty: "No ads yet. Be the first to sell or buy!",
    pick: "Choose Seller or Buyer first", loading: "Printing\u2026", failed: "Could not load. Try again.", learn: "Learn more",
    manage: "Manage", pin: "PIN", ok: "OK", del: "Delete", done: "Done", posted: "Your ad is in the paper \u{1F4F0}",
    hold: "Tap \u270F\uFE0F to edit or \u{1F5D1} to delete your ad", only_own: "You can delete only your own ads", deleted: "Deleted", cancel: "Cancel", page: "Page 1",
    edit: "Edit", editing: "Edit your ad", save: "Save changes", saving: "Saving\u2026", saved: "Your ad is updated \u2713", keep_media: "Current photo/video", replace: "Replace",
  },
  rw: {
    title: "Isoko", paper: "Isoko rya Gwamo", edition: "Inomero y'uyu munsi", free: "Ubuntu", ribbon: "Gura \u00b7 Gurisha \u00b7 Huza",
    place: "Shyiraho itangazo ryawe", sell: "Injira nk'Ugurisha", buy: "Injira nk'Ugura",
    kinds: { sell: "Biragurishwa", buy: "Birashakwa", need: "Icyifuzo", wish: "Icyifuzo", fear: "Icyifuzo", enjoy: "Icyifuzo", pay: "Icyifuzo" },
    ph_sell: "Sobanura icyo ugurisha\u2026", ph_buy: "Sobanura icyo ushaka kugura\u2026", ph_none: "Banza uhitemo Ugurisha cyangwa Ugura",
    tip: "Inama: #Umutwe# uba umutwe munini. Link ziba \u201cMenya byinshi\u201d.",
    attach: "Ifoto cyangwa video", attach_limit: "kugeza kuri MB 50", too_big: "Dosiye igomba kuba MB 50 cyangwa munsi.", bad_file: "Shyiraho ifoto cyangwa video.",
    uploading: (p) => `Birimo koherezwa ${p}%`, preparing: "Birimo gutegurwa\u2026",
    post: "Tangaza", posting: "Birimo gutangazwa\u2026", as: (who) => `Itangazo rya ${who}`, anon: "Itangazo nta zina",
    top: "Ibikunzwe", newest: "Bishya", all: "Byose", metoo: "Ndabishaka", empty: "Nta matangazo araba. Ba uwa mbere ugurisha cyangwa ugura!",
    pick: "Banza uhitemo Ugurisha cyangwa Ugura", loading: "Birimo gucapwa\u2026", failed: "Ntibyakunze. Ongera ugerageze.", learn: "Menya byinshi",
    manage: "Gucunga", pin: "PIN", ok: "Sawa", del: "Siba", done: "Birarangiye", posted: "Itangazo ryawe ryasohotse \u{1F4F0}",
    hold: "Kanda \u270F\uFE0F uhindure cyangwa \u{1F5D1} usibe itangazo ryawe", only_own: "Ushobora gusiba amatangazo yawe gusa", deleted: "Byasibwe", cancel: "Reka", page: "Urupapuro 1",
    edit: "Hindura", editing: "Hindura itangazo ryawe", save: "Bika impinduka", saving: "Birimo kubikwa\u2026", saved: "Itangazo ryawe ryahinduwe \u2713", keep_media: "Ifoto/video isanzwe", replace: "Simbuza",
  },
};
const WISH_KINDS = [
  { key: "sell", emoji: "\u{1F3F7}\uFE0F" },
  { key: "buy", emoji: "\u{1F6D2}" },
];
const WISH_VOTED_KEY = "gwamo-wish-voted";
const WISH_MINE_KEY = "gwamo-wish-mine";
const MKT_MAX_BYTES = 50 * 1024 * 1024;
// #Title# -> headline, links -> "Learn more"
function MktRich({ text, learn }) {
  const out = [];
  let afterHead = false;
  String(text || "").split(/(#[^#\n]{1,140}#)/g).forEach((part, i) => {
    if (!part) return;
    if (/^#[^#\n]{1,140}#$/.test(part)) { out.push(<strong key={`t${i}`} className="mkt-head">{part.slice(1, -1).trim()}</strong>); afterHead = true; return; }
    if (afterHead) { part = part.replace(/^[ \t]*\n/, ""); afterHead = false; if (!part) return; }
    part.split(/((?:https?:\/\/|www\.)[^\s<>"']+)/gi).forEach((bit, k) => {
      if (!bit) return;
      if (/^(?:https?:\/\/|www\.)/i.test(bit)) {
        const clean = bit.replace(/[.,!?;:)]+$/, "");
        const tail = bit.slice(clean.length);
        const href = /^www\./i.test(clean) ? `https://${clean}` : clean;
        out.push(<a key={`l${i}-${k}`} className="mkt-learn" href={href} target="_blank" rel="noopener noreferrer nofollow">{learn} {"\u2197"}</a>);
        if (tail) out.push(<span key={`p${i}-${k}`}>{tail}</span>);
      } else out.push(<span key={`s${i}-${k}`}>{bit}</span>);
    });
  });
  return out;
}
function WishWall({ onClose }) {
  useEscapeToClose(onClose);
  const lang = useContext(GwamoLangContext);
  const w = WISH_TEXT[lang] || WISH_TEXT.en;
  const me = useMemo(() => {
    const p = voiceReadJson(VOICE_PROFILE_KEY) || {};
    return { name: String(p.username || "").trim().slice(0, 24), flag: p.iso ? voiceFlagFromIso(p.iso) : "" };
  }, []);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("new");
  const [filter, setFilter] = useState("");
  const [kind, setKind] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [media, setMedia] = useState(null); // { file, src, kind } — or { url, src, kind, existing: true } while editing
  const [editId, setEditId] = useState(0);
  const couponRef = useRef(null);
  const startEdit = (x) => {
    setEditId(x.id);
    setKind(x.kind === "buy" ? "buy" : "sell");
    setText(String(x.text || ""));
    setMedia(x.media ? { url: x.media, src: x.media, kind: x.media_kind === "video" ? "video" : "image", existing: true } : null);
    setNote(""); setAskDel(0);
    setTimeout(() => couponRef.current && couponRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };
  const cancelEdit = () => { setEditId(0); setText(""); setMedia(null); setKind(""); setNote(""); };
  const [pct, setPct] = useState(-1);
  const fileRef = useRef(null);
  const [voted, setVoted] = useState(() => { try { return JSON.parse(localStorage.getItem(WISH_VOTED_KEY) || "[]"); } catch (e) { return []; } });
  const [myWishes, setMyWishes] = useState(() => { try { return JSON.parse(localStorage.getItem(WISH_MINE_KEY) || "[]"); } catch (e) { return []; } });
  const [askDel, setAskDel] = useState(0);
  const holdRef = useRef({ timer: 0 });
  const startHold = (id) => {
    clearTimeout(holdRef.current.timer);
    holdRef.current.timer = setTimeout(() => {
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) { /* ignore */ }
      openAsk(id);
    }, 550);
  };
  // Own ad: Delete / Cancel. Someone else's ad: the owner of Gwamo can delete it with the PIN.
  const openAsk = (id) => { setAskDel(id); setNote(""); setAskPin(""); };
  const [askPin, setAskPin] = useState("");
  const removeWithPin = async (id) => {
    if (!askPin.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/wishes/delete`, { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Pin": askPin.trim() }, body: JSON.stringify({ id }) });
      const json = await res.json();
      if (!res.ok || !json.success) { setNote(json.error || w.failed); return; }
      setPin(askPin.trim()); setPinOk(true); // stays unlocked while the wall is open
      setAskDel(0); setData(json); setNote(w.deleted);
    } catch (e) { setNote(w.failed); }
  };
  const endHold = () => clearTimeout(holdRef.current.timer);
  const removeMine = async (id) => {
    setAskDel(0);
    try {
      const res = await fetch(`${API_URL}/api/wishes/delete`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, vid: gwamoPresenceId() }) });
      const json = await res.json();
      if (!res.ok || !json.success) { setNote(json.error || w.failed); return; }
      const next = myWishes.filter((x) => x !== id);
      setMyWishes(next);
      try { localStorage.setItem(WISH_MINE_KEY, JSON.stringify(next)); } catch (e) { /* private mode */ }
      setData(json); setNote(w.deleted);
    } catch (e) { setNote(w.failed); }
  };
  const [manage, setManage] = useState(false);
  const [pin, setPin] = useState("");
  const [pinOk, setPinOk] = useState(false);
  const load = useCallback(async (how) => {
    try {
      const res = await fetch(`${API_URL}/api/wishes?sort=${how}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "fail");
      setData(json); setError("");
    } catch (e) { setError(w.failed); }
  }, [w.failed]);
  useEffect(() => { load(sort); }, [sort, load]);
  useEffect(() => () => { if (media?.src && media.file) URL.revokeObjectURL(media.src); }, [media]);
  const pickFile = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const isVideo = String(f.type || "").startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(f.name || "");
    if (!isVideo && !gwamoIsImageFile(f)) { setNote(w.bad_file); return; }
    if (f.size > MKT_MAX_BYTES) { setNote(w.too_big); return; }
    setNote("");
    setMedia({ file: f, src: URL.createObjectURL(f), kind: isVideo ? "video" : "image" });
  };
  const uploadMedia = (file) => new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file, file.name || "upload");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/wishes/media`);
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) setPct(Math.round((ev.loaded / ev.total) * 100)); };
    xhr.onload = () => {
      let json = {};
      try { json = JSON.parse(xhr.responseText || "{}"); } catch (er) { json = {}; }
      if (xhr.status >= 200 && xhr.status < 300 && json.url) resolve(json); else reject(new Error(json.error || w.failed));
    };
    xhr.onerror = () => reject(new Error(w.failed));
    xhr.send(form);
  });
  const post = async () => {
    if (!kind) { setNote(w.pick); return; }
    if ((text.trim().length < 3 && !media) || busy) return;
    setBusy(true); setNote("");
    try {
      let mediaUrl = "", mediaKind = "";
      if (media && media.existing) { mediaUrl = media.url; mediaKind = media.kind; }
      else if (media) {
        setPct(0);
        const file = media.kind === "image" ? await gwamoPreparePicture(media.file) : media.file;
        if (file.size > MKT_MAX_BYTES) throw new Error(w.too_big);
        const up = await uploadMedia(file);
        mediaUrl = up.url; mediaKind = up.media_kind || media.kind;
      }
      if (editId) {
        const res = await fetch(`${API_URL}/api/wishes/edit`, { method: "POST", headers: { "Content-Type": "application/json", ...(pinOk && pin ? { "X-Admin-Pin": pin } : {}) },
          body: JSON.stringify({ id: editId, vid: gwamoPresenceId(), kind, text: text.trim() || (kind === "sell" ? w.kinds.sell : w.kinds.buy), media: mediaUrl, media_kind: mediaKind }) });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.error || w.failed);
        setEditId(0); setText(""); setMedia(null); setKind(""); setNote(w.saved); setSort("new"); setFilter(""); setData(json);
        setPct(-1); setBusy(false);
        return;
      }
      const res = await fetch(`${API_URL}/api/wishes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, text: text.trim() || (kind === "sell" ? w.kinds.sell : w.kinds.buy), name: me.name, flag: me.flag, vid: gwamoPresenceId(), media: mediaUrl, media_kind: mediaKind }) });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || w.failed);
      if (json.created) {
        const next = [...myWishes, json.created].slice(-200);
        setMyWishes(next);
        try { localStorage.setItem(WISH_MINE_KEY, JSON.stringify(next)); } catch (e) { /* private mode */ }
      }
      setText(""); setMedia(null); setKind(""); setNote(w.posted); setSort("new"); setFilter(""); setData(json);
    } catch (e) { setNote(e.message || w.failed); }
    setPct(-1);
    setBusy(false);
  };
  const vote = async (id) => {
    if (voted.includes(id)) return;
    const next = [...voted, id].slice(-500);
    setVoted(next);
    try { localStorage.setItem(WISH_VOTED_KEY, JSON.stringify(next)); } catch (e) { /* private mode */ }
    setData((d) => d && { ...d, wishes: d.wishes.map((x) => x.id === id ? { ...x, votes: (Number(x.votes) || 0) + 1 } : x) });
    try {
      const res = await fetch(`${API_URL}/api/wishes/vote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, vid: gwamoPresenceId() }) });
      const json = await res.json();
      if (json.success) setData((d) => d && { ...d, wishes: d.wishes.map((x) => x.id === id ? { ...x, votes: json.votes } : x) });
    } catch (e) { /* the count fixes itself on the next load */ }
  };
  const remove = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/wishes/delete`, { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Pin": pin }, body: JSON.stringify({ id }) });
      const json = await res.json();
      if (!res.ok || !json.success) { setNote(json.error || w.failed); setPinOk(false); return; }
      setData(json);
    } catch (e) { setNote(w.failed); }
  };
  const checkPin = async () => {
    try {
      const res = await fetch(`${API_URL}/api/voice/media/verify`, { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Pin": pin }, body: "{}" });
      const json = await res.json();
      if (res.ok && json.success) { setPinOk(true); setNote(""); } else setNote(json.error || w.failed);
    } catch (e) { setNote(w.failed); }
  };
  const totals = data?.totals || {};
  const list = (data?.wishes || []).filter((x) => !filter || x.kind === filter);
  const today = new Date().toLocaleDateString(lang === "rw" ? "rw-RW" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const placeholder = kind === "sell" ? w.ph_sell : kind === "buy" ? w.ph_buy : w.ph_none;
  return createPortal(
    <div className="modal-overlay wish-overlay mkt-overlay" onClick={onClose}>
      <div className="mkt-paper" onClick={(event) => event.stopPropagation()} role="dialog" aria-label={w.title}>
        <button type="button" onClick={onClose} className="mkt-close" aria-label="Close"><X size={20} strokeWidth={2.6} aria-hidden="true" /></button>
        <header className="mkt-mast">
          <div className="mkt-mast-top"><span>{w.edition}</span><span>{today}</span><span>{w.free}</span></div>
          <h2 className="mkt-name">{w.paper}</h2>
          <div className="mkt-ribbon"><span>{w.ribbon}</span></div>
        </header>
        <div className="mkt-scroll">
          <section className={`mkt-coupon${editId ? " is-editing" : ""}`} ref={couponRef}>
            <strong className="mkt-coupon-title">{editId ? <>{"\u270F\uFE0F"} {w.editing}</> : <>{"\u2702\uFE0F"} {w.place}</>}</strong>
            <div className="mkt-roles" role="group">
              {WISH_KINDS.map((k) => (
                <button type="button" key={k.key} className={`mkt-role is-${k.key}${kind === k.key ? " is-on" : ""}`} aria-pressed={kind === k.key} onClick={() => { setKind(k.key); setNote(""); }}>
                  <span aria-hidden="true">{k.emoji}</span> {k.key === "sell" ? w.sell : w.buy}
                </button>
              ))}
            </div>
            <textarea className="mkt-input" value={text} maxLength={1000} rows={4} placeholder={placeholder} disabled={!kind} onChange={(e) => setText(e.target.value)} />
            <small className="mkt-tip">{w.tip}</small>
            {media ? (
              <div className="mkt-attached">
                {media.kind === "video" ? <video src={media.src} muted playsInline /> : <img src={media.src} alt="" />}
                <span>{media.existing ? w.keep_media : media.file.name}{!media.existing && <small>{(media.file.size / 1048576).toFixed(1)} MB</small>}</span>
                {media.existing && <button type="button" className="mkt-replace" onClick={() => fileRef.current && fileRef.current.click()} disabled={busy}>{w.replace}</button>}
                <button type="button" onClick={() => setMedia(null)} disabled={busy} aria-label="Remove"><X size={16} strokeWidth={2.6} aria-hidden="true" /></button>
              </div>
            ) : (
              <button type="button" className="mkt-attach" onClick={() => fileRef.current && fileRef.current.click()} disabled={!kind}>
                {"\u{1F4CE}"} {w.attach} <small>{w.attach_limit}</small>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*,video/mp4,video/webm,video/quicktime,.heic,.heif,.mov,.m4v" hidden onChange={pickFile} />
            {pct >= 0 && <div className="mkt-progress"><i style={{ width: `${Math.max(4, pct)}%` }} /><span>{pct === 0 ? w.preparing : w.uploading(pct)}</span></div>}
            <div className="mkt-coupon-foot">
              <small>{me.name ? w.as(`${me.name} ${me.flag}`.trim()) : w.anon} · {text.length}/1000</small>
              <span className="mkt-post-row">
                {editId > 0 && <button type="button" className="mkt-cancel" onClick={cancelEdit} disabled={busy}>{w.cancel}</button>}
                <button type="button" className="mkt-post" onClick={post} disabled={busy || !kind || (text.trim().length < 3 && !media)}>{busy ? (editId ? w.saving : w.posting) : (editId ? w.save : w.post)}</button>
              </span>
            </div>
            {note && <p className="mkt-note" role="status">{note}</p>}
          </section>
          <div className="mkt-bar">
            <div className="mkt-filters">
              <button type="button" className={!filter ? "is-on" : ""} onClick={() => setFilter("")}>{w.all}</button>
              <button type="button" className={filter === "sell" ? "is-on" : ""} onClick={() => setFilter(filter === "sell" ? "" : "sell")}>{"\u{1F3F7}\uFE0F"} {w.kinds.sell} {totals.sell?.posts || 0}</button>
              <button type="button" className={filter === "buy" ? "is-on" : ""} onClick={() => setFilter(filter === "buy" ? "" : "buy")}>{"\u{1F6D2}"} {w.kinds.buy} {totals.buy?.posts || 0}</button>
            </div>
            <div className="mkt-sort">
              <button type="button" className={sort === "new" ? "is-on" : ""} onClick={() => setSort("new")}>{w.newest}</button>
              <button type="button" className={sort === "top" ? "is-on" : ""} onClick={() => setSort("top")}>{w.top}</button>
            </div>
          </div>
          {!data && !error && <p className="mkt-empty">{w.loading}</p>}
          {error && <p className="mkt-empty">{error}</p>}
          {data && !list.length && <p className="mkt-empty">{w.empty}</p>}
          {data && list.length > 0 && <p className="mkt-hint">{w.hold}</p>}
          <div className="mkt-columns">
            {list.map((x) => {
              const mine = voted.includes(x.id);
              const isAd = x.kind === "sell" || x.kind === "buy";
              return (
                <article className={`mkt-ad is-${isAd ? x.kind : "wish"}${myWishes.includes(x.id) ? " is-mine" : ""}${askDel === x.id ? " is-asking" : ""}`} key={x.id}
                  onPointerDown={(e) => { if (!e.target.closest("a,button,video")) startHold(x.id); }} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
                  onContextMenu={(e) => { if (e.target.closest("a,video")) return; e.preventDefault(); endHold(); openAsk(x.id); }}>
                  {askDel === x.id && (
                    <div className="wish-ask mkt-ask" onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
                      {myWishes.includes(x.id) ? (
                        <button type="button" className="wish-ask-del" onClick={() => removeMine(x.id)}>{"\u{1F5D1}"} {w.del}</button>
                      ) : pinOk ? (
                        <button type="button" className="wish-ask-del" onClick={() => remove(x.id).then(() => setAskDel(0))}>{"\u{1F5D1}"} {w.del}</button>
                      ) : (
                        <span className="wish-ask-pin">
                          <input type="password" inputMode="numeric" autoFocus value={askPin} onChange={(e) => setAskPin(e.target.value)} placeholder={w.pin} aria-label={w.pin}
                            onKeyDown={(e) => { if (e.key === "Enter") removeWithPin(x.id); }} />
                          <button type="button" className="wish-ask-del" onClick={() => removeWithPin(x.id)} disabled={!askPin.trim()}>{"\u{1F5D1}"}</button>
                        </span>
                      )}
                      <button type="button" className="wish-ask-no" onClick={() => setAskDel(0)}>{w.cancel}</button>
                    </div>
                  )}
                  {myWishes.includes(x.id) && askDel !== x.id && (
                    <button type="button" className="wish-trash mkt-trash" onPointerDown={(e) => e.stopPropagation()} onClick={() => openAsk(x.id)} aria-label={w.del}>{"\u{1F5D1}"}</button>
                  )}
                  {(myWishes.includes(x.id) || pinOk) && askDel !== x.id && (
                    <button type="button" className="mkt-edit" onPointerDown={(e) => e.stopPropagation()} onClick={() => startEdit(x)} aria-label={w.edit}>{"\u270F\uFE0F"} {w.edit}</button>
                  )}
                  <span className="mkt-tag">{isAd ? (x.kind === "sell" ? "\u{1F3F7}\uFE0F " : "\u{1F6D2} ") : "\u2728 "}{w.kinds[x.kind] || w.kinds.wish}</span>
                  {x.media && (x.media_kind === "video"
                    ? <video className="mkt-media" src={x.media} controls playsInline preload="metadata" />
                    : <img className="mkt-media" src={x.media} alt="" loading="lazy" />)}
                  <p className="mkt-body"><MktRich text={x.text} learn={w.learn} /></p>
                  <footer className="mkt-by">
                    <span>{"\u2014"} {x.name || w.anon} {x.flag}<small>{new Date(Number(x.created_at) || Date.now()).toLocaleDateString(lang === "rw" ? "rw-RW" : "en-GB", { day: "numeric", month: "short" })}</small></span>
                    <button type="button" className={`mkt-want${mine ? " is-on" : ""}`} onClick={() => vote(x.id)} aria-pressed={mine}>{"\u{1F64C}"} {w.metoo} <b>{x.votes || 0}</b></button>
                  </footer>
                  {manage && pinOk && <button type="button" className="wish-del" onClick={() => remove(x.id)} aria-label={w.del}><X size={14} strokeWidth={2.6} aria-hidden="true" /></button>}
                </article>
              );
            })}
          </div>
          <footer className="mkt-foot">
            <span>GWAMO.COM</span>
            <span className="wish-manage mkt-manage">
              {!manage && <button type="button" onClick={() => setManage(true)}>{w.manage}</button>}
              {manage && !pinOk && (
                <span className="wish-pin">
                  <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder={w.pin} aria-label={w.pin} />
                  <button type="button" onClick={checkPin}>{w.ok}</button>
                </span>
              )}
              {manage && pinOk && <button type="button" onClick={() => { setManage(false); setPinOk(false); setPin(""); }}>{w.done}</button>}
            </span>
            <span>{w.page.toUpperCase()}</span>
          </footer>
        </div>
      </div>
    </div>,
    document.body
  );
}

const InfoModal = memo(({ topic, onClose }) => {
  useEscapeToClose(onClose);
  const lang = useContext(GwamoLangContext);
  const t = useT();
  const pages = lang === "rw" ? INFO_CONTENT_RW : INFO_CONTENT;
  const content = pages[topic] || pages.about;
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
        <button type="button" className="cancel-button" onClick={onClose}>{t("close")}</button>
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
        --page-bg: #180e0a;
        --panel-bg: #231510;
        --blue: #ff3908;
        --blue-bright: #ff4516;
        --blue-border: rgba(255, 69, 22, 0.78);
        --muted: #bda997;
        --danger: #ff5c70;
        --neon-red: #ff0040;
        --neon-glow: rgba(255, 0, 64, 0.8);
        --deep-orange: #ff6a00;
        --deep-orange-bright: #ff8a00;
        --deep-orange-soft: rgba(255, 106, 0, 0.34);
        --deep-orange-glow: rgba(255, 106, 0, 0.78);
        --verified-green: #ff5429;
      }
      .home-page {
        --ink: #180e0a;
        --surface: #231510;
        --surface-2: #301d17;
        --surface-3: #3c261e;
        --line: rgba(255, 255, 255, 0.09);
        --line-strong: rgba(255, 255, 255, 0.16);
        --text: #fff7f0;
        --text-dim: #bda997;
        --amber: #ffb938;
        --amber-strong: #ffc766;
        --amber-ink: #ffffff;
        --amber-soft: rgba(255, 185, 56, 0.15);
        --verified: #ff5429;
        --ok: #f67723;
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
        background: rgba(24, 14, 10, 0.96);
        border-bottom: 1px solid var(--line);
      }
      .feedx-topbar.is-tv-mode {
        background: linear-gradient(180deg, rgba(24, 14, 10, 0.78) 0%, rgba(24, 14, 10, 0.34) 62%, transparent 100%);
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
      .verification-tag.status-verified { color: #fba966; }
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
        background: rgba(24, 14, 10, 0.98);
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
        background: linear-gradient(to bottom, rgba(24, 14, 10, 0.55) 0%, transparent 20%, transparent 46%, rgba(24, 14, 10, 0.6) 74%, rgba(24, 14, 10, 0.97) 100%);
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
        box-shadow: 0 0 0 2px var(--ring), 0 0 0 4px rgba(24, 14, 10, 0.55);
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
      .post-price-unit { color: rgba(246, 119, 35, 0.8); font-weight: 600; }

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
        background: rgba(35, 21, 16, 0.78);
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
      .modal-overlay { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: flex-end; justify-content: center; padding: 0; background: rgba(12, 6, 4, 0.76); }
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
      .modal-card input::placeholder, .modal-card textarea::placeholder { color: rgba(189, 169, 151, 0.7); opacity: 1; }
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
      .auth-success-message { margin-bottom: 14px; padding: 11px 14px; border-radius: var(--r-field); color: #3b1c11; background: #fff7f0; font-size: 14px; font-weight: 600; text-align: center; }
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
      .myinbox-preview { color: rgba(255, 247, 240, 0.78) !important; }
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
      .chat-modal-overlay { position: fixed; inset: 0; z-index: 9998; display: flex; align-items: flex-end; justify-content: center; background: rgba(12, 6, 4, 0.76); }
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
      .chat-read-status.is-read { color: #fcb881; opacity: 1; }
      .chat-message.sent .chat-read-status.is-read { color: #98270b; }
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

      .zoom-overlay { position: fixed; inset: 0; z-index: 11000; display: flex; align-items: center; justify-content: center; padding: max(20px, env(safe-area-inset-top)) 20px max(20px, env(safe-area-inset-bottom)); background: rgba(12, 6, 4, 0.92); cursor: zoom-out; animation: zoomOverlayIn 180ms ease-out; }
      .zoom-image-shell { width: min(92vw, 760px); height: min(82vh, 760px); display: grid; place-items: center; overflow: hidden; border-radius: 24px; background: #000; cursor: default; }
      .zoom-image { width: 100%; height: 100%; display: block; object-fit: contain; user-select: none; -webkit-user-drag: none; }
      .zoom-close-button { position: fixed; top: max(16px, env(safe-area-inset-top)); right: 16px; z-index: 11001; width: 46px; height: 46px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: rgba(48, 29, 23, 0.9); cursor: pointer; }
      @keyframes zoomOverlayIn { from { opacity: 0; } to { opacity: 1; } }
      .zoom-reset-button { position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); z-index: 11001; min-height: 42px; padding: 0 18px; border: 0; border-radius: 999px; color: #fff; background: rgba(48, 29, 23, 0.92); font-size: 14px; font-weight: 700; transform: translateX(-50%); cursor: pointer; }

      /* -------------------------- TV MODE (immersive) ------------------------ */
      .home-page.is-tv-mode .home-feed { width: min(100%, 520px); }
      .home-page.is-tv-mode .service-reel-card .media-layer { background: radial-gradient(circle at 50% 42%, rgba(255, 84, 41, 0.12), transparent 62%), var(--surface); }
      .home-page.is-tv-mode .service-reel-card img.home-media,
      .home-page.is-tv-mode .service-reel-card video.home-media { object-fit: cover; object-position: center; background: transparent; }
      .tv-media-backdrop { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
      .tv-media-backdrop img, .tv-media-backdrop video { width: 100%; height: 100%; object-fit: cover; object-position: center; filter: blur(38px) saturate(1.15) brightness(0.58); transform: scale(1.18); }
      .tv-media-backdrop::after { content: ""; position: absolute; inset: 0; background: rgba(24, 14, 10, 0.3); }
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
      .home-page.is-tv-mode .service-card-gradient { background: linear-gradient(to bottom, rgba(24, 14, 10, 0.5) 0%, transparent 22%, transparent 55%, rgba(24, 14, 10, 0.45) 78%, rgba(24, 14, 10, 0.92) 100%); }
      .home-page.is-tv-mode .post-info-block { left: 14px; right: 14px; bottom: 76px; max-height: min(26svh, 190px); }

      .tv-live-anchor { position: absolute; z-index: 45; top: calc(var(--top-offset) + 4px); left: 14px; display: inline-flex; align-items: center; gap: 8px; min-height: 26px; padding: 0 10px; border-radius: 999px; color: #fff; background: rgba(24, 14, 10, 0.55); font-size: 11px; font-weight: 800; letter-spacing: 0.04em; pointer-events: none; }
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
        background: rgba(35, 21, 16, 0.78);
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
      .tv-view-count { min-width: 42px; height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 0 10px; border-radius: 999px; color: #fff; background: rgba(35, 21, 16, 0.78); font-size: 12px; font-weight: 700; line-height: 1; pointer-events: none; }
      .tv-private-contact-cta { position: absolute; z-index: 44; right: 14px; bottom: 14px; }
      .social-life-call-cta { position: absolute; z-index: 44; right: 14px; bottom: 72px; }

      .tv-typing-presence { position: absolute; left: 0; bottom: 56px; min-width: 82px; max-width: 170px; display: grid; grid-template-columns: 30px minmax(0, 1fr); grid-template-rows: auto auto; align-items: center; column-gap: 7px; padding: 5px 9px 5px 5px; border-radius: 999px; color: #fff; background: rgba(24, 14, 10, 0.6); pointer-events: auto; }
      .tv-typing-avatar { position: relative; grid-row: 1 / 3; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: zoom-in; }
      .tv-typing-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 1px solid rgba(255, 255, 255, 0.68); }
      .tv-typing-avatar span { position: absolute; right: -4px; bottom: -3px; font-size: 10px; }
      .tv-typing-presence strong { min-width: 0; overflow: hidden; font-size: 11px; line-height: 1.1; text-overflow: ellipsis; white-space: nowrap; }
      .tv-typing-dots { display: flex; align-items: center; gap: 3px; height: 10px; }
      .tv-typing-dots i { width: 4px; height: 4px; border-radius: 50%; background: var(--amber); animation: tvTypingDot 1s ease-in-out infinite; }
      .tv-typing-dots i:nth-child(2) { animation-delay: 0.14s; }
      .tv-typing-dots i:nth-child(3) { animation-delay: 0.28s; }
      @keyframes tvTypingDot { 0%, 70%, 100% { opacity: 0.3; transform: translateY(0); } 35% { opacity: 1; transform: translateY(-2px); } }

      .tv-chat-guide { position: absolute; z-index: 48; left: 14px; right: 14px; bottom: 74px; max-width: 520px; padding: 12px; border: 1px solid var(--line-strong); border-radius: var(--r-card); color: #fff; background: rgba(35, 21, 16, 0.96); box-shadow: 0 14px 34px rgba(0, 0, 0, 0.4); }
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
      .tv-guide-input::placeholder, .tv-country-search::placeholder { color: rgba(189, 169, 151, 0.8); }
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
      .home-page { min-height: 100dvh; background: #120905; color: #fff7f0; }
      .feedx-topbar { position: sticky; top: 0; z-index: 100; }
      .home-feed { width: min(100%, 760px); margin: 0 auto; padding: 88px 14px calc(100px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 18px; }
      .service-reel-card { position: relative; display: flex; flex-direction: column; height: auto; min-height: 0; margin: 0; overflow: hidden; border: 1px solid rgba(255, 51, 0, .9); border-radius: 20px; background: linear-gradient(145deg,#26120b,#150a06 72%); box-shadow: 0 0 16px rgba(255, 51, 0, .24), inset 0 0 18px rgba(255, 51, 0, .08); scroll-snap-align: none; }
      .post-date-row { min-height: 48px; display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: #fdcaa1; font-size: 13px; font-weight: 600; }
      .post-date-row svg { color: #ff4719; }
      .post-media-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: #000; }
      .post-media-frame.is-portrait { aspect-ratio: 4 / 5; }
      .post-media-frame.is-landscape { aspect-ratio: 16 / 9; }
      .post-media-frame.is-square { aspect-ratio: 1 / 1; }
      .post-media-frame .home-media { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: contain; border: 0; background: #000; }
      .post-media-frame .post-embed-media { min-width: 100%; min-height: 100%; }
      .service-card-gradient, .post-info-block, .service-avatar-badge, .service-social-rail, .tv-private-contact-cta { display: none !important; }
      .post-content-block { padding: 15px 16px 12px; }
      .post-content-block .service-name { margin: 0 0 7px; color: #fff7f0; font-size: clamp(21px,4vw,27px); line-height: 1.2; text-shadow: none; display: block; overflow: visible; }
      .post-description { margin: 0; color: #fff7f0; font-size: 15px; line-height: 1.5; white-space: pre-line; overflow-wrap: anywhere; }
      .post-description.is-expanded { max-height: 45vh; overflow-y: auto; }
      .post-actions-row { min-height: 56px; display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); align-items: center; border-top: 1px solid rgba(252, 198, 153, .22); border-bottom: 1px solid rgba(252, 198, 153, .16); }
      .post-action { min-width: 0; min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 5px 3px; border: 0; color: #fff7f0; background: transparent; font: inherit; font-size: 13px; font-weight: 650; cursor: pointer; }
      .post-action + .post-action { border-left: 1px solid rgba(252, 198, 153, .18); }
      .post-action > span:first-child { font-size: 24px; line-height: 1; }
      .post-action svg { flex: 0 0 auto; }
      .post-action small { color: #fdcaa1; font-size: 11px; }
      .post-action.is-active, .post-action.comment-action { color: #e66108; }
      .post-comments-panel { padding: 12px 14px 14px; background: rgba(61, 29, 18, .46); }
      .post-comments-heading { display: flex; align-items: center; gap: 9px; min-height: 30px; color: #fff7f0; }
      .post-comments-heading svg { color: #e85d00; }
      .post-comments-heading strong { font-size: 16px; }
      .comment-rotation-dots { margin-left: auto; display: flex; align-items: center; gap: 5px; }
      .comment-rotation-dots button { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 50%; background: rgba(252, 198, 153, .42); }
      .comment-rotation-dots button.is-active { width: 17px; border-radius: 8px; background: #ff3908; }
      .rotating-comment { min-height: 94px; display: flex; align-items: flex-start; gap: 12px; padding: 13px 0 2px; animation: gwamo-comment-in .35s ease both; }
      .comment-avatar { width: 54px; height: 54px; flex: 0 0 54px; border: 2px solid #168bff; border-radius: 50%; object-fit: cover; }
      .comment-copy { min-width: 0; flex: 1; }
      .comment-author-row { display: flex; align-items: center; gap: 9px; color: #fff7f0; font-size: 14px; }
      .comment-country-flag { font-size: 19px; line-height: 1; }
      .comment-copy p { margin: 7px 0 0; color: #fff7f0; font-size: 14px; line-height: 1.45; white-space: pre-line; overflow-wrap: anywhere; }
      .comment-empty { padding: 16px 0 8px; color: #fdcaa1; font-size: 13px; }
      .post-contact-row { display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 10px 14px 14px; }
      .post-contact-row .contact-me-cta { position: static; width: auto; min-height: 38px; padding: 0 16px; transform: none; }
      .call-me-button-inline { min-height: 38px; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border: 1px solid rgba(255, 84, 41, .55); border-radius: 999px; color: #fff7f0; background: rgba(58, 28, 17, .65); font: inherit; cursor: pointer; }
      .dropdown-create-post { color: #e66108; font-weight: 800; }
      .bottom-nav { position: fixed; z-index: 200; bottom: 0; left: 0; right: 0; padding-bottom: env(safe-area-inset-bottom); background: rgba(15, 7, 4, .97); border-top: 1px solid rgba(255, 51, 0, .3); }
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
        background: rgba(18, 9, 5, 0.74);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        -webkit-backdrop-filter: saturate(1.5) blur(18px);
        backdrop-filter: saturate(1.5) blur(18px);
        pointer-events: none;
      }
      .feedx-topbar-inner { width: min(100%, 760px); padding: 0 10px 0 16px; }
      .topbar-icon-button, .menu-button { transition: background 160ms ease, transform 160ms ease; }
      .topbar-icon-button:active, .menu-button:active { transform: scale(0.92); }

      .bottom-nav {
        background: rgba(18, 9, 5, 0.8);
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
        --voice: #f56d12;
        --voice-strong: #c15208;
        --voice-soft: rgba(245, 109, 18, 0.12);
        --voice-line: rgba(245, 109, 18, 0.28);
        --voice-glass: rgba(255, 255, 255, 0.05);
        --voice-dim: #cdbeb0;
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
        background: linear-gradient(145deg, rgba(193, 82, 8, 0.28), rgba(193, 82, 8, 0.05));
        box-shadow: 0 10px 40px rgba(193, 82, 8, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.12);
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
        color: #fff7f0;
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
        color: #fff7f0;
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
          radial-gradient(120% 80% at 50% 0%, rgba(193, 82, 8, 0.14), transparent 60%),
          linear-gradient(160deg, rgba(28, 14, 9, 0.9), rgba(19, 9, 5, 0.96));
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
        border: 1px dashed rgba(245, 109, 18, 0.3);
        border-radius: 20px;
        background: rgba(18, 9, 5, 0.45);
        text-align: center;
      }
      .online-media-emoji { font-size: 44px; line-height: 1; }
      .online-media-placeholder p { margin: 0; color: #fff7f0; font-size: 15px; font-weight: 600; }
      .online-media-audio-status {
        max-width: 100%;
        padding: 8px 14px;
        border: 1px solid rgba(245, 109, 18, 0.2);
        border-radius: 999px;
        color: #fba25a;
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
        border-color: rgba(245, 109, 18, 0.55);
        background: rgba(193, 82, 8, 0.1);
      }
      .online-person-avatar {
        width: 60px; height: 60px;
        display: grid; place-items: center;
        border: 2px solid rgba(245, 109, 18, 0.55);
        border-radius: 50%;
        font-size: 30px; line-height: 1;
        background: linear-gradient(145deg, #2c160e, #1e0e09);
      }
      .online-person-name {
        max-width: 100%;
        overflow: hidden;
        color: #fff7f0;
        font-size: 13px; font-weight: 700;
        text-align: center; text-overflow: ellipsis; white-space: nowrap;
      }
      .online-person-online-dot {
        position: absolute; top: 12px; right: 12px;
        width: 10px; height: 10px;
        border: 2px solid #1b0d08;
        border-radius: 50%;
        background: var(--voice);
        box-shadow: 0 0 8px rgba(245, 109, 18, 0.7);
      }
      .online-person-speaking {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 4px 9px;
        border: 1px solid rgba(245, 109, 18, 0.25);
        border-radius: 999px;
        color: var(--voice);
        background: rgba(193, 82, 8, 0.15);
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
        color: #ffffff;
        background: linear-gradient(135deg, #f56d12, #c15208);
        box-shadow: 0 10px 30px rgba(193, 82, 8, 0.35);
        font-size: 16px; font-weight: 800; letter-spacing: 0.2px;
        cursor: pointer;
        transition: transform 160ms ease, box-shadow 160ms ease, filter 160ms ease;
      }
      .online-join-button:hover { box-shadow: 0 14px 38px rgba(193, 82, 8, 0.5); filter: brightness(1.06); }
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
        background: linear-gradient(145deg, #c15208, #943e05);
        box-shadow: 0 0 0 6px rgba(245, 109, 18, 0.15), 0 12px 30px rgba(193, 82, 8, 0.4);
        font-size: 30px; line-height: 1;
        cursor: pointer;
        transition: transform 180ms ease, box-shadow 180ms ease;
      }
      .online-mic-button:hover { transform: scale(1.05); box-shadow: 0 0 0 8px rgba(245, 109, 18, 0.2), 0 14px 36px rgba(193, 82, 8, 0.5); }
      .online-mic-button:active { transform: scale(0.96); }
      .online-mic-controls p { margin: 0; color: #fcc89e; font-size: 13.5px; font-weight: 600; }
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
        background: linear-gradient(160deg, rgba(49, 26, 17, 0.9), rgba(31, 15, 9, 0.9));
      }
      .online-voice-card h2 { margin: 0 0 6px; color: #fff7f0; font-family: var(--font-display); font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
      .online-voice-card p { margin: 0; color: var(--voice-dim); font-size: 14px; line-height: 1.55; }

      @keyframes online-live-pulse {
        0% { box-shadow: 0 0 0 0 rgba(245, 109, 18, 0.6); }
        70% { box-shadow: 0 0 0 8px rgba(245, 109, 18, 0); }
        100% { box-shadow: 0 0 0 0 rgba(245, 109, 18, 0); }
      }
      @keyframes online-speaking-pulse {
        0% { box-shadow: 0 0 0 0 rgba(245, 109, 18, 0.5); }
        70% { box-shadow: 0 0 0 8px rgba(245, 109, 18, 0); }
        100% { box-shadow: 0 0 0 0 rgba(245, 109, 18, 0); }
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
        border-color: rgba(245, 109, 18, 0.7);
        background: rgba(193, 82, 8, 0.12);
        box-shadow: 0 0 0 3px rgba(245, 109, 18, 0.18), 0 0 28px rgba(193, 82, 8, 0.28);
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
        color: #fff7f0; background: rgba(255, 255, 255, 0.06);
        font-size: 13.5px; font-weight: 600; line-height: 1.45; text-align: left;
      }
      .voice-banner.is-warn { color: #ffe3a3; border-color: rgba(255, 185, 56, 0.35); background: rgba(255, 185, 56, 0.1); }
      .voice-banner.is-bad { color: #ffb4bd; border-color: rgba(255, 92, 112, 0.4); background: rgba(255, 92, 112, 0.1); }
      .voice-banner.is-info { color: #fdcda5; border-color: rgba(255, 84, 41, 0.4); background: rgba(255, 84, 41, 0.1); }
      .voice-banner button { flex-shrink: 0; min-height: 36px; padding: 0 14px; border: 0; border-radius: 999px; color: #ffffff; background: var(--amber); font-weight: 800; cursor: pointer; }
      .voice-tap-audio { width: 100%; justify-content: center; cursor: pointer; font: inherit; font-weight: 700; min-height: 48px; }

      .voice-people-strip { display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--voice-dim); font-size: 13px; text-align: center; }
      .voice-people-faces { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px; }
      .voice-people-faces .online-person-avatar { border-width: 2px; }

      .voice-entry { display: flex; flex-direction: column; gap: 14px; padding: 6px 2px 2px; }
      .voice-form { display: flex; flex-direction: column; gap: 8px; }
      .voice-label { margin-top: 4px; color: #fff7f0; font-size: 13px; font-weight: 700; }
      .voice-label small, .voice-photo-copy small { color: var(--voice-dim); font-weight: 500; }
      .voice-input, .voice-phone-row input {
        width: 100%; min-height: 52px; padding: 0 16px;
        border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 14px; outline: none;
        color: #fff7f0; background: rgba(18, 9, 5, 0.6); font-size: 16px;
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .voice-input:focus, .voice-phone-row input:focus, .voice-country:focus-within { border-color: var(--voice); box-shadow: 0 0 0 3px rgba(245, 109, 18, 0.18); }
      .voice-input::placeholder, .voice-phone-row input::placeholder { color: rgba(205, 190, 176, 0.6); }
      .voice-phone-row { display: flex; gap: 8px; }
      .voice-phone-row input { flex: 1; min-width: 0; }
      .voice-country {
        position: relative; flex: 0 0 auto; min-width: 112px; min-height: 52px;
        display: flex; align-items: center; gap: 6px; padding: 0 12px;
        border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 14px; background: rgba(18, 9, 5, 0.6);
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .voice-country-flag { font-size: 22px; line-height: 1; }
      .voice-country-dial { color: #fff7f0; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
      .voice-country select { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px; }
      .voice-photo-row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 6px; padding: 12px; border: 1px dashed rgba(255, 255, 255, 0.18); border-radius: 16px; }
      .voice-photo-row .online-person-avatar { width: 52px; height: 52px; }
      .voice-photo-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; color: #fff7f0; font-size: 14px; }
      .voice-photo-copy span { color: var(--voice-dim); font-size: 12.5px; }
      .voice-photo-btn { min-height: 40px; display: inline-flex; align-items: center; padding: 0 16px; border: 1px solid var(--voice-line); border-radius: 999px; color: var(--voice); background: var(--voice-soft); font-size: 13.5px; font-weight: 800; cursor: pointer; }
      .voice-link { min-height: 40px; padding: 0 8px; border: 0; color: var(--amber); background: transparent; font-size: 13.5px; font-weight: 700; cursor: pointer; }
      .voice-privacy, .voice-mic-note { margin: 0; color: var(--voice-dim); font-size: 12.5px; line-height: 1.5; text-align: center; }
      .voice-mic-note { display: block; margin-top: 10px; }
      .voice-welcome-back { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; padding: 14px; border: 1px solid var(--voice-line); border-radius: 18px; background: var(--voice-soft); }
      .voice-welcome-back > div { min-width: 0; flex: 1 1 140px; display: flex; flex-direction: column; gap: 3px; }
      .voice-welcome-back strong { color: #fff7f0; font-size: 16px; line-height: 1.25; overflow-wrap: anywhere; }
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
        background: rgba(19, 9, 5, 0.88);
        -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
      }
      .voice-controls-row { display: flex; align-items: center; justify-content: center; gap: 14px; width: 100%; }
      .voice-mic-state { display: inline-flex; align-items: center; gap: 8px; color: var(--voice-dim); font-size: 13.5px; font-weight: 700; }
      .voice-mic-state.is-live { color: #fecaca; }
      .voice-mic-dot { width: 9px; height: 9px; border-radius: 50%; background: #dd3b12; }
      .voice-mic-state.is-live .voice-mic-dot { background: #ef4444; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6); animation: voice-rec-pulse 1.6s infinite; }
      .voice-controls .online-mic-button { flex-shrink: 0; width: 68px; height: 68px; font-size: 28px; }
      .voice-controls .online-mic-button.is-muted { background: linear-gradient(145deg, #a32b0d, #97280c); box-shadow: 0 0 0 5px rgba(186, 165, 146, 0.14); }
      .voice-controls .online-mic-button.is-live { background: linear-gradient(145deg, #c15208, #943e05); }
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


      .voice-sheet-backdrop { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 400; display: flex; align-items: flex-end; justify-content: center; background: rgba(12, 6, 3, 0.72); backdrop-filter: blur(4px); padding: 0; }
      .voice-sheet { width: min(100%, 460px); max-height: 92dvh; overflow-y: auto; background: #1c0e08; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 22px 22px 0 0; padding: 18px 18px calc(18px + env(safe-area-inset-bottom)); box-shadow: 0 -18px 50px rgba(0, 0, 0, 0.5); animation: voice-sheet-up 220ms ease both; }
      .voice-sheet-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .voice-sheet-head h2 { margin: 0; font-size: 20px; }
      .voice-sheet-close { width: 36px; height: 36px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, 0.08); color: inherit; font-size: 16px; cursor: pointer; }
      @media (min-width: 700px) { .voice-sheet-backdrop { align-items: center; } .voice-sheet { border-radius: 22px; } }
      @keyframes voice-sheet-up { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
      .voice-entry-closed { align-items: center; }

      /* ===== Open Conversation v3: people above media, shared media player, sheets, zoom ===== */
      .online-voice-portal { --voice: #f56d12; --voice-strong: #c15208; --voice-soft: rgba(245, 109, 18, 0.12); --voice-line: rgba(245, 109, 18, 0.28); --voice-dim: #cdbeb0; --amber: #ffb938; font-family: "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff7f0; }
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
      .vr-bars i { width: 2px; height: 4px; border-radius: 2px; background: #ffffff; animation: vr-bar 0.9s ease-in-out infinite; }
      .vr-bars i:nth-child(2) { animation-delay: 0.15s; } .vr-bars i:nth-child(3) { animation-delay: 0.3s; }
      @keyframes vr-bar { 0%, 100% { height: 3px; } 50% { height: 10px; } }
      .vr-name { max-width: 100%; overflow: hidden; color: #f4f8ff; font-size: 12.5px; font-weight: 700; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
      .vr-person.is-speaking .vr-name { color: #34d399; }

      /* media */
      .vr-media { position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: min(46svh, 440px); display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid rgba(245, 109, 18, 0.2); border-radius: 18px; background: #000; }
      .vr-media-video { width: 100%; height: 100%; display: block; object-fit: contain; background: #000; }
      .vr-media-audio { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: rgba(18, 9, 5, 0.78); }
      .vr-music-art { font-size: 46px; line-height: 1; }
      .vr-eq { display: inline-flex; align-items: flex-end; gap: 4px; height: 24px; }
      .vr-eq i { width: 5px; height: 6px; border-radius: 3px; background: #f56d12; opacity: 0.45; }
      .vr-eq.is-on i { opacity: 1; animation: vr-eq 1s ease-in-out infinite; }
      .vr-eq.is-on i:nth-child(2) { animation-delay: 0.12s; } .vr-eq.is-on i:nth-child(3) { animation-delay: 0.24s; } .vr-eq.is-on i:nth-child(4) { animation-delay: 0.36s; } .vr-eq.is-on i:nth-child(5) { animation-delay: 0.48s; }
      @keyframes vr-eq { 0%, 100% { height: 6px; } 50% { height: 24px; } }
      .vr-media-empty { width: 100%; height: 100%; min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; border: 1px dashed rgba(245, 109, 18, 0.3); border-radius: 18px; background: rgba(18, 9, 5, 0.45); text-align: center; }
      .vr-media-empty p { margin: 0; color: #fff7f0; font-size: 14.5px; font-weight: 600; }
      .vr-sound-btn { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); min-height: 44px; padding: 0 18px; border: 0; border-radius: 999px; color: #fff7f0; background: rgba(18, 9, 5, 0.85); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); font-size: 14px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .vr-media-error { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 16px; text-align: center; color: #fecaca; background: rgba(18, 9, 5, 0.88); font-size: 14px; }
      .vr-media-error button { min-height: 40px; padding: 0 16px; border: 1px solid rgba(245, 109, 18, 0.3); border-radius: 999px; color: #fba25a; background: transparent; font-weight: 700; cursor: pointer; }
      .vr-media-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .vr-now { flex: 1 1 140px; min-width: 0; display: flex; align-items: center; gap: 6px; color: #fff7f0; font-size: 13.5px; font-weight: 600; }
      .vr-now > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .vr-chip { min-height: 40px; padding: 0 14px; border: 1px solid rgba(245, 109, 18, 0.28); border-radius: 999px; color: #fba25a; background: rgba(193, 82, 8, 0.12); font-size: 13px; font-weight: 700; white-space: nowrap; cursor: pointer; }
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
      .voice-sheet-foot { flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 18px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid rgba(255, 255, 255, 0.08); background: #1c0e08; }
      .voice-sheet-foot .online-join-button { max-width: none; width: 100%; }
      .voice-sheet-close { flex: 0 0 auto; }
      .vr-file-btn { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 54px; padding: 0 14px; border: 1px dashed rgba(245, 109, 18, 0.4); border-radius: 14px; text-align: center; word-break: break-word; cursor: pointer; }
      .vr-progress { height: 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.1); overflow: hidden; }
      .vr-progress span { display: block; height: 100%; background: linear-gradient(135deg, #f56d12, #c15208); transition: width 120ms linear; }
      .vr-media-list { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
      .vr-media-list > strong { font-size: 13px; color: #fff7f0; }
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
      .home-page .home-post .post-replies-chat .comment-when { color: #c8b8aa; font-size: 13.5px; font-weight: 500; }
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
      .home-page .home-post .post-top-overlay .post-date-row { min-height: 0 !important; padding: 0 !important; color: #fff7f0 !important; font-size: 11.5px !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 10px rgba(0, 0, 0, 0.7); }
      .home-page .home-post .post-top-overlay .post-content-block { max-height: none !important; overflow: visible !important; padding: 2px 0 0 !important; background: transparent !important; }
      .home-page .home-post .post-top-overlay .service-name { margin: 0 0 2px !important; color: #fff !important; font-size: 15px !important; line-height: 1.3 !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 12px rgba(0, 0, 0, 0.75); }
      .home-page .home-post .post-top-overlay .post-description { margin: 0 !important; color: #fff !important; font-size: 14px !important; line-height: 1.45 !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 12px rgba(0, 0, 0, 0.75); }
      .home-page .home-post .post-top-overlay .tagline-toggle-button { color: #ffd36b !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9); }

      /* Social Feedback: a small glass card centred near the bottom, like a movie subtitle */
      .home-page .home-post .post-feedback-overlay { position: absolute; z-index: 6; left: 50%; bottom: 14px; transform: translateX(-50%); width: max-content; max-width: calc(100% - 24px); box-sizing: border-box; padding: 6px 14px 8px; border-radius: 14px; text-align: center; background: rgba(21, 11, 8, 0.42); -webkit-backdrop-filter: blur(10px) saturate(1.2); backdrop-filter: blur(10px) saturate(1.2); border: 1px solid rgba(255, 255, 255, 0.18); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3); }
      .home-page .home-post .post-media-frame.has-video .post-feedback-overlay { bottom: 54px; }
      .home-page .home-post .post-feedback-overlay:not(.has-comment) { padding: 2px 12px; }
      .home-page .home-post .post-feedback-overlay .social-reaction-actions { position: static !important; display: block !important; width: auto !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button { display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 6px !important; width: auto !important; min-height: 28px !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; background: transparent !important; color: #ffd36b !important; font-size: 11.5px !important; font-weight: 700 !important; letter-spacing: 0.02em; line-height: 1.2 !important; text-shadow: none !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button > .social-feedback-title { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px !important; line-height: 1.2 !important; }
      .home-page .home-post .post-feedback-overlay .social-reaction-emoji { font-size: 12px !important; line-height: 1 !important; }
      .home-page .home-post .post-feedback-overlay .social-reactions-button small { display: grid !important; place-items: center !important; min-width: 18px; height: 18px; padding: 0 5px !important; box-sizing: border-box; border-radius: 999px !important; background: #ffd23f !important; color: #ffffff !important; font-size: 10.5px !important; font-weight: 900 !important; }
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
      .home-page .home-post .post-feedback-overlay .comment-when { color: #ddd3ca !important; font-size: 11px !important; }
      .home-page .home-post .post-feedback-overlay .comment-copy p { flex: 1 0 100% !important; display: -webkit-box !important; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden !important; margin: 0 !important; color: #fff !important; font-size: 15px !important; font-weight: 500 !important; line-height: 1.4 !important; white-space: pre-line; text-align: center !important; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7); }
      .home-page .home-post .post-feedback-overlay .comment-copy .tagline-toggle-button { display: none !important; }
      /* Flags: the flag itself is the circle, no card or background around it */
      .home-page .home-post .comment-avatar-zoom.is-flag,
      .home-page .home-post .post-feedback-overlay .comment-avatar-zoom.is-flag { display: block !important; padding: 0 !important; overflow: hidden !important; border: 0 !important; border-radius: 50% !important; background: transparent !important; box-shadow: none !important; }
      .home-page .home-post img.comment-flag-avatar { display: block; width: 100% !important; height: 100% !important; object-fit: cover; border-radius: 50%; }
      .home-page .home-post span.comment-flag-avatar.is-emoji { display: grid; place-items: center; width: 100%; height: 100%; font-size: 15px; line-height: 1; }
      .home-page .home-post img.comment-country-flag { display: inline-block; flex: 0 0 auto; width: 20px !important; height: 14px !important; object-fit: cover; border: 0 !important; border-radius: 2px !important; background: transparent !important; box-shadow: none !important; vertical-align: middle; }
      @media (prefers-reduced-transparency: reduce) { .home-page .home-post .post-feedback-overlay { background: rgba(21, 11, 8, 0.85); -webkit-backdrop-filter: none; backdrop-filter: none; } }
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
      .reply-sheet-backdrop { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 3000; display: flex; align-items: flex-end; justify-content: center; background: rgba(12, 6, 3, 0.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
      .reply-sheet-backdrop .post-reply-chat-form { position: relative; margin: 0 !important; width: min(100%, 520px); max-height: min(92dvh, 720px); overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; border-radius: 22px 22px 0 0; padding-bottom: calc(14px + env(safe-area-inset-bottom)); box-sizing: border-box; }
      .reply-sheet-backdrop .reply-chat-buttons { position: sticky; bottom: calc(-14px - env(safe-area-inset-bottom)); padding: 14px 0 2px; background: linear-gradient(to top, #1e0e09 72%, rgba(30, 14, 9, 0)); }
      .reply-sheet-close { width: 34px; height: 34px; flex: 0 0 auto; border: 0; border-radius: 50%; color: #fff7f0; background: rgba(255, 255, 255, 0.1); font-size: 16px; line-height: 1; cursor: pointer; }
      @media (min-width: 700px) { .reply-sheet-backdrop { align-items: center; } .reply-sheet-backdrop .post-reply-chat-form { border-radius: 22px; } }

      /* ===== Open Conversation v4: full-screen media with floating avatars ===== */
      /* The bottom bar is solid (no see-through / blur), so it is never faded or half-covered on low-memory phones. */
      .home-page .bottom-nav { background: #130906 !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; z-index: 500 !important; }
      .home-page { --vr-nav: calc(66px + env(safe-area-inset-bottom, 0px)); }
      .home-page:has(.online-voice-page.vr-full), html.vr-room-active .home-page { padding-bottom: 0; }

      .online-voice-page.vr-full {
        position: relative; display: flex; flex-direction: column; width: 100%; max-width: 560px; margin: 0 auto; padding: 0; gap: 0;
        height: calc(100vh - var(--top-offset, 60px) - var(--vr-nav));
        height: calc(100svh - var(--top-offset, 60px) - var(--vr-nav));
        min-height: 360px; overflow: hidden; isolation: isolate; background: #120905;
      }
      .vr-bg { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 0; background: radial-gradient(120% 80% at 50% 0%, rgba(193, 82, 8, 0.18), transparent 60%), linear-gradient(160deg, #1c0e09, #130905); }
      .vr-media-video { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block; background: #000; }
      .vr-bg .vr-media-audio { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; }
      .vr-bg .vr-media-empty { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; min-height: 0; border: 0; border-radius: 0; background: transparent; }
      .vr-bg .vr-media-error { z-index: 3; }
      .vr-shade { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 1; pointer-events: none; background: linear-gradient(to bottom, rgba(18, 9, 5, 0.62) 0, rgba(18, 9, 5, 0) 26%, rgba(18, 9, 5, 0) 52%, rgba(18, 9, 5, 0.78) 100%); }

      .vr-top { position: absolute; top: 12px; left: 0; right: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
      .vr-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; padding: 0; }
      .online-voice-page.vr-full .online-live-status,
      .online-voice-page.vr-full .online-participant-count { display: inline-flex; align-items: center; gap: 8px; padding: 8px 18px; min-height: 40px; background: rgba(17, 8, 5, 0.74); -webkit-backdrop-filter: none; backdrop-filter: none; line-height: 1.2; white-space: nowrap; }
      .online-voice-page.vr-full .online-live-dot { flex: 0 0 auto; margin: 0; }
      .vr-count-n { color: #fff; font-weight: 800; font-variant-numeric: tabular-nums; }

      .vr-notices { position: absolute; top: 104px; left: 50%; z-index: 6; width: min(92%, 420px); transform: translateX(-50%); display: flex; flex-direction: column; gap: 8px; }
      .vr-notices:empty { display: none; }
      .vr-notices .voice-banner { background-color: rgba(17, 8, 5, 0.9); }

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
      /* Sound-wave sign on whoever is talking: big enough to see on any phone. */
      .vr-badge.is-speaking { right: -8px; bottom: -6px; width: 34px; height: 26px; border-radius: 13px; box-shadow: 0 0 0 3px rgba(34, 229, 139, 0.35); }
      .vr-badge.is-speaking .vr-bars { gap: 2.5px; height: 14px; }
      .vr-badge.is-speaking .vr-bars i { width: 3.5px; height: 6px; background: #ffffff; }
      .vr-badge.is-speaking .vr-bars i:nth-child(2) { height: 12px; }
      .vr-badge.is-speaking .vr-bars i:nth-child(3) { height: 8px; }
      .vr-badge.is-speaking .vr-bars i { animation-name: vr-bar-big; animation-duration: 0.7s; }
      @keyframes vr-bar-big { 0%, 100% { height: 4px; } 50% { height: 14px; } }
      @media (prefers-reduced-motion: reduce) { .vr-badge.is-speaking .vr-bars i { animation: none; } }
      .vr-name { display: block; max-width: 92px; padding: 2px 9px; border-radius: 999px; color: #fff; background: rgba(3, 12, 26, 0.78); font-size: 12px; line-height: 1.35; }
      .vr-people.is-still .vr-name { display: none; }
      .vr-people.is-still .vr-person.is-speaking .vr-name { display: block; }
      .vr-people.is-grid { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 10px 8px; padding: 4px 10px; overflow-y: auto; pointer-events: auto; }
      .vr-people.is-grid .vr-person { position: static; transform: none; }

      .vr-sound-row { position: relative; z-index: 7; flex: 0 0 auto; display: flex; justify-content: center; padding: 0 0 8px; }
      .vr-sound-btn { position: static; transform: none; }
      .online-voice-page.vr-full .vr-media-bar { position: relative; flex: 0 0 auto; margin: 0 12px 4px; z-index: 7; flex-wrap: nowrap; gap: 6px; }
      .online-voice-page.vr-full .vr-now { flex: 1 1 0; padding: 0 12px; min-height: 40px; border-radius: 999px; background: rgba(17, 8, 5, 0.74); }
      .online-voice-page.vr-full .vr-chip { flex: 0 0 auto; min-height: 40px; background: rgba(17, 8, 5, 0.82); -webkit-backdrop-filter: none; backdrop-filter: none; }

      .online-voice-page.vr-full .voice-controls { position: relative; flex: 0 0 auto; bottom: auto; z-index: 8; min-height: 0; flex-direction: row; justify-content: center; align-items: flex-start; gap: 34px; padding: 10px 14px calc(14px + 2px); border: 0; border-radius: 0; background: transparent; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
      .online-voice-page.vr-full .vr-ctl { display: flex; flex-direction: column; align-items: center; gap: 6px; color: #fff7f0; font-size: 12.5px; font-weight: 700; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8); }
      .online-voice-page.vr-full .vr-ctl .is-live { color: #fcb479; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button,
      .online-voice-page.vr-full .vr-ctl .vr-leave { display: grid; place-items: center; padding: 0; width: 76px; height: 76px; max-width: none; min-height: 0; border-radius: 50%; font-size: 26px; color: #fff; }
      .online-voice-page.vr-full .vr-ctl .vr-leave { flex: 0 0 auto; aspect-ratio: 1; width: 62px; height: 62px; margin-top: 7px; font-size: 22px; border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(47, 31, 25, 0.92); }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-muted { background: rgba(47, 31, 25, 0.92); border: 1px solid rgba(255, 255, 255, 0.22); box-shadow: none; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-live { background: linear-gradient(145deg, #c15208, #943e05); box-shadow: 0 0 0 6px rgba(193, 82, 8, 0.25); }
      .vr-mic-svg { display: block; }

      /* Interest rooms */
      .online-voice-page.vr-full .vr-room-pill { pointer-events: auto; cursor: pointer; border: 1px solid rgba(255, 255, 255, 0.16); color: #fff7f0; font: inherit; font-size: 14px; font-weight: 700; max-width: calc(100vw - 24px); }
      .vr-room-pill-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 46vw; }
      .vr-room-pill-sep { opacity: 0.5; }
      .vr-room-pill-caret { margin-left: 2px; color: #fba25a; font-size: 12px; }
      .vr-rooms-row { display: flex; gap: 8px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; padding: 2px 0 4px; }
      .vr-rooms-row::-webkit-scrollbar { display: none; }
      .vr-room-chip { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 13px; border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 999px; color: #fff7f0; background: rgba(17, 8, 5, 0.82); font: inherit; font-size: 13px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .vr-room-chip b { min-width: 20px; padding: 1px 6px; border-radius: 999px; background: rgba(245, 109, 18, 0.2); color: #fba25a; font-size: 11.5px; text-align: center; }
      .vr-room-chip.is-current { border-color: #f56d12; color: #fff; background: rgba(193, 82, 8, 0.28); }
      .vr-room-chip-all { color: #fba25a; }
      .vr-media-yt { position: absolute; inset: 0; overflow: hidden; pointer-events: none; background: #000; }
      .vr-media-yt iframe { position: absolute; top: 50%; left: 50%; width: max(100%, 177.78vh); height: max(100%, 56.25vw); transform: translate(-50%, -50%); border: 0; }
      .vr-mode-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .vr-mode { min-height: 40px; border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 12px; color: #fff7f0; background: rgba(255, 255, 255, 0.04); font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
      .vr-mode.is-active { border-color: #f56d12; color: #fff; background: rgba(193, 82, 8, 0.2); }
      .gwamo-lang-row { display: flex; align-items: center; gap: 6px; padding: 8px 12px 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
      .gwamo-lang-btn { flex: 1 1 0; min-height: 36px; padding: 0 10px; border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 999px; color: #fff7f0; background: transparent; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
      .gwamo-lang-btn.is-active { border-color: #f56d12; color: #ffffff; background: #f56d12; }
      /* Media name box = ticker for the media name and admin notes */
      .online-voice-page.vr-full .vr-now { position: relative; overflow: hidden; }
      .vr-ticker { position: relative; display: block; flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; -webkit-mask-image: linear-gradient(to right, transparent 0, #000 10px, #000 calc(100% - 14px), transparent 100%); mask-image: linear-gradient(to right, transparent 0, #000 10px, #000 calc(100% - 14px), transparent 100%); }
      .vr-ticker-text { display: inline-block; padding: 0 4px; white-space: nowrap; will-change: transform, opacity; animation: vr-ticker-glow 2.4s ease-in-out 0.7s 1 both; }
      .vr-ticker-text.is-note { color: #fff; font-weight: 700; }
      .vr-subtitle-code { color: #ffd23f; letter-spacing: 0.05em; }
      @keyframes vr-ticker-glow { 0%, 100% { text-shadow: 0 0 0 rgba(251, 162, 90, 0); } 45% { text-shadow: 0 0 10px rgba(251, 162, 90, 0.85), 0 0 18px rgba(251, 162, 90, 0.45); } }
      .vr-ticker-text.is-note { animation-name: vr-ticker-glow-gold; }
      @keyframes vr-ticker-glow-gold { 0%, 100% { text-shadow: 0 0 0 rgba(255, 210, 63, 0); } 45% { text-shadow: 0 0 10px rgba(255, 210, 63, 0.85), 0 0 18px rgba(255, 210, 63, 0.45); } }
      @media (prefers-reduced-motion: reduce) { .vr-ticker-text { animation: none; } }

      /* Smaller controls, pills and chips */
      .online-voice-page.vr-full .online-live-status,
      .online-voice-page.vr-full .online-participant-count { min-height: 34px; padding: 5px 14px; font-size: 13px; }
      .online-voice-page.vr-full .vr-now { min-height: 34px; padding: 0 10px; font-size: 12.5px; }
      .online-voice-page.vr-full .vr-chip { min-height: 34px; padding: 0 12px; font-size: 12px; }
      .vr-room-chip { min-height: 34px; padding: 0 11px; font-size: 12px; }
      .online-voice-page.vr-full .voice-controls { gap: 26px; padding-top: 8px; }
      .online-voice-page.vr-full .vr-ctl { font-size: 11.5px; gap: 4px; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button { width: 60px; height: 60px; font-size: 22px; }
      .online-voice-page.vr-full .vr-ctl .vr-leave { width: 48px; height: 48px; margin-top: 6px; font-size: 18px; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button { min-height: 50px; font-size: 16px; }
      @media (max-height: 700px) {
        .online-voice-page.vr-full .vr-ctl .online-mic-button { width: 54px; height: 54px; }
        .online-voice-page.vr-full .vr-ctl .vr-leave { width: 44px; height: 44px; margin-top: 5px; }
      }
      .vr-room-sheet-note { margin: 0 0 12px; color: #dacfc5; font-size: 13px; line-height: 1.45; }
      .vr-room-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .vr-room-card { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; min-height: 84px; padding: 12px; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 16px; color: #fff7f0; background: rgba(255, 255, 255, 0.04); font: inherit; text-align: left; cursor: pointer; }
      .vr-room-card.is-current { border-color: #f56d12; background: rgba(193, 82, 8, 0.14); }
      .vr-room-emoji { font-size: 22px; line-height: 1; }
      .vr-room-name { font-size: 15px; font-weight: 800; }
      .vr-room-count { color: #c8b8aa; font-size: 12px; }
      .vr-room-here { position: absolute; top: 10px; right: 10px; padding: 2px 8px; border-radius: 999px; background: #f56d12; color: #ffffff; font-size: 10.5px; font-weight: 800; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-locked { background: rgba(80, 32, 40, 0.92); border: 1px solid rgba(255, 120, 140, 0.45); opacity: 1; cursor: not-allowed; }
      .online-voice-page.vr-full .vr-ctl .is-locked { color: #ffb4c0; }

      .online-voice-page.vr-full .vr-join-dock { flex-direction: column; align-items: stretch; gap: 8px; padding: 12px 14px calc(14px + 2px); background: linear-gradient(to top, rgba(18, 9, 5, 0.92) 55%, rgba(18, 9, 5, 0)); }
      .online-voice-page.vr-full .vr-join-dock .online-join-button { width: 100%; max-width: none; }
      .online-voice-page.vr-full .vr-join-dock .voice-mic-note { margin: 0; color: #fff7f0; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8); }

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
      .voice-sheet-backdrop, .reply-sheet-backdrop { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: rgba(12, 6, 3, 0.82) !important; }
      .reply-sheet-backdrop .post-reply-chat-form { max-height: min(96%, 720px) !important; }
      .voice-sheet-backdrop.is-compact .voice-mic-note, .voice-sheet-backdrop.is-compact .voice-privacy { display: none; }
      .voice-sheet-backdrop.is-compact .voice-sheet-head { padding-top: 8px; padding-bottom: 2px; }
      .voice-sheet-backdrop.is-compact .voice-sheet-foot { padding-top: 8px; padding-bottom: 8px; }

      /* lite mode for old / low-memory phones: no blur, no ambient motion, lighter shadows */
      html.gw-lite *, html.gw-lite *::before, html.gw-lite *::after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
      html.gw-lite .vr-float, html.gw-lite .vr-person.is-speaking .online-person-avatar { animation: none !important; }
      html.gw-lite .vr-person .online-person-avatar { box-shadow: none; }
      html.gw-lite .vr-person.is-speaking .online-person-avatar { box-shadow: 0 0 0 4px #34d399 !important; }
      html.gw-lite .vr-person { transition: none; }
      .vr-novideo { font-size: 13px; }

      /* Meeting pill (no room switching) and a compact Join card */
      .online-voice-page.vr-full .vr-meeting-pill { cursor: default; }
      .online-voice-page.vr-full .vr-join-dock { align-items: center; gap: 4px; padding: 6px 14px 10px; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button { width: auto; max-width: 280px; min-height: 40px; padding: 0 22px; font-size: 14px; box-shadow: 0 6px 18px rgba(193, 82, 8, 0.3); }
      .online-voice-page.vr-full .vr-join-dock .voice-mic-note { font-size: 11.5px; }
      /* ===== Intel: live cameras in the floating bubbles ===== */
      .online-person-avatar.has-video { background: #000 !important; }
      .vr-video { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; pointer-events: none; }
      .vr-video.is-mirror { transform: scaleX(-1); }
      .vr-person.has-video { z-index: 2; }
      .vr-person.has-video .online-person-avatar { box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.9), 0 10px 26px rgba(0, 0, 0, 0.5); }
      .vr-person.has-video.is-speaking .online-person-avatar { box-shadow: 0 0 0 4px #34d399, 0 0 28px rgba(52, 211, 153, 0.6); }
      .vr-flag-chip { position: absolute; top: -2px; left: -4px; width: 20px; height: 14px; object-fit: cover; border-radius: 3px; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.55); pointer-events: none; }
      .vr-person.has-video .vr-flag-chip { top: 2px; left: 2px; width: 24px; height: 17px; }
      .online-voice-page.vr-full .vr-ctl .vr-cam-btn { display: grid; place-items: center; width: 48px; height: 48px; margin-top: 6px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 50%; color: #fff; background: rgba(47, 31, 25, 0.92); font-size: 20px; cursor: pointer; }
      .online-voice-page.vr-full .vr-ctl .vr-cam-btn.is-on { border-color: transparent; background: linear-gradient(145deg, #f65932, #e33c12); box-shadow: 0 0 0 5px rgba(246, 89, 50, 0.25); }
      .online-voice-page.vr-full .vr-ctl .vr-cam-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .online-voice-page.vr-full .voice-controls { gap: 18px; }
      /* Reactions float up from the person who sent them */
      .vr-react-bar { position: relative; z-index: 8; flex: 0 0 auto; display: flex; justify-content: center; gap: 8px; padding: 2px 0 0; }
      .vr-react-bar button { width: 38px; height: 38px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: rgba(17, 8, 5, 0.7); font-size: 19px; line-height: 1; cursor: pointer; }
      .vr-react-bar button:active { transform: scale(0.88); }
      .vr-reactions { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 10; overflow: hidden; pointer-events: none; }
      .vr-react { position: absolute; font-size: 30px; line-height: 1; transform: translate(-50%, 0); animation: vr-react-up 2.4s ease-out forwards; text-shadow: 0 4px 12px rgba(0, 0, 0, 0.45); }
      @keyframes vr-react-up { 0% { opacity: 0; transform: translate(-50%, 6px) scale(0.6); } 12% { opacity: 1; transform: translate(-50%, -14px) scale(1.15); } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), -150px) scale(1); } }
      .online-voice-page.vr-full.is-clean .vr-react-bar { opacity: 0; visibility: hidden; pointer-events: none; }
      @media (prefers-reduced-motion: reduce) { .vr-react { animation-duration: 1.2s; } }
      .bottom-nav-item .bottom-nav-tv { font-size: 18px; }
      /* Profile video badge */
      .vr-avatar-video { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; pointer-events: none; }
      .online-person-avatar.has-avatar-video { background: #000 !important; }
      .voice-zoom-video { width: min(92vw, 560px); max-width: 100%; max-height: 80svh; border-radius: 14px; background: #000; }
      /* ===== Messages: neon plastic cards under each badge ===== */
      .vr-float { position: relative; }
      .vr-msg-card { position: absolute; top: calc(100% + 6px); left: 50%; z-index: 5; display: block; width: max-content; max-width: 210px; padding: 9px 13px 10px; border: 1.5px solid var(--neon); border-radius: 13px; color: #fff; cursor: pointer; pointer-events: auto;
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.07) 42%, rgba(255, 255, 255, 0.02) 60%, rgba(255, 255, 255, 0.14) 100%), rgba(20, 9, 6, 0.62);
        box-shadow: 0 0 8px var(--neon-glow), 0 0 22px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -6px 12px rgba(0, 0, 0, 0.25), 0 8px 18px rgba(0, 0, 0, 0.45);
        -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
        font: inherit; font-size: 14px; font-weight: 700; line-height: 1.32; text-align: center; text-shadow: 0 0 6px var(--neon-glow);
        --mx: -50%; --ax: 50%; transform: translateX(var(--mx)); animation: vr-msg-in 380ms cubic-bezier(.2, 1.4, .4, 1) both, vr-msg-float 3.2s ease-in-out 380ms infinite; }
      .vr-msg-card::before { content: ""; position: absolute; top: -7px; left: var(--ax); width: 10px; height: 10px; border-left: 1.5px solid var(--neon); border-top: 1.5px solid var(--neon); background: rgba(54, 36, 30, 0.9); transform: translateX(-50%) rotate(45deg); }
      .vr-msg-card::after { content: ""; position: absolute; top: 3px; left: 10%; right: 10%; height: 38%; border-radius: 10px 10px 40% 40%; background: linear-gradient(to bottom, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0)); pointer-events: none; }
      .vr-msg-text { position: relative; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; overflow-wrap: anywhere; }
      /* opened in place: the card grows into a little business card; tap again to close */
      .vr-msg-card.is-open { z-index: 30; width: 260px; max-width: 72vw; padding: 12px 14px 10px; text-align: left; animation: vr-msg-in 260ms cubic-bezier(.2, 1.3, .4, 1) both;
        box-shadow: 0 0 12px var(--neon), 0 0 34px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 16px 34px rgba(0, 0, 0, 0.6);
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 42%, rgba(255, 255, 255, 0.12) 100%), rgba(23, 11, 7, 0.92); }
      .vr-msg-card.is-open .vr-msg-text { display: block; -webkit-line-clamp: unset; max-height: 34vh; overflow-y: auto; margin-top: 10px; font-size: 15px; font-weight: 600; }
      .vr-msg-head { position: relative; display: flex; align-items: center; gap: 10px; }
      .vr-msg-photo { flex: 0 0 auto; width: 46px; height: 46px; overflow: hidden; border: 2px solid var(--neon); border-radius: 50%; background: #22130e; box-shadow: 0 0 10px var(--neon-glow); }
      .vr-msg-photo img, .vr-msg-photo .voice-flag-avatar { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
      .vr-msg-who { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
      .vr-msg-who strong { overflow: hidden; font-size: 16px; font-weight: 800; text-overflow: ellipsis; white-space: nowrap; }
      .vr-msg-who small { display: inline-flex; align-items: center; gap: 5px; color: #fff7f0; font-size: 12px; font-weight: 700; text-shadow: none; }
      .vr-msg-who small img { width: 20px; height: 14px; object-fit: cover; border-radius: 2px; }
      .vr-msg-time { position: relative; display: block; margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.16); color: #c8b8aa; font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; text-shadow: none; text-transform: uppercase; }
      @keyframes vr-msg-in { from { opacity: 0; transform: translateX(var(--mx)) translateY(10px) scale(0.7); } to { opacity: 1; transform: translateX(var(--mx)); } }
      @keyframes vr-msg-float { 0%, 100% { transform: translateX(var(--mx)) translateY(0); box-shadow: 0 0 8px var(--neon-glow), 0 0 22px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -6px 12px rgba(0, 0, 0, 0.25), 0 8px 18px rgba(0, 0, 0, 0.45); }
        50% { transform: translateX(var(--mx)) translateY(-3px); box-shadow: 0 0 12px var(--neon), 0 0 30px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -6px 12px rgba(0, 0, 0, 0.25), 0 10px 20px rgba(0, 0, 0, 0.45); } }
      .vr-people.is-still .vr-msg-card { top: calc(100% + 2px); }
      .vr-msg-card.is-left { --mx: -22%; --ax: 22%; }
      .vr-msg-card.is-right { --mx: -78%; --ax: 78%; }
      html.gw-lite .vr-msg-card { animation: vr-msg-in 300ms ease-out both; }
      @media (prefers-reduced-motion: reduce) { .vr-msg-card { animation: none; } }
      /* The business card */
      .vr-bcard-backdrop { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 3200; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(12, 6, 3, 0.72); animation: vr-fade-in 180ms ease both; }
      @keyframes vr-fade-in { from { opacity: 0; } to { opacity: 1; } }
      .vr-bcard { position: relative; width: min(100%, 360px); padding: 18px 18px 14px; border: 2px solid var(--neon); border-radius: 18px; color: #fff; overflow: hidden;
        background: linear-gradient(150deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.05) 40%, rgba(255, 255, 255, 0) 60%, rgba(255, 255, 255, 0.1) 100%), linear-gradient(160deg, #26130c, #150a06);
        box-shadow: 0 0 14px var(--neon-glow), 0 0 40px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 24px 60px rgba(0, 0, 0, 0.6);
        animation: vr-bcard-in 340ms cubic-bezier(.2, 1.3, .4, 1) both; }
      .vr-bcard::after { content: ""; position: absolute; top: -40%; left: -30%; width: 60%; height: 180%; background: linear-gradient(100deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0)); transform: rotate(18deg); pointer-events: none; }
      @keyframes vr-bcard-in { from { opacity: 0; transform: scale(0.85) rotate(-2deg); } to { opacity: 1; transform: none; } }
      .vr-bcard-top { display: flex; align-items: center; gap: 14px; }
      .vr-bcard-photo { flex: 0 0 auto; width: 74px; height: 74px; overflow: hidden; border: 2px solid var(--neon); border-radius: 50%; background: #22130e; box-shadow: 0 0 12px var(--neon-glow); }
      .vr-bcard-photo img, .vr-bcard-photo video, .vr-bcard-photo .voice-flag-avatar { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
      .vr-bcard-id { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
      .vr-bcard-id strong { overflow: hidden; color: #fff; font-family: var(--font-display, inherit); font-size: 20px; font-weight: 800; line-height: 1.15; text-overflow: ellipsis; white-space: nowrap; text-shadow: 0 0 10px var(--neon-glow); }
      .vr-bcard-country { display: inline-flex; align-items: center; gap: 6px; color: #fff7f0; font-size: 13px; font-weight: 700; }
      .vr-bcard-country img { width: 22px; height: 15px; object-fit: cover; border-radius: 3px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5); }
      .vr-bcard-id small { color: var(--neon); font-size: 10.5px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
      .vr-bcard-msg { position: relative; margin: 16px 0 12px; padding: 12px 14px; border-left: 3px solid var(--neon); border-radius: 8px; color: #fff; background: rgba(255, 255, 255, 0.06); font-size: 16px; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; white-space: pre-wrap; }
      .vr-bcard-foot { display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.14); color: #c8b8aa; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
      .vr-bcard-close { position: absolute; top: 8px; right: 10px; width: 32px; height: 32px; border: 0; border-radius: 50%; color: #fff; background: rgba(255, 255, 255, 0.1); font-size: 20px; line-height: 1; cursor: pointer; }
      @media (prefers-reduced-motion: reduce) { .vr-bcard, .vr-bcard-backdrop { animation: none; } }
      /* Live chat: newest at the bottom, older lines fade up, like a live stream */
      .vr-chat { position: relative; z-index: 9; flex: 0 1 auto; display: flex; flex-direction: column; gap: 6px; width: min(82%, 380px); max-height: 30vh; margin: 6px 12px 6px; overflow: hidden; pointer-events: none;
        -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 28px); mask-image: linear-gradient(to bottom, transparent 0, #000 28px); justify-content: flex-end; }
      .vr-chat-line { display: flex; align-items: flex-start; gap: 7px; max-width: 100%; animation: vr-chat-in 220ms ease-out both, vr-chat-out 600ms ease-in 13.4s forwards; }
      .vr-chat-avatar { flex: 0 0 auto; width: 24px; height: 24px; overflow: hidden; border-radius: 50%; background: #12202e; }
      .vr-chat-avatar img, .vr-chat-avatar .voice-flag-avatar { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
      .vr-chat-body { min-width: 0; padding: 5px 10px; border-radius: 14px; color: #fff; background: rgba(17, 8, 5, 0.68); font-size: 13px; line-height: 1.35; overflow-wrap: anywhere; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6); }
      .vr-chat-body b { margin-right: 4px; color: #ffd36b; font-weight: 800; }
      .vr-chat-line.is-mine .vr-chat-body b { color: #fba25a; }
      @keyframes vr-chat-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      @keyframes vr-chat-out { to { opacity: 0; } }
      .vr-chat-input { position: relative; z-index: 9; flex: 0 0 auto; display: flex; gap: 8px; margin: 0 12px 6px; }
      .vr-chat-input input { flex: 1 1 auto; min-width: 0; min-height: 40px; padding: 0 14px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 999px; outline: none; color: #fff; background: rgba(17, 8, 5, 0.85); font: inherit; font-size: 16px; }
      .vr-chat-input input:focus { border-color: #f56d12; }
      .vr-chat-input button { flex: 0 0 auto; min-height: 40px; padding: 0 16px; border: 0; border-radius: 999px; color: #ffffff; background: #f56d12; font: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer; }
      .vr-chat-input button:disabled { opacity: 0.5; cursor: default; }
      .voice-badge-choice { display: flex; flex: 1 1 100%; gap: 8px; }
      .voice-badge-choice .voice-photo-btn { flex: 1 1 0; justify-content: center; }
      /* closed card: small, one line, just a hint of the message; tap it to read everything */
      .vr-msg-card:not(.is-open) { max-width: 118px; padding: 5px 9px 6px; border-radius: 10px; font-size: 11.5px; line-height: 1.25; }
      .vr-msg-card:not(.is-open) .vr-msg-text { -webkit-line-clamp: 1; }
      .vr-msg-card:not(.is-open)::before { top: -6px; width: 8px; height: 8px; }
      .vr-msg-card.is-open.is-right { --mx: -90%; --ax: 90%; }
      .vr-msg-card.is-open.is-left { --mx: -10%; --ax: 10%; }
      .voice-badge-choice .voice-photo-btn.is-chosen { color: #04211f; background: #34d399; border-color: #34d399; }
      .vr-react-bar .vr-chat-toggle.is-on { background: #f56d12; }
      .online-voice-page.vr-full.is-clean .vr-chat, .online-voice-page.vr-full.is-clean .vr-chat-input { opacity: 0; visibility: hidden; pointer-events: none; }
      @media (prefers-reduced-motion: reduce) { .vr-chat-line { animation: none; } }

      /* Eye button: hide everything over the media except LIVE and Online */
      .online-voice-page.vr-full .vr-shade, .online-voice-page.vr-full .vr-field, .online-voice-page.vr-full .vr-notices,
      .online-voice-page.vr-full .vr-sound-row, .online-voice-page.vr-full .vr-media-bar, .online-voice-page.vr-full .voice-controls { transition: opacity 220ms ease, visibility 220ms ease; }
      .online-voice-page.vr-full.is-clean .vr-shade, .online-voice-page.vr-full.is-clean .vr-field, .online-voice-page.vr-full.is-clean .vr-notices,
      .online-voice-page.vr-full.is-clean .vr-sound-row, .online-voice-page.vr-full.is-clean .vr-media-bar, .online-voice-page.vr-full.is-clean .voice-controls { opacity: 0; visibility: hidden; pointer-events: none; }
      .bottom-nav-eye .bottom-nav-icon { color: var(--text-dim); }
      /* The first tab is just the word "TV" */
      .bottom-nav-item .bottom-nav-tv { width: 60px; height: 44px; font-family: var(--font-display); font-size: 21px; font-weight: 800; letter-spacing: 0.02em; line-height: 1; }
      .bottom-nav-eye.is-on { color: var(--text); font-weight: 700; }
      .bottom-nav-eye.is-on .bottom-nav-icon { color: #ffb938; background: rgba(255, 185, 56, 0.15); }
      /* Media controls at the very bottom (only while the eye button hides everything else) */
      .vr-player { position: absolute; left: 0; right: 0; bottom: 0; z-index: 9; display: flex; flex-direction: column; gap: 6px; padding: 26px 14px 12px; background: linear-gradient(to top, rgba(0, 0, 0, 0.82), rgba(0, 0, 0, 0.5) 60%, rgba(0, 0, 0, 0)); color: #fff; animation: vr-player-in 220ms ease both; }
      @keyframes vr-player-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      .vr-player-seek { display: flex; align-items: center; gap: 10px; font-size: 11.5px; font-weight: 700; font-variant-numeric: tabular-nums; }
      .vr-player-seek input { flex: 1 1 auto; min-width: 0; height: 4px; margin: 0; border-radius: 999px; -webkit-appearance: none; appearance: none; background: linear-gradient(to right, #ffb938 var(--vr-pct, 0%), rgba(255, 255, 255, 0.3) var(--vr-pct, 0%)); cursor: pointer; }
      .vr-player-seek input::-webkit-slider-thumb { -webkit-appearance: none; width: 15px; height: 15px; border: 0; border-radius: 50%; background: #ffb938; box-shadow: 0 0 6px rgba(0, 0, 0, 0.5); }
      .vr-player-seek input::-moz-range-thumb { width: 15px; height: 15px; border: 0; border-radius: 50%; background: #ffb938; }
      .vr-player-row { display: flex; align-items: center; justify-content: center; gap: 14px; }
      .vr-player-row button { position: relative; width: 42px; height: 42px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: rgba(255, 255, 255, 0.12); cursor: pointer; }
      .vr-player-row button:active { transform: scale(0.94); }
      .vr-player-row button:disabled { opacity: 0.35; cursor: default; }
      .vr-player-row button small { position: absolute; font-size: 8.5px; font-weight: 800; line-height: 1; }
      .vr-player-row .vr-player-main { width: 54px; height: 54px; color: #111; background: #fff; }
      .vr-player { transition: opacity 260ms ease, transform 260ms ease, visibility 260ms ease; }
      .vr-player.is-hidden { opacity: 0; visibility: hidden; transform: translateY(12px); pointer-events: none; }
      .vr-tap-zone { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 8; background: transparent; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      @media (prefers-reduced-motion: reduce) { .vr-player { animation: none; } }
      /* "connect now": classic Windows blue-screen look */
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now { gap: 9px; border: 2px solid #c0c0c0; border-radius: 4px; color: #fff; background: #aa2200; box-shadow: 3px 3px 0 #000; font-family: "Lucida Console", "Courier New", ui-monospace, monospace; font-weight: 700; letter-spacing: 0.04em; text-shadow: none; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now:hover { background: #c82800; filter: none; box-shadow: 3px 3px 0 #000; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now { min-height: 34px; padding: 0 14px; gap: 7px; font-size: 12.5px; border-width: 1.5px; box-shadow: 2px 2px 0 #000; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now:hover { box-shadow: 2px 2px 0 #000; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #000; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now svg { flex: 0 0 auto; }

      /* Live visitors: red dot + number next to the logo (no border, no box) */
      .gwamo-brand { align-items: center; }
      .gw-presence-wrap { position: relative; display: inline-flex; align-items: center; }
      .gw-presence { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 4px; border: 0; background: transparent; color: #ffd0d8; font: inherit; font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .gw-presence-dot { position: relative; flex: 0 0 auto; width: 9px; height: 9px; border-radius: 50%; background: #ff3355; box-shadow: 0 0 8px rgba(255, 51, 85, 0.85); }
      .gw-presence-dot::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; left: 0; border-radius: 50%; background: #ff3355; animation: gw-presence-ping 1.8s ease-out infinite; }
      @keyframes gw-presence-ping { 0% { transform: scale(1); opacity: 0.75; } 100% { transform: scale(2.8); opacity: 0; } }
      .gw-presence-n { display: inline-block; }
      .gw-presence.is-new .gw-presence-n { animation: gw-presence-bump 0.9s ease-out; }
      @keyframes gw-presence-bump { 0% { transform: scale(1); color: #ffd0d8; } 30% { transform: scale(1.45); color: #fff; } 100% { transform: scale(1); color: #ffd0d8; } }
      .gw-presence-pop { position: absolute; top: calc(100% + 8px); left: -6px; z-index: 1001; display: flex; flex-direction: column; gap: 6px; width: max-content; max-width: 260px; padding: 12px 14px; border-radius: 14px; color: #fff7f0; background: #1c0e08; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55); font-size: 13px; line-height: 1.35; }
      .gw-presence-pop strong { display: flex; align-items: center; gap: 8px; font-size: 14px; }
      .gw-presence-split { display: flex; gap: 14px; color: #fff7f0; font-weight: 600; }
      .gw-presence-pop small { color: #bca897; font-size: 11.5px; }
      @media (prefers-reduced-motion: reduce) { .gw-presence-dot::after, .gw-presence.is-new .gw-presence-n { animation: none; } }
      html.gw-lite .gw-presence-dot::after { animation: none; display: none; }

      /* ===================== EMBER THEME =====================
         Deep black, glowing orange, ember red and amber, like a warm light in the dark. Text is white. */
      :root { --ember-black: #070403; --ember-1: #ff7a1a; --ember-2: #ff3b30; --ember-3: #ffb347; --ember-glow: rgba(255, 122, 26, 0.45); }
      html, body, #root { background: var(--ember-black); }
      .home-page { --amber: #ff7a1a; --amber-strong: #ff9a3d; --amber-soft: rgba(255, 122, 26, 0.16); --amber-ink: #ffffff; color: #fff;
        background: radial-gradient(70% 45% at 10% 35%, rgba(255, 122, 26, 0.16), transparent 70%), radial-gradient(60% 40% at 95% 85%, rgba(229, 38, 31, 0.14), transparent 70%), var(--ember-black) !important; }
      .feedx-topbar::before { background: rgba(7, 4, 3, 0.86) !important; border-bottom-color: rgba(255, 122, 26, 0.18) !important; }
      .feedx-logo::after { background: var(--ember-1); box-shadow: 0 0 10px var(--ember-glow); }
      .home-page .bottom-nav { background: #070403 !important; border-top: 1px solid rgba(255, 122, 26, 0.2) !important; }
      .bottom-nav-item.is-active .bottom-nav-icon { color: #fff !important; background: linear-gradient(135deg, rgba(255, 122, 26, 0.35), rgba(229, 38, 31, 0.3)) !important; box-shadow: 0 0 14px rgba(255, 122, 26, 0.35); }
      .bottom-nav-item.is-active { color: #fff !important; }
      .online-voice-page.vr-full, .vr-bg { background: radial-gradient(70% 50% at 18% 30%, rgba(255, 140, 40, 0.42), transparent 62%), radial-gradient(60% 45% at 80% 78%, rgba(225, 29, 46, 0.4), transparent 65%), radial-gradient(40% 30% at 70% 20%, rgba(255, 179, 71, 0.18), transparent 70%), #050302; }
      .vr-shade { background: linear-gradient(to bottom, rgba(5, 3, 2, 0.6) 0, rgba(5, 3, 2, 0) 26%, rgba(5, 3, 2, 0) 52%, rgba(5, 3, 2, 0.8) 100%) !important; }
      .online-voice-page.vr-full .online-live-status { color: #fff; border-color: rgba(255, 59, 48, 0.5); background: rgba(10, 5, 3, 0.75); }
      .online-voice-page.vr-full .online-live-dot { background: #ff3b30; box-shadow: 0 0 8px #ff3b30; }
      .online-voice-page.vr-full .online-participant-count, .online-voice-page.vr-full .vr-now, .online-voice-page.vr-full .vr-chip, .vr-react-bar button { color: #fff; background: rgba(10, 5, 3, 0.74) !important; border-color: rgba(255, 122, 26, 0.25) !important; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now { border: 0 !important; border-radius: 999px !important; color: #fff !important; background: linear-gradient(135deg, #ff8a1f 0%, #ff5a1f 45%, #e5261f 100%) !important;
        box-shadow: 0 0 0 1px rgba(255, 179, 71, 0.35), 0 8px 24px rgba(255, 90, 31, 0.45) !important; font-family: var(--font-body) !important; letter-spacing: 0.01em !important; min-height: 38px !important; padding: 0 20px !important; font-size: 13.5px !important; }
      .online-voice-page.vr-full .vr-join-dock .online-join-button.vr-meet-now:active { transform: scale(0.96) !important; }
      .online-join-button { color: #fff !important; background: linear-gradient(135deg, #ff8a1f, #e5261f) !important; box-shadow: 0 10px 28px rgba(255, 90, 31, 0.35) !important; }
      .online-voice-page.vr-full .vr-ctl .online-mic-button.is-live, .vr-react-bar .vr-chat-toggle.is-on, .vr-chat-input button { color: #fff !important; background: linear-gradient(145deg, #ff7a1a, #d9261c) !important; }
      .voice-sheet, .voice-sheet-foot { background: #0d0705 !important; border-color: rgba(255, 122, 26, 0.18) !important; }
      .gwamo-lang-btn.is-active { color: #fff !important; background: var(--ember-1) !important; border-color: var(--ember-1) !important; }
      .dropdown-menu { background: #120a06 !important; border-color: rgba(255, 122, 26, 0.2) !important; }
      .gw-presence-dot { background: #ff3b30; }
      /* share button, status line, invite banner, join shout-outs */
      .vr-share-btn { pointer-events: auto; display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 12px; border: 1px solid rgba(255, 179, 71, 0.45); border-radius: 999px; color: #fff; background: rgba(255, 122, 26, 0.22); font: inherit; font-size: 12.5px; font-weight: 800; cursor: pointer; }
      .vr-share-btn:active { transform: scale(0.95); }
      .vr-top-row { display: flex; align-items: center; justify-content: center; gap: 8px; }
      .vr-top-row .vr-share-btn { min-height: 34px; }
      .online-voice-page.vr-full .vr-field { margin-top: 136px; }
      .online-voice-page.vr-full .vr-notices { top: 136px; }
      .vr-bg .vr-media-empty p { display: none; }
      .vr-bg .vr-media-empty .online-media-emoji { opacity: 0.25; }
      @media (max-height: 700px) { .online-voice-page.vr-full .vr-field, .online-voice-page.vr-full .vr-notices { margin-top: 124px; } .online-voice-page.vr-full .vr-notices { top: 124px; margin-top: 0; } }
      .vr-status { margin: 0; padding: 0 16px; max-width: 92%; color: #fff; font-size: 13px; font-weight: 700; text-align: center; text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9); }
      .vr-status:empty { display: none; }
      .vr-invited { pointer-events: auto; padding: 7px 14px; border: 1px solid rgba(255, 179, 71, 0.5); border-radius: 999px; color: #fff; background: linear-gradient(135deg, rgba(255, 122, 26, 0.85), rgba(229, 38, 31, 0.85)); font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; box-shadow: 0 6px 18px rgba(255, 90, 31, 0.35); }
      .vr-join-toasts { display: flex; flex-direction: column; align-items: center; gap: 5px; }
      .vr-join-toast { padding: 5px 12px; border-radius: 999px; color: #fff; background: rgba(10, 5, 3, 0.82); border: 1px solid rgba(255, 122, 26, 0.35); font-size: 12.5px; font-weight: 700; animation: vr-toast 3.2s ease both; }
      @keyframes vr-toast { 0% { opacity: 0; transform: translateY(-6px); } 10%, 85% { opacity: 1; transform: none; } 100% { opacity: 0; } }
      /* empty room */
      .vr-empty-card { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%); z-index: 3; width: min(86%, 330px); display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 20px 18px; border-radius: 22px; text-align: center; color: #fff; pointer-events: auto;
        background: linear-gradient(160deg, rgba(255, 122, 26, 0.18), rgba(229, 38, 31, 0.12)), rgba(10, 5, 3, 0.78); border: 1px solid rgba(255, 122, 26, 0.3); box-shadow: 0 0 40px rgba(255, 90, 31, 0.25); }
      .vr-empty-glow { font-size: 34px; filter: drop-shadow(0 0 12px rgba(255, 179, 71, 0.8)); }
      .vr-empty-card strong { font-size: 18px; font-weight: 800; }
      .vr-empty-card p { margin: 0; color: rgba(255, 255, 255, 0.82); font-size: 13.5px; line-height: 1.45; }
      .vr-empty-share { display: inline-flex; align-items: center; gap: 7px; margin-top: 6px; min-height: 40px; padding: 0 18px; border: 0; border-radius: 999px; color: #fff; background: linear-gradient(135deg, #ff8a1f, #e5261f); font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; }
      /* first-visit guide */
      .vr-guide { position: absolute; left: 50%; z-index: 20; width: min(88%, 320px); transform: translateX(-50%); padding: 14px 16px 12px; border-radius: 18px; color: #fff; background: linear-gradient(150deg, #ff7a1a, #d9261c); box-shadow: 0 12px 34px rgba(0, 0, 0, 0.55), 0 0 30px rgba(255, 90, 31, 0.4); animation: vr-guide-in 260ms ease both; }
      .vr-guide::after { content: ""; position: absolute; left: 50%; width: 14px; height: 14px; background: #e5401f; transform: translateX(-50%) rotate(45deg); }
      .vr-guide-1 { top: 150px; } .vr-guide-1::after { top: -7px; }
      .vr-guide-2, .vr-guide-3 { bottom: 96px; } .vr-guide-2::after, .vr-guide-3::after { bottom: -7px; background: #dc2e1d; }
      .vr-guide p { margin: 0 0 10px; font-size: 14.5px; font-weight: 700; line-height: 1.4; }
      .vr-guide-row { display: flex; align-items: center; justify-content: space-between; }
      .vr-guide-dots { display: inline-flex; gap: 5px; }
      .vr-guide-dots i { width: 7px; height: 7px; border-radius: 50%; background: rgba(255, 255, 255, 0.4); }
      .vr-guide-dots i.is-on { background: #fff; }
      .vr-guide-row button { min-height: 34px; padding: 0 16px; border: 0; border-radius: 999px; color: #d9261c; background: #fff; font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; }
      @keyframes vr-guide-in { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%); } }
      @media (prefers-reduced-motion: reduce) { .vr-join-toast, .vr-guide { animation: none; } }

      .vr-player-mute.is-muted { color: #ff7a1a !important; }
      /* ---- New message as word bricks (plays once, then the small card comes back) ---- */
      .vr-msg-card.is-fresh { z-index: 12; width: max-content; max-width: min(220px, 62vw); padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; animation: none; }
      .vr-msg-card.is-fresh::after { display: none; }
      .vr-msg-card.is-fresh::before { top: -5px; border-color: var(--neon); background: rgba(14, 6, 4, 0.55); }
      .vr-bricks { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 3px 4px; }
      .vr-msg-card.is-left .vr-bricks { justify-content: flex-start; }
      .vr-msg-card.is-right .vr-bricks { justify-content: flex-end; }
      .vr-brick { display: inline-block; max-width: 100%; padding: 3px 7px 4px; border: 1px solid var(--neon); border-radius: 7px; color: #fff; background: rgba(14, 6, 4, 0.5); font-size: 12.5px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; text-shadow: 0 0 6px var(--neon-glow); box-shadow: 0 0 7px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.3);
        opacity: 0; animation: vr-brick-in 420ms cubic-bezier(.2, 1.6, .4, 1) calc(var(--k) * 85ms) both, vr-brick-glow 1.2s ease-out calc(var(--k) * 85ms) both; }
      .vr-brick-page { align-self: center; padding: 1px 5px; border-radius: 6px; color: rgba(255, 255, 255, 0.75); background: rgba(0, 0, 0, 0.45); font-size: 10px; font-weight: 800; }
      @keyframes vr-brick-in { 0% { opacity: 0; transform: translateY(-14px) scale(0.4) rotate(-8deg); } 60% { opacity: 1; transform: translateY(2px) scale(1.12) rotate(2deg); } 100% { opacity: 1; transform: none; } }
      @keyframes vr-brick-glow { 0% { background: var(--neon); } 100% { background: rgba(14, 6, 4, 0.5); } }
      .vr-typing { position: absolute; top: calc(100% + 6px); left: 50%; z-index: 6; display: inline-flex; gap: 4px; padding: 5px 7px; border: 1px solid var(--neon); border-radius: 9px; background: rgba(14, 6, 4, 0.5); box-shadow: 0 0 8px var(--neon-glow); --mx: -50%; transform: translateX(var(--mx)); pointer-events: none; }
      .vr-typing.is-left { --mx: -22%; }
      .vr-typing.is-right { --mx: -78%; }
      .vr-typing i { width: 9px; height: 7px; border-radius: 2px; background: var(--neon); box-shadow: 0 0 6px var(--neon-glow); animation: vr-typing-hop 900ms ease-in-out infinite; }
      .vr-typing i:nth-child(2) { animation-delay: 150ms; }
      .vr-typing i:nth-child(3) { animation-delay: 300ms; }
      @keyframes vr-typing-hop { 0%, 60%, 100% { transform: translateY(0); opacity: 0.55; } 30% { transform: translateY(-5px); opacity: 1; } }
      @media (prefers-reduced-motion: reduce) { .vr-brick, .vr-typing i { animation: none; opacity: 1; } }
      /* ---- Long messages: "....." + ⚡, tap to read in a floating neon reader ---- */
      .vr-chat-input { align-items: flex-end; }
      .vr-chat-input textarea { flex: 1 1 auto; min-width: 0; min-height: 40px; max-height: 64px; padding: 9px 14px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 20px; outline: none; color: #fff; background: rgba(17, 8, 5, 0.85); font: inherit; font-size: 16px; line-height: 1.35; resize: none; overflow-y: auto; box-sizing: border-box; }
      .vr-chat-input textarea:focus { border-color: #f56d12; }
      .vr-chat-count { position: absolute; right: 92px; top: -16px; color: #ffd166; font-size: 11px; font-weight: 800; }
      .vr-msg-bolt, .vr-bolt { display: inline-block; color: #ffd166; text-shadow: 0 0 6px #ffb347, 0 0 14px #ff7a1a; animation: vr-bolt-flash 1.6s ease-in-out infinite; }
      .vr-msg-bolt { margin-left: 3px; font-size: 13px; }
      .vr-brick.vr-bolt { padding: 3px 6px; border-color: #ffd166; font-size: 13px; }
      .vr-msg-card:not(.is-open) .vr-msg-text { -webkit-line-clamp: unset; display: block; white-space: nowrap; overflow: visible; }
      .vr-msg-card:not(.is-open):not(.is-fresh) { max-width: none; }
      @keyframes vr-bolt-flash { 0%, 100% { opacity: 1; filter: brightness(1); } 45% { opacity: 0.55; filter: brightness(0.8); } 50% { opacity: 1; filter: brightness(1.8); } 55% { opacity: 0.7; } }
      html.gw-reading .online-voice-page > *:not(.vr-bg) { opacity: 0 !important; pointer-events: none !important; transition: opacity 200ms ease; }
      .vr-reader-back { position: fixed; inset: 0; z-index: 10040; display: grid; place-items: center; padding: 18px; background: rgba(0, 0, 0, 0.18); animation: vr-reader-fade 200ms ease-out both; }
      .vr-reader { position: relative; width: min(400px, 100%); max-height: min(72svh, 620px); display: flex; flex-direction: column; padding: 16px 16px 12px; border: 1.5px solid var(--neon); border-radius: 18px; color: #fff;
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.05) 40%, rgba(255, 255, 255, 0.1) 100%), rgba(14, 6, 4, 0.58);
        -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
        box-shadow: 0 0 14px var(--neon), 0 0 42px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 18px 40px rgba(0, 0, 0, 0.55);
        animation: vr-reader-in 380ms cubic-bezier(.2, 1.4, .4, 1) both, vr-msg-float 4s ease-in-out 400ms infinite; }
      .vr-reader::before { content: ""; position: absolute; inset: -1.5px; border-radius: 18px; pointer-events: none; box-shadow: 0 0 22px var(--neon); opacity: 0; animation: vr-reader-flash 3.2s ease-in-out 400ms infinite; }
      .vr-reader-head { display: flex; align-items: center; gap: 10px; padding-right: 40px; }
      .vr-reader-bolt { margin-left: auto; font-size: 22px; color: #ffd166; text-shadow: 0 0 8px #ffb347, 0 0 18px #ff7a1a; animation: vr-bolt-flash 1.6s ease-in-out infinite; }
      .vr-reader-text { flex: 1 1 auto; min-height: 0; margin: 12px 0 0; overflow-y: auto; font-size: 16px; font-weight: 600; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; text-shadow: 0 0 6px var(--neon-glow); }
      .vr-reader-close { position: absolute; top: 10px; right: 10px; width: 36px; height: 36px; display: grid; place-items: center; border: 1.5px solid var(--neon); border-radius: 50%; color: #fff; background: rgba(0, 0, 0, 0.45); box-shadow: 0 0 10px var(--neon-glow); cursor: pointer; }
      @keyframes vr-reader-in { 0% { opacity: 0; transform: translateY(18px) scale(0.85); } 100% { opacity: 1; transform: none; } }
      @keyframes vr-reader-fade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes vr-reader-flash { 0%, 100% { opacity: 0; } 48% { opacity: 0; } 50% { opacity: 1; } 56% { opacity: 0.2; } 60% { opacity: 0.8; } 70% { opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { .vr-reader, .vr-reader::before, .vr-msg-bolt, .vr-bolt, .vr-reader-bolt { animation: none; } }
      /* ---- Joined: smaller Leave / Talk / Camera, and the media bar sits between them and the bottom tabs ---- */
      .online-voice-page.vr-full.is-joined .vr-media-bar { order: 2; margin: 0 12px 8px; }
      .online-voice-page.vr-full.is-joined .voice-controls { order: 1; gap: 22px; padding: 4px 14px 6px; }
      .online-voice-page.vr-full.is-joined .vr-ctl { gap: 3px; font-size: 10.5px; }
      .online-voice-page.vr-full.is-joined .vr-ctl .online-mic-button { width: 46px; height: 46px; font-size: 18px; }
      .online-voice-page.vr-full.is-joined .vr-ctl .online-mic-button.is-live { box-shadow: 0 0 0 4px rgba(193, 82, 8, 0.25); }
      .online-voice-page.vr-full.is-joined .vr-ctl .vr-leave,
      .online-voice-page.vr-full.is-joined .vr-ctl .vr-cam-btn { width: 38px; height: 38px; margin-top: 4px; font-size: 15px; }
      .online-voice-page.vr-full.is-joined .vr-ctl .vr-cam-btn svg { width: 18px; height: 18px; }
      .online-voice-page.vr-full.is-joined .vr-ctl .online-mic-button svg { width: 20px; height: 20px; }
      /* ---- Smooth background media ---- */
      .vr-media-warm { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
      .vr-media-spin { position: absolute; top: 50%; left: 50%; z-index: 1; width: 34px; height: 34px; margin: -17px 0 0 -17px; border: 3px solid rgba(255, 255, 255, 0.18); border-top-color: #ff8a1f; border-radius: 50%; animation: vr-spin 0.8s linear infinite; pointer-events: none; }
      @keyframes vr-spin { to { transform: rotate(360deg); } }
      .vr-bg .vr-media-video { transform: translateZ(0); }
      /* blur over a playing video makes phones drop video frames: use plain see-through colour instead */
      .online-voice-page.has-video-bg *:not(.vr-reader) { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
      /* ---- Phones: while a video plays behind, stop the always-moving decorations so the phone can spend its power on the video ---- */
      @media (pointer: coarse) {
        .online-voice-page.has-video-bg .vr-float,
        .online-voice-page.has-video-bg .online-live-dot,
        .online-voice-page.has-video-bg .online-live-status,
        .online-voice-page.has-video-bg .vr-eq i { animation: none !important; }
        .online-voice-page.has-video-bg .vr-msg-card:not(.is-fresh) { animation: vr-msg-in 380ms cubic-bezier(.2, 1.4, .4, 1) both !important; box-shadow: 0 0 8px var(--neon-glow), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important; }
        .online-voice-page.has-video-bg .vr-person.is-speaking .online-person-avatar { animation: none !important; }
        .online-voice-page.has-video-bg .vr-person .online-person-avatar { box-shadow: 0 3px 8px rgba(0, 0, 0, 0.45) !important; }
        html.gw-has-video-bg .gw-presence-dot::after { animation: none !important; opacity: 0; }
      }
      .vr-media-debug { position: absolute; top: 4px; left: 4px; z-index: 50; margin: 0; padding: 6px 8px; border-radius: 8px; color: #0f0; background: rgba(0, 0, 0, 0.8); font: 11px/1.35 monospace; white-space: pre; pointer-events: none; }
      /* ---- empty room: a box with only the moon, the visitor writes the invite ---- */
      .vr-empty-card.is-box { gap: 10px; padding: 16px 16px 14px; }
      .vr-empty-input { width: 100%; box-sizing: border-box; min-height: 76px; padding: 10px 12px; border: 1px solid rgba(255, 179, 71, 0.35); border-radius: 14px; outline: none; color: #fff; background: rgba(0, 0, 0, 0.35); font: inherit; font-size: 15px; line-height: 1.4; text-align: center; resize: none; }
      .vr-empty-input:focus { border-color: #ff8a1f; box-shadow: 0 0 14px rgba(255, 122, 26, 0.35); }
      .vr-empty-send { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; color: #fff; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 16px rgba(255, 106, 26, 0.5); cursor: pointer; animation: vr-msg-in 300ms ease-out both; }
      /* ---- bottom tab: Wish wall ---- */
      .bottom-nav-wish { white-space: nowrap; }
      /* ---- wish wall: hold your own wish to delete ---- */
      .wish-item { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      .wish-item.is-mine { box-shadow: inset 0 0 0 1px rgba(255, 179, 71, 0.25); }
      .wish-item.is-asking { border-color: #e5261f; }
      .wish-ask { position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 14px; background: rgba(10, 4, 2, 0.88); animation: vr-reader-fade 150ms ease-out both; }
      .wish-ask button { min-height: 36px; padding: 0 16px; border: 0; border-radius: 999px; color: #fff; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; }
      .wish-ask-del { background: linear-gradient(135deg, #ff5a2a, #d9261c); }
      .wish-ask-no { background: rgba(255, 255, 255, 0.14); }
      .wish-trash { position: absolute; top: 6px; right: 76px; width: 28px; height: 28px; display: grid; place-items: center; padding: 0; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 50%; background: rgba(0, 0, 0, 0.35); font-size: 13px; cursor: pointer; }
      .wish-item.is-mine .wish-item-main { padding-right: 30px; }
      .wish-ask-pin { display: flex; align-items: center; gap: 6px; }
      .wish-ask-pin input { width: 96px; min-height: 36px; padding: 0 10px; border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 999px; outline: none; color: #fff; background: rgba(0, 0, 0, 0.5); font: inherit; font-size: 14px; }
      .wish-ask-pin input:focus { border-color: #ff8a1f; }
      .wish-ask-pin .wish-ask-del { padding: 0 12px; }
      .wish-ask-pin .wish-ask-del:disabled { opacity: 0.45; }
      .wish-hint { margin: 2px 0 0; color: rgba(255, 255, 255, 0.5); font-size: 12px; text-align: center; }
      .vr-bg .vr-media-image { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block; background: #000; -webkit-user-drag: none; user-select: none; pointer-events: none; animation: vr-pic-in 600ms ease-out both; }
      @keyframes vr-pic-in { from { opacity: 0; transform: scale(1.03); } to { opacity: 1; transform: none; } }
      /* ---- invite card preview ---- */
      .vr-card-back { position: fixed; inset: 0; z-index: 10045; display: grid; place-items: center; padding: 16px; background: rgba(0, 0, 0, 0.6); animation: vr-reader-fade 200ms ease-out both; }
      .vr-card-sheet { position: relative; width: min(560px, 100%); display: flex; flex-direction: column; gap: 14px; padding: 18px 16px 16px; border: 1px solid rgba(255, 138, 31, 0.35); border-radius: 20px; color: #fff; background: #0d0705; box-shadow: 0 0 40px rgba(255, 106, 26, 0.3); animation: vr-reader-in 320ms cubic-bezier(.2, 1.4, .4, 1) both; }
      .vr-card-title { padding-right: 44px; font-size: 18px; font-weight: 800; }
      .vr-card-img { width: 100%; height: auto; display: block; border-radius: 14px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6); }
      .vr-card-wait { position: relative; display: grid; place-items: center; aspect-ratio: 1.6; border-radius: 14px; background: #1a0d08; color: rgba(255, 255, 255, 0.7); font-size: 14px; }
      .vr-card-wait .vr-media-spin { top: 40%; }
      .vr-card-actions { display: flex; gap: 10px; }
      .vr-card-actions button { flex: 1; min-height: 48px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: 999px; color: #fff; font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; }
      .vr-card-share { background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 18px rgba(255, 106, 26, 0.45); }
      .vr-card-save { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2) !important; }
      .vr-card-actions button:disabled { opacity: 0.5; }
      /* ---- invite as an incoming SMS with neon letters ---- */
      .vr-sms { position: absolute; left: 50%; top: 14px; z-index: 40; width: min(90%, 360px); transform: translateX(-50%); display: flex; align-items: center; gap: 8px; pointer-events: auto; animation: vr-sms-in 600ms cubic-bezier(.2, 1.4, .4, 1) both; }
      .vr-sms-side { flex: 0 0 auto; display: flex; flex-direction: column; gap: 10px; }
      .vr-sms-moon { align-self: center; font-size: 38px; line-height: 1; filter: drop-shadow(0 0 12px rgba(255, 179, 71, 0.85)); animation: vr-sms-moon 4s ease-in-out infinite; }
      .vr-sms-bubble { position: relative; flex: 1 1 auto; min-width: 0; box-sizing: border-box; padding: 12px 16px; border: 1.5px solid rgba(255, 138, 31, 0.75); border-radius: 22px;
        background: linear-gradient(150deg, rgba(255, 255, 255, 0.10), rgba(255, 255, 255, 0.02)), rgba(14, 6, 4, 0.55);
        box-shadow: 0 0 14px rgba(255, 106, 26, 0.55), 0 0 36px rgba(255, 60, 90, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.25); }
      .vr-sms-field { position: relative; min-height: 48px; }
      .vr-sms-glow, .vr-sms-input { margin: 0; padding: 0; font-family: inherit; font-size: 19px; font-weight: 800; line-height: 1.3; letter-spacing: 0.01em; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; text-align: left; }
      .vr-sms-glow { pointer-events: none; min-height: 48px; }
      .vr-sms-input { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; outline: none; resize: none; overflow: hidden; color: transparent; background: transparent; caret-color: #ffd60a; -webkit-text-fill-color: transparent; }
      .vr-sms-input:focus, .vr-sms-input:focus-visible { outline: none !important; border: 0 !important; box-shadow: none !important; }
      .vr-sms-bubble:focus-within { border-color: #ffb347; box-shadow: 0 0 18px rgba(255, 138, 31, 0.75), 0 0 44px rgba(255, 60, 90, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25); }
      .vr-sms-input::selection { background: rgba(255, 138, 31, 0.35); }
      .vr-sms-word { display: inline-block; white-space: nowrap; }
      .vr-sms-ch { display: inline-block; color: var(--c); text-shadow: 0 0 6px var(--c), 0 0 16px var(--c); animation: vr-sms-ch 420ms cubic-bezier(.2, 1.6, .4, 1) both; }
      .vr-sms-dots { display: inline-flex; gap: 6px; padding: 12px 2px; }
      .vr-sms-dots i { width: 10px; height: 10px; border-radius: 50%; background: #ff8a1f; box-shadow: 0 0 8px #ff8a1f; animation: vr-typing-hop 1s ease-in-out infinite; }
      .vr-sms-dots i:nth-child(2) { background: #ffd60a; box-shadow: 0 0 8px #ffd60a; animation-delay: 160ms; }
      .vr-sms-dots i:nth-child(3) { background: #ff4d6d; box-shadow: 0 0 8px #ff4d6d; animation-delay: 320ms; }
      .vr-sms-x { position: relative; width: 34px; height: 34px; display: grid; place-items: center; padding: 0; border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 50%; color: #fff; background: rgba(0, 0, 0, 0.45); cursor: pointer; z-index: 2; }
      .vr-sms-send { position: relative; width: 34px; height: 34px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 14px rgba(255, 106, 26, 0.7); cursor: pointer; z-index: 2; transition: opacity 200ms ease, transform 200ms ease; }
      .vr-sms-send:disabled { opacity: 0.35; box-shadow: none; transform: scale(0.9); cursor: default; }
      @keyframes vr-sms-in { 0% { opacity: 0; transform: translate(-50%, 12px) scale(0.85); } 100% { opacity: 1; transform: translateX(-50%); } }
      @keyframes vr-sms-ch { 0% { opacity: 0; transform: translateY(-10px) scale(0.3); filter: brightness(2.5); } 60% { opacity: 1; transform: translateY(1px) scale(1.25); } 100% { opacity: 1; transform: none; filter: none; } }
      @keyframes vr-sms-moon { 0%, 100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-4px) rotate(4deg); } }
      @media (prefers-reduced-motion: reduce) { .vr-sms, .vr-sms-ch, .vr-sms-moon, .vr-sms-dots i { animation: none; } }
      /* ---- neon letters in live messages ---- */
      .vr-neon-ch { color: var(--c); text-shadow: 0 0 4px var(--c), 0 0 10px var(--c); }
      .vr-brick .vr-neon-ch { text-shadow: 0 0 3px var(--c), 0 0 8px var(--c); }
      .vr-reader-text .vr-sms-word { display: inline; white-space: normal; }
      .vr-msg-text .vr-sms-word { display: inline; white-space: nowrap; }
      .vr-neon-field { position: relative; flex: 1 1 auto; min-width: 0; display: flex; }
      .vr-neon-field textarea { position: relative; z-index: 1; width: 100%; color: transparent !important; -webkit-text-fill-color: transparent; caret-color: #ffd60a; background: transparent !important; font-weight: 700 !important; }
      .vr-neon-field textarea::placeholder { color: rgba(255, 255, 255, 0.5); -webkit-text-fill-color: rgba(255, 255, 255, 0.5); font-weight: 500; }
      .vr-neon-field textarea:focus { border-color: #ffb347 !important; box-shadow: 0 0 14px rgba(255, 138, 31, 0.6), 0 0 30px rgba(255, 60, 90, 0.25); }
      .vr-neon-glow { position: absolute; inset: 0; z-index: 0; box-sizing: border-box; padding: 9px 14px; border: 1px solid transparent; border-radius: 20px; background: rgba(17, 8, 5, 0.85); font-size: 16px; font-weight: 700; line-height: 1.35; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; overflow: hidden; pointer-events: none; text-align: left; }
      /* ---- draggable buttons and badges ---- */
      .vr-draggable { touch-action: none; -webkit-user-select: none; user-select: none; }
      .vr-draggable.is-dragging { z-index: 60 !important; cursor: grabbing; filter: drop-shadow(0 0 14px rgba(255, 138, 31, 0.75)); transition: none !important; }
      .vr-draggable.is-dragging * { pointer-events: none; }
      .voice-controls.vr-draggable { position: relative; z-index: 6; }
      .vr-react-bar .vr-draggable { position: relative; z-index: 6; }
      /* ---- live camera seen big ---- */
      .voice-zoom-live { position: relative; width: min(94vw, 720px); height: min(78svh, 900px); margin-top: 28px; border-radius: 20px; overflow: hidden; background: #000; border: 1.5px solid rgba(255, 138, 31, 0.6); box-shadow: 0 0 30px rgba(255, 106, 26, 0.45); animation: vr-reader-in 320ms cubic-bezier(.2, 1.3, .4, 1) both; }
      .voice-zoom-live .vr-video { position: absolute; inset: 0; width: 100% !important; height: 100% !important; object-fit: contain; border-radius: 0; background: #000; }
      .voice-zoom-live-tag { position: absolute; top: 12px; left: 12px; display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; color: #fff; background: rgba(0, 0, 0, 0.55); font-size: 12px; font-weight: 800; letter-spacing: 0.08em; }
      .voice-zoom-live-tag i { width: 8px; height: 8px; border-radius: 50%; background: #ff3b30; box-shadow: 0 0 8px #ff3b30; animation: online-live-pulse 1.4s ease-in-out infinite; }
      .online-person-avatar.has-video.is-zoomable { padding: 0; border: 0; cursor: zoom-in; }
      /* ---- full-screen live group chat ---- */
      html.gw-chatting, html.gw-chatting body { overflow: hidden; }
      html.gw-chatting .online-voice-page > *:not(.vr-bg) { visibility: hidden !important; }
      .vrg { position: fixed; inset: 0; z-index: 3000; display: flex; flex-direction: column; color: #fff;
        background: radial-gradient(120% 60% at 0% 0%, rgba(255, 122, 26, 0.16), transparent 60%), radial-gradient(90% 50% at 100% 100%, rgba(229, 38, 31, 0.14), transparent 60%), rgba(7, 4, 3, 0.94);
        animation: vr-reader-fade 180ms ease-out both; }
      .vrg-head { flex: 0 0 auto; display: flex; align-items: center; gap: 10px; padding: calc(8px + env(safe-area-inset-top)) 12px 8px; border-bottom: 1px solid rgba(255, 138, 31, 0.25); background: rgba(10, 5, 3, 0.85); box-shadow: 0 0 18px rgba(255, 106, 26, 0.18); }
      .vrg-back { width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: transparent; cursor: pointer; }
      .vrg-back:active { background: rgba(255, 255, 255, 0.1); }
      .vrg-head-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 14px rgba(255, 106, 26, 0.55); font-size: 20px; }
      .vrg-head-text { display: flex; flex-direction: column; min-width: 0; }
      .vrg-head-text strong { font-size: 16px; font-weight: 800; }
      .vrg-head-text small { color: rgba(255, 255, 255, 0.65); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vrg-head-text small.is-typing { color: #ffd166; }
      .vrg-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 10px 10px 14px; display: flex; flex-direction: column; gap: 3px; -webkit-overflow-scrolling: touch; }
      .vrg-empty { margin: auto; color: rgba(255, 255, 255, 0.6); font-size: 15px; text-align: center; }
      .vrg-day { align-self: center; margin: 10px 0 6px; }
      .vrg-day span { display: inline-block; padding: 4px 12px; border-radius: 999px; color: rgba(255, 255, 255, 0.8); background: rgba(255, 255, 255, 0.08); font-size: 12px; font-weight: 700; }
      .vrg-row { display: flex; align-items: flex-end; gap: 6px; max-width: 100%; }
      .vrg-row.is-first { margin-top: 6px; }
      .vrg-row.is-mine { justify-content: flex-end; }
      .vrg-ava { flex: 0 0 auto; width: 30px; height: 30px; border-radius: 50%; overflow: hidden; align-self: flex-start; margin-top: 2px; box-shadow: 0 0 0 1.5px var(--neon, #ff8a1f); }
      .vrg-ava.is-gap { box-shadow: none; }
      .vrg-ava img, .vrg-ava .voice-flag-avatar { width: 100%; height: 100%; object-fit: cover; display: block; }
      .vrg-bubble { position: relative; max-width: min(78%, 440px); padding: 7px 10px 5px; border: 1px solid var(--neon, rgba(255, 255, 255, 0.18)); border-radius: 4px 16px 16px 16px; background: rgba(255, 255, 255, 0.06);
        box-shadow: 0 0 8px var(--neon-glow, transparent); transition: transform 160ms ease; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      .vrg-row:not(.is-first) .vrg-bubble { border-radius: 16px; }
      .vrg-row.is-mine .vrg-bubble { border-color: #ff8a1f; border-radius: 16px 4px 16px 16px; background: linear-gradient(135deg, rgba(255, 138, 31, 0.24), rgba(229, 38, 31, 0.18)); box-shadow: 0 0 10px rgba(255, 106, 26, 0.45); }
      .vrg-row.is-mine:not(.is-first) .vrg-bubble { border-radius: 16px; }
      .vrg-row.is-flash .vrg-bubble { animation: vrg-flash 1.2s ease-out; }
      @keyframes vrg-flash { 0%, 40% { box-shadow: 0 0 0 3px #ffd166, 0 0 22px #ffd166; } 100% { } }
      .vrg-bubble.is-failed { border-color: #ff3b30; cursor: pointer; }
      .vrg-name { display: block; margin-bottom: 2px; color: var(--neon, #ff8a1f); font-size: 12.5px; font-weight: 800; text-shadow: 0 0 6px var(--neon-glow, transparent); }
      .vrg-text { margin: 0; font-size: 15.5px; font-weight: 700; line-height: 1.38; white-space: pre-wrap; overflow-wrap: anywhere; }
      .vrg-text .vr-sms-word { display: inline; white-space: normal; }
      .vrg-img { display: block; max-width: 100%; width: 240px; max-height: 300px; margin: 2px 0 4px; border-radius: 12px; object-fit: cover; background: rgba(0, 0, 0, 0.4); cursor: zoom-in; }
      .vrg-bubble.has-img { padding: 5px 5px 4px; }
      .vrg-bubble.has-img .vrg-name, .vrg-bubble.has-img .vrg-text, .vrg-bubble.has-img .vrg-quote { margin-left: 5px; margin-right: 5px; }
      .vrg-time { display: block; margin-top: 2px; color: rgba(255, 255, 255, 0.55); font-size: 10.5px; text-align: right; }
      .vrg-bubble.is-failed .vrg-time { color: #ff8b80; }
      .vrg-quote { display: flex; flex-direction: column; width: 100%; box-sizing: border-box; margin: 2px 0 4px; padding: 5px 8px; border: 0; border-left: 3px solid #ffd166; border-radius: 8px; color: #fff; background: rgba(0, 0, 0, 0.3); text-align: left; font: inherit; cursor: pointer; }
      .vrg-quote strong { color: #ffd166; font-size: 12px; }
      .vrg-quote span { color: rgba(255, 255, 255, 0.75); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vrg-reply-btn { position: absolute; top: 50%; right: -34px; width: 28px; height: 28px; margin-top: -14px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: rgba(255, 255, 255, 0.12); opacity: 0; cursor: pointer; transition: opacity 150ms ease; }
      .vrg-row.is-mine .vrg-reply-btn { right: auto; left: -34px; }
      @media (hover: hover) { .vrg-bubble:hover .vrg-reply-btn { opacity: 1; } }
      .vrg-menu { position: absolute; z-index: 5; top: calc(100% + 4px); left: 0; display: flex; gap: 4px; padding: 4px; border-radius: 12px; background: #1c0e08; border: 1px solid rgba(255, 138, 31, 0.4); box-shadow: 0 8px 22px rgba(0, 0, 0, 0.6); animation: vr-reader-fade 120ms ease-out both; }
      .vrg-row.is-mine .vrg-menu { left: auto; right: 0; }
      .vrg-menu button { padding: 7px 12px; border: 0; border-radius: 8px; color: #fff; background: transparent; font: inherit; font-size: 14px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .vrg-menu button:hover, .vrg-menu button:active { background: rgba(255, 138, 31, 0.2); }
      .vrg-fresh { position: absolute; right: 14px; bottom: calc(86px + env(safe-area-inset-bottom)); z-index: 4; padding: 7px 12px; border: 0; border-radius: 999px; color: #fff; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 14px rgba(255, 106, 26, 0.6); font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; }
      .vrg-foot { flex: 0 0 auto; padding: 6px 8px calc(8px + env(safe-area-inset-bottom)); border-top: 1px solid rgba(255, 138, 31, 0.2); background: rgba(10, 5, 3, 0.9); }
      .vrg-replybar, .vrg-pick { display: flex; align-items: center; gap: 10px; margin: 0 4px 6px; padding: 6px 8px 6px 10px; border-left: 3px solid #ffd166; border-radius: 10px; background: rgba(255, 255, 255, 0.07); }
      .vrg-replybar span { flex: 1; min-width: 0; display: flex; flex-direction: column; }
      .vrg-replybar strong { color: #ffd166; font-size: 12.5px; }
      .vrg-replybar small { color: rgba(255, 255, 255, 0.7); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vrg-replybar button, .vrg-pick button { flex: 0 0 auto; width: 28px; height: 28px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: rgba(0, 0, 0, 0.4); cursor: pointer; }
      .vrg-pick { border-left-color: #ff8a1f; }
      .vrg-pick img { width: 46px; height: 46px; border-radius: 8px; object-fit: cover; }
      .vrg-pick span { flex: 1; min-width: 0; color: rgba(255, 255, 255, 0.75); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vrg-compose { display: flex; align-items: flex-end; gap: 6px; }
      .vrg-attach, .vrg-send { flex: 0 0 auto; width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; cursor: pointer; }
      .vrg-attach { background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); }
      .vrg-send { background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 14px rgba(255, 106, 26, 0.6); transition: opacity 150ms ease, transform 150ms ease; }
      .vrg-send:disabled { opacity: 0.4; box-shadow: none; transform: scale(0.92); }
      .vrg-field { flex: 1 1 auto; }
      .vrg-field textarea { min-height: 44px; max-height: 110px; padding: 11px 14px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 22px; outline: none; font: inherit; font-size: 16px; line-height: 1.35; resize: none; overflow-y: auto; box-sizing: border-box; }
      .vrg-field .vr-neon-glow { padding: 11px 14px; border-radius: 22px; }
      /* ---- Market wall: a colour-printed newspaper front page ---- */
      .mkt-overlay { padding: 10px; }
      .mkt-paper { position: relative; width: min(760px, 100%); max-height: calc(100svh - 20px); display: flex; flex-direction: column; overflow: hidden; color: #1d1712; border-radius: 4px;
        background:
          radial-gradient(rgba(60, 40, 20, 0.07) 1px, transparent 1.2px) 0 0 / 4px 4px,
          linear-gradient(90deg, rgba(120, 90, 50, 0.08), transparent 8%, transparent 92%, rgba(120, 90, 50, 0.1)),
          linear-gradient(180deg, #f8f1e2, #efe4cc);
        box-shadow: 0 2px 0 #d9cdb3, 0 30px 70px rgba(0, 0, 0, 0.65), inset 0 0 60px rgba(150, 110, 60, 0.18); font-family: Georgia, "Times New Roman", "DejaVu Serif", serif;
        animation: mkt-unfold 420ms cubic-bezier(.2, 1.2, .4, 1) both; }
      @keyframes mkt-unfold { from { opacity: 0; transform: translateY(18px) rotate(-1.2deg) scale(0.96); } to { opacity: 1; transform: none; } }
      .mkt-paper::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, transparent 49.6%, rgba(90, 60, 30, 0.07) 50%, transparent 50.4%); }
      .mkt-close { position: absolute; top: 8px; right: 8px; z-index: 3; width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 2px solid #1d1712; border-radius: 50%; color: #1d1712; background: #f8f1e2; cursor: pointer; }
      .mkt-mast { flex: 0 0 auto; padding: 12px 18px 0; text-align: center; }
      .mkt-mast-top { display: flex; justify-content: space-between; gap: 8px; padding: 0 44px 6px 0; border-bottom: 1px solid #1d1712; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
      .mkt-name { margin: 6px 0 4px; font-family: "Playfair Display", Georgia, "Times New Roman", serif; font-size: clamp(34px, 8.5vw, 64px); font-weight: 900; line-height: 1; letter-spacing: -0.01em; color: #111;
        text-shadow: 1px 1px 0 rgba(200, 30, 30, 0.35); }
      .mkt-ribbon { margin: 6px -18px 0; padding: 5px 0; border-top: 3px double #1d1712; border-bottom: 3px double #1d1712; background: linear-gradient(90deg, #d7261e, #f26a1b 50%, #d7261e); color: #fff; font-family: "DM Sans", system-ui, sans-serif; font-size: 13px; font-weight: 900; letter-spacing: 0.3em; text-transform: uppercase; }
      .mkt-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 14px 16px 10px; }
      .mkt-coupon { position: relative; padding: 14px; border: 2px dashed #1d1712; border-radius: 6px; background: rgba(255, 250, 238, 0.8); font-family: "DM Sans", system-ui, sans-serif; }
      .mkt-coupon-title { display: block; margin-bottom: 10px; font-family: Georgia, serif; font-size: 20px; font-weight: 900; }
      .mkt-roles { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
      .mkt-role { min-height: 50px; padding: 8px 10px; border: 2px solid #1d1712; border-radius: 8px; color: #1d1712; background: #fffaf0; font: inherit; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 3px 3px 0 #1d1712; transition: transform 120ms ease, box-shadow 120ms ease; }
      .mkt-role:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #1d1712; }
      .mkt-role.is-sell.is-on { color: #fff; background: #d7261e; }
      .mkt-role.is-buy.is-on { color: #fff; background: #1f4fb8; }
      .mkt-input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1.5px solid #8a7a62; border-radius: 6px; outline: none; color: #1d1712; background: #fff; font: inherit; font-size: 16px; line-height: 1.45; resize: vertical; }
      .mkt-input:focus { border-color: #d7261e; box-shadow: 0 0 0 3px rgba(215, 38, 30, 0.15); }
      .mkt-input:disabled { background: #f1eadb; }
      .mkt-tip { display: block; margin: 5px 0 8px; color: #6b5d48; font-size: 12px; }
      .mkt-attach { width: 100%; min-height: 44px; border: 1.5px dashed #8a7a62; border-radius: 8px; color: #1d1712; background: transparent; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; }
      .mkt-attach small { color: #6b5d48; font-weight: 600; }
      .mkt-attach:disabled { opacity: 0.5; cursor: default; }
      .mkt-attached { display: flex; align-items: center; gap: 10px; padding: 6px; border: 1.5px solid #8a7a62; border-radius: 8px; background: #fff; }
      .mkt-attached img, .mkt-attached video { width: 64px; height: 64px; border-radius: 4px; object-fit: cover; background: #000; }
      .mkt-attached span { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mkt-attached small { color: #6b5d48; font-weight: 600; }
      .mkt-attached button { width: 30px; height: 30px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; color: #fff; background: #1d1712; cursor: pointer; }
      .mkt-progress { position: relative; height: 22px; margin-top: 8px; border: 1.5px solid #1d1712; border-radius: 999px; overflow: hidden; background: #fff; }
      .mkt-progress i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #f26a1b, #d7261e); transition: width 200ms ease; }
      .mkt-progress span { position: relative; display: block; text-align: center; font-size: 12px; font-weight: 800; line-height: 19px; color: #1d1712; mix-blend-mode: multiply; }
      .mkt-coupon-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px; }
      .mkt-coupon-foot small { color: #6b5d48; font-size: 12px; }
      .mkt-post { min-height: 44px; padding: 0 20px; border: 2px solid #1d1712; border-radius: 999px; color: #fff; background: #1d1712; font: inherit; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 3px 3px 0 #d7261e; }
      .mkt-post:disabled { opacity: 0.4; cursor: default; }
      .mkt-note { margin: 8px 0 0; color: #b3201a; font-size: 13.5px; font-weight: 800; }
      .mkt-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 16px 0 6px; padding: 6px 0; border-top: 2px solid #1d1712; border-bottom: 1px solid #1d1712; font-family: "DM Sans", system-ui, sans-serif; }
      .mkt-filters, .mkt-sort { display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; }
      .mkt-filters button, .mkt-sort button { flex: 0 0 auto; padding: 5px 10px; border: 1.5px solid #1d1712; border-radius: 999px; color: #1d1712; background: transparent; font: inherit; font-size: 12.5px; font-weight: 800; cursor: pointer; white-space: nowrap; }
      .mkt-filters button.is-on, .mkt-sort button.is-on { color: #fff; background: #1d1712; }
      .mkt-empty { margin: 22px 0; text-align: center; font-style: italic; font-size: 16px; color: #5a4c38; }
      .mkt-hint { margin: 0 0 8px; text-align: center; color: #7a6a52; font-family: "DM Sans", system-ui, sans-serif; font-size: 11.5px; }
      .mkt-columns { columns: 2 260px; column-gap: 22px; column-rule: 1px solid rgba(29, 23, 18, 0.35); }
      .mkt-ad { position: relative; break-inside: avoid; margin: 0 0 18px; padding-bottom: 12px; border-bottom: 1px solid rgba(29, 23, 18, 0.3); -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
      .mkt-ad.is-mine { box-shadow: -6px 0 0 -3px #f2b630; }
      .mkt-tag { display: inline-block; margin-bottom: 6px; padding: 2px 8px; color: #fff; background: #d7261e; font-family: "DM Sans", system-ui, sans-serif; font-size: 11px; font-weight: 900; letter-spacing: 0.12em; text-transform: uppercase; }
      .mkt-ad.is-buy .mkt-tag { background: #1f4fb8; }
      .mkt-ad.is-wish .mkt-tag { background: #7a5a2a; }
      .mkt-media { display: block; width: 100%; max-height: 360px; margin: 2px 0 8px; object-fit: cover; background: #222; border: 1px solid #1d1712; filter: saturate(1.08) contrast(1.04); box-shadow: 2px 2px 0 rgba(29, 23, 18, 0.25); }
      video.mkt-media { object-fit: contain; background: #000; }
      .mkt-body { margin: 0; font-size: 16px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; color: #231b14; }
      .mkt-body::first-letter { font-size: 1.15em; }
      .mkt-head { display: block; margin: 2px 0 4px; font-family: "Playfair Display", Georgia, serif; font-size: 1.32em; font-weight: 900; line-height: 1.15; color: #111; }
      .mkt-learn { display: inline-block; margin: 2px 2px; padding: 1px 6px; border-radius: 4px; color: #1a73ff; font-family: "DM Sans", system-ui, sans-serif; font-weight: 900; text-decoration: none; text-shadow: 0 0 6px rgba(40, 130, 255, 0.75), 0 0 14px rgba(40, 130, 255, 0.45); box-shadow: inset 0 0 0 1.5px rgba(26, 115, 255, 0.6), 0 0 10px rgba(40, 130, 255, 0.35); animation: mkt-glow 2.4s ease-in-out infinite; }
      @keyframes mkt-glow { 0%, 100% { text-shadow: 0 0 5px rgba(40, 130, 255, 0.7), 0 0 12px rgba(40, 130, 255, 0.4); } 50% { text-shadow: 0 0 9px rgba(60, 150, 255, 1), 0 0 20px rgba(60, 150, 255, 0.7); } }
      .mkt-by { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; font-family: "DM Sans", system-ui, sans-serif; font-size: 12.5px; font-style: italic; color: #4a3d2c; }
      .mkt-by small { margin-left: 6px; font-style: normal; color: #8a7a62; }
      .mkt-want { flex: 0 0 auto; padding: 5px 10px; border: 1.5px solid #1d1712; border-radius: 999px; color: #1d1712; background: #fffaf0; font: inherit; font-style: normal; font-size: 12.5px; font-weight: 800; cursor: pointer; }
      .mkt-want.is-on { color: #fff; background: #d7261e; border-color: #d7261e; }
      .mkt-trash { top: 0; right: 0; background: #fffaf0; border-color: #1d1712; }
      .mkt-ask { border-radius: 4px; }
      .mkt-edit { position: absolute; top: 0; right: 36px; height: 28px; padding: 0 10px; border: 1.5px solid #1d1712; border-radius: 999px; color: #1d1712; background: #fffaf0; font-family: "DM Sans", system-ui, sans-serif; font-size: 12px; font-weight: 900; cursor: pointer; z-index: 2; }
      .mkt-edit:active { background: #f2b630; }
      .mkt-ad.is-mine .mkt-tag, .mkt-ad .mkt-tag { margin-right: 120px; }
      .mkt-coupon.is-editing { border-color: #1f4fb8; background: #eef3ff; box-shadow: 0 0 0 3px rgba(31, 79, 184, 0.18); }
      .mkt-post-row { display: inline-flex; gap: 8px; }
      .mkt-cancel { min-height: 44px; padding: 0 16px; border: 2px solid #1d1712; border-radius: 999px; color: #1d1712; background: #fffaf0; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; }
      .mkt-replace { padding: 6px 10px; border: 1.5px solid #1d1712; border-radius: 999px; color: #1d1712; background: #fffaf0; font: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }
      .mkt-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; padding-top: 8px; border-top: 2px solid #1d1712; font-family: "DM Sans", system-ui, sans-serif; font-size: 11px; font-weight: 900; letter-spacing: 0.14em; }
      .mkt-manage { padding: 0; }
      .mkt-manage button { color: #6b5d48 !important; letter-spacing: 0; }
      .mkt-manage input { color: #1d1712 !important; background: #fff !important; border-color: #8a7a62 !important; }
      @media (max-width: 480px) { .mkt-scroll { padding: 12px 12px 8px; } .mkt-mast-top span:nth-child(1) { display: none; } }
      @media (prefers-reduced-motion: reduce) { .mkt-paper, .mkt-learn { animation: none; } }
      /* ---- 💬 chat lamp in the top bar ---- */
      .gw-chat-lamp { position: relative; width: 44px; height: 44px; margin-right: 6px; display: grid; place-items: center; padding: 0; border: 1.5px solid rgba(255, 138, 31, 0.45); border-radius: 50%; background: rgba(255, 138, 31, 0.08); font-size: 21px; cursor: pointer; transition: box-shadow 200ms ease, background 200ms ease; }
      .gw-chat-lamp span { filter: grayscale(0.35) brightness(0.9); transition: filter 200ms ease; }
      .gw-chat-lamp.is-lit { border-color: #ffd166; background: radial-gradient(circle, rgba(255, 214, 102, 0.55), rgba(255, 138, 31, 0.25) 60%, rgba(255, 138, 31, 0.05)); animation: gw-lamp 1.4s ease-in-out infinite; }
      .gw-chat-lamp.is-lit span { filter: drop-shadow(0 0 6px #ffd166) brightness(1.15); }
      .gw-chat-lamp.is-typing { animation-duration: 0.7s; }
      @keyframes gw-lamp { 0%, 100% { box-shadow: 0 0 6px rgba(255, 200, 80, 0.5), 0 0 0 rgba(255, 138, 31, 0); } 50% { box-shadow: 0 0 18px rgba(255, 214, 102, 0.95), 0 0 36px rgba(255, 138, 31, 0.6); } }
      .gw-chat-lamp-count { position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 999px; color: #fff; background: #e5261f; box-shadow: 0 0 8px rgba(229, 38, 31, 0.8); font-size: 11px; font-weight: 900; line-height: 18px; text-align: center; }
      .topbar-actions { display: flex; align-items: center; }
      /* ---- group chat: watching, delete, 10 h ---- */
      .vrg-expire { align-self: center; margin: 4px 0 6px; padding: 3px 10px; border-radius: 999px; color: rgba(255, 255, 255, 0.55); background: rgba(255, 255, 255, 0.05); font-size: 11.5px; }
      .vrg-menu-del { color: #ffb1a8 !important; }
      .vrg-menu-del:hover, .vrg-menu-del:active { background: rgba(229, 38, 31, 0.3) !important; }
      .vrg-watch { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 4px 6px 8px; }
      .vrg-watch span { color: rgba(255, 255, 255, 0.8); font-size: 13.5px; }
      .vrg-watch button { flex: 0 0 auto; min-height: 42px; padding: 0 18px; border: 0; border-radius: 999px; color: #fff; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 14px rgba(255, 106, 26, 0.6); font: inherit; font-size: 14.5px; font-weight: 800; cursor: pointer; }
      .vrg-host { display: inline-block; margin-left: 6px; padding: 1px 6px; border-radius: 999px; color: #0b0603; background: linear-gradient(135deg, #ffd166, #ff8a1f); font-size: 10.5px; font-style: normal; font-weight: 900; letter-spacing: 0.02em; text-shadow: none; vertical-align: 1px; }
      /* ---- Wish wall ---- */

      .wish-overlay { z-index: 10050; }
      .wish-card { width: min(560px, 100%); max-height: min(92vh, 860px); display: flex; flex-direction: column; overflow: hidden; color: #fff; background: radial-gradient(120% 60% at 0% 0%, rgba(255, 122, 26, 0.18), transparent 60%), radial-gradient(90% 50% at 100% 100%, rgba(229, 38, 31, 0.16), transparent 60%), #0d0705; border: 1px solid rgba(255, 138, 31, 0.22); }
      .wish-lead { margin: 0 0 12px; color: rgba(255, 255, 255, 0.82); font-size: 14px; line-height: 1.5; }
      .wish-form { padding: 12px; border-radius: 16px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.08); }
      .wish-kinds { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
      .wish-kind { padding: 6px 10px; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 999px; color: #fff; background: rgba(255, 255, 255, 0.04); font-size: 13px; font-weight: 700; cursor: pointer; }
      .wish-kind.is-on { border-color: transparent; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 16px rgba(255, 106, 26, 0.45); }
      .wish-input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 12px; color: #fff; background: rgba(0, 0, 0, 0.35); font: inherit; font-size: 15px; resize: none; min-height: 0 !important; height: 62px !important; }
      .wish-input:focus { outline: none; border-color: #ff8a1f; }
      .wish-form-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 8px; }
      .wish-form-foot small { color: rgba(255, 255, 255, 0.6); font-size: 12px; }
      .wish-post { padding: 9px 18px; border: 0; border-radius: 999px; color: #fff; background: linear-gradient(135deg, #ff8a1f, #e5261f); font-weight: 800; font-size: 14px; cursor: pointer; }
      .wish-post:disabled { opacity: 0.45; cursor: default; }
      .wish-note { margin: 8px 0 0; color: #ffd166; font-size: 13px; font-weight: 600; }
      .wish-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 12px 0 8px; }
      .wish-filters { display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; }
      .wish-filters::-webkit-scrollbar { display: none; }
      .wish-chip { flex: 0 0 auto; padding: 5px 7px; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 999px; color: #fff; background: transparent; font-size: 12.5px; font-weight: 700; cursor: pointer; }
      .wish-chip.is-on { border-color: #ff8a1f; background: rgba(255, 122, 26, 0.18); }
      .wish-sort { flex: 0 0 auto; display: flex; padding: 2px; border-radius: 999px; background: rgba(255, 255, 255, 0.07); }
      .wish-sort button { padding: 5px 10px; border: 0; border-radius: 999px; color: rgba(255, 255, 255, 0.7); background: transparent; font-size: 12.5px; font-weight: 700; cursor: pointer; }
      .wish-sort button.is-on { color: #fff; background: rgba(255, 122, 26, 0.35); }
      .wish-list { flex: 1 1 auto; min-height: 120px; overflow-y: auto; display: grid; align-content: start; gap: 8px; padding: 2px 2px 6px; }
      .wish-empty { margin: 18px 0; color: rgba(255, 255, 255, 0.65); text-align: center; font-size: 14px; }
      .wish-item { position: relative; display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.08); border-left: 3px solid #ff8a1f; }
      .wish-item.is-need { border-left-color: #ffb347; }
      .wish-item.is-fear { border-left-color: #ff5e7e; }
      .wish-item.is-enjoy { border-left-color: #ff7a1a; }
      .wish-item.is-pay { border-left-color: #ffd166; }
      .wish-item.is-wish { border-left-color: #ff3b30; }
      .wish-item-main { flex: 1 1 auto; min-width: 0; }
      .wish-item-kind { display: block; color: rgba(255, 255, 255, 0.62); font-size: 11.5px; font-weight: 800; letter-spacing: 0.02em; text-transform: uppercase; }
      .wish-item-text { margin: 3px 0 0; color: #fff; font-size: 15px; line-height: 1.4; overflow-wrap: anywhere; }
      .wish-item-who { display: block; margin-top: 4px; color: rgba(255, 255, 255, 0.55); font-size: 12px; }
      .wish-metoo { flex: 0 0 auto; display: grid; justify-items: center; gap: 1px; min-width: 56px; padding: 6px 8px; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 12px; color: #fff; background: rgba(0, 0, 0, 0.25); cursor: pointer; }
      .wish-metoo span { font-size: 18px; line-height: 1; }
      .wish-metoo strong { font-size: 14px; }
      .wish-metoo small { color: rgba(255, 255, 255, 0.65); font-size: 10.5px; font-weight: 700; }
      .wish-metoo.is-on { border-color: transparent; background: linear-gradient(135deg, #ff8a1f, #e5261f); box-shadow: 0 0 14px rgba(255, 106, 26, 0.45); }
      .wish-metoo.is-on small { color: #fff; }
      .wish-del { position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; display: grid; place-items: center; border: 0; border-radius: 50%; color: #fff; background: #e5261f; cursor: pointer; }
      .wish-manage { display: flex; justify-content: flex-end; padding-top: 8px; }
      .wish-manage button { padding: 4px 8px; border: 0; color: rgba(255, 255, 255, 0.45); background: transparent; font-size: 12px; cursor: pointer; }
      .wish-pin { display: flex; gap: 6px; }
      .wish-pin input { width: 90px; padding: 5px 8px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; color: #fff; background: rgba(0, 0, 0, 0.4); }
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
export default Home;