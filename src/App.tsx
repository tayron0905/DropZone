import { FormEvent, useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Crosshair, Gamepad2, Mail, MessageCircle, Send, Shield, Swords, Users, Zap } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

type Comment = { id: string; nickname: string; message: string; created_at: string };
const players = [
  { name: "Tayron", epic: "Rai-Kid", tag: "FOUNDER", color: "purple", initials: "T" },
  { name: "Hannes", epic: "tay._.rowdy090_", tag: "SQUAD", color: "blue", initials: "H" }
];

export default function App() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [commentStatus, setCommentStatus] = useState("");
  const [contactStatus, setContactStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    client.from("community_comments").select("id,nickname,message,created_at").order("created_at", { ascending: false }).limit(30)
      .then(({ data, error }) => { if (active && !error && data) setComments(data as Comment[]); });
    const channel = client.channel("public-comments").on("postgres_changes", { event: "*", schema: "public", table: "community_comments" }, () => {
      client.from("community_comments").select("id,nickname,message,created_at").order("created_at", { ascending: false }).limit(30)
        .then(({ data }) => { if (active && data) setComments(data as Comment[]); });
    }).subscribe();
    return () => { active = false; void client.removeChannel(channel); };
  }, []);

  async function submitComment(e: FormEvent) {
    e.preventDefault(); setCommentStatus("");
    if (!supabase) { setCommentStatus("Bitte zuerst Supabase verbinden – die Einrichtung steht in der README."); return; }
    if (!nickname.trim() || !message.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("community_comments").insert({ nickname: nickname.trim().slice(0, 30), message: message.trim().slice(0, 500) });
    if (error) { setBusy(false); console.error("DropZone comment error:", error); setCommentStatus(`Fehler: ${error.message}`); }
    else {
      const { data, error: loadError } = await supabase.from("community_comments").select("id,nickname,message,created_at").order("created_at", { ascending: false }).limit(30);
      setBusy(false);
      if (loadError) console.error("DropZone comment refresh error:", loadError);
      if (data) setComments(data as Comment[]);
      setNickname(""); setMessage(""); setCommentStatus("Deine Nachricht ist online! GG 🤝");
    }
  }

  async function submitContact(e: FormEvent) {
    e.preventDefault(); setContactStatus("");
    if (!supabase) { setContactStatus("Bitte zuerst Supabase verbinden – die Einrichtung steht in der README."); return; }
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("rapid-worker", { body: {
      name: contactName.trim(), email: contactEmail.trim(), message: contactMessage.trim()
    }});
    setBusy(false);
    if (error || data?.error) setContactStatus("Nachricht konnte nicht versendet werden. Bitte später erneut versuchen.");
    else { setContactName(""); setContactEmail(""); setContactMessage(""); setContactStatus("Nachricht wurde verschickt. Danke!"); }
  }

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark"><Crosshair size={22}/></span>DROP<span>ZONE</span></a>
      <nav><a href="#squad">Squad</a><a href="#community">Community</a><a href="#contact">Kontakt</a></nav>
      <a className="nav-cta" href="#community">Mitspielen <ArrowRight size={15}/></a>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-grid"></div><div className="hero-glow"></div>
        <div className="hero-content">
          <div className="eyebrow"><span className="live-dot"></span> DEIN NÄCHSTER DROP BEGINNT HIER</div>
          <h1>FIND YOUR<br/><span>SQUAD.</span></h1>
          <p className="hero-copy">Nicht solo landen. Zusammen gewinnen. Wir sind eine kleine Fortnite-Crew und immer offen für neue Leute, die Bock auf gute Runden haben.</p>
          <div className="hero-actions"><a className="button button-primary" href="#squad"><Gamepad2 size={18}/> Squad kennenlernen</a><a className="button button-ghost" href="#community">Nachricht schreiben <ArrowDown size={16}/></a></div>
          <div className="hero-stats"><div><strong>02</strong><span>IM SQUAD</span></div><i></i><div><strong>∞</strong><span>NEUE RUNS</span></div><i></i><div><strong>100%</strong><span>GAMING VIBE</span></div></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="crosshair-big"><Crosshair size={190} strokeWidth={0.7}/></div><div className="drop-card"><span className="drop-label">SQUAD STATUS</span><span className="status"><b></b> READY TO DROP</span><div className="drop-divider"></div><div className="drop-mini"><Swords size={19}/><span>ZERO BUILD / BATTLE ROYALE</span></div></div><div className="hero-index">DZ / 001</div></div>
        <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><span>EST. FOR THE NEXT VICTORY ROYALE</span></div>
      </section>

      <section className="section squad-section" id="squad">
        <div className="section-kicker">01 / DIE CREW</div><div className="section-heading"><div><h2>MEET THE <span>SQUAD.</span></h2><p>Zwei Spieler. Ein Team. Und Platz für mehr.</p></div><span className="section-stamp"><Users size={18}/> PLAYER ROSTER</span></div>
        <div className="player-grid">{players.map((p, i) => <article className={`player-card ${p.color}`} key={p.epic}><div className="player-top"><span>PLAYER 0{i + 1}</span><span className="player-tag">{p.tag}</span></div><div className="player-avatar"><span>{p.initials}</span><div className="avatar-ring"></div><Zap size={18}/></div><div className="player-info"><h3>{p.name}</h3><span className="epic-label">EPIC GAMES NAME</span><div className="epic-name">{p.epic}</div></div><div className="player-footer"><span><i></i> SQUAD MEMBER</span><span>DROPZONE / 2026</span></div></article>)}</div>
      </section>

      <section className="join-banner"><div className="join-icon"><Gamepad2 size={27}/></div><div><span className="section-kicker">DEIN PLATZ IST NOCH FREI</span><h2>READY TO <span>PLAY?</span></h2><p>Du suchst Mitspieler? Schreib uns einfach, vielleicht droppen wir schon in der nächsten Runde zusammen.</p></div><a className="button button-primary" href="#contact">Kontakt aufnehmen <ArrowRight size={17}/></a></section>

      <section className="section community-section" id="community">
        <div className="section-kicker">02 / COMMUNITY BOARD</div><div className="section-heading"><div><h2>DROP A <span>MESSAGE.</span></h2><p>Frag uns, ob wir zusammen zocken wollen – oder sag einfach Hallo.</p></div><span className="section-stamp"><MessageCircle size={18}/> PUBLIC CHAT</span></div>
        <div className="community-layout"><form className="panel comment-form" onSubmit={submitComment}><div className="panel-title"><MessageCircle size={18}/> NEUE NACHRICHT <span>PUBLIC</span></div><label>DEIN NAME / GAMERTAG<input value={nickname} onChange={e => setNickname(e.target.value)} maxLength={30} placeholder="z. B. Player123" required/></label><label>DEINE NACHRICHT<textarea value={message} onChange={e => setMessage(e.target.value)} maxLength={500} placeholder="Habt ihr Lust, eine Runde Fortnite zu spielen?" rows={4} required/></label><button className="button button-primary submit-button" disabled={busy}><Send size={16}/> Nachricht posten</button>{commentStatus && <p className="form-status">{commentStatus}</p>}</form>
          <div className="panel message-panel"><div className="panel-title"><Users size={18}/> COMMUNITY NACHRICHTEN <span>{comments.length.toString().padStart(2, "0")}</span></div>{!isSupabaseConfigured && <div className="empty-state"><Shield size={22}/><strong>Community wird vorbereitet</strong><p>Sobald Supabase verbunden ist, erscheinen hier eure Nachrichten.</p></div>}{isSupabaseConfigured && comments.length === 0 && <div className="empty-state"><MessageCircle size={22}/><strong>Noch ist es ruhig hier.</strong><p>Sei der Erste und frag uns nach einer gemeinsamen Runde!</p></div>}{comments.map(c => <article className="comment" key={c.id}><div className="comment-avatar">{c.nickname.slice(0,1).toUpperCase()}</div><div><strong>{c.nickname}</strong><time>{new Date(c.created_at).toLocaleString("de-DE")}</time><p>{c.message}</p></div></article>)}</div></div>
      </section>

      <section className="contact-section" id="contact"><div className="contact-copy"><div className="section-kicker">03 / SAY HELLO</div><h2>LET'S<br/><span>CONNECT.</span></h2><p>Du willst mit uns zocken, hast eine Frage oder einfach einen guten Vorschlag? Schick uns eine Nachricht.</p><div className="contact-detail"><Mail size={18}/><span>Kontakt direkt über das Formular</span></div><div className="contact-detail"><Shield size={18}/><span>Deine Angaben werden nur für deine Nachricht genutzt.</span></div></div>
        <form className="panel contact-form" onSubmit={submitContact}><div className="panel-title"><Mail size={18}/> KONTAKTFORMULAR <span>DROP US A LINE</span></div><label>DEIN NAME<input value={contactName} onChange={e => setContactName(e.target.value)} maxLength={80} placeholder="Wie heißt du?" required/></label><label>DEINE E-MAIL<input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} maxLength={160} placeholder="name@example.com" required/></label><label>NACHRICHT<textarea value={contactMessage} onChange={e => setContactMessage(e.target.value)} maxLength={3000} rows={5} placeholder="Hey DropZone, habt ihr Lust auf eine Runde?" required/></label><button className="button button-primary submit-button" disabled={busy}><Send size={16}/> Nachricht senden</button>{contactStatus && <p className="form-status">{contactStatus}</p>}</form>
      </section>
    </main>
    <footer><a className="brand" href="#home"><span className="brand-mark"><Crosshair size={20}/></span>DROP<span>ZONE</span></a><span>BUILT FOR THE NEXT VICTORY ROYALE.</span><a href="#home" aria-label="Nach oben"><ArrowDown className="back-top" size={18}/></a></footer>
  </div>;
}