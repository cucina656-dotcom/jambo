import { useEffect, useMemo, useRef, useState } from "react";
const ROMANTIC_API_URL = "https://kitchenbrain.cucina656.workers.dev";

// The Gwamo News: a newspaper page for each story (title optional, description, one photo optional).
// Stories are kept on the server in the same place the old storybook used.
const NEWS_HOLD_MS = 9000;
const NEWS_MAX_TITLE = 120;
const NEWS_MAX_DESCRIPTION = 3000;
const DEMO_NEWS = [
  {
    id: "demo-1",
    title: "Welcome to The Gwamo News",
    description: "News, notices and stories from the Gwamo community appear here. Tap \uFF0B News to publish the first one.",
    flag: "",
    image: "",
    createdAt: "",
  },
];

const COUNTRY_CODES = `
AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI
CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ
ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO
KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC
MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW
KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL
TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW
`.trim().split(/\s+/);

function flagFromCode(code) {
  if (!code || code.length !== 2) return "";
  return String.fromCodePoint(...code.toUpperCase().split("").map((char) => 127397 + char.charCodeAt(0)));
}

function codeFromFlag(flag) {
  const points = [...String(flag || "").trim()].map((ch) => ch.codePointAt(0));
  if (points.length !== 2) return "";
  const letters = points.map((cp) => cp - 127397);
  if (letters.some((n) => n < 65 || n > 90)) return "";
  return String.fromCharCode(...letters);
}

function newsFromServer(item) {
  return {
    id: item.id,
    title: item.names || "",
    description: item.description || "",
    flag: item.flag || "",
    image: item.image_url || "",
    createdAt: item.created_at || "",
  };
}

function newsDate(iso) {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  try {
    return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  } catch {
    return date.toDateString();
  }
}

