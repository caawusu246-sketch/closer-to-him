import { useEffect, useMemo, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { BookOpen, Check, ChevronRight, Heart, Highlighter, LogOut, Moon, PenLine, Plus, Sun, Users } from "lucide-react";

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;
const supabase: SupabaseClient | null = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

type Lesson = { title: string; topic: string; passage: string; summary: string; question: string; practice: string };
const lessons: Lesson[] = [
  { title: "When anxiety feels loud", topic: "Peace in uncertainty", passage: "Philippians 4:6–7", summary: "Paul invites us to bring every concern to God through honest prayer. Biblical peace does not mean every problem disappears; it means we are not carrying it alone.", question: "What has been taking up the most space in your thoughts lately?", practice: "Name one worry each. Turn it into a specific prayer, then choose one practical step you can take." },
  { title: "Choosing patience in conflict", topic: "Love in action", passage: "James 1:19–20; Ephesians 4:2", summary: "Listening carefully and slowing down our reactions makes room for understanding. Patience is an active expression of love, especially when conversations are difficult.", question: "When do you find it hardest to listen before responding?", practice: "In your next disagreement, pause, repeat what you heard, and ask whether you understood correctly." },
  { title: "Faithfulness in ordinary days", topic: "Everyday discipleship", passage: "Colossians 3:17, 23", summary: "Following Jesus is not limited to church or quiet time. Ordinary work, responsibilities, and small acts of care can all be offered to God.", question: "Which ordinary part of your week could you approach with a renewed purpose?", practice: "Choose one routine task today and do it attentively as an act of gratitude to God." },
  { title: "Forgiveness and fresh starts", topic: "Grace and relationships", passage: "Colossians 3:12–13", summary: "The Bible calls us to extend the patience and forgiveness we have received. Forgiveness is not pretending harm did not happen or removing wise boundaries.", question: "Is there a hurt you need to talk through honestly and gently?", practice: "If it is safe and appropriate, begin a calm conversation about what happened and what repair could look like." }
];

const morningVerse = {
  ref: "Lamentations 3:22–23",
  text: "Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness."
};
const eveningVerse = {
  ref: "Psalm 4:8",
  text: "In peace I will lie down and sleep, for you alone, Lord, make me dwell in safety."
};

function todayKey() { return new Date().toLocaleDateString("en-CA"); }
function App() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"in" | "up">("in");
  const [authMessage, setAuthMessage] = useState("");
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
  const [partnerCode, setPartnerCode] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    const key = `cth-${session.user.id}-${todayKey()}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const d = JSON.parse(saved);
        setMorningDone(!!d.morningDone); setEveningDone(!!d.eveningDone);
        setMorningNote(d.morningNote || ""); setEveningNote(d.eveningNote || "");
        setJournal(d.journal || ""); setPrayers(d.prayers || []);
      } catch {}
    }
  }, [session]);

  useEffect(() => {
    if (!session?.user) return;
    const key = `cth-${session.user.id}-${todayKey()}`;
    localStorage.setItem(key, JSON.stringify({ morningDone, eveningDone, morningNote, eveningNote, journal, prayers }));
    setJournalSaved("Saved on this device");
  }, [session, morningDone, eveningDone, morningNote, eveningNote, journal, prayers]);

  const completed = Number(morningDone) + Number(eveningDone);
  const greeting = useMemo(() => new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening", []);
  async function authenticate() {
    if (!supabase) { setAuthMessage("Add your Supabase URL and anon key to .env.local first. See README."); return; }
    const result = authMode === "up"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setAuthMessage(result.error?.message || (authMode === "up" ? "Check your email to confirm your account." : "Signed in."));
    if (result.data.session) setSession(result.data.session);
  }
  async function signOut() { if (supabase) await supabase.auth.signOut(); setSession(null); }
  function addPrayer() { if (newPrayer.trim()) { setPrayers([...prayers, newPrayer.trim()]); setNewPrayer(""); } }

  if (!session) return <main className="auth-page">
    <div className="auth-card">
      <div className="brand-mark"><Heart size={22} /></div>
      <p className="eyebrow">A SHARED DAILY RHYTHM</p>
      <h1>Closer to Him</h1>
      <p className="muted center">Grow in faith, love, and understanding — one day at a time.</p>
      <div className="auth-tabs"><button className={authMode === "in" ? "active" : ""} onClick={() => setAuthMode("in")}>Sign in</button><button className={authMode === "up" ? "active" : ""} onClick={() => setAuthMode("up")}>Create account</button></div>
      <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
      <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>
      <button className="primary full" onClick={authenticate}>{authMode === "in" ? "Sign in" : "Create account"} <ChevronRight size={17} /></button>
      {authMessage && <p className="notice">{authMessage}</p>}
      <p className="tiny muted">Accounts require a Supabase project. You can preview the app after setting it up.</p>
    </div>
  </main>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Heart size={19}/></div><div><strong>Closer to Him</strong><small>Faith, together</small></div></div>
      <nav>{["Today", "Bible study", "Journal", "Prayer list", "Together"].map(item => <button key={item} className={tab === item ? "nav-active" : ""} onClick={() => setTab(item)}>{item === "Today" ? <Sun/> : item === "Bible study" ? <BookOpen/> : item === "Journal" ? <PenLine/> : item === "Prayer list" ? <Heart/> : <Users/>}{item}</button>)}</nav>
      <div className="sidebar-bottom"><span className="avatar">{(session.user.email || "U")[0].toUpperCase()}</span><div className="user-email">{session.user.email}</div><button className="icon-button" title="Sign out" onClick={signOut}><LogOut size={17}/></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><p className="eyebrow">YOUR DAILY WALK</p><h2>{greeting}.</h2></div><div className="date-label">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div></header>
      {tab === "Today" && <div className="content-grid">
        <section className="welcome-card"><div><p className="eyebrow light">TODAY'S INVITATION</p><h1>Make room for<br/>what matters.</h1><p>A little Scripture. An honest prayer. A moment to listen to each other.</p></div><div className="welcome-art"><span>✦</span><span>✧</span><span>☼</span></div></section>
        <section className="progress-card"><div className="section-heading"><div><p className="eyebrow">DAILY RHYTHM</p><h3>Your progress</h3></div><strong>{completed}/2</strong></div><div className="progress-track"><div style={{width: `${completed * 50}%`}}/></div><p className="muted small">{completed === 2 ? "Both moments complete. Keep growing together." : "Small, consistent moments build a lasting rhythm."}</p></section>
        <section className="reading-card"><div className="card-top"><span className="pill"><Sun size={14}/> MORNING</span><span className="muted small">Start your day with God</span></div><h3>{morningVerse.ref}</h3><blockquote>“{morningVerse.text}”</blockquote><p className="prayer"><b>Short prayer</b><br/>Father, thank You for new mercy today. Help us notice Your faithfulness, trust You with what is ahead, and reflect Your love in our choices. Amen.</p><label>What stands out to you?<textarea value={morningNote} onChange={e => setMorningNote(e.target.value)} placeholder="Write a thought or intention..." /></label><button className={morningDone ? "secondary done" : "primary"} onClick={() => setMorningDone(!morningDone)}>{morningDone ? <><Check size={16}/> Morning complete</> : "Mark morning complete"}</button></section>
        <section className="reading-card evening"><div className="card-top"><span className="pill night"><Moon size={14}/> EVENING</span><span className="muted small">End your day in peace</span></div><h3>{eveningVerse.ref}</h3><blockquote>“{eveningVerse.text}”</blockquote><p className="prayer"><b>Short prayer</b><br/>Lord, thank You for carrying us through today. Quiet our minds, forgive where we fell short, and help us rest in Your care. Amen.</p><label>What are you thankful for tonight?<textarea value={eveningNote} onChange={e => setEveningNote(e.target.value)} placeholder="Reflect on your day..." /></label><button className={eveningDone ? "secondary done" : "primary"} onClick={() => setEveningDone(!eveningDone)}>{eveningDone ? <><Check size={16}/> Evening complete</> : "Mark evening complete"}</button></section>
        <section className="routine-card"><p className="eyebrow">A SIMPLE EVENING ROUTINE</p><h3>Reconnect before you rest.</h3><ol><li><b>Look back</b><span>Talk about the morning verse. What did it mean in your day?</span></li><li><b>Read together</b><span>Read the evening verse slowly and share what you notice.</span></li><li><b>Study</b><span>Choose a short Bible study and discuss the question.</span></li><li><b>Pray</b><span>Share one gratitude, one challenge, and pray for each other.</span></li></ol><button className="text-button" onClick={() => setTab("Bible study")}>Choose tonight's study <ChevronRight size={16}/></button></section>
      </div>}
      {tab === "Bible study" && <section className="page-section"><p className="eyebrow">GROW IN THE WORD</p><h2>Bible studies for real life.</h2><p className="muted">Short, practical conversations rooted in Scripture.</p><div className="lesson-layout"><div className="lesson-list">{lessons.map((l,i)=><button key={l.title} className={selectedLesson===i?"lesson-selected":""} onClick={()=>setSelectedLesson(i)}><small>{l.topic}</small><b>{l.title}</b><span>{l.passage}</span></button>)}</div><article className="lesson-detail"><span className="pill"><BookOpen size={14}/> {lessons[selectedLesson].topic}</span><h2>{lessons[selectedLesson].title}</h2><h4>{lessons[selectedLesson].passage}</h4><p>{lessons[selectedLesson].summary}</p><div className="prompt-box"><b>Talk about it</b><p>{lessons[selectedLesson].question}</p></div><div className="prompt-box practice"><b>Put it into practice</b><p>{lessons[selectedLesson].practice}</p></div><p className="tiny muted">Read the full passage in your preferred Bible translation together.</p></article></div></section>}
      {tab === "Journal" && <section className="page-section journal-page"><p className="eyebrow">YOUR PRIVATE SPACE</p><h2>Notes & reflections.</h2><p className="muted">Capture prayers, questions, and what you are learning.</p><div className="toolbar"><span><PenLine size={16}/> Write</span><span className="muted small">Highlight colour</span>{["#fff0a8","#ccebdc","#dce8ff","#f8d8dc"].map(c=><button key={c} className="swatch" style={{background:c}} onClick={()=>setHighlight(c)} aria-label="Select highlight colour"/>)}</div><textarea className="journal-editor" style={{backgroundImage:`linear-gradient(${highlight}55, ${highlight}55)`}} value={journal} onChange={e=>{setJournal(e.target.value);setJournalSaved("Saving…");}} placeholder="Start writing here...&#10;&#10;What did God show you today? What are you praying about? What do you want to remember?"/><p className="tiny muted">{journalSaved} · Daily notes are stored in this browser for this account.</p></section>}
      {tab === "Prayer list" && <section className="page-section"><p className="eyebrow">BRING IT TO GOD</p><h2>Your prayer list.</h2><p className="muted">Keep the people and situations you are praying for in view.</p><div className="add-row"><input value={newPrayer} onChange={e=>setNewPrayer(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addPrayer()} placeholder="Add a prayer or person..."/><button className="primary" onClick={addPrayer}><Plus size={16}/> Add</button></div><div className="prayer-list">{prayers.length===0?<p className="empty">Your list is empty. Add something you would like to pray about.</p>:prayers.map((p,i)=><div className="prayer-item" key={i}><Heart size={17}/><span>{p}</span><button className="text-button" onClick={()=>setPrayers(prayers.filter((_,j)=>i!==j))}>Remove</button></div>)}</div></section>}
      {tab === "Together" && <section className="page-section"><p className="eyebrow">WALKING SIDE BY SIDE</p><h2>Make it a shared rhythm.</h2><p className="muted">Use a simple invite code to help your partner find this space.</p><div className="together-card"><Users size={24}/><h3>Invite your partner</h3><p>This starter version keeps your reflections on your own device. Shared accounts and synced notes need the database setup described in the README.</p><label>Your partner's invite code<input value={partnerCode} onChange={e=>setPartnerCode(e.target.value.toUpperCase())} placeholder="Enter code"/></label><button className="secondary" onClick={()=>setInviteCode(Math.random().toString(36).slice(2,8).toUpperCase())}>Generate an invite code</button>{inviteCode&&<div className="invite-code">{inviteCode}</div>}</div></section>}
      <footer>“Let all that you do be done in love.” <b>1 Corinthians 16:14</b></footer>
    </main>
  </div>;
}
export default App;
