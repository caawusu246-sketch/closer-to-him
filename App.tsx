import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  BookOpen, Check, ChevronRight, Heart, Moon, PenLine, Plus,
  Sun, Users, Highlighter, Trash2, Save, Copy, Link2, ArrowLeft
} from "lucide-react";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const db = url && key ? createClient(url, key) : null;

type Note = {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  shared?: boolean;
};

type Data = {
  morningDone: boolean;
  eveningDone: boolean;
  notes: Note[];
  prayers: string[];
};

const blank: Data = {
  morningDone: false,
  eveningDone: false,
  notes: [],
  prayers: []
};

const uid = () => crypto.randomUUID();

const day = Math.floor(
  (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
);

const mornings = [
  ["Lamentations 3:22–23", "Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.", "God’s mercy is not used up by yesterday. Each morning is an invitation to begin again.", "Father, thank You for new mercy. Help us trust Your faithfulness today."],
  ["Psalm 5:3", "In the morning, Lord, you hear my voice; in the morning I lay my requests before you and wait expectantly.", "Prayer can be the first conversation of the day, before worries take over.", "Lord, we bring You our plans and concerns. Teach us to listen and wait with trust."],
  ["Proverbs 3:5–6", "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.", "We do not need to understand every detail before trusting God with the next step.", "Guide our decisions today. Give us humility to seek Your wisdom."],
  ["Matthew 6:33", "But seek first his kingdom and his righteousness, and all these things will be given to you as well.", "Putting God first means letting His values shape our time, attention and resources.", "Help us put what matters to You first in our choices today."],
  ["Psalm 118:24", "The Lord has done it this very day; let us rejoice today and be glad.", "A new day is a gift, even when it contains difficult tasks. Look for one reason to be grateful.", "Thank You for this day. Open our eyes to the good You place before us."],
  ["Isaiah 40:31", "Those who hope in the Lord will renew their strength. They will soar on wings like eagles.", "Biblical hope is not pretending to be strong; it is depending on God.", "Renew our strength. Help us rely on You rather than carrying everything alone."],
  ["James 1:5", "If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault.", "You can ask God for wisdom about ordinary decisions, conversations and responsibilities.", "Give us wisdom for the choices and conversations ahead."]
];

const evenings = [
  ["Psalm 4:8", "In peace I will lie down and sleep, for you alone, Lord, make me dwell in safety.", "Rest is an act of trust: the world does not depend on us staying awake worrying.", "Quiet our minds, forgive where we fell short, and help us rest in Your care."],
  ["Matthew 11:28", "Come to me, all you who are weary and burdened, and I will give you rest.", "Jesus invites tired people to come honestly, not to hide their exhaustion.", "Jesus, we bring You the weight of this day. Give us the rest You promise."],
  ["Psalm 139:23–24", "Search me, God, and know my heart; test me and know my anxious thoughts.", "A gentle end-of-day review helps us notice where we need gratitude, healing or change.", "Search our hearts with kindness. Show us what to release and what to make right."],
  ["1 Peter 5:7", "Cast all your anxiety on him because he cares for you.", "You can name your worries and entrust them to a God who cares personally.", "We give You the concerns we cannot solve tonight. Help us trust Your care."],
  ["Psalm 23:1–3", "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters.", "God’s care includes guidance and restoration, not only getting through another busy day.", "Lead us into Your peace and restore what has been worn down today."],
  ["Romans 8:38–39", "Neither death nor life, nor anything else in all creation, will be able to separate us from the love of God.", "A difficult day does not separate you from God’s love.", "Thank You that Your love holds us through every season."],
  ["Philippians 4:6–7", "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.", "Bring the day’s unfinished concerns to God, one by one, with honesty and gratitude.", "Guard our hearts and minds with Your peace as we rest tonight."]
];

const studies = [
  {
    title: "Joseph: when life feels unfair", topic: "Trust in hardship",
    passage: "Genesis 37; 39–45",
    story: "Joseph is betrayed by his brothers, taken far from home and imprisoned despite acting with integrity. Years later, he is able to help the very family who hurt him.",
    meaning: "Joseph’s story does not call injustice good. It shows that betrayal and setbacks do not have to be the end of our story. He chooses wisdom and mercy when he has power.",
    life: "You are treated unfairly at work, misunderstood by family, or someone breaks your trust. You may not be able to fix the situation immediately.",
    questions: ["What part of Joseph’s experience would have been hardest for you?", "How can you keep healthy boundaries without letting bitterness control you?", "Where do you need patience while you cannot yet see the outcome?"],
    practice: "Write down what is within your control and what is not. Take one wise step, seek support if needed, and pray about the part you must release."
  },
  {
    title: "The Good Samaritan: noticing someone in need", topic: "Compassion",
    passage: "Luke 10:25–37",
    story: "A man is attacked and left on the road. Several people pass by, but a Samaritan stops, treats his wounds and makes sure he receives care.",
    meaning: "Jesus moves the question from ‘Who counts as my neighbour?’ to ‘How can I be a neighbour?’ Love becomes visible through practical action.",
    life: "A colleague is overwhelmed, a neighbour is isolated, or someone needs help when you are already busy.",
    questions: ["Who might you be overlooking in your everyday routine?", "What makes it difficult to stop and help?", "How can you practise compassion together?"],
    practice: "Choose one realistic act of care this week: check in, listen without rushing, offer practical help or give generously."
  },
  {
    title: "The Prodigal Son: coming home", topic: "Grace and forgiveness",
    passage: "Luke 15:11–32",
    story: "A younger son wastes his inheritance and returns home expecting rejection. His father runs to welcome him. The older brother struggles to accept the celebration.",
    meaning: "The father’s welcome reveals God’s readiness to receive those who turn back. The older brother shows how resentment can keep us distant even when we are near home.",
    life: "You have made a mistake and feel too ashamed to pray, or someone else receives grace and you feel it is undeserved.",
    questions: ["Which person in the story do you relate to most?", "What is the difference between repentance and feeling guilty?", "Where do you need to receive grace or let go of resentment?"],
    practice: "Be honest with God about one failure. If another person was harmed, consider a sincere apology and concrete repair."
  },
  {
    title: "Jesus calms the storm: fear and uncertainty", topic: "Anxiety and trust",
    passage: "Mark 4:35–41",
    story: "A storm threatens the disciples’ boat while Jesus is asleep. They wake Him in fear, and He calms the wind and sea.",
    meaning: "The disciples bring their fear directly to Jesus. Faith does not mean pretending the storm is harmless; it means learning who is with us in it.",
    life: "Plans change suddenly, finances feel uncertain, or you are waiting for news you cannot control.",
    questions: ["What storm feels most present in your life?", "How do you respond when you feel out of control?", "What would it look like to bring the fear to Jesus together?"],
    practice: "Name the fear, pray about it, then identify one practical next step. Trust in God does not mean ignoring a problem that needs action."
  },
  {
    title: "Ruth and Naomi: loyalty in a hard season", topic: "Commitment and kindness",
    passage: "Ruth 1–4",
    story: "After loss, Naomi plans to return home. Ruth chooses to stay with her and travels with her to an unfamiliar place.",
    meaning: "Faithfulness often looks like showing up consistently, not making grand gestures. Ruth’s loyalty is practical, courageous and compassionate.",
    life: "Someone close to you is grieving or struggling in a season where there is little you can fix.",
    questions: ["What does loyal love look like when life is inconvenient?", "How can you support someone without controlling their healing?", "Who has shown steady kindness to you?"],
    practice: "Ask someone what support would actually help, then follow through on one manageable commitment."
  },
  {
    title: "Peter’s denial and restoration", topic: "Failure and new beginnings",
    passage: "Luke 22:54–62; John 21:15–19",
    story: "Peter denies knowing Jesus when he is afraid. After the resurrection, Jesus meets Peter and gives him the opportunity to affirm his love and take responsibility again.",
    meaning: "Failure matters, but it does not have to define the rest of our lives. Jesus restores Peter with truth, relationship and renewed purpose.",
    life: "You let someone down, break a promise or fall back into a habit you hoped to change.",
    questions: ["What do you notice about the way Jesus speaks to Peter?", "What is the difference between shame and taking responsibility?", "What repair or new habit could help you move forward?"],
    practice: "Own the mistake without excuses. Apologise where appropriate, make a repair plan and ask God for help with the next step."
  },
  {
    title: "David and Goliath: facing what feels bigger", topic: "Courage",
    passage: "1 Samuel 17",
    story: "David faces Goliath when others are intimidated. He remembers God’s past help and steps forward with courage rather than copying someone else’s armour.",
    meaning: "The story is not a promise that every challenge will end exactly as we hope. It points to courage rooted in trust rather than appearances or comparison.",
    life: "You need to have a difficult conversation, start something unfamiliar or stand for what is right when others stay silent.",
    questions: ["What ‘giant’ are you facing?", "What past experiences remind you of God’s help?", "What is a courageous but wise first step?"],
    practice: "Break the challenge into one next action. Prepare carefully, ask for support and act with integrity."
  },
  {
    title: "Martha and Mary: busy versus present", topic: "Priorities",
    passage: "Luke 10:38–42",
    story: "Martha is busy preparing while Mary sits and listens to Jesus. Martha becomes frustrated, and Jesus gently redirects her attention to what matters most.",
    meaning: "Service is valuable, but constant activity can crowd out presence. Jesus invites us to notice when worry and busyness take over.",
    life: "You juggle work, chores, messages and plans, but feel disconnected from God and the people closest to you.",
    questions: ["What makes you feel you must do everything immediately?", "How can you distinguish responsibility from unnecessary pressure?", "What distraction-free moment could you protect?"],
    practice: "Set aside ten minutes with no phone or chores. Read a passage, listen to each other and be present."
  },
  {
    title: "Zacchaeus: change that can be seen", topic: "Integrity and change",
    passage: "Luke 19:1–10",
    story: "Zacchaeus, a wealthy tax collector, climbs a tree to see Jesus. Jesus chooses to visit him. Zacchaeus responds by giving to the poor and repaying those he has cheated.",
    meaning: "Encountering Jesus leads Zacchaeus toward concrete change. Repentance is more than words; it includes repairing harm and changing how we live.",
    life: "You recognise a selfish pattern, dishonest choice or habit that has affected another person.",
    questions: ["What practical change shows someone is serious about doing better?", "Is there something you need to return, correct or make right?", "How can you encourage change without shaming each other?"],
    practice: "Choose one concrete act of integrity: correct an error, repay what is owed, tell the truth or change a harmful habit."
  },
  {
    title: "The wise and foolish builders: foundations", topic: "Building a strong life",
    passage: "Matthew 7:24–27",
    story: "Jesus compares people who hear His words and act on them to a wise builder who builds on rock. A house built on sand cannot withstand the same storm.",
    meaning: "Hearing Scripture matters, but Jesus emphasises putting it into practice. A strong foundation is built through repeated choices before difficult seasons arrive.",
    life: "A relationship faces pressure, a stressful period exposes poor habits, or good intentions are not turning into action.",
    questions: ["What teaching of Jesus do you understand but find hard to practise?", "Which small habit could strengthen your foundation?", "How can you hold each other accountable with kindness?"],
    practice: "Choose one teaching from this study and agree on a specific action you will practise this week."
  },
  {
    title: "Esther: courage at the right moment", topic: "Purpose and courage",
    passage: "Esther 4–5",
    story: "Esther faces a dangerous decision: remain silent or approach the king to speak for her people. Mordecai challenges her to consider the responsibility of her position.",
    meaning: "Courage can mean using the influence or opportunity we have to protect others. Wisdom includes preparation, timing and seeking support.",
    life: "You witness unfair treatment or have an opportunity to speak up for someone who has less power.",
    questions: ["Where do you have influence, even if it seems small?", "What risks should be considered before speaking up?", "Who can help you act wisely and safely?"],
    practice: "Identify one situation where you can support someone. Decide on a safe, thoughtful action and who can advise you."
  },
  {
    title: "The early church: sharing life", topic: "Community and generosity",
    passage: "Acts 2:42–47",
    story: "The first believers devote themselves to teaching, fellowship, shared meals and prayer. They care for one another and share what they have.",
    meaning: "Christian growth is not meant to be isolated. Community is formed through shared learning, honest fellowship, generosity and prayer.",
    life: "You feel disconnected, only talk about practical tasks, or find it hard to ask others for help.",
    questions: ["Which part of the early church’s rhythm would strengthen your life now?", "What makes it hard to be honest with other believers?", "How could you contribute to a supportive community?"],
    practice: "Plan one intentional moment of fellowship this week: share a meal, pray with someone or encourage a person who may feel alone."
  }
];

const marked = (text: string) =>
  text.split(/(==[\s\S]+?==)/g).map((part, i) =>
    part.startsWith("==") && part.endsWith("==")
      ? <mark key={i}>{part.slice(2, -2)}</mark>
      : part
  );

function App() {
  const [name, setName] = useState(localStorage.getItem("cth-name") || "");
  const [nameInput, setNameInput] = useState("");
  const [tab, setTab] = useState("Today");
  const [history, setHistory] = useState<string[]>([]);
  const [data, setData] = useState<Data>(blank);
  const [loaded, setLoaded] = useState(false);
  const [coupleId, setCoupleId] = useState(localStorage.getItem("cth-couple-id") || "");
  const [invite, setInvite] = useState(localStorage.getItem("cth-invite") || "");
  const [joinCode, setJoinCode] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [study, setStudy] = useState(0);
  const [noteId, setNoteId] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [prayer, setPrayer] = useState("");
  const [editor, setEditor] = useState<HTMLTextAreaElement | null>(null);
  const [ready, setReady] = useState(false);
  const [noteTouched, setNoteTouched] = useState(false);
  const saveTimer = useRef<number | null>(null);

  const morning = mornings[day % mornings.length];
  const evening = evenings[day % evenings.length];

  const greeting = useMemo(() =>
    new Date().getHours() < 12 ? "Good morning" :
    new Date().getHours() < 18 ? "Good afternoon" : "Good evening", []);

  function navigate(next: string) {
    if (next === tab) return;
    setHistory(h => [...h, tab]);
    setTab(next);
  }

  function goBack() {
    setHistory(h => {
      if (!h.length) {
        setTab("Today");
        return [];
      }
      setTab(h[h.length - 1]);
      return h.slice(0, -1);
    });
  }

  useEffect(() => {
    if (!name) return;
    let live = true;

    (async () => {
      if (db) {
        const { data: session } = await db.auth.getSession();
        if (!session.session) {
          const { error } = await db.auth.signInAnonymously();
          if (error) setStatus("Enable Anonymous sign-ins in Supabase Authentication settings.");
        }
      }
      if (live) setReady(true);
    })();

    return () => { live = false; };
  }, [name]);

  useEffect(() => {
    if (!name || !ready) return;
    let live = true;

    (async () => {
      let localData: Data = blank;

      try {
        const saved = localStorage.getItem("cth-local");
        if (saved) localData = { ...blank, ...JSON.parse(saved) };
      } catch {
        // Ignore invalid local data.
      }

      if (live) setData(localData);

      if (db && coupleId) {
        const { data: row, error } = await db
          .from("shared_state")
          .select("data")
          .eq("couple_id", coupleId)
          .maybeSingle();

        if (error) {
          setStatus("Could not load shared data. Your local data is still available.");
        } else if (row?.data && live) {
          const remote = { ...blank, ...row.data } as Data;

          setData({
            ...remote,
            notes: [
              ...localData.notes.filter(n => !n.shared),
              ...remote.notes.map(n => ({ ...n, shared: true }))
            ]
          });
        }
      }

      if (live) setLoaded(true);
    })();

    return () => { live = false; };
  }, [name, ready, coupleId]);

  useEffect(() => {
    if (!loaded || !name) return;

    try {
      localStorage.setItem("cth-local", JSON.stringify(data));
    } catch {
      setStatus("Could not save locally. Your device storage may be full.");
    }

    const timer = window.setTimeout(async () => {
      if (db && coupleId) {
        const sharedData = {
          ...data,
          notes: data.notes.filter(n => n.shared)
        };

        const { error } = await db.from("shared_state").upsert(
          {
            couple_id: coupleId,
            data: sharedData,
            updated_at: new Date().toISOString()
          },
          { onConflict: "couple_id" }
        );

        if (error) setStatus("Sync failed. Your local changes are still saved.");
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [data, loaded, name, coupleId]);

  useEffect(() => {
    if (!db || !coupleId || !loaded) return;

    const channel = db.channel("couple-" + coupleId)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "shared_state",
        filter: "couple_id=eq." + coupleId
      }, payload => {
        const incoming = (payload.new as { data?: Data })?.data;

        if (incoming) {
          setData(current => ({
            ...current,
            ...incoming,
            notes: [
              ...current.notes.filter(n => !n.shared),
              ...((incoming.notes || []).map(n => ({ ...n, shared: true })))
            ]
          }));
        }
      }).subscribe();

    return () => { void db.removeChannel(channel); };
  }, [coupleId, loaded]);

  async function ensureSession() {
    if (!db) throw new Error("Supabase URL or anon key is missing in GitHub deployment secrets.");

    const { data: session } = await db.auth.getSession();

    if (!session.session) {
      const { error } = await db.auth.signInAnonymously();
      if (error) throw error;
    }
  }

  async function createPair() {
    if (!db) {
      setStatus("Supabase is not configured in this deployment.");
      return;
    }

    setBusy(true);

    try {
      await ensureSession();

      const { data: result, error } = await db.rpc("create_couple", {
        p_name: name
      });

      if (error) throw error;

      const row = Array.isArray(result) ? result[0] : result;

      localStorage.setItem("cth-couple-id", row.couple_id);
      localStorage.setItem("cth-invite", row.invite_code);

      setCoupleId(row.couple_id);
      setInvite(row.invite_code);
      setLoaded(false);
      setStatus("Shared space created. Your private journal entries remain private.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Could not create shared space.");
    } finally {
      setBusy(false);
    }
  }

  async function joinPair() {
    if (!db) {
      setStatus("Supabase is not configured in this deployment.");
      return;
    }

    setBusy(true);

    try {
      await ensureSession();

      const { data: result, error } = await db.rpc("join_couple", {
        p_code: joinCode.trim().toUpperCase(),
        p_name: name
      });

      if (error) throw error;

      const row = Array.isArray(result) ? result[0] : result;

      localStorage.setItem("cth-couple-id", row.couple_id);
      localStorage.setItem("cth-invite", row.invite_code);

      setCoupleId(row.couple_id);
      setInvite(row.invite_code);
      setLoaded(false);
      setStatus("Connected. Your private journal entries remain private.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Could not join with that code.");
    } finally {
      setBusy(false);
    }
  }

  function enter() {
    const clean = nameInput.trim();
    if (!clean) return;

    localStorage.setItem("cth-name", clean);
    setName(clean);
    setReady(false);
    setLoaded(false);
  }

  function newNote() {
    setNoteId("");
    setNoteTitle("");
    setNoteBody("");
    setNoteTouched(false);
  }

  function openNote(note: Note) {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    setNoteId(note.id);
    setNoteTitle(note.title);
    setNoteBody(note.body);
    setNoteTouched(false);
  }

  function saveNote() {
    if (!noteTitle.trim() && !noteBody.trim()) return;

    const existing = data.notes.find(n => n.id === noteId);

    const note: Note = {
      id: noteId || uid(),
      title: noteTitle.trim() || "Untitled reflection",
      body: noteBody,
      updatedAt: new Date().toISOString(),
      shared: existing?.shared ?? false
    };

    setData(d => ({
      ...d,
      notes: [note, ...d.notes.filter(n => n.id !== note.id)]
    }));

    setNoteId(note.id);
    setNoteTitle(note.title);
    setNoteTouched(false);
    setStatus("Journal entry saved on this device.");
  }

  function toggleShare() {
    if (!noteId) {
      saveNote();
      setStatus("Save your entry first, then you can share it.");
      return;
    }

    if (!coupleId) {
      setStatus("Connect with your partner in Together before sharing entries.");
      return;
    }

    setData(d => ({
      ...d,
      notes: d.notes.map(n =>
        n.id === noteId ? { ...n, shared: !n.shared } : n
      )
    }));

    const current = data.notes.find(n => n.id === noteId);
    setStatus(current?.shared
      ? "This entry is now private."
      : "This entry will be shared with your partner.");
  }

  function highlight() {
    if (!editor) return;

    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    if (start === end) {
      setStatus("Select text in your entry first, then tap Highlight selection.");
      return;
    }

    setNoteBody(v =>
      v.slice(0, start) + "==" + v.slice(start, end) + "==" + v.slice(end)
    );
    setNoteTouched(true);
  }

  function verseNote(ref: string, text: string) {
    navigate("Journal");
    setNoteId("");
    setNoteTitle(ref);
    setNoteBody("Scripture: " + ref + "\n\n==" + text + "==\n\nWhat this means to me:\n");
    setNoteTouched(true);
  }

  function addPrayer() {
    if (!prayer.trim()) return;

    setData(d => ({
      ...d,
      prayers: [prayer.trim(), ...d.prayers]
    }));

    setPrayer("");
  }

  // Automatically save the current journal draft while typing.
  useEffect(() => {
    if (!loaded || tab !== "Journal" || !noteTouched) return;
    if (!noteTitle.trim() && !noteBody.trim()) return;

    const timer = window.setTimeout(() => {
      const existing = data.notes.find(n => n.id === noteId);

      const note: Note = {
        id: noteId || uid(),
        title: noteTitle.trim() || "Untitled reflection",
        body: noteBody,
        updatedAt: new Date().toISOString(),
        shared: existing?.shared ?? false
      };

      setData(d => ({
        ...d,
        notes: [note, ...d.notes.filter(n => n.id !== note.id)]
      }));

      setNoteId(note.id);
      setNoteTouched(false);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [noteTitle, noteBody, noteTouched, tab, loaded]);

  if (!name) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <div className="brand-mark"><Heart size={22} /></div>
          <p className="eyebrow">A SHARED DAILY RHYTHM</p>
          <h1>Closer to Him</h1>
          <p className="muted center">
            Grow in faith, love and understanding — one day at a time.
          </p>
          <label>Your name
            <input
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && enter()}
              placeholder="Enter your name"
            />
          </label>
          <button className="primary full" onClick={enter}>
            Enter the app <ChevronRight size={17} />
          </button>
          <p className="tiny muted">Your name is saved on this device.</p>
        </div>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Heart size={19} /></div>
          <div><strong>Closer to Him</strong><small>Faith, together</small></div>
        </div>

        <nav>
          {["Today", "Bible study", "Journal", "Prayer list", "Together"].map(item => (
            <button
              key={item}
              className={tab === item ? "nav-active" : ""}
              onClick={() => navigate(item)}
            >
              {item === "Today" ? <Sun /> :
                item === "Bible study" ? <BookOpen /> :
                item === "Journal" ? <PenLine /> :
                item === "Prayer list" ? <Heart /> : <Users />}
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="avatar">{name[0]?.toUpperCase()}</span>
          <div className="user-email">{name}<small>Name saved</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            {tab !== "Today" && (
              <button className="back-button" onClick={goBack}>
                <ArrowLeft size={16} /> Back
              </button>
            )}
            <div>
              <p className="eyebrow">YOUR DAILY WALK</p>
              <h2>{greeting}, {name}.</h2>
            </div>
          </div>

          <div className="date-label">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric"
            })}
          </div>
        </header>

        {status && (
          <div className="status-message">
            {status}
            <button onClick={() => setStatus("")}>×</button>
          </div>
        )}

        {tab === "Today" && (
          <div className="content-grid">
            <section className="welcome-card">
              <div>
                <p className="eyebrow light">TODAY'S INVITATION</p>
                <h1>Make room for<br />what matters.</h1>
                <p>A little Scripture. An honest prayer. A moment to listen to each other.</p>
              </div>
              <div className="welcome-art">✦ ✧ ☼</div>
            </section>

            <section className="progress-card">
              <div className="section-heading">
                <div><p className="eyebrow">DAILY RHYTHM</p><h3>Your progress</h3></div>
                <strong>{Number(data.morningDone) + Number(data.eveningDone)}/2</strong>
              </div>
              <div className="progress-track">
                <div style={{
                  width: (Number(data.morningDone) + Number(data.eveningDone)) * 50 + "%"
                }} />
              </div>
              <p className="muted small">Small, consistent moments build a lasting rhythm.</p>
            </section>

            {[
              { v: morning, done: data.morningDone, field: "morningDone" as const, label: "MORNING", icon: <Sun size={14} /> },
              { v: evening, done: data.eveningDone, field: "eveningDone" as const, label: "EVENING", icon: <Moon size={14} /> }
            ].map((item, i) => (
              <section className={"reading-card " + (i ? "evening" : "")} key={item.label}>
                <div className="card-top">
                  <span className="pill">{item.icon} {item.label}</span>
                  <span className="muted small">{i ? "End in peace" : "Start with God"}</span>
                </div>
                <h3>{item.v[0]}</h3>
                <blockquote>“{item.v[1]}”</blockquote>
                <p className="reflection"><b>Reflect</b><br />{item.v[2]}</p>
                <p className="prayer"><b>Prayer</b><br />{item.v[3]}</p>
                <button className="text-button" onClick={() => verseNote(item.v[0], item.v[1])}>
                  <PenLine size={14} /> Reflect in journal
                </button>
                <button
                  className={item.done ? "secondary done" : "primary"}
                  onClick={() => setData(d => ({ ...d, [item.field]: !item.done }))}
                >
                  {item.done ? <><Check size={16} /> Complete</> : "Mark complete"}
                </button>
              </section>
            ))}

            <section className="routine-card">
              <p className="eyebrow">A SIMPLE DAILY ROUTINE</p>
              <h3>Reconnect before you rest.</h3>
              <ol>
                <li><b>Look back</b><span>What stood out from today’s verse?</span></li>
                <li><b>Read together</b><span>Read a passage slowly and share what you notice.</span></li>
                <li><b>Study</b><span>Choose a story and connect it to real life.</span></li>
                <li><b>Pray</b><span>Share one gratitude and one challenge.</span></li>
              </ol>
              <button className="text-button" onClick={() => navigate("Bible study")}>
                Choose a Bible study <ChevronRight size={16} />
              </button>
            </section>
          </div>
        )}

        {tab === "Bible study" && (
          <section className="page-section">
            <p className="eyebrow">SCRIPTURE FOR REAL LIFE</p>
            <h2>Stories that shape how we live.</h2>
            <p className="muted">
              Read the passage first, then explore the story, meaning and everyday application together.
            </p>

            <div className="lesson-layout">
              <div className="lesson-list">
                {studies.map((s, i) => (
                  <button
                    key={s.title}
                    className={study === i ? "lesson-selected" : ""}
                    onClick={() => setStudy(i)}
                  >
                    <small>{s.topic}</small>
                    <b>{s.title}</b>
                    <span>{s.passage}</span>
                  </button>
                ))}
              </div>

              <article className="lesson-detail">
                <span className="pill"><BookOpen size={14} /> {studies[study].topic}</span>
                <h2>{studies[study].title}</h2>
                <h4>Read: {studies[study].passage}</h4>
                <div className="study-part"><b>The story</b><p>{studies[study].story}</p></div>
                <div className="study-part"><b>What Scripture teaches</b><p>{studies[study].meaning}</p></div>
                <div className="study-part life">
                  <b>When this happens in everyday life…</b>
                  <p>{studies[study].life}</p>
                </div>
                <div className="prompt-box">
                  <b>Talk about it together</b>
                  <ol>{studies[study].questions.map(q => <li key={q}>{q}</li>)}</ol>
                </div>
                <div className="prompt-box practice">
                  <b>Put it into practice</b>
                  <p>{studies[study].practice}</p>
                </div>
                <button
                  className="secondary"
                  onClick={() => verseNote(studies[study].passage, studies[study].meaning)}
                >
                  <PenLine size={15} /> Save reflection in journal
                </button>
                <p className="tiny muted">
                  Read the full Bible passage in your preferred translation. These study notes are not a substitute for reading Scripture in context.
                </p>
              </article>
            </div>
          </section>
        )}

        {tab === "Journal" && (
          <section className="page-section journal-page">
            <p className="eyebrow">YOUR REFLECTIONS</p>
            <h2>Journal.</h2>
            <p className="muted">
              Entries save automatically on this device. They are private unless you choose to share them.
            </p>

            <div className="journal-layout">
              <aside className="note-list">
                <button className="primary full" onClick={newNote}>
                  <Plus size={16} /> New entry
                </button>

                {data.notes.length === 0 ? (
                  <p className="empty">No saved entries yet.</p>
                ) : data.notes.map(n => (
                  <div
                    className={"note-list-item " + (noteId === n.id ? "selected" : "")}
                    key={n.id}
                  >
                    <button onClick={() => openNote(n)}>
                      <b>{n.title}</b>
                      <small>{new Date(n.updatedAt).toLocaleDateString()}</small>
                      <span>{n.body.replace(/==/g, "").slice(0, 75)}</span>
                      <small>{n.shared ? "Shared with partner" : "Private"}</small>
                    </button>

                    <button
                      className="delete-note"
                      title="Delete note"
                      onClick={() => {
                        setData(d => ({
                          ...d,
                          notes: d.notes.filter(x => x.id !== n.id)
                        }));
                        if (noteId === n.id) newNote();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </aside>

              <div className="note-editor">
                <div className="toolbar">
                  <span><PenLine size={16} /> {noteId ? "Edit entry" : "New entry"}</span>
                  <button className="text-button highlight-action" onClick={highlight}>
                    <Highlighter size={14} /> Highlight selected text
                  </button>
                </div>

                <input
                  className="note-title-input"
                  value={noteTitle}
                  onChange={e => {
                    setNoteTitle(e.target.value);
                    setNoteTouched(true);
                  }}
                  placeholder="Entry title"
                />

                <textarea
                  ref={setEditor}
                  className="journal-editor"
                  value={noteBody}
                  onChange={e => {
                    setNoteBody(e.target.value);
                    setNoteTouched(true);
                  }}
                  placeholder={"Write your thoughts, prayers or questions…\n\nSelect a sentence, then tap Highlight selected text."}
                />

                <div className="highlight-preview">
                  <small>HIGHLIGHT PREVIEW</small>
                  <p>{noteBody ? marked(noteBody) : "Highlighted selections will appear here."}</p>
                </div>

                <div className="editor-actions">
                  <button className="primary" onClick={saveNote}>
                    <Save size={15} /> Save entry
                  </button>

                  {noteId && (
                    <button className="secondary" onClick={toggleShare}>
                      <Users size={15} />
                      {data.notes.find(n => n.id === noteId)?.shared
                        ? "Make private"
                        : "Share with partner"}
                    </button>
                  )}

                  {noteId && (
                    <button className="secondary" onClick={newNote}>New entry</button>
                  )}
                </div>

                <p className="tiny muted">
                  {data.notes.find(n => n.id === noteId)?.shared
                    ? "This entry is shared with your partner."
                    : "This entry is private and stored on this device."}
                </p>
              </div>
            </div>
          </section>
        )}

        {tab === "Prayer list" && (
          <section className="page-section">
            <p className="eyebrow">BRING IT TO GOD</p>
            <h2>Your prayer list.</h2>
            <p className="muted">Your prayer list is saved locally and shared when you connect.</p>

            <div className="add-row">
              <input
                value={prayer}
                onChange={e => setPrayer(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addPrayer()}
                placeholder="Add a prayer or person…"
              />
              <button className="primary" onClick={addPrayer}>
                <Plus size={16} /> Add
              </button>
            </div>

            <div className="prayer-list">
              {data.prayers.length === 0 ? (
                <p className="empty">Your list is empty. Add something you would like to pray about.</p>
              ) : data.prayers.map((p, i) => (
                <div className="prayer-item" key={i}>
                  <Heart size={17} />
                  <span>{p}</span>
                  <button
                    className="text-button"
                    onClick={() => setData(d => ({
                      ...d,
                      prayers: d.prayers.filter((_, j) => i !== j)
                    }))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "Together" && (
          <section className="page-section">
            <p className="eyebrow">WALKING SIDE BY SIDE</p>
            <h2>Your shared space.</h2>
            <p className="muted">
              Connect two devices with a pairing code. Daily progress, prayers and selected journal entries will sync.
            </p>

            <div className="together-card">
              <Users size={25} />

              {coupleId ? (
                <>
                  <h3>You are connected</h3>
                  <p>Share this code with your partner if they have not joined yet.</p>
                  <div className="invite-code">{invite || "CONNECTED"}</div>
                  <button
                    className="secondary"
                    onClick={() => {
                      void navigator.clipboard?.writeText(invite);
                      setStatus("Pairing code copied.");
                    }}
                  >
                    <Copy size={15} /> Copy pairing code
                  </button>
                </>
              ) : (
                <>
                  <h3>Create a shared space</h3>
                  <p>Create a code on one device and enter it on your partner’s device.</p>

                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => void createPair()}
                  >
                    <Link2 size={15} /> {busy ? "Please wait…" : "Create pairing code"}
                  </button>

                  <div className="join-divider">OR JOIN WITH A CODE</div>

                  <label>Partner’s pairing code
                    <input
                      value={joinCode}
                      onChange={e => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="Enter the 8-character code"
                    />
                  </label>

                  <button
                    className="secondary"
                    disabled={busy || !joinCode.trim()}
                    onClick={() => void joinPair()}
                  >
                    <Users size={15} /> Join shared space
                  </button>
                </>
              )}
            </div>

            <p className="tiny muted">
              Pairing requires the Supabase SQL setup and Anonymous sign-ins to be enabled.
            </p>
          </section>
        )}

        <footer>
          “Let all that you do be done in love.” <b>1 Corinthians 16:14</b>
        </footer>
      </main>
    </div>
  );
}

export default App;