export default function RomanticStories({ onPlayMatchGame, onBrowseMeetSomeone }) {
  const [stories, setStories] = useState(DEMO_NEWS);
  const [pageIndex, setPageIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [showAddCouple, setShowAddCouple] = useState(false);
  const [showSongManager, setShowSongManager] = useState(false);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsDescription, setNewsDescription] = useState("");
  const [newsImageFile, setNewsImageFile] = useState(null);
  const [newsFlagCode, setNewsFlagCode] = useState(""); // optional country flag
  const [newsFileKey, setNewsFileKey] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [coupleFormMessage, setCoupleFormMessage] = useState("");
  const [couplePin, setCouplePin] = useState("");
  const [coupleManagerUnlocked, setCoupleManagerUnlocked] = useState(false);

  const [editingCoupleId, setEditingCoupleId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFlagCode, setEditFlagCode] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(""); // first tap on Delete asks, second tap deletes

  const [songs, setSongs] = useState([]);
  const [songIndex, setSongIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [songPin, setSongPin] = useState("");
  const [songManagerUnlocked, setSongManagerUnlocked] = useState(false);
  const [songMessage, setSongMessage] = useState("");
  const [showSongUpload, setShowSongUpload] = useState(true);

  const audioRef = useRef(null);
  const bookRef = useRef(null);
  const [bookNotice, setBookNotice] = useState("");
  const [serverLoaded, setServerLoaded] = useState(false);

  const countryOptions = useMemo(() => {
    let names = null;
    try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch { names = null; }
    return COUNTRY_CODES
      .map((code) => ({ code, flag: flagFromCode(code), name: names?.of(code) || code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);

  // Turn to the next newspaper page every few seconds (tap the paper to pause).
  useEffect(() => {
    if (paused || stories.length < 2) return undefined;
    const timer = window.setTimeout(() => setPageIndex((index) => (index + 1) % stories.length), NEWS_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [pageIndex, paused, stories.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!soundOn || !songs.length) {
      audio.pause();
      return;
    }

    const activeSong = songs[Math.min(songIndex, songs.length - 1)];
    if (!activeSong) return;

    if (audio.src !== activeSong.url) {
      audio.src = activeSong.url;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setSoundOn(false);
      });
    }
  }, [soundOn, songIndex, songs]);

  useEffect(() => {
    if (songIndex >= songs.length && songs.length) {
      setSongIndex(0);
    }
  }, [songs.length, songIndex]);

  useEffect(() => {
    return () => {
      songs.forEach((song) => {
        if (song.localUrl && song.url) URL.revokeObjectURL(song.url);
      });
    };
  }, [songs]);

  // Load the news, songs and playback state from the worker once.
  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      try {
        const [newsRes, songsRes, playbackRes] = await Promise.all([
          fetch(`${ROMANTIC_API_URL}/api/romantic/couples`).then((r) => r.json()),
          fetch(`${ROMANTIC_API_URL}/api/romantic/songs`).then((r) => r.json()),
          fetch(`${ROMANTIC_API_URL}/api/romantic/playback`).then((r) => r.json()),
        ]);

        if (cancelled) return;

        const serverNews = Array.isArray(newsRes?.couples) ? newsRes.couples : [];
        const serverSongs = Array.isArray(songsRes?.songs) ? songsRes.songs : [];
        const playback = playbackRes?.playback || {};

        if (serverNews.length > 0) {
          setStories(serverNews.map(newsFromServer));
          setPageIndex(0);
        }

        if (serverSongs.length > 0) {
          setSongs(
            serverSongs.map((s) => ({
              id: s.id,
              name: s.name,
              url: s.url,
              localUrl: false,
            }))
          );
        }

        const startIndex = Number(playback.song_index || 0);
        if (serverSongs.length > 0 && startIndex < serverSongs.length) {
          setSongIndex(startIndex);
        }
        if (playback.sound_on === true) {
          setSoundOn(true);
        }
      } catch (err) {
        console.warn("The Gwamo News load failed:", err);
      } finally {
        if (!cancelled) setServerLoaded(true);
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const realStories = stories.filter((story) => !String(story.id).startsWith("demo-"));
  const safeIndex = Math.min(pageIndex, Math.max(0, stories.length - 1));
  const story = stories[safeIndex];

  function goTo(step) {
    if (stories.length < 2) return;
    setPageIndex((index) => (index + step + stories.length) % stories.length);
  }

  async function handleAddNews(event) {
    event.preventDefault();
    setCoupleFormMessage("");

    const title = newsTitle.trim().slice(0, NEWS_MAX_TITLE);
    const description = newsDescription.trim().slice(0, NEWS_MAX_DESCRIPTION);
    if (!title && !description && !newsImageFile) {
      setCoupleFormMessage("Add a title, a description or a photo.");
      return;
    }
    if (newsImageFile && !String(newsImageFile.type || "").startsWith("image/")) {
      setCoupleFormMessage("The photo must be an image.");
      return;
    }
    if (!couplePin.trim()) {
      setCoupleFormMessage("Enter the News PIN.");
      return;
    }

    setPublishing(true);
    try {
      const form = new FormData();
      form.append("names", title);
      form.append("description", description);
      if (newsFlagCode) form.append("flag", flagFromCode(newsFlagCode));
      if (newsImageFile) form.append("file", newsImageFile);

      const response = await fetch(`${ROMANTIC_API_URL}/api/romantic/couples`, {
        method: "POST",
        headers: { "X-Admin-Pin": couplePin.trim() },
        body: form,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.message || "Could not publish this news.");
      }

      const saved = newsFromServer(data.couple || {});
      const nextList = [...realStories, saved];
      setStories(nextList);
      setPageIndex(nextList.length - 1);
      setPaused(false);
      setNewsTitle("");
      setNewsDescription("");
      setNewsImageFile(null);
      setNewsFlagCode("");
      setNewsFileKey((key) => key + 1);
      setCoupleFormMessage("");
      setShowAddCouple(false);
      setBookNotice("Published in The Gwamo News.");

      window.setTimeout(() => {
        bookRef.current?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
        });
      }, 80);

      window.setTimeout(() => {
        setBookNotice("");
      }, 2800);
    } catch (error) {
      setCoupleFormMessage(error.message || "Could not publish this news.");
    } finally {
      setPublishing(false);
    }
  }
  // Opens the list of published news once the server accepts the PIN.
  async function unlockCoupleManager() {
    if (!couplePin.trim()) {
      setCoupleFormMessage("Enter the News PIN.");
      return;
    }
    setUnlocking(true);
    setCoupleFormMessage("");
    try {
      const response = await fetch(`${ROMANTIC_API_URL}/api/voice/media/verify`, {
        method: "POST",
        headers: { "X-Admin-Pin": couplePin.trim() },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.message || "That PIN was not accepted.");
      }
      setCoupleManagerUnlocked(true);
    } catch (error) {
      setCoupleFormMessage(error.message || "That PIN was not accepted.");
    } finally {
      setUnlocking(false);
    }
  }
  async function deleteCouple(coupleId) {
    if (!couplePin.trim()) {
      setCoupleFormMessage("Enter the News PIN.");
      return;
    }
    try {
      const response = await fetch(`${ROMANTIC_API_URL}/api/romantic/couples`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Pin": couplePin.trim(),
        },
        body: JSON.stringify({ id: coupleId }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.message || "Could not remove this news.");
      }
      setStories((current) => {
        const left = current.filter((item) => item.id !== coupleId);
        return left.length ? left : DEMO_NEWS;
      });
      setPageIndex(0);
      setConfirmDeleteId("");
      setCoupleFormMessage("Removed.");
    } catch (error) {
      setCoupleFormMessage(error.message || "Could not remove this news.");
    }
  }

  async function saveCoupleEdit(coupleId) {
    if (!couplePin.trim()) {
      setCoupleFormMessage("Enter the News PIN.");
      return;
    }
    const title = editTitle.trim().slice(0, NEWS_MAX_TITLE);
    const description = editDescription.trim().slice(0, NEWS_MAX_DESCRIPTION);
    const editing = stories.find((item) => item.id === coupleId);
    if (!title && !description && !editing?.image) {
      setCoupleFormMessage("Write a title or a description.");
      return;
    }

    try {
      const response = await fetch(`${ROMANTIC_API_URL}/api/romantic/couples`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Pin": couplePin.trim(),
        },
        body: JSON.stringify({ id: coupleId, names: title, description, flag: editFlagCode ? flagFromCode(editFlagCode) : "none" }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.message || "Could not update this news.");
      }

      const saved = newsFromServer(data.couple || {});
      setStories((current) => current.map((item) => (item.id === coupleId ? { ...item, ...saved } : item)));
      setEditingCoupleId("");
      setEditTitle("");
      setEditDescription("");
      setEditFlagCode("");
      setCoupleFormMessage("Updated.");
    } catch (error) {
      setCoupleFormMessage(error.message || "Could not update this news.");
    }
  }

  function unlockSongManager() {
    if (!songPin.trim()) {
      setSongMessage("Enter the Friendship Stories PIN.");
      return;
    }

    setSongManagerUnlocked(true);
    setSongMessage(
      "Song management is open for this safe frontend test. Real PIN verification will be connected to the Worker later."
    );
  }

  async function addSongs(files) {
    const selected = Array.from(files || []);
    if (!selected.length) return;
    if (!songPin.trim()) {
      setSongMessage("Enter the Friendship Stories PIN.");
      return;
    }

    setSongMessage(`Uploading ${selected.length} song${selected.length === 1 ? "" : "s"}...`);

    let addedCount = 0;
    let lastError = "";

    for (const file of selected) {
      try {
        const form = new FormData();
        form.append("name", file.name);
        form.append("file", file);

        const response = await fetch(`${ROMANTIC_API_URL}/api/romantic/songs`, {
          method: "POST",
          headers: { "X-Admin-Pin": songPin.trim() },
          body: form,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false) {
          throw new Error(data.error || data.message || "Upload failed.");
        }

        const saved = data.song;
        setSongs((current) => [
          ...current,
          { id: saved.id, name: saved.name, url: saved.url, localUrl: false },
        ]);
        addedCount += 1;
      } catch (error) {
        lastError = error.message || "Upload failed.";
      }
    }

    if (addedCount > 0) {
      setSongMessage(
        `✓ ${addedCount} song${addedCount === 1 ? "" : "s"} added to the shared book playlist.`
      );
      setShowSongUpload(false);
    } else if (lastError) {
      setSongMessage(lastError);
    }
  }

 


   async function deleteSong(songId) {
    if (!songPin.trim()) {
      setSongMessage("Enter the Friendship Stories PIN.");
      return;
    }
    try {
      const response = await fetch(`${ROMANTIC_API_URL}/api/romantic/songs`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Pin": songPin.trim(),
        },
        body: JSON.stringify({ id: songId }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.message || "Could not remove this song.");
      }
      setSongs((current) => current.filter((song) => song.id !== songId));
      setSongIndex(0);
      setSongMessage("Song removed.");
    } catch (error) {
      setSongMessage(error.message || "Could not remove this song.");
    }
  }

  function toggleSound() {
    if (!songs.length) {
      setShowSongManager(true);
      setSongMessage("No background songs yet. Add at least one MP3 first.");
      return;
    }

    setSoundOn((current) => !current);
  }

  function handleSongEnded() {
    if (!songs.length) return;
    setSongIndex((current) => (current + 1) % songs.length);
  }

  return (
    <section className="romantic-stories-root">
      <div className="romantic-vibe-dots" aria-hidden="true"><span /><span /><span /><span /><span /></div>
      <div className="romantic-top-bar">
        <button type="button" className="romantic-match-button" onClick={onPlayMatchGame}>
          👋 Find Friends
        </button>

        <button
          type="button"
          className="romantic-chip"
          onClick={() => {
            setShowAddCouple((current) => !current);
            setShowSongManager(false);
          }}
        >
          ＋ News
        </button>

        <button
          type="button"
          className="romantic-chip"
          onClick={() => {
            setShowSongManager((current) => !current);
            setShowAddCouple(false);
          }}
        >
          ♫ Songs
        </button>
      </div>

      {showAddCouple && (
        <>
        <form className="romantic-control-panel" onSubmit={handleAddNews}>
          <div className="romantic-panel-title">Publish in The Gwamo News</div>

          <input
            className="romantic-input"
            value={newsTitle}
            maxLength={NEWS_MAX_TITLE}
            onChange={(event) => setNewsTitle(event.target.value)}
            placeholder="Title (optional)"
          />

          <textarea
            className="romantic-input news-textarea"
            value={newsDescription}
            maxLength={NEWS_MAX_DESCRIPTION}
            onChange={(event) => setNewsDescription(event.target.value)}
            placeholder="Description (optional)"
            rows={5}
          />

          <select
            className="romantic-input romantic-select"
            value={newsFlagCode}
            onChange={(event) => setNewsFlagCode(event.target.value)}
            aria-label="Flag (optional)"
          >
            <option value="">🏳️ Flag (optional) — none</option>
            {countryOptions.map((country) => (
              <option key={country.code} value={country.code}>
                {country.flag} {country.name}
              </option>
            ))}
          </select>

          <label className="romantic-file-field">
            <span>{newsImageFile ? `📷 ${newsImageFile.name}` : "📷 Upload one photo (optional)"}</span>
            <input
              key={newsFileKey}
              type="file"
              accept="image/*"
              onChange={(event) => setNewsImageFile(event.target.files?.[0] || null)}
            />
          </label>
          {newsImageFile && (
            <button
              type="button"
              className="romantic-song-action news-remove-photo"
              onClick={() => {
                setNewsImageFile(null);
                setNewsFileKey((key) => key + 1);
              }}
            >
              Remove photo
            </button>
          )}

          <input
            className="romantic-input"
            type="password"
            value={couplePin}
            onChange={(event) => setCouplePin(event.target.value)}
            placeholder="News PIN"
            inputMode="numeric"
            autoComplete="off"
          />

          <button type="submit" className="romantic-panel-primary" disabled={publishing}>
            {publishing ? "Publishing…" : "Publish"}
          </button>

          {coupleFormMessage && !coupleManagerUnlocked && (
            <div className="romantic-panel-message">{coupleFormMessage}</div>
          )}
        </form>

        <div className="romantic-control-panel">
          <div className="romantic-panel-title">Manage news</div>

          {!coupleManagerUnlocked ? (
            <>
              <input
                className="romantic-input"
                type="password"
                value={couplePin}
                onChange={(event) => {
                  setCouplePin(event.target.value);
                  setCoupleFormMessage("");
                }}
                placeholder="News PIN"
                inputMode="numeric"
              />

              <button type="button" className="romantic-panel-primary" onClick={unlockCoupleManager} disabled={unlocking}>
                {unlocking ? "Checking…" : "Continue"}
              </button>

              <a
                className="romantic-ask-pin"
                href={`https://wa.me/250788484446?text=${encodeURIComponent(
                  "Hello Gwamo Agent, I need the News PIN to manage The Gwamo News."
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Ask Agent for PIN
              </a>
            </>
          ) : (
            <div className="romantic-song-list">
              {!realStories.length && <div className="romantic-song-empty">No news published yet.</div>}

              {realStories.map((item, index) => {
                const isEditing = editingCoupleId === item.id;

                if (isEditing) {
                  return (
                    <div className="romantic-song-row news-edit-row" key={item.id}>
                      <input
                        className="romantic-input"
                        style={{ marginBottom: 0 }}
                        value={editTitle}
                        maxLength={NEWS_MAX_TITLE}
                        onChange={(event) => setEditTitle(event.target.value)}
                        placeholder="Title (optional)"
                      />

                      <textarea
                        className="romantic-input news-textarea"
                        style={{ marginBottom: 0 }}
                        value={editDescription}
                        maxLength={NEWS_MAX_DESCRIPTION}
                        onChange={(event) => setEditDescription(event.target.value)}
                        placeholder="Description (optional)"
                        rows={4}
                      />

                      <select
                        className="romantic-input romantic-select"
                        style={{ marginBottom: 0 }}
                        value={editFlagCode}
                        onChange={(event) => setEditFlagCode(event.target.value)}
                        aria-label="Flag (optional)"
                      >
                        <option value="">🏳️ No flag</option>
                        {countryOptions.map((country) => (
                          <option key={country.code} value={country.code}>
                            {country.flag} {country.name}
                          </option>
                        ))}
                      </select>

                      <div className="news-edit-actions">
                      <button
                        type="button"
                        className="romantic-song-action"
                        onClick={() => saveCoupleEdit(item.id)}
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="romantic-song-action"
                        onClick={() => {
                          setEditingCoupleId("");
                          setEditTitle("");
                          setEditDescription("");
                          setEditFlagCode("");
                        }}
                      >
                        Cancel
                      </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="romantic-song-row" key={item.id}>
                    <div className="romantic-song-name news-manage-name">
                      {item.image ? <img className="news-manage-thumb" src={item.image} alt="" loading="lazy" /> : <span className="news-manage-thumb is-empty" aria-hidden="true">📰</span>}
                      <span>{index + 1}. {item.flag ? `${item.flag} ` : ""}{item.title || item.description.slice(0, 48) || "News"}</span>
                    </div>

                    <button
                      type="button"
                      className="romantic-song-action"
                      onClick={() => {
                        setConfirmDeleteId("");
                        setEditingCoupleId(item.id);
                        setEditTitle(item.title || "");
                        setEditDescription(item.description || "");
                        setEditFlagCode(codeFromFlag(item.flag));
                      }}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="romantic-song-action danger"
                      onClick={() => (confirmDeleteId === item.id ? deleteCouple(item.id) : setConfirmDeleteId(item.id))}
                    >
                      {confirmDeleteId === item.id ? "Tap again to delete" : "Delete"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {coupleFormMessage && coupleManagerUnlocked && (
            <div className="romantic-panel-message">{coupleFormMessage}</div>
          )}
        </div>
        </>
      )}

      {showSongManager && (
        <div className="romantic-control-panel">
          <div className="romantic-panel-title">Friendship Stories background songs</div>

          {!songManagerUnlocked ? (
            <>
              <input
                className="romantic-input"
                type="password"
                value={songPin}
                onChange={(event) => {
                  setSongPin(event.target.value);
                  setSongMessage("");
                }}
                placeholder="Friendship Stories PIN"
                inputMode="numeric"
              />

              <button type="button" className="romantic-panel-primary" onClick={unlockSongManager}>
                Continue
              </button>

              <a
                className="romantic-ask-pin"
                href={`https://wa.me/250788484446?text=${encodeURIComponent(
                  "Hello Gwamo Admin, I need the Friendship Stories PIN to manage background songs."
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Ask admin for PIN
              </a>
            </>
          ) : (
            <>
              {showSongUpload ? (
                <label className="romantic-file-field">
                  <span>🎵 Add MP3 songs</span>
                  <input type="file" accept="audio/*,.mp3" multiple onChange={(event) => addSongs(event.target.files)} />
                </label>
              ) : (
                <button
                  type="button"
                  className="romantic-song-action"
                  onClick={() => {
                    setShowSongUpload(true);
                    setSongMessage("");
                  }}
                >
                  + Add more songs
                </button>
              )}

              <div className="romantic-song-list">
                {!songs.length && <div className="romantic-song-empty">No songs added yet.</div>}

                {songs.map((song, index) => (
                  <div className="romantic-song-row" key={song.id}>
                    <div className="romantic-song-name">
                      {index + 1}. {song.name}
                    </div>

                                        <label className="romantic-song-action">
                      Add another
                      <input
                        type="file"
                        accept="audio/*,.mp3"
                        multiple
                        onChange={(event) => addSongs(event.target.files)}
                      />
                    </label>

                    <button
                      type="button"
                      className="romantic-song-action danger"
                      onClick={() => deleteSong(song.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {songMessage && <div className="romantic-panel-message">{songMessage}</div>}
        </div>
      )}

      <div className="news-stage" ref={bookRef}>
        {bookNotice && <div className="romantic-book-notice">✓ {bookNotice}</div>}

        <article
          className="news-paper"
          lang="en"
          key={story ? story.id : "empty"}
          onClick={() => setPaused((value) => !value)}
          aria-label="The Gwamo News. Tap to pause or continue."
        >
          <div className="news-ears">
            <span>Vol. 1 · No. {safeIndex + 1}</span>
            <span>Free</span>
          </div>
          <h2 className="news-mast">The Gwamo News</h2>
          <div className="news-dateline">
            <span>{newsDate(story?.createdAt)}</span>
            <span className="news-motto">Every friendship has a story</span>
          </div>

          {story ? (
            <>
              {story.title ? (
                <h3 className="news-headline">
                  {story.title}
                  {story.flag ? <span className="news-flag"> {story.flag}</span> : null}
                </h3>
              ) : story.flag ? (
                <div className="news-flag-only" aria-hidden="true">{story.flag}</div>
              ) : null}
              {story.image && (
                <figure className={`news-photo${story.description ? "" : " is-tall"}`} onContextMenu={(event) => event.preventDefault()}>
                  <img src={story.image} alt={story.title || "News photo"} loading="lazy" draggable={false} />
                </figure>
              )}
              {story.description && (
                <div className="news-body-wrap" onScroll={() => setPaused(true)}>
                  <p className="news-body">{story.description}</p>
                </div>
              )}
            </>
          ) : (
            <p className="news-empty">No news yet.</p>
          )}

          <div className="news-foot">
            <span>gwamo.com</span>
            <span>{paused ? "⏸ Paused · tap to continue" : `Page ${safeIndex + 1} of ${stories.length}`}</span>
          </div>
        </article>

        {stories.length > 1 && (
          <div className="news-nav">
            <button type="button" aria-label="Previous page" onClick={() => goTo(-1)}>‹</button>
            <span>{safeIndex + 1} / {stories.length}</span>
            <button type="button" aria-label="Next page" onClick={() => goTo(1)}>›</button>
          </div>
        )}
      </div>

          <button
        type="button"
        className="romantic-sound-fab"
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
        title={soundOn ? "Sound on" : "Sound off"}
      >
        {soundOn ? "🔊" : "🔇"}
      </button>

          {onBrowseMeetSomeone && (
        <button type="button" className="romantic-browse-link" onClick={onBrowseMeetSomeone}>
          Browse Make Friends →
        </button>
      )}

      <audio ref={audioRef} preload="metadata" onEnded={handleSongEnded} />

      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Playfair+Display:wght@700;900&display=swap");

        .romantic-stories-root {
          width: min(100%, 560px);
          min-height: 100svh;
          margin: 0 auto;
          padding: 12px 16px 40px;
          box-sizing: border-box;
          color: #f4f6fb;
          background:
            radial-gradient(circle at 50% -3%, rgba(255,181,71,.12), transparent 31%),
            #0a0f1c;
          overflow-x: hidden;
          position: relative;
          isolation: isolate;
        }

      
 .romantic-top-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.romantic-match-button {
  flex: 1 1 auto;
  min-height: 40px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  color: #1f1400;
  background: #ffb547;
  box-shadow: 0 8px 20px rgba(255,181,71,.22);
  font-size: 13px;
  font-weight: 900;
  white-space: nowrap;
  cursor: pointer;
}

.romantic-chip {
  flex: 0 0 auto;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #26304a;
  border-radius: 999px;
  color: rgba(255,255,255,.92);
  background: #131a2b;
  font-size: 11.5px;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
}
      

     

        .romantic-control-panel {
          margin: 0 0 14px;
          padding: 14px;
          border: 1px solid #26304a;
          border-radius: 18px;
          background: #131a2b;
          box-shadow: 0 16px 34px rgba(0,0,0,.26);
        }

        .romantic-panel-title {
          margin-bottom: 11px;
          color: #fff;
          font-size: 14px;
          font-weight: 900;
        }

        .romantic-input {
          width: 100%;
          min-height: 48px;
          margin-bottom: 9px;
          padding: 0 13px;
          box-sizing: border-box;
          border: 1px solid #26304a;
          border-radius: 13px;
          outline: none;
          color: #fff;
          background: rgba(5,11,23,.90);
          font-size: 14px;
        }

        .romantic-select option {
          color: #111;
          background: #fff;
        }

        .romantic-file-field {
          position: relative;
          min-height: 48px;
          margin-bottom: 9px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          border: 1px dashed rgba(255,181,71,.45);
          border-radius: 13px;
          color: rgba(255,255,255,.86);
          background: rgba(255,181,71,.06);
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }

        .romantic-file-field input,
        .romantic-song-action input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
          pointer-events: none;
        }

        .romantic-panel-primary {
          width: 100%;
          min-height: 47px;
          border: 0;
          border-radius: 13px;
          color: #1f1400;
          background: #ffb547;
          font-size: 13px;
          font-weight: 900;
          cursor: pointer;
        }

        .romantic-panel-message {
          margin-top: 9px;
          color: #c9d2e4;
          font-size: 11px;
          line-height: 1.45;
        }

        .romantic-ask-pin {
          display: block;
          margin-top: 10px;
          color: #90e3ff;
          font-size: 12px;
          font-weight: 800;
          text-align: center;
          text-decoration: none;
        }

        .romantic-song-list {
          display: grid;
          gap: 7px;
          margin-top: 10px;
        }

        .romantic-song-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto auto;
          gap: 6px;
          align-items: center;
          padding: 8px;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 12px;
          background: rgba(255,255,255,.03);
        }

        .romantic-song-name {
          overflow: hidden;
          color: rgba(255,255,255,.82);
          font-size: 11px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .romantic-song-action {
          position: relative;
          min-height: 30px;
          padding: 0 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(126,218,255,.24);
          border-radius: 9px;
          color: #bfeeff;
          background: rgba(61,143,181,.10);
          font-size: 10px;
          font-weight: 850;
          cursor: pointer;
        }

        button.romantic-song-action {
          font-family: inherit;
        }

        .romantic-song-action.danger {
          border-color: rgba(255,100,129,.25);
          color: #ffc2ce;
          background: rgba(178,36,67,.10);
        }

        .romantic-song-empty {
          padding: 9px;
          color: rgba(255,255,255,.46);
          font-size: 11px;
          text-align: center;
        }

        .romantic-book-notice {
          position: absolute;
          top: 10px;
          left: 50%;
          z-index: 10;
          max-width: calc(100% - 44px);
          transform: translateX(-50%);
          padding: 8px 13px;
          border: 1px solid rgba(61,214,198,.45);
          border-radius: 999px;
          color: #fff;
          background: rgba(9,40,40,.92);
          box-shadow: 0 8px 22px rgba(0,0,0,.34), 0 0 18px rgba(61,214,198,.18);
          backdrop-filter: blur(8px);
          font-size: 11px;
          font-weight: 850;
          text-align: center;
          pointer-events: none;
          animation: romanticNoticeIn .26s ease both;
        }

        .romantic-sound-fab {
  position: fixed;
  right: 16px;
  bottom: calc(85px + env(safe-area-inset-bottom));
  z-index: 9999;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  color: #fff;
  background: transparent;
  backdrop-filter: none;
  box-shadow: none;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

    .romantic-browse-link {
  display: block;
  width: 100%;
  margin-top: 12px;
  padding: 0;
  border: 0;
  background: none;
  color: #90e3ff;
  font: inherit;
  font-size: 12px;
  font-weight: 800;
  text-align: center;
  opacity: .8;
  cursor: pointer;
}

        /* The five vibe colors drifting softly behind the page */
        .romantic-vibe-dots { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
        .romantic-vibe-dots span { position: absolute; width: 110px; height: 110px; border-radius: 50%; filter: blur(28px); opacity: .22; animation: romanticDrift 18s ease-in-out infinite alternate; }
        .romantic-vibe-dots span:nth-child(1) { top: 12%; left: -6%; background: #ffd23f; }
        .romantic-vibe-dots span:nth-child(2) { top: 30%; right: -8%; background: #ff9f43; animation-delay: -4s; }
        .romantic-vibe-dots span:nth-child(3) { top: 55%; left: 8%; background: #45d483; animation-delay: -8s; }
        .romantic-vibe-dots span:nth-child(4) { top: 72%; right: 4%; background: #4da3ff; animation-delay: -12s; }
        .romantic-vibe-dots span:nth-child(5) { top: 88%; left: 40%; background: #a879ff; animation-delay: -16s; }
        @keyframes romanticDrift { from { transform: translate3d(0,0,0); } to { transform: translate3d(40px,-60px,0); } }

        @keyframes romanticNoticeIn {
          from { opacity: 0; transform: translate(-50%, -5px) scale(.98); }
          to { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }

        @keyframes romanticNameFloat {
          0%,100% { transform: translate3d(0,0,0); }
          50% { transform: translate3d(7px,-4px,0); }
        }

        @keyframes romanticNeonPulse {
          0%,100% { filter: brightness(1); }
          50% { filter: brightness(1.18); }
        }

        @media (max-width: 390px) {
          .romantic-stories-root {
            padding-left: 12px;
            padding-right: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .romantic-vibe-dots span,
          .news-paper {
            animation: none !important;
          }
        }

        /* ===== The Gwamo News: a real printed newspaper look ===== */
        .news-stage { position: relative; padding: 8px 4px 4px; }
        .news-paper {
          position: relative;
          display: block;
          width: 100%;
          margin: 0 auto;
          padding: 14px 16px 12px;
          box-sizing: border-box;
          color: #1c1a16;
          background-color: #f2ead8;
          background-image:
            linear-gradient(180deg, transparent 49.6%, rgba(60,45,20,.10) 50%, rgba(255,255,255,.45) 50.4%, transparent 51%),
            radial-gradient(ellipse at 25% 15%, rgba(255,255,255,.6), transparent 55%),
            radial-gradient(ellipse at 85% 95%, rgba(140,105,50,.16), transparent 55%),
            radial-gradient(ellipse at 0% 60%, rgba(140,105,50,.10), transparent 40%),
            repeating-linear-gradient(0deg, rgba(0,0,0,.014) 0 1px, transparent 1px 3px);
          border-radius: 2px;
          box-shadow: 0 1px 0 rgba(0,0,0,.08), 0 4px 10px rgba(0,0,0,.28), 0 22px 44px rgba(0,0,0,.45);
          font-family: Georgia, "Times New Roman", Times, serif;
          transform: rotate(-.6deg);
          animation: newsIn .75s cubic-bezier(.2,.8,.2,1) both;
          cursor: pointer;
          /* Same height for every page and always fully on screen: top bar, buttons and bottom bar are left out */
          display: flex;
          flex-direction: column;
          height: calc(100vh - 290px);
          height: calc(100svh - 290px);
          min-height: 420px;
          max-height: 860px;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
        }
        .news-paper::after { content: ""; position: absolute; right: 0; bottom: 0; width: 26px; height: 26px; background: linear-gradient(135deg, transparent 50%, rgba(0,0,0,.10) 50%, #e3d8bf 60%); pointer-events: none; }
        @keyframes newsIn { from { opacity: 0; transform: rotate(-5deg) translateY(26px) scale(.96); } to { opacity: 1; transform: rotate(-.6deg); } }
        .news-ears { display: flex; justify-content: space-between; gap: 8px; color: #4a4335; font-size: 9.5px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
        .news-mast { margin: 6px 0 5px; color: #14120e; font-family: "UnifrakturMaguntia", "Old English Text MT", Georgia, serif; font-size: clamp(28px, 9.4vw, 50px); font-weight: 400; line-height: 1; text-align: center; letter-spacing: .01em; white-space: nowrap; }
        .news-dateline { display: flex; justify-content: space-between; gap: 8px; padding: 5px 0 4px; border-top: 3px double #1c1a16; border-bottom: 1px solid #1c1a16; color: #3b352a; font-size: 10.5px; font-style: italic; }
        .news-motto { text-align: right; }
        .news-headline { margin: 12px 0 9px; color: #111; font-family: "Playfair Display", Georgia, serif; font-size: clamp(20px, 6.2vw, 32px); font-weight: 900; line-height: 1.08; letter-spacing: -.01em; text-align: center; overflow-wrap: anywhere; }
        .news-flag { font-size: .7em; }
        .news-ears, .news-mast, .news-dateline, .news-headline, .news-flag-only, .news-foot { flex: 0 0 auto; }
        .news-photo { flex: 0 1 26vh; flex: 0 1 26svh; min-height: 90px; display: flex; justify-content: center; align-items: center; overflow: hidden; }
        .news-photo.is-tall { flex: 1 1 0; min-height: 0; align-items: center; }
                .news-body-wrap { margin-bottom: 12px; }
        .news-flag-only { margin: 10px 0 4px; font-size: 30px; line-height: 1; text-align: center; }
        .news-body-wrap { flex: 1 1 0; min-height: 96px; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; scrollbar-width: thin; scrollbar-color: rgba(28,26,22,.35) transparent; }
        .news-headline { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; margin-top: 10px !important; margin-bottom: 8px !important; }
        .news-photo { margin: 2px 0 10px; }
        .news-photo img { display: block; width: 100%; height: 100%; object-fit: contain; filter: grayscale(.8) sepia(.28) contrast(1.08); -webkit-user-drag: none; -webkit-touch-callout: none; user-select: none; }
        .news-body { margin: 0; color: #211e18; font-size: 14.5px; line-height: 1.55; text-align: justify; -webkit-hyphens: auto; hyphens: auto; white-space: pre-line; overflow-wrap: anywhere; }
        .news-body::first-letter { float: left; padding: 3px 6px 0 0; color: #111; font-family: "Playfair Display", Georgia, serif; font-size: 3.2em; font-weight: 900; line-height: .82; }
        .news-empty { margin: 18px 0; color: #4a4335; font-style: italic; text-align: center; }
        .news-foot { display: flex; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 5px; border-top: 1px solid #1c1a16; color: #4a4335; font-size: 9.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
        .news-nav { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 10px; color: rgba(255,255,255,.75); font-size: 12px; font-weight: 800; font-variant-numeric: tabular-nums; }
        .news-nav button { width: 38px; height: 38px; border: 0; border-radius: 50%; color: #fff; background: #131a2b; font-size: 22px; line-height: 1; cursor: pointer; }
        .news-textarea { min-height: 120px; padding-top: 11px; padding-bottom: 11px; line-height: 1.45; resize: vertical; font-family: inherit; }
        .news-remove-photo { margin: -3px 0 9px; }
        .news-manage-name { display: flex; align-items: center; gap: 8px; }
        .news-manage-name > span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .news-manage-thumb { flex: 0 0 auto; width: 38px; height: 38px; border-radius: 8px; object-fit: cover; background: rgba(255,255,255,.06); }
        .news-manage-thumb.is-empty { display: grid; place-items: center; font-size: 18px; }
        .romantic-song-row.news-edit-row { display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
        .news-edit-actions { display: flex; gap: 8px; justify-content: flex-end; }
`}</style>
    </section>
  );
}