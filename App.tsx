
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  Heart,
  Moon,
  PenLine,
  Plus,
  Sun,
  Users,
  LogOut,
  Highlighter
} from "lucide-react";

type Lesson = {
  title: string;
  topic: string;
  passage: string;
  summary: string;
  question: string;
  practice: string;
};

const lessons: Lesson[] = [
  {
    title: "When anxiety feels loud",
    topic: "Peace in uncertainty",
    passage: "Philippians 4:6–7",
    summary: "Paul invites us to bring every concern to God through honest prayer. Biblical peace does not mean every problem disappears; it means we are not carrying it alone.",
    question: "What has been taking up the most space in your thoughts lately?",
    practice: "Name one worry each. Turn it into a specific prayer, then choose one practical step you can take."
  },
  {
    title: "Choosing patience in conflict",
    topic: "Love in action",
    passage: "James 1:19–20; Ephesians 4:2",
    summary: "Listening carefully and slowing down our reactions makes room for understanding. Patience is an active expression of love, especially when conversations are difficult.",
    question: "When do you find it hardest to listen before responding?",
    practice: "In your next disagreement, pause, repeat what you heard, and ask whether you understood correctly."
  },
  {
    title: "Faithfulness in ordinary days",
    topic: "Everyday discipleship",
    passage: "Colossians 3:17, 23",
    summary: "Following Jesus is not limited to church or quiet time. Ordinary work, responsibilities, and small acts of care can all be offered to God.",
    question: "Which ordinary part of your week could you approach with a renewed purpose?",
    practice: "Choose one routine task today and do it attentively as an act of gratitude to God."
  },
  {
    title: "Forgiveness and fresh starts",
    topic: "Grace and relationships",
    passage: "Colossians 3:12–13",
    summary: "The Bible calls us to extend the patience and forgiveness we have received. Forgiveness is not pretending harm did not happen or removing wise boundaries.",
    question: "Is there a hurt you need to talk through honestly and gently?",
    practice: "If it is safe and appropriate, begin a calm conversation about what happened and what repair could look like."
  },
  {
    title: "Putting God first",
    topic: "Faith and priorities",
    passage: "Matthew 6:33",
    summary: "Jesus teaches us to put God's kingdom first. This means allowing our faith to shape our decisions, priorities, relationships, and everyday habits.",
    question: "What currently takes up most of your time and attention?",
    practice: "Set aside ten quiet minutes tomorrow to pray and read Scripture before getting distracted by the day."
  },
  {
    title: "Loving each other well",
    topic: "Relationships",
    passage: "1 Corinthians 13:4–7",
    summary: "Biblical love is more than a feeling. It is patient, kind, humble, forgiving, and committed to doing what is right.",
    question: "What is one way you can make your partner feel loved and understood today?",
    practice: "Do one thoughtful thing for each other without expecting anything in return."
  }
];

const morningVerse = {
  ref: "Lamentations 3:22–23",
  text: "Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.",
  prayer: "Father, thank You for new mercy today. Help us notice Your faithfulness, trust You with what is ahead, and reflect Your love in our choices. Amen."
};

