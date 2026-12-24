import { useEffect, useMemo, useState } from "react";

const API_URL = "https://kitchenbrain.cucina656.workers.dev";
const TYPES = [
  ["love", "Make Friends", "Friend profiles and matching"],
  ["walk", "Walk Together", "Walks and people interested"],
  ["money", "Make Money Together", "Missions and Mission Rooms"],
  ["voice", "Open Conversation", "Live voice rooms: manage rooms, stop talking, remove, block and delete visitors"],
];
const ITEM_STATUSES = ["active", "paused", "matched", "closed", "hidden"];
const ROOM_STATUSES = ["team_forming", "talking", "ready_to_meet", "meeting_planned", "closed"];
const MATCH_STATUSES = ["pending", "approved", "rejected", "closed"];

async function kingApi(path, pin, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("X-King-Pin", String(pin || "").trim());
  if (options.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(
      data.error || data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

const count = (overview, type) =>
  Object.values(overview?.counts?.[type] || {}).reduce(
    (sum, n) => sum + Number(n || 0),
    0
  );

const titleCase = (value) =>
  String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const waLink = (phone) =>
  `https://wa.me/${String(phone || "").replace(/\D/g, "")}`;

function DataRows({ data }) {
  const rows = Object.entries(data || {}).filter(
    ([, value]) => value !== "" && value != null
  );

  if (!rows.length) {
    return <p className="muted">No extra data.</p>;
  }

  return (
    <div className="dataRows">
      {rows.map(([key, value]) => (
        <div className="dataRow" key={key}>
          <span>{titleCase(key)}</span>
          <b>
            {typeof value === "object"
              ? JSON.stringify(value)
              : String(value)}
          </b>
        </div>
      ))}
    </div>
  );
}

const fmtTime = (iso) => (iso ? new Date(iso).toLocaleString() : "-");
const BLOCK_DURATIONS = [
  ["", "Permanent"],
  ["1", "1 hour"],
  ["24", "24 hours"],
  ["168", "7 days"],
  ["720", "30 days"],
];
const KIND_LABEL = { visitor: "device", phone: "phone number", network: "network" };
const MUTE_DURATIONS = [
  ["10", "10 minutes"],
  ["60", "1 hour"],
  ["1440", "24 hours"],
  ["10080", "7 days"],
  ["", "Until I allow it again"],
];

// ---- 🤖 Chat hosts: 7 scripted hosts for the live group chat, and a live console to answer visitors as a host ----
function VoiceHostsManager({ pin }) {
  const [hosts, setHosts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [open, setOpen] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [chat, setChat] = useState([]);
  const [as, setAs] = useState(1);
  const [say, setSay] = useState("");
  const [reply, setReply] = useState(null);
  const [sending, setSending] = useState(false);

  const fill = (list) => {
    setHosts(list);
    setDrafts(Object.fromEntries(list.map((h) => [h.id, { name: h.name, flag: h.flag, avatar: h.avatar, lines: h.lines, every_min: h.every_min, enabled: h.enabled }])));
  };
  async function load() {
    setBusy(true); setError("");
    try { fill((await kingApi("/api/king/voice/hosts", pin)).hosts || []); }
    catch (err) { setError(err.message || "Could not load hosts."); }
    finally { setBusy(false); }
  }
  async function loadChat() {
    try {
      const res = await fetch(`${API_URL}/api/voice/chat?room=general`, { cache: "no-store" });
      const data = await res.json();
      if (data && Array.isArray(data.messages)) setChat(data.messages.slice(-40).reverse());
    } catch (e) { /* try again soon */ }
  }
  useEffect(() => { load(); loadChat(); const t = setInterval(loadChat, 5000); return () => clearInterval(t); }, [pin]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save(id, restart) {
    const d = drafts[id];
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await kingApi("/api/king/voice/hosts/save", pin, { method: "POST", body: JSON.stringify({ id, ...d, restart }) });
      fill(data.hosts || []);
      setNotice(`${d.name || `Host ${id}`} saved${d.enabled ? " — on, posting every ~" + d.every_min + " min while visitors are on Gwamo" : " — off"}.`);
    } catch (err) { setError(err.message || "Could not save."); }
    finally { setBusy(false); }
  }
  async function send() {
    if (!say.trim()) return;
    setSending(true); setError(""); setNotice("");
    try {
      await kingApi("/api/king/voice/hosts/say", pin, { method: "POST", body: JSON.stringify({ id: as, text: say.trim(), reply: reply ? { id: reply.id, n: reply.name, x: String(reply.text || "").slice(0, 140), img: reply.img ? 1 : 0 } : null }) });
      setSay(""); setReply(null);
      setTimeout(loadChat, 600);
    } catch (err) { setError(err.message || "Could not send."); }
    finally { setSending(false); }
  }
  const set = (id, k, v) => setDrafts((all) => ({ ...all, [id]: { ...all[id], [k]: v } }));
  const hostName = (id) => (hosts.find((h) => h.id === id) || {}).name || `Host ${id}`;

  return (
    <div className="hostDesk">
      <p className="vRules">
        Hosts show in the live chat with a <b>🤖 Host</b> tag. Write one message per line: an <b>on</b> host posts its next line
        about every few minutes (a little random, so it feels natural) while visitors are on Gwamo, and starts again from the top
        after the last line. In the <b>Live console</b> you can write as any host right away, for example to answer a visitor.
      </p>
      {error && <div className="vBlocked">{error}</div>}
      {notice && <div className="hostNotice">{notice}</div>}

      <section className="hostConsole card">
        <h3>💬 Live console</h3>
        <div className="hostFeed">
          {!chat.length && <div className="muted">No messages in the last 10 hours.</div>}
          {chat.map((m) => {
            const isHost = /^host_\d+$/.test(String(m.pid || ""));
            return (
              <div className={`hostMsg${isHost ? " isHost" : ""}${reply && reply.id === m.id ? " isPicked" : ""}`} key={m.id}>
                <div>
                  <b>{m.name} {m.flag}{isHost ? " · 🤖 Host" : ""}</b>
                  <small>{new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
                </div>
                <p>{m.img ? "📷 " : ""}{m.text}</p>
                {!isHost && <button onClick={() => setReply(m)}>↩ Reply as host</button>}
              </div>
            );
          })}
        </div>
        {reply && (
          <div className="hostReplying">
            <span>Replying to <b>{reply.name}</b>: {String(reply.text || "📷").slice(0, 80)}</span>
            <button onClick={() => setReply(null)}>✕</button>
          </div>
        )}
        <div className="hostSay">
          <select value={as} onChange={(e) => setAs(Number(e.target.value))}>
            {hosts.map((h) => <option key={h.id} value={h.id}>{h.flag} {h.name}</option>)}
          </select>
          <textarea rows={2} value={say} maxLength={1000} placeholder={`Write as ${hostName(as)}…`} onChange={(e) => setSay(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <button className="primary" onClick={send} disabled={sending || !say.trim()}>{sending ? "Sending…" : "Send"}</button>
        </div>
      </section>

      <div className="hostList">
        {hosts.map((h) => {
          const d = drafts[h.id] || {};
          const lines = String(d.lines || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          return (
            <article className={`card hostCard${d.enabled ? " isOn" : ""}`} key={h.id}>
              <button className="hostHead" onClick={() => setOpen(open === h.id ? 0 : h.id)}>
                <span className="hostAva">{d.avatar ? <img src={d.avatar} alt="" /> : (d.flag || "🤖")}</span>
                <span><b>{d.name || `Host ${h.id}`} {d.flag}</b><small>{d.enabled ? `On · every ~${d.every_min} min` : "Off"} · {lines.length} lines{h.line_count ? ` · next: line ${(h.next_idx % h.line_count) + 1}` : ""}</small></span>
                <i>{open === h.id ? "▲" : "▼"}</i>
              </button>
              {open === h.id && (
                <div className="manage">
                  <div className="hostRow">
                    <label>Name<input value={d.name || ""} maxLength={40} onChange={(e) => set(h.id, "name", e.target.value)} /></label>
                    <label>Flag<input value={d.flag || ""} maxLength={16} placeholder="🇷🇼" onChange={(e) => set(h.id, "flag", e.target.value)} /></label>
                    <label>Every (min)<input type="number" min={1} max={240} value={d.every_min || 5} onChange={(e) => set(h.id, "every_min", Number(e.target.value))} /></label>
                  </div>
                  <label>Photo link (optional, https://…)<input value={d.avatar || ""} placeholder="https://…/photo.jpg" onChange={(e) => set(h.id, "avatar", e.target.value)} /></label>
                  <label>Lines — one message per line<textarea rows={8} value={d.lines || ""} placeholder={"Muraho mwese! 👋\nWho is listening to music tonight?\n#Tip# Tap 💬 to join the chat"} onChange={(e) => set(h.id, "lines", e.target.value)} /></label>
                  <label className="hostToggle"><input type="checkbox" checked={Boolean(d.enabled)} onChange={(e) => set(h.id, "enabled", e.target.checked)} /> On — post these lines in the live chat</label>
                  <div className="actions">
                    <button className="primary" disabled={busy} onClick={() => save(h.id, false)}>Save</button>
                    <button disabled={busy} onClick={() => save(h.id, true)}>Save and start from line 1 now</button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ---- Interest rooms: add, rename, reorder, close/reopen, delete ----
function VoiceRoomsManager({ pin }) {
  const [rooms, setRooms] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [newRoom, setNewRoom] = useState({ name: "", emoji: "" });
  const [noteAll, setNoteAll] = useState("");

  async function load() {
    setBusy(true); setError("");
    try {
      const data = await kingApi("/api/king/voice/rooms", pin);
      const list = data.rooms || [];
      setRooms(list);
      setNoteAll(data.note_all || "");
      setDrafts(Object.fromEntries(list.map((r) => [r.slug, { name: r.name, emoji: r.emoji, sort_order: r.sort_order, active: r.active, note: r.note || "" }])));
    } catch (err) { setError(err.message || "Could not load rooms."); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const setDraft = (slug, key, value) => setDrafts((d) => ({ ...d, [slug]: { ...(d[slug] || {}), [key]: value } }));

  async function save(slug, extra = {}) {
    const d = { ...(drafts[slug] || {}), ...extra };
    setBusy(true); setError(""); setNotice("");
    try {
      await kingApi("/api/king/voice/rooms/save", pin, { method: "POST", body: JSON.stringify({ slug, name: d.name, emoji: d.emoji, sort_order: Number(d.sort_order), active: d.active, note: d.note || "" }) });
      setNotice("Room saved.");
      await load();
    } catch (err) { setError(err.message || "Could not save the room."); setBusy(false); }
  }

  async function add(event) {
    event.preventDefault();
    if (newRoom.name.trim().length < 2) { setError("Give the new room a name."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      await kingApi("/api/king/voice/rooms/save", pin, { method: "POST", body: JSON.stringify({ name: newRoom.name, emoji: newRoom.emoji }) });
      setNewRoom({ name: "", emoji: "" });
      setNotice("Room added.");
      await load();
    } catch (err) { setError(err.message || "Could not add the room."); setBusy(false); }
  }

  async function saveNoteAll(text) {
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await kingApi("/api/king/voice/note", pin, { method: "POST", body: JSON.stringify({ note: text }) });
      setNoteAll(data.note_all || "");
      setNotice(data.message || "Saved.");
    } catch (err) { setError(err.message || "Could not save the note."); }
    finally { setBusy(false); }
  }

  async function remove(room) {
    if (!window.confirm(`Delete the ${room.name} room? Its ${room.media_count} media file(s) are deleted too, and anyone inside is moved out.`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await kingApi("/api/king/voice/rooms/delete", pin, { method: "POST", body: JSON.stringify({ slug: room.slug }) });
      setNotice(data.message || "Room deleted.");
      await load();
    } catch (err) { setError(err.message || "Could not delete the room."); setBusy(false); }
  }

  return (
    <div className="roomsDesk">
      <p className="vRules">
        Visitors pick a room before they join. Each room has its own people and its own background media (added on the Live page with the media PIN).
        <b> Close</b> hides a room from visitors without losing its media. The order number decides where a room appears when rooms have the same number of people.
      </p>
      <div className="card noteAllCard">
        <h3>Note for every room</h3>
        <p className="muted">Shown like a subtitle above the media in all rooms, for example a PIN, an event or news. Numbers of 4 to 8 digits are shown in gold. Leave it empty to show nothing.</p>
        <textarea value={noteAll} maxLength={280} onChange={(e) => setNoteAll(e.target.value)} placeholder="e.g. Media PIN this week: 4821" />
        <div className="actions">
          <button className="primary" disabled={busy} onClick={() => saveNoteAll(noteAll)}>Save note</button>
          {noteAll && <button disabled={busy} onClick={() => saveNoteAll("")}>Remove note</button>}
          <small className="muted">{noteAll.length}/280</small>
        </div>
      </div>
      <form className="roomAdd" onSubmit={add}>
        <input value={newRoom.emoji} maxLength={4} onChange={(e) => setNewRoom({ ...newRoom, emoji: e.target.value })} placeholder="Emoji" aria-label="New room emoji" />
        <input value={newRoom.name} maxLength={40} onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })} placeholder="New room name, e.g. Fashion" aria-label="New room name" />
        <button className="primary" disabled={busy}>Add room</button>
      </form>
      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert notice">{notice}</div>}
      <div className="roomList">
        {!busy && !rooms.length && <div className="empty">No rooms yet.</div>}
        {rooms.map((room) => {
          const d = drafts[room.slug] || {};
          return (
            <article className={`card roomCard${room.active ? "" : " isClosed"}`} key={room.slug}>
              <div className="roomTop">
                <span className="roomEmoji" aria-hidden="true">{d.emoji || "\u{1F4AC}"}</span>
                <div>
                  <h3>{room.name}</h3>
                  <p>{room.count} in the room now | {room.media_count} media{room.active ? "" : " | closed"}</p>
                </div>
              </div>
              <div className="roomFields">
                <label>Emoji<input value={d.emoji ?? ""} maxLength={4} onChange={(e) => setDraft(room.slug, "emoji", e.target.value)} /></label>
                <label>Name<input value={d.name ?? ""} maxLength={40} onChange={(e) => setDraft(room.slug, "name", e.target.value)} /></label>
                <label>Order<input type="number" min="0" value={d.sort_order ?? 0} onChange={(e) => setDraft(room.slug, "sort_order", e.target.value)} /></label>
              </div>
              <label className="roomNote">Note in this room only <small>(subtitle; empty = none)</small>
                <textarea value={d.note ?? ""} maxLength={280} onChange={(e) => setDraft(room.slug, "note", e.target.value)} placeholder={`e.g. Tonight 8 PM in ${room.name}`} />
              </label>
              <div className="actions">
                <button className="primary" disabled={busy} onClick={() => save(room.slug)}>Save</button>
                {!room.is_general && (
                  room.active
                    ? <button disabled={busy} onClick={() => save(room.slug, { active: false })}>Close room</button>
                    : <button disabled={busy} onClick={() => save(room.slug, { active: true })}>Reopen room</button>
                )}
                {!room.is_general && <button className="danger" disabled={busy} onClick={() => remove(room)}>Delete</button>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function VoiceAvatar({ url, flag }) {
  return url ? (
    <img src={url} alt="" className="vAvatar" />
  ) : (
    <span className="vAvatar vFlag">{flag || "?"}</span>
  );
}

function VoiceBlockedNote({ blocked }) {
  if (!blocked) return null;
  return (
    <div className="vBlocked">
      <b>Blocked</b>
      {" "}
      ({(blocked.kinds || []).map((k) => KIND_LABEL[k] || k).join(" + ")}){" "}
      {blocked.expires_at ? `until ${fmtTime(blocked.expires_at)}` : "permanently"}
      {blocked.reason ? ` - ${blocked.reason}` : ""}
    </div>
  );
}

function VoiceModeration({ voice, filter, setFilter, search, busy, onAct, pin }) {
  const query = search.trim().toLowerCase();
  const blocks = (voice.blocks || []).filter(
    (b) =>
      !query ||
      [b.username, b.phone].some((v) => String(v || "").toLowerCase().includes(query))
  );
  const online = voice.room?.count ?? 0;
  const tabs = [
    ["all", "All visitors"],
    ["online", `In room (${online})`],
    ["blocked", `Blocked (${voice.blockedTotal || 0})`],
    ["rooms", "Rooms"],
    ["hosts", "🤖 Chat hosts"],
  ];

  return (
    <section className="voiceDesk">
      <div className="vHead">
        <div>
          <h3>Open Conversation moderation</h3>
          <p>
            {voice.room?.configured === false
              ? "Voice room is not configured yet."
              : voice.room?.live_ok === false
              ? "Could not reach the live room; online status may be out of date."
              : `${online} ${online === 1 ? "person is" : "people are"} in the room right now.`}
          </p>
        </div>
        <div className="vTabs">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              className={filter === key ? "primary" : ""}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="vRules">
        <b>Stop talking</b> turns their mic off but lets them stay and listen, even if they rejoin.
        <b> Remove</b> only kicks someone out of the live room. <b>Block</b> removes them and stops them
        rejoining from the same device or phone number. <b>Delete</b> erases their stored profile
        (name, phone, photo) and does not unblock anyone.
      </p>

      {filter === "hosts" ? (
        <VoiceHostsManager pin={pin} />
      ) : filter === "rooms" ? (
        <VoiceRoomsManager pin={pin} />
      ) : filter === "blocked" ? (
        <div className="vList">
          {!busy && !blocks.length && <div className="empty">No blocked visitors.</div>}
          {blocks.map((b) => (
            <article className="card vCard" key={b.block_id}>
              <div className="person">
                {b.profile_deleted ? <span className="vAvatar vFlag">?</span> : <VoiceAvatar url={b.avatar_url} flag={b.flag} />}
                <div>
                  <h3>{b.profile_deleted ? "Deleted profile" : b.username || "Unnamed"}</h3>
                  <p>{b.profile_deleted ? "Profile information was deleted" : b.phone}</p>
                </div>
                <span className="status hidden">Blocked</span>
              </div>
              <VoiceBlockedNote blocked={b} />
              <div className="vMeta"><span>Blocked on</span><b>{fmtTime(b.created_at)}</b></div>
              {b.visitor_id && <div className="vMeta"><span>Visitor ID</span><code className="vid">{b.visitor_id}</code></div>}
              <div className="actions">
                <button className="primary" disabled={busy || !b.visitor_id} onClick={() => onAct("unblock", { ...b, username: b.username || "this visitor" })}>
                  Unblock
                </button>
                {!b.profile_deleted && (
                  <button className="danger" disabled={busy} onClick={() => onAct("delete", b)}>Delete</button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="vList">
          {!busy && !(voice.visitors || []).length && (
            <div className="empty">{query ? "No visitors match your search." : "No visitors yet."}</div>
          )}
          {(voice.visitors || []).map((v) => (
            <article className="card vCard" key={v.visitor_id || v.identity}>
              <div className="person">
                <VoiceAvatar url={v.avatar_url} flag={v.flag} />
                <div>
                  <h3>{v.username || "Unnamed"}</h3>
                  <p>{v.phone || "No stored phone"} {v.flag ? ` ${v.flag}` : ""}</p>
                </div>
                <span className={`status ${v.blocked ? "hidden" : v.speak_locked ? "paused" : v.online ? "active" : ""}`}>
                  {v.blocked ? "Blocked" : v.online ? (v.speak_locked ? "In room - mic paused" : v.mic_on ? "In room - mic on" : "In room") : v.speak_locked ? "Mic paused" : "Offline"}
                </span>
              </div>
              <VoiceBlockedNote blocked={v.blocked} />
              {v.speak_locked && (
                <div className="vPaused">
                  <b>Stopped from talking</b>{" "}
                  {v.speak_locked.expires_at ? `until ${fmtTime(v.speak_locked.expires_at)}` : "until you allow it"}
                  {v.speak_locked.reason ? ` - ${v.speak_locked.reason}` : ""}
                </div>
              )}
              {v.online && v.room && <div className="vMeta"><span>Room</span><b>{v.room.emoji} {v.room.name}</b></div>}
              <div className="vMeta"><span>Visitor ID</span><code className="vid">{v.visitor_id || "not registered"}</code></div>
              <div className="vMeta"><span>{v.online ? "Joined room" : "Last seen"}</span><b>{fmtTime(v.online ? v.joined_at : v.last_seen_at)}</b></div>
              <div className="vMeta"><span>First seen / joins</span><b>{fmtTime(v.first_seen_at)} / {v.join_count}</b></div>
              {v.network_shared_with > 0 && (
                <div className="vMeta"><span>Network</span><b>shared with {v.network_shared_with} other visitor{v.network_shared_with === 1 ? "" : "s"}</b></div>
              )}
              <div className="actions">
                {v.speak_locked ? (
                  <button className="primary" disabled={busy || !v.visitor_id} onClick={() => onAct("unmute", v)}>Allow talking</button>
                ) : (
                  <button className="warn" disabled={busy || !v.visitor_id} onClick={() => onAct("mute", v)}>Stop talking</button>
                )}
                <button disabled={busy || !v.online} onClick={() => onAct("remove", v)}>Remove</button>
                {v.blocked ? (
                  <button className="primary" disabled={busy || !v.visitor_id} onClick={() => onAct("unblock", v)}>Unblock</button>
                ) : (
                  <button className="danger" disabled={busy || !v.visitor_id} onClick={() => onAct("block", v)}>Block</button>
                )}
                <button className="danger" disabled={busy || !v.visitor_id} onClick={() => onAct("delete", v)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function VoiceDialog({ dialog, form, setForm, busy, error, onCancel, onConfirm }) {
  const v = dialog.visitor;
  const name = v.username || "this visitor";
  const expected = (v.username || "delete").trim().toLowerCase();
  const confirmOk = form.confirm.trim().toLowerCase() === expected;

  return (
    <div className="modal" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
      <section className="panel vDialog" role="dialog" aria-modal="true">
        <button className="close" onClick={onCancel} disabled={busy}>X</button>
        <div className="eyebrow">OPEN CONVERSATION</div>

        {dialog.kind === "remove" && (
          <>
            <h2>Remove {name} from the room?</h2>
            <p className="muted">They are disconnected now but can rejoin straight away. Use Block to stop that.</p>
          </>
        )}

        {dialog.kind === "mute" && (
          <>
            <h2>Stop {name} from talking</h2>
            <p className="muted">
              Their mic is turned off right away. They can stay in the room and listen, and it stays off if they leave and rejoin.
            </p>
            <label className="vField">Reason (only King sees this)
              <input value={form.reason} maxLength={200} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="e.g. insulting other people" />
            </label>
            <label className="vField">For how long
              <select value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })}>
                {MUTE_DURATIONS.map(([val, label]) => <option key={label} value={val}>{label}</option>)}
              </select>
            </label>
          </>
        )}

        {dialog.kind === "unmute" && (
          <>
            <h2>Let {name} talk again?</h2>
            <p className="muted">Their mic button works again straight away.</p>
          </>
        )}

        {dialog.kind === "unblock" && (
          <>
            <h2>Unblock {name}?</h2>
            <p className="muted">They will be able to join the conversation again from their device and phone number.</p>
          </>
        )}

        {dialog.kind === "block" && (
          <>
            <h2>Block {name}</h2>
            <p className="muted">
              They are removed from the live room now and cannot rejoin from the same device or phone number while blocked.
            </p>
            <label className="vField">Reason (only King sees this)
              <input value={form.reason} maxLength={200} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="e.g. harassing other participants" />
            </label>
            <label className="vField">Duration
              <select value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })}>
                {BLOCK_DURATIONS.map(([val, label]) => <option key={label} value={val}>{label}</option>)}
              </select>
            </label>
            <label className="check vNetwork">
              <input type="checkbox" checked={form.network} onChange={(e) => setForm({ ...form, network: e.target.checked })} />
              <span>
                Also block this network (IP address) for {form.hours ? "the same period" : "24 hours"}.
                <small>
                  Careful: other people on the same Wi-Fi, home or workplace will be blocked too.
                  {v.network_shared_with > 0 ? ` ${v.network_shared_with} other visitor${v.network_shared_with === 1 ? " has" : "s have"} joined from this network.` : ""}
                </small>
              </span>
            </label>
          </>
        )}

        {dialog.kind === "delete" && (
          <>
            <h2>Delete {name}'s stored information?</h2>
            <p className="muted">
              This permanently erases their username, phone number and profile photo from Open Conversation.
              It is not a block: {v.blocked || dialog.visitor.kinds ? "their active block stays in force." : "they can join again later with a new profile."}
            </p>
            <label className="vField">Type <b>{v.username || "delete"}</b> to confirm
              <input value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder={v.username || "delete"} autoFocus />
            </label>
            {(v.blocked || v.kinds) && (
              <label className="check">
                <input type="checkbox" checked={form.dropBlock} onChange={(e) => setForm({ ...form, dropBlock: e.target.checked })} />
                Also lift their block (not recommended)
              </label>
            )}
          </>
        )}

        {error && <div className="alert error">{error}</div>}
        <div className="actions vDialogActions">
          <button onClick={onCancel} disabled={busy}>Cancel</button>
          <button
            className={dialog.kind === "unblock" || dialog.kind === "unmute" ? "primary" : "danger"}
            disabled={busy || (dialog.kind === "delete" && !confirmOk)}
            onClick={onConfirm}
          >
            {busy ? "Working..." : { remove: "Remove from room", block: "Block visitor", unblock: "Unblock", delete: "Delete permanently", mute: "Stop talking", unmute: "Allow talking" }[dialog.kind]}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function King() {
  const [pin, setPin] = useState("");
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("love");
  const [overview, setOverview] = useState(null);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState({});
  const [walkPanel, setWalkPanel] = useState(null);
  const [roomPanel, setRoomPanel] = useState(null);
  const [loveMatches, setLoveMatches] = useState([]);
  const [voice, setVoice] = useState({ visitors: [], blocks: [], room: null, blockedTotal: 0 });
  const [voiceFilter, setVoiceFilter] = useState("all");
  const [voiceDialog, setVoiceDialog] = useState(null);
  const [voiceForm, setVoiceForm] = useState({ reason: "", hours: "", minutes: "60", network: false, confirm: "", dropBlock: false });
  const [matchForm, setMatchForm] = useState({
    a: "",
    b: "",
    revealA: false,
    revealB: false,
    status: "pending",
    note: "",
  });

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;

    return items.filter((item) =>
      [
        item.creator_name,
        item.location,
        item.creator_whatsapp,
        item.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [items, search]);

  async function load(nextType = type) {
    if (!pin.trim()) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (nextType === "voice") {
        const query = type === "voice" ? search : "";
        if (type !== "voice") setSearch("");
        const [summary, fresh] = await Promise.all([
          kingApi("/api/king/overview", pin),
          loadVoice(voiceFilter, query),
        ]);
        setOverview(summary);
        setItems([]);
        setVoice((current) => ({ ...current, ...fresh }));
        setType("voice");
        setOpen(true);
        return;
      }

      const jobs = [
        kingApi("/api/king/overview", pin),
        kingApi(
          `/api/king/items?type=${encodeURIComponent(nextType)}&limit=100`,
          pin
        ),
      ];

      jobs.push(
        nextType === "love"
          ? kingApi("/api/king/love/matches", pin)
          : Promise.resolve(null)
      );
      jobs.push(
        kingApi("/api/king/voice/visitors?limit=1", pin).catch(() => null)
      );

      const [summary, list, matches, voiceSummary] = await Promise.all(jobs);

      if (voiceSummary) {
        setVoice((current) => ({
          ...current,
          room: voiceSummary.room,
          blockedTotal: voiceSummary.blocked_total || 0,
        }));
      }
      setOverview(summary);
      setItems(list.items || []);
      setDrafts(
        Object.fromEntries(
          (list.items || []).map((item) => [
            item.id,
            {
              status: item.status || "active",
              group_url: item.group_url || "",
              admin_note: item.admin_note || "",
            },
          ])
        )
      );

      if (nextType === "love") {
        setLoveMatches(matches?.matches || []);
      }

      setType(nextType);
      setOpen(true);
    } catch (err) {
      setOpen(false);
      setError(err.message || "Could not open King.");
    } finally {
      setBusy(false);
    }
  }

  async function loadVoice(filter = voiceFilter, query = search) {
    if (filter === "rooms") return {};
    if (filter === "blocked") {
      const data = await kingApi("/api/king/voice/blocks", pin);
      return { blocks: data.blocks || [] };
    }
    const data = await kingApi(
      `/api/king/voice/visitors?status=${filter}&q=${encodeURIComponent(query.trim())}&limit=200`,
      pin
    );
    return {
      visitors: data.visitors || [],
      room: data.room || null,
      blockedTotal: data.blocked_total || 0,
    };
  }

  async function refreshVoice() {
    const fresh = await loadVoice(voiceFilter, search);
    setVoice((current) => ({ ...current, ...fresh }));
  }

  function openVoiceDialog(kind, visitor) {
    setError("");
    setNotice("");
    setVoiceForm({ reason: "", hours: "", minutes: "60", network: false, confirm: "", dropBlock: false });
    setVoiceDialog({ kind, visitor });
  }

  async function confirmVoiceDialog() {
    if (!voiceDialog) return;
    const { kind, visitor } = voiceDialog;
    const body = visitor.visitor_id
      ? { visitor_id: visitor.visitor_id }
      : { identity: visitor.identity };
    if (kind === "block") {
      body.reason = voiceForm.reason;
      body.hours = voiceForm.hours ? Number(voiceForm.hours) : null;
      body.block_network = voiceForm.network;
    }
    if (kind === "mute") {
      body.reason = voiceForm.reason;
      body.minutes = voiceForm.minutes ? Number(voiceForm.minutes) : null;
    }
    if (kind === "delete") {
      body.confirm = voiceForm.confirm;
      body.keep_block = !voiceForm.dropBlock;
    }

    setBusy(true);
    setError("");

    try {
      const data = await kingApi(`/api/king/voice/${kind}`, pin, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setVoiceDialog(null);
      await refreshVoice();
      setNotice(data.message || "Done.");
    } catch (err) {
      setError(err.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  // Live status: refresh every 10s while the Open Conversation tab is showing.
  useEffect(() => {
    if (!open || type !== "voice") return undefined;
    const timer = setInterval(() => {
      if (voiceDialog) return;
      refreshVoice().catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, type, voiceFilter, search, voiceDialog, pin]);

  // Server-side search (username / phone / visitor ID) and filter changes.
  useEffect(() => {
    if (!open || type !== "voice") return undefined;
    const timer = setTimeout(() => {
      refreshVoice().catch((err) => setError(err.message || "Could not load visitors."));
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, voiceFilter]);

  const setDraft = (id, key, value) => {
    setDrafts((current) => ({
      ...current,
      [id]: {
        ...(current[id] || {}),
        [key]: value,
      },
    }));
  };

  async function saveItem(item) {
    const draft = drafts[item.id] || {};

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await kingApi("/api/king/item", pin, {
        method: "PATCH",
        body: JSON.stringify({
          id: item.id,
          status: draft.status || item.status,
          group_url: draft.group_url ?? item.group_url ?? "",
          admin_note: draft.admin_note ?? item.admin_note ?? "",
        }),
      });

      await load(type);
      setNotice("Saved.");
    } catch (err) {
      setError(err.message || "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (
      !window.confirm(
        `Delete ${item.creator_name || "this item"} permanently?`
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await kingApi("/api/king/item", pin, {
        method: "DELETE",
        body: JSON.stringify({ id: item.id }),
      });

      await load(type);
      setNotice("Deleted.");
    } catch (err) {
      setError(err.message || "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  async function showWalk(item) {
    setBusy(true);
    setError("");

    try {
      const data = await kingApi(
        `/api/king/walk/interests?walk_id=${encodeURIComponent(item.id)}`,
        pin
      );

      setWalkPanel({
        item,
        interests: data.interests || [],
      });
    } catch (err) {
      setError(err.message || "Could not load interests.");
    } finally {
      setBusy(false);
    }
  }

  async function showRoom(item) {
    setBusy(true);
    setError("");

    try {
      const data = await kingApi(
        `/api/king/money/room?mission_id=${encodeURIComponent(item.id)}`,
        pin
      );

      setRoomPanel(data);
    } catch (err) {
      setError(err.message || "Could not open Mission Room.");
    } finally {
      setBusy(false);
    }
  }

  async function changeRoomStatus(status) {
    if (!roomPanel?.mission?.id) return;

    setBusy(true);
    setError("");

    try {
      await kingApi("/api/king/money/room/status", pin, {
        method: "PATCH",
        body: JSON.stringify({
          mission_id: roomPanel.mission.id,
          status,
        }),
      });

      setNotice("Mission Room updated.");
      await showRoom(roomPanel.mission);
    } catch (err) {
      setError(err.message || "Room update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function createMatch(event) {
    event.preventDefault();

    if (
      !matchForm.a ||
      !matchForm.b ||
      matchForm.a === matchForm.b
    ) {
      setError("Choose two different people.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await kingApi("/api/king/love/match", pin, {
        method: "POST",
        body: JSON.stringify({
          profile_a_id: matchForm.a,
          profile_b_id: matchForm.b,
          reveal_to_a: matchForm.revealA,
          reveal_to_b: matchForm.revealB,
          status: matchForm.status,
          admin_note: matchForm.note,
        }),
      });

      setMatchForm({
        a: "",
        b: "",
        revealA: false,
        revealB: false,
        status: "pending",
        note: "",
      });

      await load("love");
      setNotice("Match saved.");
    } catch (err) {
      setError(err.message || "Could not save match.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <main className="king login">
        <style>{CSS}</style>

        <section className="loginCard">
          <div className="mark">K</div>
          <div className="eyebrow">GWAMO CONNECT CONTROL</div>
          <h1>King</h1>
          <p>
            Private control center for Connect. This page is separate
            from the normal Gwamo admin.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              load("love");
            }}
          >
            <label>King PIN</label>
            <input
              type="password"
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              placeholder="Enter private PIN"
              autoFocus
            />

            <button
              className="primary"
              disabled={busy || !pin.trim()}
            >
              {busy ? "Checking..." : "Enter King"}
            </button>
          </form>

          {error && <div className="alert error">{error}</div>}
        </section>
      </main>
    );
  }

  return (
    <main className="king">
      <style>{CSS}</style>

      <header className="topbar">
        <div>
          <div className="eyebrow">GWAMO CONNECT CONTROL</div>
          <h1>King</h1>
          <p>Manage people, matches, walks and money missions.</p>
        </div>

        <div className="headBtns">
          <button onClick={() => load(type)} disabled={busy}>
            Refresh
          </button>

          <button
            onClick={() => {
              setOpen(false);
              setPin("");
              setItems([]);
              setOverview(null);
            }}
          >
            Lock
          </button>
        </div>
      </header>

      <section className="stats">
        {TYPES.map(([key, label]) => (
          <button
            className={`stat ${type === key ? "active" : ""}`}
            key={key}
            onClick={() => load(key)}
          >
            <span>{label}</span>
            <strong>
              {key === "voice" ? voice.room?.count ?? "-" : count(overview, key)}
            </strong>
            <small>
              {key === "voice"
                ? `in room now | ${voice.blockedTotal || 0} blocked`
                : `${overview?.counts?.[key]?.active || 0} active`}
            </small>
          </button>
        ))}

        <div className="stat passive">
          <span>Mission Rooms</span>
          <strong>
            {Object.values(overview?.money_rooms || {}).reduce(
              (a, b) => a + Number(b || 0),
              0
            )}
          </strong>
          <small>all room states</small>
        </div>
      </section>

      <section className="guide">
        <b>How to manage:</b>
        <span>
          <strong>Make Friends:</strong> use Match Desk to pair two
          people and choose what private details each person can see.
        </span>
        <span>
          <strong>Walk Together:</strong> open View interests, add the
          group link, then Save.
        </span>
        <span>
          <strong>Make Money:</strong> open Mission Room to see
          members/messages and move the room progress.
        </span>
        <span>
          <strong>Open Conversation:</strong> manage interest rooms in the Rooms
          tab; Stop talking, remove or block people who misbehave; Delete erases their stored profile.
        </span>
      </section>

      <section className="toolbar">
        <div>
          <h2>{TYPES.find((entry) => entry[0] === type)?.[1]}</h2>
          <p>{TYPES.find((entry) => entry[0] === type)?.[2]}</p>
        </div>

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={
            type === "voice"
              ? "Search username or phone..."
              : "Search name, location, phone..."
          }
        />
      </section>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert notice">{notice}</div>}

      {type === "voice" && (
        <VoiceModeration
          voice={voice}
          filter={voiceFilter}
          setFilter={setVoiceFilter}
          search={search}
          busy={busy}
          onAct={openVoiceDialog}
          pin={pin}
        />
      )}

      {type === "love" && (
        <section className="matchDesk">
          <div>
            <h3>Match Desk</h3>
            <p>
              Choose two people. You control when private details are
              revealed.
            </p>
          </div>

          <form onSubmit={createMatch}>
            <select
              value={matchForm.a}
              onChange={(event) =>
                setMatchForm({
                  ...matchForm,
                  a: event.target.value,
                })
              }
            >
              <option value="">Choose Person A</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.creator_name || "Unnamed"} -{" "}
                  {item.location || "No location"}
                </option>
              ))}
            </select>

            <select
              value={matchForm.b}
              onChange={(event) =>
                setMatchForm({
                  ...matchForm,
                  b: event.target.value,
                })
              }
            >
              <option value="">Choose Person B</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.creator_name || "Unnamed"} -{" "}
                  {item.location || "No location"}
                </option>
              ))}
            </select>

            <select
              value={matchForm.status}
              onChange={(event) =>
                setMatchForm({
                  ...matchForm,
                  status: event.target.value,
                })
              }
            >
              {MATCH_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {titleCase(status)}
                </option>
              ))}
            </select>

            <label className="check">
              <input
                type="checkbox"
                checked={matchForm.revealA}
                onChange={(event) =>
                  setMatchForm({
                    ...matchForm,
                    revealA: event.target.checked,
                  })
                }
              />
              Reveal B details to A
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={matchForm.revealB}
                onChange={(event) =>
                  setMatchForm({
                    ...matchForm,
                    revealB: event.target.checked,
                  })
                }
              />
              Reveal A details to B
            </label>

            <input
              value={matchForm.note}
              onChange={(event) =>
                setMatchForm({
                  ...matchForm,
                  note: event.target.value,
                })
              }
              placeholder="Private admin note"
            />

            <button className="primary" disabled={busy}>
              Save Match
            </button>
          </form>

          {!!loveMatches.length && (
            <details>
              <summary>Existing matches ({loveMatches.length})</summary>

              <div className="matchList">
                {loveMatches.map((match) => (
                  <div key={match.id}>
                    <b>
                      {match.profile_a_name || "Person A"} +{" "}
                      {match.profile_b_name || "Person B"}
                    </b>

                    <span>
                      {titleCase(match.status)} | reveal A:{" "}
                      {match.reveal_to_a ? "yes" : "no"} | reveal B:{" "}
                      {match.reveal_to_b ? "yes" : "no"}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </section>
      )}

      {type !== "voice" && (
      <section className="grid">
        {!busy && !filtered.length && (
          <div className="empty">Nothing here yet.</div>
        )}

        {filtered.map((item) => {
          const draft = drafts[item.id] || {};

          return (
            <article className="card" key={item.id}>
              <div className="person">
                <img
                  src={item.creator_photo_url || "/favicon.ico"}
                  alt=""
                />

                <div>
                  <h3>{item.creator_name || "Unnamed"}</h3>
                  <p>{item.location || "Location not set"}</p>
                </div>

                <span
                  className={`status ${item.status || "active"}`}
                >
                  {titleCase(item.status || "active")}
                </span>
              </div>

              <div className="quick">
                {item.creator_whatsapp && (
                  <a
                    href={waLink(item.creator_whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp {item.creator_whatsapp}
                  </a>
                )}

                {item.group_url && (
                  <a
                    href={item.group_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open group
                  </a>
                )}
              </div>

              <details open={type === "love"}>
                <summary>Profile details</summary>
                <DataRows data={item.public_data} />
              </details>

              <details open={type === "love"}>
                <summary>Private admin data</summary>
                <DataRows data={item.private_data} />
              </details>

              <div className="manage">
                <label>
                  Status
                  <select
                    value={
                      draft.status || item.status || "active"
                    }
                    onChange={(event) =>
                      setDraft(
                        item.id,
                        "status",
                        event.target.value
                      )
                    }
                  >
                    {ITEM_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {titleCase(status)}
                      </option>
                    ))}
                  </select>
                </label>

                {type === "walk" && (
                  <label>
                    WhatsApp group URL
                    <input
                      value={
                        draft.group_url ??
                        item.group_url ??
                        ""
                      }
                      onChange={(event) =>
                        setDraft(
                          item.id,
                          "group_url",
                          event.target.value
                        )
                      }
                      placeholder="https://..."
                    />
                  </label>
                )}

                <label>
                  Admin note
                  <textarea
                    value={
                      draft.admin_note ??
                      item.admin_note ??
                      ""
                    }
                    onChange={(event) =>
                      setDraft(
                        item.id,
                        "admin_note",
                        event.target.value
                      )
                    }
                    placeholder="Only King can see this"
                  />
                </label>

                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => saveItem(item)}
                    disabled={busy}
                  >
                    Save
                  </button>

                  {type === "walk" && (
                    <button
                      onClick={() => showWalk(item)}
                      disabled={busy}
                    >
                      View interests
                    </button>
                  )}

                  {type === "money" && (
                    <button
                      onClick={() => showRoom(item)}
                      disabled={busy}
                    >
                      Open Mission Room
                    </button>
                  )}

                  <button
                    className="danger"
                    onClick={() => remove(item)}
                    disabled={busy}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
      )}

      {voiceDialog && (
        <VoiceDialog
          dialog={voiceDialog}
          form={voiceForm}
          setForm={setVoiceForm}
          busy={busy}
          error={error}
          onCancel={() => setVoiceDialog(null)}
          onConfirm={confirmVoiceDialog}
        />
      )}

      {walkPanel && (
        <div
          className="modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setWalkPanel(null);
            }
          }}
        >
          <section className="panel">
            <button
              className="close"
              onClick={() => setWalkPanel(null)}
            >
              X
            </button>

            <div className="eyebrow">WALK TOGETHER</div>
            <h2>
              {walkPanel.item.creator_name || "Walk"} - Interests
            </h2>

            {!walkPanel.interests.length ? (
              <p className="muted">
                No one has shown interest yet.
              </p>
            ) : (
              <div className="list">
                {walkPanel.interests.map((interest) => (
                  <div
                    className="listRow"
                    key={interest.id || interest.created_at}
                  >
                    <img
                      src={
                        interest.member_photo_url ||
                        "/favicon.ico"
                      }
                      alt=""
                    />

                    <div>
                      <b>
                        {interest.member_name || "Unnamed"}
                      </b>
                      <span>
                        {interest.member_whatsapp ||
                          interest.created_at ||
                          ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {roomPanel && (
        <div
          className="modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRoomPanel(null);
            }
          }}
        >
          <section className="panel wide">
            <button
              className="close"
              onClick={() => setRoomPanel(null)}
            >
              X
            </button>

            <div className="eyebrow">
              MAKE MONEY TOGETHER
            </div>
            <h2>Mission Room</h2>

            <p>
              {roomPanel.mission?.creator_name || "Mission"} |{" "}
              {titleCase(roomPanel.room?.status)}
            </p>

            <label className="roomStatus">
              Room progress
              <select
                value={
                  roomPanel.room?.status || "team_forming"
                }
                onChange={(event) =>
                  changeRoomStatus(event.target.value)
                }
              >
                {ROOM_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {titleCase(status)}
                  </option>
                ))}
              </select>
            </label>

            <h3>Members</h3>
            <div className="list">
              {(roomPanel.room?.members || []).map((member) => (
                <div className="listRow" key={member.id}>
                  <div>
                    <b>
                      {member.name || "Unnamed"} ({member.role})
                    </b>
                    <span>{member.whatsapp || ""}</span>
                  </div>
                </div>
              ))}
            </div>

            <h3>Messages</h3>

            <div className="messages">
              {(roomPanel.room?.messages || []).length ? (
                roomPanel.room.messages.map((message) => (
                  <div key={message.id}>
                    <b>
                      {message.member_name || "Member"}
                    </b>
                    <p>
                      {message.message || message.text || ""}
                    </p>
                    <small>{message.created_at || ""}</small>
                  </div>
                ))
              ) : (
                <p className="muted">No messages yet.</p>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

const CSS = `
*{box-sizing:border-box}
.king{width:100vw;max-width:none;min-height:100vh;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);background:#050810;color:#f7f9fc;font-family:Inter,"Segoe UI",Arial,sans-serif;padding:32px}
.king button,.king input,.king select,.king textarea{font:inherit}
.king button{cursor:pointer}
.login{display:grid;place-items:center;background:radial-gradient(circle at 50% 20%,#12244b 0,#060a13 38%,#03050a 100%)}
.loginCard{width:min(460px,94vw);padding:38px;border:1px solid #263247;border-radius:22px;background:#0b111d;box-shadow:0 30px 80px #0009}
.mark{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;background:#1677ff;font-size:26px;font-weight:900;margin-bottom:20px}
.eyebrow{font-size:12px;letter-spacing:.14em;color:#7fa9ff;font-weight:800}
.login h1,.topbar h1{font-size:38px;margin:6px 0}
.login p,.topbar p,.toolbar p{color:#94a3b8}
.login form{display:grid;gap:10px;margin-top:24px}
.king input,.king select,.king textarea{width:100%;border:1px solid #29364b;background:#0a101b;color:#fff;border-radius:11px;padding:11px 12px;outline:none}
.king textarea{min-height:76px;resize:vertical}
.king input:focus,.king select:focus,.king textarea:focus{border-color:#438dff;box-shadow:0 0 0 3px #1677ff22}
.king button{border:1px solid #2b3b54;background:#101827;color:#eef5ff;border-radius:10px;padding:10px 14px;font-weight:700}
.king button:hover{border-color:#4b78b8}
.king button:disabled{opacity:.5;cursor:not-allowed}
.king .primary{background:#1677ff;border-color:#1677ff;color:#fff}
.king .danger{background:#2a1117;border-color:#6b2632;color:#ffb9c3}
.topbar{max-width:1500px;margin:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding-bottom:24px}
.headBtns{display:flex;gap:10px}
.stats{max-width:1500px;margin:0 auto 24px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.stat{min-height:112px!important;text-align:left!important;padding:18px!important;background:#0b111d!important;border:1px solid #202b3d!important;border-radius:16px!important}
.stat span,.stat small{display:block;color:#9aa8ba}
.stat strong{display:block;font-size:34px;margin:7px 0;color:white}
.stat.active{border-color:#247dff!important;box-shadow:inset 0 0 0 1px #247dff55}
.stat.passive{cursor:default}
.guide{max-width:1500px;margin:0 auto 18px;padding:14px 16px;border:1px solid #24344d;border-radius:14px;background:#091322;display:flex;flex-wrap:wrap;gap:10px 22px;color:#aebed2;font-size:13px}
.guide>b{color:#fff}
.guide strong{color:#d9e8ff}
.toolbar{max-width:1500px;margin:0 auto 18px;display:flex;align-items:end;justify-content:space-between;gap:20px}
.toolbar h2{font-size:26px;margin:0 0 4px}
.toolbar p{margin:0}
.toolbar input{max-width:360px}
.alert{max-width:1500px;margin:0 auto 14px;padding:12px 14px;border-radius:10px}
.error{background:#31151b;border:1px solid #6b2632;color:#ffd4da}
.notice{background:#0d2b22;border:1px solid #1f6b51;color:#c7ffe9}
.matchDesk{max-width:1500px;margin:0 auto 20px;padding:18px;border:1px solid #26364e;border-radius:16px;background:#0a111d}
.matchDesk h3{margin:0 0 4px}
.matchDesk p{margin:0;color:#9aa8ba}
.matchDesk form{display:grid;grid-template-columns:1.4fr 1.4fr .9fr 1.2fr 1.2fr 1.2fr auto;gap:10px;align-items:center;margin-top:14px}
.check{display:flex;gap:8px;align-items:center;font-size:13px;color:#cbd5e1}
.check input{width:auto}
.matchDesk details{margin-top:14px}
.matchList{display:grid;gap:8px;margin-top:10px}
.matchList>div{display:flex;justify-content:space-between;gap:20px;padding:10px;background:#0e1725;border-radius:10px}
.matchList span{color:#9aa8ba}
.grid{max-width:1500px;margin:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.card{border:1px solid #202c3e;border-radius:17px;background:#0a101a;padding:18px;box-shadow:0 12px 30px #0003}
.person{display:grid;grid-template-columns:58px 1fr auto;align-items:center;gap:13px}
.person img{width:58px;height:58px;border-radius:50%;object-fit:cover;background:#101827}
.person h3{font-size:18px;margin:0 0 3px}
.person p{margin:0;color:#94a3b8}
.status{font-size:11px;padding:6px 9px;border-radius:999px;background:#162033;color:#bcd0ee;text-transform:uppercase}
.status.active{background:#0d3026;color:#8fffcf}
.status.hidden,.status.closed{background:#2b1820;color:#ffb7c3}
.status.paused{background:#34280e;color:#ffd97a}
.quick{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.quick a{color:#8dc0ff;text-decoration:none;background:#101b2c;padding:7px 10px;border-radius:9px}
.card details{border-top:1px solid #1c2737;padding:11px 0}
.card summary{cursor:pointer;font-weight:700;color:#cbd7e7}
.dataRows{display:grid;gap:7px;margin-top:9px}
.dataRow{display:grid;grid-template-columns:150px 1fr;gap:12px;font-size:13px}
.dataRow span{color:#8f9caf}
.dataRow b{font-weight:600;word-break:break-word}
.manage{border-top:1px solid #1d2a3b;padding-top:13px;display:grid;gap:10px}
.manage label{display:grid;gap:6px;color:#9aa8ba;font-size:12px;font-weight:700}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.empty{grid-column:1/-1;padding:60px;text-align:center;border:1px dashed #2a3850;border-radius:18px;color:#8fa0b5}
.muted{color:#8f9caf}
.modal{position:fixed;inset:0;z-index:9999;background:#000b;display:grid;place-items:center;padding:24px}
.panel{position:relative;width:min(680px,96vw);max-height:88vh;overflow:auto;background:#0b121e;border:1px solid #2a3a52;border-radius:20px;padding:24px;box-shadow:0 30px 100px #000}
.panel.wide{width:min(960px,96vw)}
.close{position:absolute;right:16px;top:16px}
.list{display:grid;gap:8px}
.listRow{display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;background:#101927}
.listRow img{width:44px;height:44px;border-radius:50%;object-fit:cover}
.listRow b,.listRow span{display:block}
.listRow span{color:#91a1b5;font-size:13px}
.roomStatus{display:grid;gap:6px;max-width:300px;margin:15px 0}
.messages{display:grid;gap:9px}
.messages>div{background:#101927;padding:11px;border-radius:10px}
.messages p{margin:5px 0}
.messages small{color:#7f8ea3}
.voiceDesk{max-width:1500px;margin:0 auto 20px}
.vHead{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-bottom:12px}
.vHead h3{margin:0 0 4px;font-size:20px}
.vHead p{margin:0;color:#9aa8ba}
.vTabs{display:flex;gap:8px;flex-wrap:wrap}
.hostDesk{display:grid;gap:14px}
.hostNotice{padding:9px 11px;border-radius:10px;background:#0f2a1c;border:1px solid #1f6b45;color:#bdf3d4;font-size:13px}
.hostConsole{display:grid;gap:10px}
.hostConsole h3{margin:0}
.hostFeed{display:grid;gap:8px;max-height:340px;overflow:auto;padding-right:4px}
.hostMsg{display:grid;gap:4px;padding:9px 11px;border-radius:10px;background:#101927;border:1px solid #1d2a3b}
.hostMsg>div{display:flex;justify-content:space-between;gap:10px}
.hostMsg small{color:#7f8ea3}
.hostMsg p{margin:0;white-space:pre-wrap;word-break:break-word}
.hostMsg button{justify-self:start;font-size:12px;padding:5px 10px}
.hostMsg.isHost{background:#1d1608;border-color:#5c4513}
.hostMsg.isPicked{outline:2px solid #ffd166}
.hostReplying{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border-left:3px solid #ffd166;border-radius:8px;background:#151f2e;font-size:13px}
.hostSay{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:end}
.hostSay textarea{min-height:44px;resize:vertical}
.hostList{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px;align-items:start}
.hostCard.isOn{border-color:#5c4513;box-shadow:0 0 0 1px #5c4513 inset}
.hostHead{display:flex;align-items:center;gap:12px;width:100%;padding:0;border:0;background:none;color:inherit;text-align:left;cursor:pointer}
.hostHead span:nth-child(2){flex:1;display:grid;gap:2px}
.hostHead small{color:#8f9caf}
.hostAva{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;overflow:hidden;background:#101827;border:2px solid #223049;font-size:24px}
.hostAva img{width:100%;height:100%;object-fit:cover}
.hostRow{display:grid;grid-template-columns:1fr 90px 110px;gap:8px}
.hostToggle{display:flex !important;align-items:center;gap:8px;color:#d9e8ff !important;font-size:14px !important}
.hostToggle input{width:auto !important;margin:0}
@media (max-width:640px){.hostSay{grid-template-columns:1fr}.hostRow{grid-template-columns:1fr 1fr}}
.vRules{margin:0 0 16px;padding:12px 14px;border:1px solid #24344d;border-radius:12px;background:#091322;color:#aebed2;font-size:13px;line-height:1.5}
.vRules b{color:#d9e8ff}
.vList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.vCard{display:grid;gap:10px}
.vAvatar{width:58px;height:58px;border-radius:50%;object-fit:cover;background:#101827;border:2px solid #223049}
.vFlag{display:grid;place-items:center;font-size:30px;line-height:1}
.vBlocked{padding:9px 11px;border-radius:10px;background:#2b1820;border:1px solid #6b2632;color:#ffc2cb;font-size:13px}
.vMeta{display:grid;grid-template-columns:140px 1fr;gap:10px;font-size:13px;align-items:center}
.vMeta span{color:#8f9caf}
.vMeta b{font-weight:600;word-break:break-word}
.vid{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;color:#bcd0ee;word-break:break-all;user-select:all}
.vDialog{width:min(520px,96vw)}
.vDialog h2{margin:6px 0 8px;font-size:22px;padding-right:36px}
.vField{display:grid;gap:6px;margin:14px 0 0;color:#9aa8ba;font-size:12px;font-weight:700}
.vNetwork{align-items:flex-start;margin-top:16px;padding:12px;border:1px solid #4a3b1a;border-radius:10px;background:#1a1608}
.vNetwork input{margin-top:3px}
.vNetwork small{display:block;margin-top:4px;color:#e6c46e}
.vDialogActions{margin-top:18px;justify-content:flex-end}
.king .warn{background:#2c2410;border-color:#6b5520;color:#ffd98a}
.status.paused{background:#34280e;color:#ffd97a}
.vPaused{padding:9px 11px;border-radius:10px;background:#2c2410;border:1px solid #6b5520;color:#ffe2a6;font-size:13px}
.roomsDesk{display:grid;gap:14px}
.roomAdd{display:grid;grid-template-columns:90px 1fr auto;gap:10px}
.roomList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.roomCard{display:grid;gap:12px}
.roomCard.isClosed{opacity:.62}
.roomTop{display:flex;align-items:center;gap:12px}
.roomTop h3{margin:0 0 3px;font-size:18px}
.roomTop p{margin:0;color:#94a3b8;font-size:13px}
.roomEmoji{width:46px;height:46px;display:grid;place-items:center;border-radius:14px;background:#101827;font-size:24px}
.roomFields{display:grid;grid-template-columns:90px 1fr 90px;gap:10px}
.roomFields label{display:grid;gap:6px;color:#9aa8ba;font-size:12px;font-weight:700}
.roomNote{display:grid;gap:6px;color:#9aa8ba;font-size:12px;font-weight:700}
.roomNote small{font-weight:500}
.roomNote textarea{min-height:58px}
.noteAllCard{display:grid;gap:10px}
.noteAllCard h3{margin:0}
.noteAllCard p{margin:0}
.noteAllCard .actions{align-items:center}
@media(max-width:1050px){
  .vList{grid-template-columns:1fr}
  .roomList{grid-template-columns:1fr}
  .stats{grid-template-columns:repeat(2,1fr)}
  .grid{grid-template-columns:1fr}
  .matchDesk form{grid-template-columns:1fr 1fr}
  .matchDesk form .primary{grid-column:1/-1}
}
@media(max-width:700px){
  .vMeta{grid-template-columns:1fr;gap:2px}
  .roomAdd{grid-template-columns:70px 1fr}
  .roomAdd .primary{grid-column:1/-1}
  .roomFields{grid-template-columns:70px 1fr 70px}
  .vHead{align-items:flex-start}
  .king{padding:16px}
  .topbar{align-items:flex-start}
  .topbar h1{font-size:30px}
  .stats{grid-template-columns:1fr 1fr;gap:9px}
  .stat{min-height:92px!important;padding:13px!important}
  .stat strong{font-size:27px}
  .toolbar{display:grid}
  .toolbar input{max-width:none}
  .matchDesk form{grid-template-columns:1fr}
  .matchDesk form .primary{grid-column:auto}
  .person{grid-template-columns:50px 1fr}
  .person img{width:50px;height:50px}
  .status{grid-column:2}
  .dataRow{grid-template-columns:1fr}
  .actions button{flex:1 1 130px}
  .modal{padding:10px}
  .panel{padding:20px 15px}
  .headBtns{flex-direction:column}
}
`;