const eveningVerse = {
  ref: "Psalm 4:8",
  text: "In peace I will lie down and sleep, for you alone, Lord, make me dwell in safety.",
  prayer: "Lord, thank You for carrying us through today. Quiet our minds, forgive where we fell short, and help us rest in Your care. Amen."
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function userKey(name: string) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function App() {
  const [userName, setUserName] = useState(
    () => localStorage.getItem("cth-user-name") || ""
  );
  const [nameInput, setNameInput] = useState("");

  const [tab, setTab] = useState("Today");
  const [morningDone, setMorningDone] = useState(false);
  const [eveningDone, setEveningDone] = useState(false);
  const [morningNote, setMorningNote] = useState("");
  const [eveningNote, setEveningNote] = useState("");
  const [journal, setJournal] = useState("");
  const [journalSaved, setJournalSaved] = useState("Saved on this device");
  const [selectedLesson, setSelectedLesson] = useState(0);
  const [prayers, setPrayers] = useState<string[]>([]);
  const [newPrayer, setNewPrayer] = useState("");
  const [highlight, setHighlight] = useState("#fff0a8");
  const [loadedName, setLoadedName] = useState("");

  const [partnerCode, setPartnerCode] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  useEffect(() => {
    if (!userName) {
      setLoadedName("");
      return;
    }

    const key = `cth-${userKey(userName)}-${todayKey()}`;
    const saved = localStorage.getItem(key);

    setMorningDone(false);
    setEveningDone(false);
    setMorningNote("");
    setEveningNote("");
    setJournal("");
    setPrayers([]);

    if (saved) {
      try {
        const d = JSON.parse(saved);
        setMorningDone(!!d.morningDone);
        setEveningDone(!!d.eveningDone);
        setMorningNote(d.morningNote || "");
        setEveningNote(d.eveningNote || "");
        setJournal(d.journal || "");
        setPrayers(d.prayers || []);
      } catch {
        // Ignore invalid saved data.
      }
    }

    setLoadedName(userName);
  }, [userName]);

  useEffect(() => {
    if (!userName || loadedName !== userName) return;

    const key = `cth-${userKey(userName)}-${todayKey()}`;

    localStorage.setItem(
      key,
      JSON.stringify({
        morningDone,
        eveningDone,
        morningNote,
        eveningNote,
        journal,
        prayers
      })
    );

    setJournalSaved("Saved on this device");
  }, [
    userName,
    loadedName,
    morningDone,
    eveningDone,
    morningNote,
    eveningNote,
    journal,
    prayers
  ]);

  const completed = Number(morningDone) + Number(eveningDone);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  function enterApp() {
    const cleanName = nameInput.trim();
    if (!cleanName) return;

    localStorage.setItem("cth-user-name", cleanName);
    setUserName(cleanName);
    setTab("Today");
  }

  function signOut() {
    localStorage.removeItem("cth-user-name");
    setUserName("");
    setNameInput("");
    setLoadedName("");
  }

  function addPrayer() {
    if (!newPrayer.trim()) return;
    setPrayers(current => [...current, newPrayer.trim()]);
    setNewPrayer("");
  }

  if (!userName) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <div className="brand-mark">
            <Heart size={22} />
          </div>

          <p className="eyebrow">A SHARED DAILY RHYTHM</p>
          <h1>Closer to Him</h1>

          <p className="muted center">
            Grow in faith, love, and understanding — one day at a time.
          </p>

          <label>
            What should we call you?
            <input
              type="text"
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && enterApp()}
              placeholder="Enter your name"
            />
          </label>

          <button className="primary full" onClick={enterApp}>
            Enter the app <ChevronRight size={17} />
          </button>

          <p className="tiny muted">
            No account. No password. Just you and your walk with God.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Heart size={19} />
          </div>
          <div>
            <strong>Closer to Him</strong>
            <small>Faith, together</small>
          </div>
        </div>

        <nav>
          {["Today", "Bible study", "Journal", "Prayer list", "Together"].map(item => (
            <button
              key={item}
              className={tab === item ? "nav-active" : ""}
              onClick={() => setTab(item)}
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
          <span className="avatar">{userName[0]?.toUpperCase()}</span>
          <div className="user-email">{userName}</div>
          <button
            className="icon-button"
            title="Change name"
            onClick={signOut}
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR DAILY WALK</p>
            <h2>{greeting}, {userName}.</h2>
          </div>
          <div className="date-label">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric"
            })}
          </div>
        </header>

        {tab === "Today" && (
          <div className="content-grid">
            <section className="welcome-card">
              <div>
                <p className="eyebrow light">TODAY'S INVITATION</p>
                <h1>Make room for<br />what matters.</h1>
                <p>
                  A little Scripture. An honest prayer.
                  A moment to listen to each other.
                </p>
              </div>
              <div className="welcome-art">
                <span>✦</span><span>✧</span><span>☼</span>
              </div>
            </section>

            <section className="progress-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">DAILY RHYTHM</p>
                  <h3>Your progress</h3>
                </div>
                <strong>{completed}/2</strong>
              </div>

              <div className="progress-track">
                <div style={{ width: `${completed * 50}%` }} />
              </div>

              <p className="muted small">
                {completed === 2
                  ? "Both moments complete. Keep growing together."
                  : "Small, consistent moments build a lasting rhythm."}
              </p>
            </section>

            <section className="reading-card">
              <div className="card-top">
                <span className="pill"><Sun size={14} /> MORNING</span>
                <span className="muted small">Start your day with God</span>
              </div>

              <h3>{morningVerse.ref}</h3>
              <blockquote>“{morningVerse.text}”</blockquote>

              <p className="prayer">
                <b>Short prayer</b><br />
                {morningVerse.prayer}
              </p>

              <label>
                What stands out to you?
                <textarea
                  value={morningNote}
                  onChange={e => setMorningNote(e.target.value)}
                  placeholder="Write a thought or intention..."
                />
              </label>

              <button
                className={morningDone ? "secondary done" : "primary"}
                onClick={() => setMorningDone(!morningDone)}
              >
                {morningDone
                  ? <><Check size={16} /> Morning complete</>
                  : "Mark morning complete"}
              </button>
            </section>

            <section className="reading-card evening">
              <div className="card-top">
                <span className="pill night"><Moon size={14} /> EVENING</span>
                <span className="muted small">End your day in peace</span>
              </div>

              <h3>{eveningVerse.ref}</h3>
              <blockquote>“{eveningVerse.text}”</blockquote>

              <p className="prayer">
                <b>Short prayer</b><br />
                {eveningVerse.prayer}
              </p>

              <label>
                What are you thankful for tonight?
                <textarea
                  value={eveningNote}
                  onChange={e => setEveningNote(e.target.value)}
                  placeholder="Reflect on your day..."
                />
              </label>

              <button
                className={eveningDone ? "secondary done" : "primary"}
                onClick={() => setEveningDone(!eveningDone)}
              >
                {eveningDone
                  ? <><Check size={16} /> Evening complete</>
                  : "Mark evening complete"}
              </button>
            </section>

            <section className="routine-card">
              <p className="eyebrow">A SIMPLE EVENING ROUTINE</p>
              <h3>Reconnect before you rest.</h3>

              <ol>
                <li>
                  <b>Look back</b>
                  <span>Talk about the morning verse. What did it mean in your day?</span>
                </li>
                <li>
                  <b>Read together</b>
                  <span>Read the evening verse slowly and share what you notice.</span>
                </li>
                <li>
                  <b>Study</b>
                  <span>Choose a short Bible study and discuss the question.</span>
                </li>
                <li>
                  <b>Pray</b>
                  <span>Share one gratitude, one challenge, and pray for each other.</span>
                </li>
              </ol>

              <button className="text-button" onClick={() => setTab("Bible study")}>
                Choose tonight's study <ChevronRight size={16} />
              </button>
            </section>
          </div>
        )}

        {tab === "Bible study" && (
          <section className="page-section">
            <p className="eyebrow">GROW IN THE WORD</p>
            <h2>Bible studies for real life.</h2>
            <p className="muted">
              Short, practical conversations rooted in Scripture.
            </p>

            <div className="lesson-layout">
              <div className="lesson-list">
                {lessons.map((lesson, i) => (
                  <button
                    key={lesson.title}
                    className={selectedLesson === i ? "lesson-selected" : ""}
                    onClick={() => setSelectedLesson(i)}
                  >
                    <small>{lesson.topic}</small>
                    <b>{lesson.title}</b>
                    <span>{lesson.passage}</span>
                  </button>
                ))}
              </div>

              <article className="lesson-detail">
                <span className="pill">
                  <BookOpen size={14} /> {lessons[selectedLesson].topic}
                </span>
                <h2>{lessons[selectedLesson].title}</h2>
                <h4>{lessons[selectedLesson].passage}</h4>
                <p>{lessons[selectedLesson].summary}</p>

                <div className="prompt-box">
                  <b>Talk about it</b>
                  <p>{lessons[selectedLesson].question}</p>
                </div>

                <div className="prompt-box practice">
                  <b>Put it into practice</b>
                  <p>{lessons[selectedLesson].practice}</p>
                </div>

                <p className="tiny muted">
                  Read the full passage in your preferred Bible translation together.
                </p>
              </article>
            </div>
          </section>
        )}

        {tab === "Journal" && (
          <section className="page-section journal-page">
            <p className="eyebrow">YOUR PRIVATE SPACE</p>
            <h2>Notes & reflections.</h2>
            <p className="muted">
              Capture prayers, questions, and what you are learning.
            </p>

            <div className="toolbar">
              <span><PenLine size={16} /> Write</span>
              <span className="muted small">Highlight colour</span>
              {["#fff0a8", "#ccebdc", "#dce8ff", "#f8d8dc"].map(c => (
                <button
                  key={c}
                  className="swatch"
                  style={{ background: c }}
                  onClick={() => setHighlight(c)}
                  aria-label="Select highlight colour"
                />
              ))}
            </div>

            <textarea
              className="journal-editor"
              style={{ backgroundImage: `linear-gradient(${highlight}55, ${highlight}55)` }}
              value={journal}
              onChange={e => {
                setJournal(e.target.value);
                setJournalSaved("Saving…");
              }}
              placeholder={"Start writing here...\n\nWhat did God show you today? What are you praying about? What do you want to remember?"}
            />

            <p className="tiny muted">
              {journalSaved} · Your notes are stored in this browser.
            </p>
          </section>
        )}

        {tab === "Prayer list" && (
          <section className="page-section">
            <p className="eyebrow">BRING IT TO GOD</p>
            <h2>Your prayer list.</h2>
            <p className="muted">
              Keep the people and situations you are praying for in view.
            </p>

            <div className="add-row">
              <input
                value={newPrayer}
                onChange={e => setNewPrayer(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addPrayer()}
                placeholder="Add a prayer or person..."
              />
              <button className="primary" onClick={addPrayer}>
                <Plus size={16} /> Add
              </button>
            </div>

            <div className="prayer-list">
              {prayers.length === 0
                ? <p className="empty">Your list is empty. Add something you would like to pray about.</p>
                : prayers.map((p, i) => (
                    <div className="prayer-item" key={`${p}-${i}`}>
                      <Heart size={17} />
                      <span>{p}</span>
                      <button
                        className="text-button"
                        onClick={() => setPrayers(current => current.filter((_, j) => i !== j))}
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
            <h2>Make it a shared rhythm.</h2>
            <p className="muted">
              A place to encourage each other and grow in faith together.
            </p>

            <div className="together-card">
              <Users size={24} />
              <h3>Your relationship with God</h3>
              <p>
                Make time to read Scripture, talk honestly, encourage each other,
                and pray together. This version stores information on this device.
              </p>

              <label>
                Partner's name
                <input
                  value={partnerCode}
                  onChange={e => setPartnerCode(e.target.value)}
                  placeholder="Enter your partner's name"
                />
              </label>

              <button
                className="secondary"
                onClick={() => setInviteCode(Math.random().toString(36).slice(2, 8).toUpperCase())}
              >
                Create a shared code
              </button>

              {inviteCode && (
                <div className="invite-code">{inviteCode}</div>
              )}

              <p className="tiny muted">
                Invite codes are for display only in this version. They do not connect two devices.
              </p>
            </div>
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
