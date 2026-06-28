import React, { useState, useRef, useEffect } from 'react';

// ─── App registry ──────────────────────────────────────────────────────────────
// All apps the tool knows about. Icons/colors are visual metadata only —
// in production these get replaced by real app icons from the device scan.
const APPS = {
  Phone:{ icon:'📞', bg:'#34C759' }, Messages:{ icon:'💬', bg:'#34C759' },
  Safari:{ icon:'🌐', bg:'#007AFF' }, Camera:{ icon:'📷', bg:'#1C1C1E' },
  Mail:{ icon:'✉️', bg:'#007AFF' }, Calendar:{ icon:'📅', bg:'#FF3B30' },
  Music:{ icon:'🎵', bg:'#FC3C44' }, Maps:{ icon:'🗺️', bg:'#34C759' },
  Notes:{ icon:'📝', bg:'#FFCC00' }, Photos:{ icon:'🖼️', bg:'#FF9500' },
  Instagram:{ icon:'📸', bg:'#C13584' }, TikTok:{ icon:'🎬', bg:'#010101' },
  Twitter:{ icon:'🐦', bg:'#1DA1F2' }, Spotify:{ icon:'🎧', bg:'#1DB954' },
  Netflix:{ icon:'🎞️', bg:'#E50914' }, YouTube:{ icon:'▶️', bg:'#FF0000' },
  Slack:{ icon:'💼', bg:'#4A154B' }, Notion:{ icon:'📋', bg:'#2F3437' },
  Zoom:{ icon:'📹', bg:'#2D8CFF' }, Health:{ icon:'❤️', bg:'#FF2D55' },
  Fitness:{ icon:'🏃', bg:'#FF6600' }, Headspace:{ icon:'🧘', bg:'#F47D31' },
  Clock:{ icon:'⏰', bg:'#1C1C1E' }, Settings:{ icon:'⚙️', bg:'#8E8E93' },
  Podcasts:{ icon:'🎙️', bg:'#B150E2' }, Books:{ icon:'📚', bg:'#FF9500' },
  Snapchat:{ icon:'👻', bg:'#FFFC00' }, Weather:{ icon:'🌤️', bg:'#007AFF' },
  LinkedIn:{ icon:'💼', bg:'#0077B5' }, Calculator:{ icon:'🧮', bg:'#1C1C1E' },
  Reminders:{ icon:'✅', bg:'#FF3B30' }, FaceTime:{ icon:'📱', bg:'#34C759' },
  Files:{ icon:'🗂️', bg:'#007AFF' }, News:{ icon:'📰', bg:'#FF3B30' },
  Translate:{ icon:'🌍', bg:'#007AFF' }, Shortcuts:{ icon:'⚡', bg:'#FF9500' },
  Wallet:{ icon:'💳', bg:'#1C1C1E' }, TV:{ icon:'📺', bg:'#1C1C1E' },
  Contacts:{ icon:'👤', bg:'#34C759' }, AppStore:{ icon:'🅐', bg:'#007AFF' },
  FindMy:{ icon:'📍', bg:'#34C759' }, Reddit:{ icon:'👽', bg:'#FF4500' },
  Discord:{ icon:'🎮', bg:'#5865F2' }, WhatsApp:{ icon:'💚', bg:'#25D366' },
  Duolingo:{ icon:'🦜', bg:'#58CC02' },
};

// ─── Tier classification constants ─────────────────────────────────────────────
// LIBRARY_DEFAULT: apps Claude assumes go to App Library unless the user
// rescues them. These are utilities opened intentionally (not browsed),
// niche social apps, or aspirational-habit apps rarely actually opened.
const LIBRARY_DEFAULT = [
  'Calculator','Reminders','FaceTime','Files','News','Translate',
  'Shortcuts','Wallet','TV','Contacts','FindMy','Reddit','Discord',
  'WhatsApp','Duolingo','Books','Podcasts','LinkedIn','Weather',
  'Fitness','Clock','Headspace',
];

// PINNED: never shown in any selection step. Phone/Messages/Safari are always
// on the home screen. Camera/Photos are dock-native. Settings/AppStore are
// accessed intentionally when needed, not surfaced as selectable anchors.
const PINNED = new Set(['Phone','Messages','Safari','Camera','Photos','Settings','AppStore']);

// ─── Layout data ───────────────────────────────────────────────────────────────
const f = (name, apps) => ({ type:'folder', name, apps });

const LAYOUTS = [
  {
    id:1, name:'Minimalist', tagline:'One screen. Total clarity.',
    tag:'Clean', tagColor:'#B5895A', cardBg:'#fefaf5', uncertain:['Notes','Music'],
    wallpaper:'linear-gradient(160deg,#fef6eb 0%,#f0dfc5 100%)',
    dock:['Phone','Messages','Safari','Camera'],
    screens:[
      { type:'home', grid:[
        [null,null,null,null],[null,'Mail','Calendar',null],
        [null,null,null,null],[null,'Music','Notes',null],[null,null,null,null],
        [null,null,null,null],
      ]},
      { type:'library' },
    ],
  },
  {
    id:2, name:'Social First', tagline:'Your people, front and center.',
    tag:'Social', tagColor:'#764ba2', cardBg:'#f8f5ff', uncertain:['YouTube','Maps'],
    wallpaper:'linear-gradient(145deg,#667eea 0%,#764ba2 100%)',
    dock:['Phone','Messages','Safari','Camera'],
    screens:[
      { type:'home', grid:[
        ['Instagram','TikTok','Snapchat','Twitter'],
        ['YouTube','Netflix','Spotify',null],
        [f('Media',['Music','Podcasts','TV','Books']),null,null,null],
        ['Photos',null,null,'Camera'],[null,null,null,null],
        [null,null,null,null],
      ]},
      { type:'home', grid:[
        ['Maps','Calendar','Mail','Notes'],[null,null,null,null],
        [f('Tools',['Calculator','Clock','Weather','Files']),null,null,null],
        [null,null,null,null],[null,null,null,null],
        [null,null,null,null],
      ]},
      { type:'library' },
    ],
  },
  {
    id:3, name:'Productivity', tagline:'Built for deep work.',
    tag:'Work', tagColor:'#007AFF', cardBg:'#f4f8ff', uncertain:['Music','Health'],
    wallpaper:'linear-gradient(150deg,#e8f4fd 0%,#bdd8f5 100%)',
    dock:['Phone','Messages','Safari','Settings'],
    screens:[
      { type:'home', grid:[
        ['Mail','Calendar','Notion','Slack'],['Zoom','Notes',null,null],
        [null,null,null,null],
        [f('Google',['Maps','YouTube','Translate','Photos']),null,null,null],
        [null,null,null,null],[null,null,null,null],
      ]},
      { type:'home', grid:[
        ['Music','Podcasts','Books',null],[null,null,null,null],
        ['Health','Fitness',null,null],[null,null,null,null],[null,'Weather',null,null],
        [null,null,null,null],
      ]},
      { type:'library' },
    ],
  },
  {
    id:4, name:'Night Mode', tagline:'Wind down. Watch. Listen.',
    tag:'Chill', tagColor:'#5e5ce6', cardBg:'#f4f4ff', uncertain:['Instagram','Calendar'],
    wallpaper:'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)',
    dock:['Phone','Messages','Spotify','Music'],
    screens:[
      { type:'home', grid:[
        ['Netflix','YouTube','Spotify','Podcasts'],[null,null,null,null],
        [null,'TikTok','Instagram',null],[null,null,null,null],
        ['Photos',null,null,'Camera'],[null,null,null,null],
      ]},
      { type:'home', grid:[
        [null,'Books','Music',null],[null,null,null,null],[null,'Health',null,null],
        [null,null,null,null],[null,null,'Notes',null],[null,null,null,null],
      ]},
      { type:'library' },
    ],
  },
  {
    id:5, name:'Wellness', tagline:'Mind, body, soul — in order.',
    tag:'Health', tagColor:'#27ae60', cardBg:'#f3fbf6', uncertain:['TikTok','Slack'],
    wallpaper:'linear-gradient(150deg,#d4edda 0%,#a8e6cf 50%,#7ecba8 100%)',
    dock:['Phone','Messages','Safari','Clock'],
    screens:[
      { type:'home', grid:[
        ['Health','Fitness','Headspace','Calendar'],[null,null,null,null],
        ['Notes','Music',null,'Maps'],[null,null,null,null],
        [f('Mind',['Books','Podcasts','News','Duolingo']),null,null,'Photos'],
        [null,null,null,null],
      ]},
      { type:'home', grid:[
        ['Reminders','Clock','Weather',null],[null,null,null,null],
        [null,'Duolingo',null,null],[null,null,null,null],[null,null,null,null],
        [null,null,null,null],
      ]},
      { type:'library' },
    ],
  },
  {
    id:6, name:'Grid Demo', tagline:'3-wide apps · all folders · mix · library.',
    tag:'Demo', tagColor:'#5856D6', cardBg:'#f4f4ff', uncertain:[],
    wallpaper:'linear-gradient(145deg,#a18cd1 0%,#fbc2eb 100%)',
    dock:['Phone','Messages','Safari','Camera'],
    screens:[
      { type:'home', grid:[
        ['Instagram','TikTok','Snapchat',null],
        ['Spotify','Netflix','YouTube',null],
        ['Mail','Calendar','Notes',null],
        ['Slack','Notion','Zoom',null],
        ['Maps','Weather','Clock',null],
        ['Health','Fitness','Headspace',null],
      ]},
      { type:'home', grid:[
        [f('Social',['Instagram','TikTok','Snapchat','Twitter']),f('Work',['Slack','Notion','Zoom','Mail']),f('Media',['Spotify','Netflix','YouTube','Music']),f('Wellness',['Health','Fitness','Headspace','Books'])],
        [f('Navigation',['Maps','Weather','Translate','FindMy']),f('Productivity',['Calendar','Notes','Reminders','Clock']),f('Files',['Files','Shortcuts','News','Podcasts']),f('Finance',['Wallet','Calculator','LinkedIn','AppStore'])],
        [f('Chat',['Messages','FaceTime','WhatsApp','Discord']),f('Capture',['Photos','Camera','Instagram','Snapchat']),f('Entertainment',['TikTok','Netflix','TV','YouTube']),f('System',['Settings','AppStore','FindMy','Shortcuts'])],
        [f('Learning',['Duolingo','Books','Podcasts','News']),f('Community',['Reddit','Discord','WhatsApp','Twitter']),f('Reading',['Books','News','Podcasts','Reddit']),f('Apple',['TV','Music','Books','Podcasts'])],
        [f('Connect',['Contacts','FaceTime','Phone','Messages']),f('Transport',['Maps','Wallet','FindMy','Weather']),f('Creator',['Camera','Photos','Instagram','TikTok']),f('Content',['Netflix','YouTube','TV','TikTok'])],
        [f('Pro',['LinkedIn','Slack','Zoom','Notion']),f('Mindful',['Duolingo','Headspace','Fitness','Health']),f('Utility',['Clock','Calculator','Weather','Translate']),f('Misc',['Reminders','Clock','Calendar','Files'])],
      ]},
      { type:'home', grid:[
        ['Instagram',f('Work',['Slack','Notion','Zoom','Mail']),'Twitter','Spotify'],
        [null,'Health',null,f('Media',['Netflix','YouTube','Music','TV'])],
        ['Maps','Calendar',null,null],
        [f('Social',['TikTok','Snapchat','Discord','Reddit']),'Notes',null,'Photos'],
        [null,null,'Fitness',null],
        [null,'Headspace',null,null],
      ]},
      { type:'library' },
    ],
  },
];

// ORIGINAL_LAYOUT: mocked representation of what's currently on the user's device.
// In production this is populated by reading the device over USB (flood/capture).
// It is always seeded into My Layouts so the user can always get back to today's state.
const ORIGINAL_LAYOUT = {
  id:'original', name:'Your Layout', tagline:'Your homescreen as it is right now.',
  tag:'Yours', tagColor:'#8E8E93', cardBg:'#f5f5f7',
  wallpaper:'linear-gradient(160deg,#e8e8ed 0%,#d1d1d6 100%)',
  dock:['Phone','Messages','Safari','Camera'],
  screens:[
    { type:'home', grid:[
      ['Instagram','TikTok','YouTube','Spotify'],
      ['Maps','Calendar','Mail','Notes'],
      ['Slack','Notion','Health','Twitter'],
      ['Photos','Netflix',null,null],
      [null,null,null,null],
      [null,null,null,null],
    ]},
    { type:'library' },
  ],
};

// Derives the flat list of apps currently on Screen 1 and dock from ORIGINAL_LAYOUT.
// Used by Page1ReviewScreen to show what the user has right now.
function getPage1Apps() {
  const screen1 = ORIGINAL_LAYOUT.screens[0];
  const gridApps = screen1.grid.flat().filter(x => x && typeof x === 'string');
  const all = [...new Set([...ORIGINAL_LAYOUT.dock, ...gridApps])];
  return all.filter(nm => APPS[nm]);
}

// ─── Base visual components ────────────────────────────────────────────────────

// Icons are gray squares — real app images load here once device data is wired up.
function GridCell({ item, scale=1 }) {
  const S=scale, ICON=34*S, BR=8*S, FONT=6.5*S;
  const lbl = { fontSize:FONT, color:'white', textShadow:'0 1px 2px rgba(0,0,0,0.7)', fontFamily:'-apple-system,sans-serif', textAlign:'center', maxWidth:44*S, whiteSpace:'nowrap', overflow:'hidden' };
  if (!item) return <div />;
  if (typeof item === 'string') {
    if (!APPS[item]) return <div />;
    return <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2*S, flexShrink:0 }}>
      <div style={{ width:ICON, height:ICON, borderRadius:BR, background:'#C7C7CC', boxShadow:'0 2px 6px rgba(0,0,0,0.15)', flexShrink:0 }} />
      <span style={lbl}>{item}</span>
    </div>;
  }
  if (item.type === 'folder') {
    return <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2*S, flexShrink:0 }}>
      <div style={{ width:ICON, height:ICON, borderRadius:BR, background:'rgba(140,140,180,0.5)', display:'grid', gridTemplateColumns:'1fr 1fr', gridTemplateRows:'1fr 1fr', padding:4*S, gap:2*S, boxSizing:'border-box', boxShadow:'0 2px 6px rgba(0,0,0,0.22)', flexShrink:0, overflow:'hidden' }}>
        {item.apps.slice(0,4).map((_,i)=><div key={i} style={{ background:'#C7C7CC', borderRadius:3*S, minHeight:0 }} />)}
      </div>
      <span style={lbl}>{item.name}</span>
    </div>;
  }
  return <div />;
}

function LibraryScreen({ scale=1, appList }) {
  const S=scale, ICON=28*S, BR=7*S, FONT=5.5*S;
  const apps=appList||LIBRARY_DEFAULT;
  return <div style={{ position:'absolute', top:36*S, left:0, right:0, bottom:60*S, display:'flex', flexDirection:'column' }}>
    <div style={{ textAlign:'center', padding:`${3*S}px 0 ${2*S}px` }}>
      <span style={{ fontSize:8.5*S, fontWeight:700, color:'rgba(255,255,255,0.92)', fontFamily:'-apple-system,sans-serif' }}>App Library</span>
    </div>
    <div style={{ margin:`0 ${8*S}px ${5*S}px`, height:22*S, background:'rgba(255,255,255,0.22)', borderRadius:8*S, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <span style={{ fontSize:7.5*S, color:'rgba(255,255,255,0.6)', fontFamily:'-apple-system,sans-serif' }}>🔍  Search</span>
    </div>
    <div className="lib-scroll" style={{ flex:1, overflowY:'scroll', padding:`0 ${6*S}px`, display:'grid', gridTemplateColumns:'repeat(4,1fr)', alignContent:'start', gap:`${4*S}px 0` }}>
      {apps.map(nm=>{ if (!APPS[nm]) return null; return (
        <div key={nm} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2*S, paddingBottom:4*S }}>
          <div style={{ width:ICON, height:ICON, borderRadius:BR, background:'#C7C7CC', boxShadow:'0 1px 4px rgba(0,0,0,0.15)', flexShrink:0 }} />
          <span style={{ fontSize:FONT, color:'white', textShadow:'0 1px 2px rgba(0,0,0,0.7)', fontFamily:'-apple-system,sans-serif', textAlign:'center', maxWidth:38*S, whiteSpace:'nowrap', overflow:'hidden' }}>{nm}</span>
        </div>
      ); })}
    </div>
  </div>;
}

function IPhonePreview({ layout, screenIdx=0, scale=1, appList }) {
  const S=scale, screen=layout.screens[Math.min(screenIdx,layout.screens.length-1)], total=layout.screens.length;
  const W=200*S,H=408*S,BR=36*S,BORDER=7*S,ICON=34*S,ICON_BR=8*S;
  return <div style={{ width:W, height:H, borderRadius:BR, background:layout.wallpaper, position:'relative', border:`${BORDER}px solid #1a1a1a`, boxSizing:'border-box', overflow:'hidden', flexShrink:0, boxShadow:`inset 0 0 0 ${S}px rgba(255,255,255,0.12),0 ${18*S}px ${36*S}px rgba(0,0,0,0.28)` }}>
    <div style={{ position:'absolute', top:8*S, left:'50%', transform:'translateX(-50%)', width:62*S, height:17*S, borderRadius:10*S, background:'#000', zIndex:10 }} />
    <div style={{ position:'absolute', top:0, left:0, right:0, height:36*S, display:'flex', alignItems:'flex-end', justifyContent:'space-between', padding:`0 ${12*S}px ${4*S}px`, zIndex:5, boxSizing:'border-box' }}>
      <span style={{ fontSize:10*S, fontWeight:600, color:'white', fontFamily:'-apple-system,sans-serif', textShadow:'0 1px 3px rgba(0,0,0,0.5)' }}>9:41</span>
      <span style={{ fontSize:9*S, color:'white', fontFamily:'-apple-system,sans-serif', textShadow:'0 1px 3px rgba(0,0,0,0.5)' }}>▲ 🔋</span>
    </div>
    {screen.type==='library'
      ? <LibraryScreen scale={S} appList={appList} />
      : <div style={{ position:'absolute', top:42*S, left:6*S, right:6*S, bottom:(60+(total>1?14:0))*S, display:'grid', gridTemplateColumns:'repeat(4,1fr)', gridTemplateRows:'repeat(6,1fr)' }}>
          {screen.grid.map((row,r)=>row.map((item,c)=>(
            <div key={`${r}-${c}`} style={{ display:'flex', alignItems:'center', justifyContent:'center' }}><GridCell item={item} scale={S} /></div>
          )))}
        </div>
    }
    {total>1 && <div style={{ position:'absolute', bottom:(6+54+3)*S, left:0, right:0, display:'flex', justifyContent:'center', gap:4*S, zIndex:5 }}>
      {layout.screens.map((_,i)=><div key={`dot-${i}`} style={{ width:i===screenIdx?14*S:5*S, height:5*S, borderRadius:3*S, background:i===screenIdx?'rgba(255,255,255,0.95)':'rgba(255,255,255,0.4)', transition:'all 0.25s' }} />)}
    </div>}
    <div style={{ position:'absolute', bottom:6*S, left:6*S, right:6*S, height:54*S, background:'rgba(255,255,255,0.2)', borderRadius:14*S, backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)', display:'flex', alignItems:'center', justifyContent:'space-around', padding:`0 ${6*S}px` }}>
      {layout.dock.map(nm=>{ const a=APPS[nm]; return a?<div key={nm} style={{ width:ICON, height:ICON, borderRadius:ICON_BR, background:'#C7C7CC', boxShadow:'0 2px 6px rgba(0,0,0,0.2)' }} />:null; })}
    </div>
  </div>;
}

function NavArrow({ dir, enabled, onClick }) {
  const [hov,setHov]=useState(false);
  return <button onMouseDown={e=>e.stopPropagation()} onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} disabled={!enabled}
    style={{ width:30, height:30, borderRadius:'50%', border:'none', background:enabled?(hov?'rgba(0,0,0,0.13)':'rgba(0,0,0,0.06)'):'transparent', color:enabled?'#444':'transparent', fontSize:20, cursor:enabled?'pointer':'default', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'background 0.15s', fontFamily:'Georgia,serif' }}>
    {dir==='left'?'‹':'›'}
  </button>;
}

// ─── Onload Overlay ────────────────────────────────────────────────────────────
// Shown once when the app first loads. Displays the user's current layout
// (reconstructed from the mock JSON) and confirms it was saved to My Layouts.
// In production this appears after the USB scan completes.
function OnloadOverlay({ onDismiss }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}
      onClick={onDismiss}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'white', borderRadius:28, padding:'32px 28px', maxWidth:380, width:'90%', display:'flex', flexDirection:'column', alignItems:'center', gap:20, boxShadow:'0 32px 80px rgba(0,0,0,0.25)' }}>
        <div style={{ fontSize:13, fontWeight:700, color:'#8E8E93', letterSpacing:1, textTransform:'uppercase' }}>Found your layout</div>
        <IPhonePreview layout={ORIGINAL_LAYOUT} screenIdx={0} scale={0.72} />
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:20, fontWeight:800, color:'#111', marginBottom:6 }}>This is your homescreen right now</div>
          <div style={{ fontSize:14, color:'#888', lineHeight:1.6 }}>Your current layout is saved to <strong>My Layouts</strong> — you can view it, edit groupings, or restore it anytime from there.</div>
        </div>
        <button onClick={onDismiss} style={{ width:'100%', padding:'14px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:16, fontWeight:700, cursor:'pointer' }}>Got it — let's redesign →</button>
      </div>
    </div>
  );
}

// ─── Step 1: Anchor Selection ──────────────────────────────────────────────────
// User selects the apps they open most often. These become hard constraints for
// Claude: anchor apps will ALWAYS appear standalone on the home screen, never
// routed to App Library or buried in a folder.
//
// Live consequence line: each selection updates a single line below the counter
// that narrates the exact constraint being set. This line becomes AI context —
// when Claude is called, the anchor set is packaged as: "User anchor apps
// (must appear standalone on home screen, priority: max): [list]".
function AnchorScreen({ onDone }) {
  const [sel, setSel] = useState(new Set());
  const [lastTouched, setLastTouched] = useState(null);
  // Exclude PINNED apps — they're already guaranteed, selecting them is noise
  const opts = Object.keys(APPS).filter(a => !PINNED.has(a));

  const toggle = nm => {
    setSel(prev => {
      const n = new Set(prev);
      n.has(nm) ? n.delete(nm) : n.add(nm);
      return n;
    });
    setLastTouched(nm);
  };

  // The consequence line is intentionally phrased like a constraint specification,
  // not casual copy — it mirrors how the AI context object will describe this signal.
  const consequenceLine = sel.size === 0
    ? null
    : sel.size >= 8
      ? `▎ ${sel.size} anchors selected — Claude will plan for extra pages or a denser layout to fit all picks.`
      : lastTouched
        ? `▎ ${lastTouched} anchored → Claude will never route this to App Library or place it inside a folder.`
        : null;

  return (
    <div style={{ minHeight:'100vh', background:'#f7f7f7', display:'flex', flexDirection:'column', alignItems:'center', padding:'48px 24px 40px', boxSizing:'border-box', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>
      <style>{'.lib-scroll::-webkit-scrollbar{display:none}'}</style>
      <div style={{ maxWidth:480, width:'100%' }}>
        <div style={{ fontSize:12, fontWeight:700, color:'#007AFF', letterSpacing:1, textTransform:'uppercase', marginBottom:10 }}>Step 1 of 4</div>
        <h1 style={{ fontSize:28, fontWeight:800, color:'#111', margin:'0 0 10px', lineHeight:1.2 }}>Which apps do you open most?</h1>
        <p style={{ fontSize:15, color:'#888', margin:'0 0 6px', lineHeight:1.5 }}>Select as many as you want. These anchor your home screen — Claude will keep them front and center no matter what.</p>
        <p style={{ fontSize:13, color:'#bbb', margin:'0 0 20px' }}>Phone, Messages, Safari, Camera are always included.</p>

        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom: consequenceLine ? 10 : 22 }}>
          <div style={{ background:'#007AFF', color:'white', fontWeight:700, fontSize:15, borderRadius:20, padding:'4px 14px' }}>{sel.size}</div>
          <span style={{ fontSize:14, color:'#aaa' }}>{sel.size===0?'none selected yet':sel.size===1?'app selected':'apps selected'}</span>
          {sel.size>0&&<button onClick={()=>{ setSel(new Set()); setLastTouched(null); }} style={{ marginLeft:'auto', background:'none', border:'none', color:'#bbb', fontSize:13, cursor:'pointer' }}>Clear all</button>}
        </div>

        {consequenceLine && (
          <div style={{
            fontSize:13, color: sel.size >= 8 ? '#FF9500' : '#007AFF',
            fontWeight:500, marginBottom:18, padding:'8px 12px',
            background: sel.size >= 8 ? '#FF950010' : '#007AFF0D',
            borderLeft: `3px solid ${sel.size >= 8 ? '#FF9500' : '#007AFF'}`,
            borderRadius:'0 8px 8px 0', lineHeight:1.5,
            transition:'color 0.2s, background 0.2s, border-color 0.2s',
          }}>
            {consequenceLine}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:32 }}>
          {opts.map(nm=>{
            const isOn=sel.has(nm);
            return <div key={nm} onClick={()=>toggle(nm)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, cursor:'pointer', padding:'10px 4px', borderRadius:14, background:isOn?'#007AFF12':'white', border:`2px solid ${isOn?'#007AFF':'#eee'}`, transition:'all 0.12s', position:'relative' }}>
              {isOn&&<div style={{ position:'absolute', top:5, right:5, width:16, height:16, borderRadius:'50%', background:'#007AFF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, color:'white', fontWeight:700 }}>✓</div>}
              <div style={{ width:42, height:42, borderRadius:10, background:'#C7C7CC', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', flexShrink:0 }} />
              <span style={{ fontSize:10, color:'#333', fontWeight:isOn?600:400, textAlign:'center' }}>{nm}</span>
            </div>;
          })}
        </div>
        <button onClick={()=>onDone(sel)} disabled={sel.size===0} style={{ width:'100%', padding:'16px', background:sel.size>0?'#007AFF':'#ddd', color:'white', border:'none', borderRadius:14, fontSize:16, fontWeight:700, cursor:sel.size>0?'pointer':'default', transition:'background 0.15s' }}>
          {sel.size===0?'Select at least 1 app':`Continue with ${sel.size} app${sel.size>1?'s':''} →`}
        </button>
      </div>
    </div>
  );
}

// ─── Step 2: First Screen Review ───────────────────────────────────────────────
// Icon-grid view of what's currently on the user's dock and Screen 1.
// All apps start selected (they're on your phone right now). Tap any to remove —
// removed apps drop to the top of the App Library Gate in Step 3 with an orange
// "Removed from Screen 1" label. From there the user decides: rescue (Tier 2,
// folder/page 2) or confirm to App Library (Tier 3).
function Page1ReviewScreen({ onDone }) {
  const page1Apps = getPage1Apps();
  const [kept, setKept] = useState(new Set(page1Apps));
  const dockApps = page1Apps.filter(nm => ORIGINAL_LAYOUT.dock.includes(nm));
  const screen1Apps = page1Apps.filter(nm => !ORIGINAL_LAYOUT.dock.includes(nm));
  const removedCount = page1Apps.filter(nm => !kept.has(nm)).length;

  const toggle = nm => setKept(prev => {
    const n = new Set(prev); n.has(nm) ? n.delete(nm) : n.add(nm); return n;
  });

  // Reusable icon cell — same visual language as AnchorScreen.
  // Selected (kept) = blue border + checkmark. Removed = orange border + X, dimmed.
  const IconCell = ({ nm }) => {
    const isKept = kept.has(nm);
    return (
      <div onClick={()=>toggle(nm)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, cursor:'pointer', padding:'10px 4px', borderRadius:14, background:isKept?'#007AFF0D':'#FF950008', border:`2px solid ${isKept?'#007AFF':'#FF9500'}`, transition:'all 0.12s', position:'relative' }}>
        <div style={{ position:'absolute', top:5, right:5, width:16, height:16, borderRadius:'50%', background:isKept?'#007AFF':'#FF9500', display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, color:'white', fontWeight:700 }}>
          {isKept ? '✓' : '✕'}
        </div>
        <div style={{ width:42, height:42, borderRadius:10, background:'#C7C7CC', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', flexShrink:0, opacity:isKept?1:0.4, transition:'opacity 0.15s' }} />
        <span style={{ fontSize:10, color:isKept?'#333':'#bbb', fontWeight:isKept?600:400, textAlign:'center', textDecoration:isKept?'none':'line-through' }}>{nm}</span>
      </div>
    );
  };

  return (
    <div style={{ minHeight:'100vh', background:'#f7f7f7', display:'flex', flexDirection:'column', alignItems:'center', padding:'48px 24px 40px', boxSizing:'border-box', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>
      <div style={{ maxWidth:480, width:'100%' }}>
        <div style={{ fontSize:12, fontWeight:700, color:'#007AFF', letterSpacing:1, textTransform:'uppercase', marginBottom:10 }}>Step 2 of 4</div>
        <h1 style={{ fontSize:28, fontWeight:800, color:'#111', margin:'0 0 10px', lineHeight:1.2 }}>Your first screen, right now</h1>
        <p style={{ fontSize:15, color:'#888', margin:'0 0 4px', lineHeight:1.5 }}>These apps are on your dock and Screen 1 today. Tap any you <strong>don't</strong> want front and center anymore.</p>
        <p style={{ fontSize:13, color:'#bbb', margin:'0 0 16px' }}>Removed apps go to the next step — you'll decide if they go to App Library or stay visible somewhere else.</p>
        <div style={{ display:'flex', justifyContent:'center', marginBottom:20 }}>
          <IPhonePreview layout={ORIGINAL_LAYOUT} screenIdx={0} scale={0.62} />
        </div>

        {removedCount > 0 && (
          <div style={{ background:'#FF950010', border:'1.5px solid #FF950030', borderRadius:12, padding:'10px 16px', marginBottom:18, fontSize:13, color:'#FF9500', fontWeight:600 }}>
            {removedCount} app{removedCount>1?'s':''} removed — you'll place {removedCount>1?'them':'it'} in the next step
          </div>
        )}

        <div style={{ fontSize:11, fontWeight:700, color:'#aaa', letterSpacing:0.8, textTransform:'uppercase', marginBottom:10 }}>Dock</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:28 }}>
          {dockApps.map(nm => <IconCell key={nm} nm={nm} />)}
        </div>

        <div style={{ fontSize:11, fontWeight:700, color:'#aaa', letterSpacing:0.8, textTransform:'uppercase', marginBottom:10 }}>Screen 1</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:32 }}>
          {screen1Apps.map(nm => <IconCell key={nm} nm={nm} />)}
        </div>

        <button onClick={()=>onDone(new Set(page1Apps.filter(nm => !kept.has(nm))))} style={{ width:'100%', padding:'16px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:16, fontWeight:700, cursor:'pointer' }}>
          {removedCount > 0 ? `Continue — review ${removedCount} removed app${removedCount>1?'s':''} →` : 'Continue →'}
        </button>
      </div>
    </div>
  );
}

// ─── Step 3: App Library Gate ──────────────────────────────────────────────────
// Two sections:
//   TOP — apps the user removed from Screen 1 in Step 2 (demotedFromPage1).
//         If rescued here: Claude knows to keep them accessible (folder/Screen 2)
//         but NOT on Screen 1 or dock — a middle tier (Tier 2).
//         If left alone (not rescued): App Library (Tier 3).
//   BOTTOM — apps from LIBRARY_DEFAULT not in anchors. Same toggle: rescue = visible,
//            don't rescue = App Library.
//
// The rescue notification clarifies to the user what "rescued but not Screen 1" means.
function LibraryGate({ anchors, demotedFromPage1, onDone }) {
  const [rescued, setRescued] = useState(new Set());
  // Standard library candidates (excluding anchors and already-demoted apps
  // — demoted apps get their own section at the top)
  const standardLibrary = LIBRARY_DEFAULT.filter(a => !anchors.has(a) && !demotedFromPage1.has(a));
  const toggle = nm => setRescued(prev => { const n=new Set(prev); n.has(nm)?n.delete(nm):n.add(nm); return n; });
  const demotedList = [...demotedFromPage1].filter(nm => APPS[nm]);

  return (
    <div style={{ minHeight:'100vh', background:'#f7f7f7', display:'flex', flexDirection:'column', alignItems:'center', padding:'48px 24px 40px', boxSizing:'border-box', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>
      <div style={{ maxWidth:480, width:'100%' }}>
        <div style={{ fontSize:12, fontWeight:700, color:'#007AFF', letterSpacing:1, textTransform:'uppercase', marginBottom:10 }}>Step 3 of 4</div>
        <h1 style={{ fontSize:28, fontWeight:800, color:'#111', margin:'0 0 10px', lineHeight:1.2 }}>App Library check</h1>
        <p style={{ fontSize:15, color:'#888', margin:'0 0 24px', lineHeight:1.5 }}>These apps will go to App Library by default. Tap any you want Claude to keep visible somewhere on your phone.</p>

        {rescued.size > 0 && (
          <div style={{ background:'#007AFF12', border:'1.5px solid #007AFF30', borderRadius:12, padding:'10px 16px', marginBottom:18, fontSize:13, color:'#007AFF', fontWeight:600 }}>
            {rescued.size} app{rescued.size>1?'s':''} rescued — Claude will keep {rescued.size>1?'these':'this'} visible
          </div>
        )}

        {/* Apps the user removed from Screen 1 — shown at top with a different label */}
        {demotedList.length > 0 && (
          <>
            <div style={{ fontSize:11, fontWeight:700, color:'#FF9500', letterSpacing:0.8, textTransform:'uppercase', marginBottom:8 }}>Removed from Screen 1</div>
            <div style={{ background:'white', borderRadius:16, border:'2px solid #FF950030', overflow:'hidden', marginBottom:6 }}>
              {demotedList.map((nm, i) => {
                const isSaved = rescued.has(nm);
                return (
                  <div key={nm} onClick={()=>toggle(nm)} style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 16px', cursor:'pointer', background:isSaved?'#007AFF06':'transparent', borderBottom:i<demotedList.length-1?'1px solid #f4f4f4':'none', transition:'background 0.12s' }}>
                    <div style={{ width:40, height:40, borderRadius:10, background:'#C7C7CC', flexShrink:0 }} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:15, fontWeight:500, color:'#111' }}>{nm}</div>
                      {/* Explain what rescuing means for a demoted app */}
                      <div style={{ fontSize:12, color: isSaved?'#007AFF':'#FF9500' }}>
                        {isSaved ? 'Claude will put this in a folder or on Screen 2 — not your first screen' : 'You removed this from Screen 1'}
                      </div>
                    </div>
                    <div style={{ width:24, height:24, borderRadius:'50%', border:`2px solid ${isSaved?'#007AFF':'#ddd'}`, background:isSaved?'#007AFF':'transparent', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:'white', transition:'all 0.15s', flexShrink:0 }}>{isSaved?'✓':''}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize:12, color:'#aaa', marginBottom:20, padding:'0 4px' }}>
              Rescued here = Claude keeps it visible but never on Screen 1 or dock
            </div>
          </>
        )}

        {/* Standard App Library candidates */}
        {standardLibrary.length > 0 && (
          <>
            <div style={{ fontSize:11, fontWeight:700, color:'#aaa', letterSpacing:0.8, textTransform:'uppercase', marginBottom:8 }}>Already in App Library</div>
            <div style={{ background:'white', borderRadius:16, border:'1.5px solid #eee', overflow:'hidden', marginBottom:32 }}>
              {standardLibrary.map((nm, i) => {
                const isSaved = rescued.has(nm);
                return (
                  <div key={nm} onClick={()=>toggle(nm)} style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 16px', cursor:'pointer', background:isSaved?'#007AFF06':'transparent', borderBottom:i<standardLibrary.length-1?'1px solid #f4f4f4':'none', transition:'background 0.12s' }}>
                    <div style={{ width:40, height:40, borderRadius:10, background:'#C7C7CC', flexShrink:0 }} />
                    <div style={{ flex:1 }}><div style={{ fontSize:15, fontWeight:500, color:'#111' }}>{nm}</div><div style={{ fontSize:12, color:'#bbb' }}>Already in your App Library</div></div>
                    <div style={{ width:24, height:24, borderRadius:'50%', border:`2px solid ${isSaved?'#007AFF':'#ddd'}`, background:isSaved?'#007AFF':'transparent', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:'white', transition:'all 0.15s', flexShrink:0 }}>{isSaved?'✓':''}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <button onClick={()=>onDone(rescued)} style={{ width:'100%', padding:'16px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:16, fontWeight:700, cursor:'pointer' }}>Generate layouts →</button>
      </div>
    </div>
  );
}

// ─── Step 4: Prompt Screen ────────────────────────────────────────────────────
// Optional freeform note that gets appended to the AI context as a user directive.
// Preset chips seed common preferences so users don't stare at a blank textarea.
function PromptScreen({ onDone }) {
  const [text,setText]=useState('');
  const chips=['Minimize folders','Mostly social & music','Keep work apps separate','Simple — less is more','Separate work from personal'];
  return (
    <div style={{ minHeight:'100vh', background:'#f7f7f7', display:'flex', flexDirection:'column', alignItems:'center', padding:'48px 24px 40px', boxSizing:'border-box', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>
      <div style={{ maxWidth:480, width:'100%' }}>
        <div style={{ fontSize:12, fontWeight:700, color:'#007AFF', letterSpacing:1, textTransform:'uppercase', marginBottom:10 }}>Step 4 of 4</div>
        <h1 style={{ fontSize:28, fontWeight:800, color:'#111', margin:'0 0 10px', lineHeight:1.2 }}>Anything specific?</h1>
        <p style={{ fontSize:15, color:'#888', margin:'0 0 24px', lineHeight:1.5 }}>Tell Claude what you're looking for. Totally optional — skip to let Claude decide based on your picks.</p>
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="e.g. I want Spotify by itself, keep most things in folders, work apps on a second screen..." rows={4}
          style={{ width:'100%', padding:'14px', borderRadius:14, border:'1.5px solid #e0e0e0', fontSize:15, fontFamily:'-apple-system,sans-serif', resize:'none', outline:'none', boxSizing:'border-box', marginBottom:14, lineHeight:1.6, color:'#111', background:'white' }} />
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:32 }}>
          {chips.map(c=><button key={c} onClick={()=>setText(p=>p?p+', '+c.toLowerCase():c.toLowerCase())}
            style={{ padding:'7px 14px', borderRadius:20, background:'white', border:'1.5px solid #ddd', fontSize:13, color:'#555', cursor:'pointer', fontFamily:'-apple-system,sans-serif' }}>{c}</button>)}
        </div>
        <button onClick={()=>onDone(text)} style={{ width:'100%', padding:'16px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:16, fontWeight:700, cursor:'pointer', marginBottom:10 }}>
          {text?'Generate layouts →':'Generate with no extra notes →'}
        </button>
        <button onClick={()=>onDone('')} style={{ width:'100%', padding:'12px', background:'transparent', border:'none', color:'#bbb', fontSize:14, cursor:'pointer', fontFamily:'-apple-system,sans-serif' }}>Skip</button>
      </div>
    </div>
  );
}

// ─── Swipe Card ────────────────────────────────────────────────────────────────
// Two-layer structure is intentional and must be preserved:
//   Outer div — handles drag transform. Has NO overflow constraint so stamps
//               are never clipped. Stamps render LAST inside this div so they
//               always paint on top of the card content.
//   Inner div — position:absolute, inset:0, overflow:hidden, borderRadius:28.
//               This clips the card content (phone preview, info bar, buttons)
//               to the rounded rectangle. It does NOT affect the stamps.
function SwipeCard({ layout, idx, total, isTop, stackPos, forcedSwipe, onSwipe, feedback, onFeedback, appList }) {
  const [pos,setPos]=useState({x:0,y:0,rot:0});
  const [tr,setTr]=useState(true);
  const [hint,setHint]=useState(null);
  const [screenIdx,setScreen]=useState(0);
  const drag=useRef(null);
  const fired=useRef(false);
  const [conseqNote,setConseqNote]=useState(null);
  const noteTimer=useRef(null);

  useEffect(()=>{
    if (!forcedSwipe||fired.current) return;
    fired.current=true;
    const d=forcedSwipe==='right'?1:-1;
    setHint(forcedSwipe); setTr(true);
    setPos({x:d*1200,y:0,rot:d*22});
    setTimeout(()=>onSwipe(forcedSwipe),400);
  },[forcedSwipe,onSwipe]);

  useEffect(()=>{
    if (!isTop) return;
    const onMove=e=>{ if (!drag.current) return; const dx=e.clientX-drag.current.x, dy=e.clientY-drag.current.y; setPos({x:dx,y:dy*0.15,rot:dx*0.065}); setHint(Math.abs(dx)>28?(dx>0?'right':'left'):null); };
    const onUp=e=>{ if (!drag.current) return; const dx=e.clientX-drag.current.x; drag.current=null; setTr(true); if (Math.abs(dx)>110) { const d=dx>0?1:-1; setPos({x:d*1200,y:0,rot:d*22}); setTimeout(()=>onSwipe(dx>0?'right':'left'),380); } else { setPos({x:0,y:0,rot:0}); setHint(null); } };
    window.addEventListener('mousemove',onMove); window.addEventListener('mouseup',onUp);
    return ()=>{ window.removeEventListener('mousemove',onMove); window.removeEventListener('mouseup',onUp); };
  },[isTop,onSwipe]);

  const onMouseDown=e=>{ if (!isTop||fired.current) return; drag.current={x:e.clientX,y:e.clientY}; setTr(false); e.preventDefault(); };
  const cardScale=1-stackPos*0.05, yOff=stackPos*18;
  const hintOp=hint?Math.min(1,Math.abs(pos.x)/75):0;
  const fb=feedback||{};

  const handleFeedback=(key,val)=>{
    onFeedback(key,val);
    if(noteTimer.current) clearTimeout(noteTimer.current);
    const willBoth=val&&(key==='apps'?!!fb.layout:!!fb.apps);
    const msg=!val?null
      :willBoth?'Strong signal — this layout will heavily influence generation'
      :key==='apps'?'Claude will weight this app selection heavily in the next batch'
      :'Claude will lean toward this density and folder structure';
    setConseqNote(msg);
    if(msg) noteTimer.current=setTimeout(()=>setConseqNote(null),2200);
  };

  return (
    <div onMouseDown={onMouseDown} style={{ position:'absolute', width:340, height:560, transform:`translate(${pos.x}px,${pos.y+yOff}px) rotate(${pos.rot}deg) scale(${cardScale})`, transition:tr?'transform 0.38s cubic-bezier(0.25,0.46,0.45,0.94)':'none', cursor:isTop?'grab':'default', userSelect:'none', zIndex:10-stackPos, pointerEvents:isTop?'auto':'none', overflow:'visible' }}>

      {/* Inner card: clips all content to rounded corners */}
      <div style={{ position:'absolute', inset:0, borderRadius:28, background:layout.cardBg, boxShadow:isTop?'0 24px 64px rgba(0,0,0,0.11),0 8px 24px rgba(0,0,0,0.07)':'0 10px 32px rgba(0,0,0,0.05)', overflow:'hidden', display:'flex', flexDirection:'column' }}>
        <div style={{ position:'absolute', inset:0, borderRadius:28, pointerEvents:'none', zIndex:15, background:hint==='right'?`rgba(52,199,89,${hintOp*0.13})`:hint==='left'?`rgba(255,59,48,${hintOp*0.13})`:'transparent' }} />
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:10, padding:'14px 16px 8px', background:'linear-gradient(180deg,#f2f4f8 0%,#fafafa 100%)' }}>
          <NavArrow dir="left" enabled={screenIdx>0} onClick={()=>setScreen(i=>i-1)} />
          <IPhonePreview layout={layout} screenIdx={screenIdx} scale={0.90} appList={appList} />
          <NavArrow dir="right" enabled={screenIdx<layout.screens.length-1} onClick={()=>setScreen(i=>i+1)} />
        </div>
        <div style={{ padding:'7px 20px 4px', borderTop:'1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:2 }}>
            <span style={{ fontSize:19, fontWeight:700, color:'#111', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif', letterSpacing:-0.3 }}>{layout.name}</span>
            <span style={{ background:layout.tagColor, color:'white', fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:20, fontFamily:'-apple-system,sans-serif' }}>{layout.tag}</span>
            <span style={{ fontSize:10, color:'#ccc', fontFamily:'-apple-system,sans-serif', marginLeft:'auto' }}>{idx+1} / {total}</span>
          </div>
          <p style={{ margin:'0 0 4px', fontSize:12, color:'#999', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>{layout.tagline}</p>
          {layout.uncertain?.length>0&&<div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:4, flexWrap:'wrap' }}>
            <span style={{ fontSize:9.5, color:'#FF9500', fontWeight:600 }}>⚡ Claude wasn't sure about:</span>
            {layout.uncertain.map(nm=><span key={nm} style={{ fontSize:9.5, background:'#FF950018', color:'#FF9500', padding:'1px 7px', borderRadius:20, fontWeight:600, cursor:'pointer' }}>{nm}</span>)}
            <span style={{ fontSize:9.5, color:'#ccc' }}>tap to place →</span>
          </div>}
          <div style={{ display:'flex', gap:6 }}>
            {[{key:'apps',label:'Good app picks',color:'#34C759'},{key:'layout',label:'Layout feels right',color:'#007AFF'}].map(({key,label,color})=>{
              const active=fb[key];
              return <button key={key} onMouseDown={e=>e.stopPropagation()} onClick={()=>handleFeedback(key,!active)}
                style={{ flex:1, padding:'2px 0', borderRadius:8, border:`1.5px solid ${active?color:'#e8e8e8'}`, background:active?`${color}18`:'white', color:active?color:'#bbb', fontSize:10, fontWeight:active?600:400, cursor:'pointer', fontFamily:'-apple-system,sans-serif', transition:'all 0.15s', display:'flex', alignItems:'center', justifyContent:'center', gap:3 }}>
                <span>{active?'●':'○'}</span> {label}
              </button>;
            })}
          </div>
          {conseqNote&&<div style={{ fontSize:10, color:'#555', padding:'3px 8px', background:'rgba(0,0,0,0.04)', borderRadius:6, marginTop:4, textAlign:'center', fontFamily:'-apple-system,sans-serif' }}>{conseqNote}</div>}
        </div>
        <div style={{ display:'flex', gap:0, padding:'6px 20px 30px' }}>
          <button onMouseDown={e=>e.stopPropagation()} onClick={()=>onSwipe('left')} style={{ flex:1, padding:'9px', borderRadius:'12px 4px 4px 12px', background:'#FF3B3010', border:'1.5px solid #FF3B3030', color:'#FF3B30', fontSize:15, fontWeight:700, cursor:'pointer', fontFamily:'-apple-system,sans-serif' }}>✕ Skip</button>
          <div style={{ width:6 }} />
          <button onMouseDown={e=>e.stopPropagation()} onClick={()=>onSwipe('right')} style={{ flex:1, padding:'9px', borderRadius:'4px 12px 12px 4px', background:'#34C75910', border:'1.5px solid #34C75930', color:'#34C759', fontSize:15, fontWeight:700, cursor:'pointer', fontFamily:'-apple-system,sans-serif' }}>✓ Save</button>
        </div>
      </div>

      {/* Stamps use position:fixed to escape ALL ancestor overflow:hidden constraints.
          The card is 340×540 centered in the viewport. Coordinates are calc'd from
          that center so stamps always align to the top corners of the card. */}
      {hint==='left'&&<div style={{ position:'fixed', top:'calc(50vh - 236px)', left:'calc(50vw - 142px)', zIndex:9999, color:'#FF3B30', border:'3px solid #FF3B30', borderRadius:8, padding:'4px 14px', fontWeight:800, fontSize:22, fontFamily:'-apple-system,sans-serif', transform:'rotate(12deg)', opacity:hintOp, letterSpacing:1, pointerEvents:'none', background:'white' }}>SKIP</div>}
      {hint==='right'&&<div style={{ position:'fixed', top:'calc(50vh - 236px)', right:'calc(50vw - 142px)', zIndex:9999, color:'#34C759', border:'3px solid #34C759', borderRadius:8, padding:'4px 14px', fontWeight:800, fontSize:22, fontFamily:'-apple-system,sans-serif', transform:'rotate(-12deg)', opacity:hintOp, letterSpacing:1, pointerEvents:'none', background:'white' }}>SAVE</div>}
    </div>
  );
}

// ─── Side Panel ────────────────────────────────────────────────────────────────
// Slide-in panel showing where every app will end up in the generated layout.
// User can toggle apps between guaranteed-standalone and Claude-decides.
function SidePanel({ anchors, guaranteed, libraryApps, onToggle, onRescueFromLibrary, onClose }) {
  const [search,setSearch]=useState('');
  const [cat,setCat]=useState('All');
  const cats=['All','Social','Work','Entertainment','Health','Utility'];
  const catMap={
    Social:['Instagram','TikTok','Twitter','Snapchat','WhatsApp','Reddit','Discord','LinkedIn'],
    Work:['Mail','Calendar','Notion','Slack','Zoom','Notes','Files','Reminders','Contacts'],
    Entertainment:['Spotify','Netflix','YouTube','Music','Podcasts','TV','Books'],
    Health:['Health','Fitness','Headspace'],
    Utility:['Maps','Weather','Calculator','Clock','Translate','Shortcuts','Wallet','FindMy','News','FaceTime'],
  };
  const inCat=nm=>cat==='All'||(catMap[cat]||[]).includes(nm);
  const matchesSearch=nm=>nm.toLowerCase().includes(search.toLowerCase());
  const filter=nm=>inCat(nm)&&matchesSearch(nm);
  const anchorList=[...anchors].filter(filter);
  const addedList=[...guaranteed].filter(nm=>!anchors.has(nm)&&filter(nm));
  const libraryList=(libraryApps||[]).filter(filter);
  const allKnown=new Set([...anchors,...guaranteed,...(libraryApps||[]),...PINNED]);
  const claudeList=Object.keys(APPS).filter(nm=>!allKnown.has(nm)&&filter(nm));
  const SLabel=({text,sub})=><div style={{ padding:'14px 20px 6px' }}><div style={{ fontSize:11, fontWeight:700, color:'#aaa', letterSpacing:0.8, textTransform:'uppercase' }}>{text}</div>{sub&&<div style={{ fontSize:11, color:'#ccc', marginTop:1 }}>{sub}</div>}</div>;
  const Row=({nm,right,onClick,dim=false})=>{ const app=APPS[nm]; if (!app) return null; return <div onClick={onClick} style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 20px', cursor:onClick?'pointer':'default', opacity:dim?0.55:1 }}><div style={{ width:36, height:36, borderRadius:9, background:'#C7C7CC', flexShrink:0 }} /><span style={{ flex:1, fontSize:15, color:dim?'#aaa':'#111' }}>{nm}</span>{right}</div>; };
  return <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.35)', backdropFilter:'blur(6px)', WebkitBackdropFilter:'blur(6px)', zIndex:200, display:'flex', justifyContent:'flex-end' }}>
    <div onClick={e=>e.stopPropagation()} style={{ width:320, height:'100%', background:'white', boxShadow:'-8px 0 40px rgba(0,0,0,0.15)', display:'flex', flexDirection:'column', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>
      <div style={{ padding:'20px 20px 12px', borderBottom:'1px solid #f0f0f0', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
          <div style={{ fontSize:18, fontWeight:700, color:'#111' }}>Where each app goes</div>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:'50%', background:'#f0f0f0', border:'none', fontSize:14, cursor:'pointer' }}>✕</button>
        </div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search apps..." style={{ width:'100%', padding:'9px 12px', borderRadius:10, border:'1.5px solid #e8e8e8', fontSize:14, outline:'none', boxSizing:'border-box', marginBottom:10 }} />
        <div style={{ display:'flex', gap:6, overflowX:'auto', paddingBottom:2 }}>
          {cats.map(c=><button key={c} onClick={()=>setCat(c)} style={{ flexShrink:0, padding:'5px 12px', borderRadius:16, border:'none', background:cat===c?'#007AFF':'#f0f0f0', color:cat===c?'white':'#666', fontSize:12, fontWeight:cat===c?600:400, cursor:'pointer' }}>{c}</button>)}
        </div>
      </div>
      <div style={{ flex:1, overflowY:'auto', paddingBottom:20 }}>
        {anchorList.length>0&&<><SLabel text="Your picks" sub="Always on home screen" />{anchorList.map(nm=><Row key={nm} nm={nm} right={<span style={{ fontSize:11, color:'#007AFF', background:'#007AFF15', padding:'3px 8px', borderRadius:8, fontWeight:600 }}>📌 picked</span>} />)}</>}
        {addedList.length>0&&<><div style={{ marginTop:4, borderTop:'1px solid #f4f4f4' }} /><SLabel text="Added to homescreen" sub="Tap to remove" />{addedList.map(nm=><Row key={nm} nm={nm} onClick={()=>onToggle(nm)} right={<div style={{ width:22, height:22, borderRadius:'50%', background:'#34C759', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:'white' }}>✓</div>} />)}</>}
        {claudeList.length>0&&<><div style={{ marginTop:4, borderTop:'1px solid #f4f4f4' }} /><SLabel text="In folders / home" sub="Claude's placement — tap to guarantee standalone" />{claudeList.map(nm=><Row key={nm} nm={nm} onClick={()=>onToggle(nm)} right={<div style={{ width:22, height:22, borderRadius:'50%', border:'2px solid #007AFF40', flexShrink:0 }} />} />)}</>}
        {libraryList.length>0&&<><div style={{ marginTop:4, borderTop:'1px solid #f4f4f4' }} /><SLabel text="App Library" sub="Tap to bring to homescreen" /><div style={{ background:'#f9f9f9', margin:'0 12px 8px', borderRadius:12, border:'1px solid #eee', overflow:'hidden' }}>{libraryList.map(nm=><Row key={nm} nm={nm} dim onClick={()=>onRescueFromLibrary(nm)} right={<span style={{ fontSize:11, color:'#FF9500', background:'#FF950015', padding:'3px 8px', borderRadius:8, fontWeight:600 }}>Library</span>} />)}</div></>}
      </div>
    </div>
  </div>;
}

// ─── Folder Editor ─────────────────────────────────────────────────────────────
// Lets the user reorganize any layout into Standalone / named folders / App Library.
// Every drag action here is a high-fidelity signal to Claude — it's the most
// semantically rich feedback in the whole flow.
//
// HOW PICKING/DROPPING WORKS:
//   1. Tap an app → it becomes the floating app (dimmed in its source group)
//   2. Drop target options:
//      a. Click any GROUP CARD header area → drops into that group
//      b. Click the "→ Standalone" button in the header → drops to standalone
//      c. Click the dark backdrop (outside the white panel) → drops to standalone
//      d. Click the same app again → cancels the pick (no move)
//
// FIX: savedGroups is deep-copied on init so mutations in one session don't
// leak into the next. The parent passes a new `key` each time the editor opens,
// guaranteeing a fresh component instance with fresh state.
function FolderEditor({ layout, savedGroups, onSave, onClose }) {
  const [floating, setFloating] = useState(null);
  // Deep copy on mount so edits never mutate the stored reference
  const [groups, setGroups] = useState(() =>
    savedGroups ? JSON.parse(JSON.stringify(savedGroups)) : buildGroups(layout)
  );
  const [saveFlash, setSaveFlash] = useState(false);
  const [newFolderMode, setNewFolderMode] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  function buildGroups(l) {
    const folders={}, standalone=[];
    l.screens.forEach(s=>{ if(s.type!=='home') return; s.grid.forEach(row=>row.forEach(item=>{ if(!item) return; if(typeof item==='string') standalone.push(item); else if(item.type==='folder') folders[item.name]=[...(folders[item.name]||[]),...item.apps]; })); });
    return { standalone, folders, library:[...LIBRARY_DEFAULT] };
  }

  const pickApp = (nm, from) => {
    // Tapping the floating app a second time cancels the pick
    if (floating?.app === nm) { setFloating(null); return; }
    setFloating({ app:nm, from });
  };

  const dropInto = (dest) => {
    if (!floating) return;
    const { app, from } = floating;
    setGroups(prev => {
      const g = JSON.parse(JSON.stringify(prev));
      // Remove from source
      if (from==='standalone') g.standalone = g.standalone.filter(a=>a!==app);
      else if (from==='library') g.library = g.library.filter(a=>a!==app);
      else if (g.folders[from]) g.folders[from] = g.folders[from].filter(a=>a!==app);
      // Add to destination
      if (dest==='standalone') { if(!g.standalone.includes(app)) g.standalone.push(app); }
      else if (dest==='library') { if(!g.library.includes(app)) g.library.push(app); }
      else { if(!g.folders[dest]) g.folders[dest]=[]; if(!g.folders[dest].includes(app)) g.folders[dest].push(app); }
      return g;
    });
    setFloating(null);
  };

  const collapseFolder = (name) => {
    setGroups(prev=>{ const g=JSON.parse(JSON.stringify(prev)); (g.folders[name]||[]).forEach(a=>{if(!g.library.includes(a)) g.library.push(a);}); delete g.folders[name]; return g; });
  };

  const addNewFolder = () => {
    const name=newFolderName.trim(); if(!name) return;
    setGroups(prev=>({...prev, folders:{...prev.folders,[name]:[]}}));
    setNewFolderName(''); setNewFolderMode(false);
  };

  const PAGE_SIZE = 20;
  const standalonePages = Math.max(1, Math.ceil(groups.standalone.length/PAGE_SIZE));

  // GroupCard renders one section (Standalone, a folder, or App Library).
  // When a floating app exists, the card highlights as a drop target if the
  // app came from a different group.
  const GroupCard = ({ title, apps, groupKey, accent='#007AFF', isLibrary=false }) => {
    const isTarget = floating && floating.from !== groupKey;
    return (
      <div onClick={isTarget ? ()=>dropInto(groupKey) : undefined}
        style={{ background:isTarget?`${accent}10`:'white', border:`2px solid ${isTarget?accent:'#eee'}`, borderRadius:16, padding:'14px', transition:'all 0.15s', cursor:isTarget?'pointer':'default', marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <span style={{ fontSize:13, fontWeight:700, color:'#111' }}>{title}</span>
          <div style={{ display:'flex', gap:6, alignItems:'center' }}>
            {!isLibrary && groupKey!=='standalone' && (
              <button onClick={e=>{e.stopPropagation();collapseFolder(groupKey);}} style={{ padding:'3px 10px', borderRadius:8, border:'1.5px solid #FF3B3040', background:'#FF3B3008', color:'#FF3B30', fontSize:11, cursor:'pointer', fontWeight:600 }}>Move all to Library</button>
            )}
            {isTarget && <span style={{ fontSize:11, color:accent, fontWeight:700 }}>Drop here ↓</span>}
          </div>
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
          {apps.map(nm => {
            const isFloat = floating?.app === nm;
            return (
              <div key={nm} onClick={e=>{e.stopPropagation();pickApp(nm,groupKey);}} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, cursor:'pointer', opacity:isFloat?0.35:1, transform:isFloat?'scale(0.88)':'scale(1)', transition:'all 0.12s' }}>
                <div style={{ width:38, height:38, borderRadius:9, background:'#C7C7CC', boxShadow:isFloat?`0 0 0 2.5px ${accent}`:'0 1px 4px rgba(0,0,0,0.15)' }} />
                <span style={{ fontSize:10, color:'#555', textAlign:'center', maxWidth:42, overflow:'hidden', whiteSpace:'nowrap' }}>{nm}</span>
              </div>
            );
          })}
          {apps.length===0 && <span style={{ fontSize:13, color:'#ddd', fontStyle:'italic' }}>Empty — drop apps here</span>}
        </div>
        {groupKey==='standalone' && standalonePages>1 && (
          <div style={{ marginTop:10, padding:'6px 10px', background:'#f0f0f0', borderRadius:8, fontSize:11, color:'#999' }}>
            📄 {standalonePages} home screen pages — apps overflow automatically when a page fills (20 per screen)
          </div>
        )}
      </div>
    );
  };

  return (
    // Clicking the dark backdrop with a floating app drops it to standalone.
    // Without a floating app, backdrop click closes the editor.
    <div
      onClick={e=>{ if(e.target===e.currentTarget) floating ? dropInto('standalone') : onClose(); }}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', zIndex:200, display:'flex', alignItems:'flex-end', justifyContent:'center' }}>
      <div
        onClick={e=>e.stopPropagation()}
        style={{ width:'100%', maxWidth:640, maxHeight:'88vh', background:'#f7f7f7', borderRadius:'24px 24px 0 0', display:'flex', flexDirection:'column', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif', overflow:'hidden' }}>

        <div style={{ padding:'20px 24px 14px', borderBottom:'1px solid #eee', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <div style={{ fontSize:18, fontWeight:700, color:'#111' }}>Group Editor</div>
              {/* Status line doubles as instruction — changes when a pick is active */}
              <div style={{ fontSize:13, color:floating?'#007AFF':'#aaa', marginTop:2, fontWeight:floating?600:400 }}>
                {floating ? `Moving ${floating.app} — pick a group below` : 'Tap any app to move it'}
              </div>
            </div>
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              {/* Explicit "drop to standalone" button — always visible when floating,
                  so users don't have to hunt for the click target */}
              {floating && (
                <button onClick={()=>dropInto('standalone')} style={{ padding:'8px 14px', borderRadius:10, background:'#34C759', border:'none', color:'white', fontSize:13, fontWeight:700, cursor:'pointer' }}>
                  → Standalone
                </button>
              )}
              {!floating && (
                <button onClick={()=>setNewFolderMode(true)} style={{ padding:'8px 14px', borderRadius:10, background:'#007AFF', border:'none', color:'white', fontSize:13, fontWeight:600, cursor:'pointer' }}>+ New Folder</button>
              )}
              <button onClick={onClose} style={{ width:30, height:30, borderRadius:'50%', background:'#eee', border:'none', fontSize:14, cursor:'pointer' }}>✕</button>
            </div>
          </div>
          {newFolderMode && (
            <div style={{ display:'flex', gap:8, marginTop:12 }}>
              <input autoFocus value={newFolderName} onChange={e=>setNewFolderName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') addNewFolder(); if(e.key==='Escape'){setNewFolderMode(false);setNewFolderName('');}}} placeholder="Folder name..." style={{ flex:1, padding:'9px 12px', borderRadius:10, border:'2px solid #007AFF', fontSize:14, outline:'none' }} />
              <button onClick={addNewFolder} style={{ padding:'9px 16px', background:'#007AFF', color:'white', border:'none', borderRadius:10, fontSize:14, fontWeight:600, cursor:'pointer' }}>Create</button>
              <button onClick={()=>{setNewFolderMode(false);setNewFolderName('');}} style={{ padding:'9px 12px', background:'#eee', border:'none', borderRadius:10, fontSize:14, cursor:'pointer' }}>Cancel</button>
            </div>
          )}
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:'16px 20px' }}>
          <GroupCard title="Standalone" apps={groups.standalone} groupKey="standalone" accent="#34C759" />
          {Object.entries(groups.folders).map(([name,apps])=>(
            <GroupCard key={name} title={`📁 ${name}`} apps={apps} groupKey={name} accent="#5856D6" />
          ))}
          <GroupCard title="App Library" apps={groups.library} groupKey="library" accent="#FF9500" isLibrary />
        </div>

        <div style={{ padding:'12px 20px 24px', borderTop:'1px solid #eee', flexShrink:0 }}>
          {saveFlash && <div style={{ textAlign:'center', fontSize:12, color:'#34C759', fontWeight:600, marginBottom:8 }}>✓ Changes saved — Claude will use these groupings</div>}
          <button onClick={()=>{onSave(groups); setSaveFlash(true); setTimeout(onClose,700);}} style={{ width:'100%', padding:'14px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:15, fontWeight:700, cursor:'pointer' }}>Save & Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── My Layouts Screen ─────────────────────────────────────────────────────────
// The permanent collection — persists across sessions. Always contains at minimum
// the user's original layout (ORIGINAL_LAYOUT). User can rename, delete, and set
// any layout as the "active" one (what's currently on their phone or what they're
// targeting). Edit groups here opens FolderEditor in myLayouts-source mode.
function MyLayoutsScreen({ myLayouts, activeLayoutId, onSetActive, onEditGroups, onRename, onDelete, onNewSession, onViewSession }) {
  const [editingId,setEditingId]=useState(null);
  const [editingName,setEditingName]=useState('');
  const [screenIdxMap,setScreenIdxMap]=useState({});
  const startRename=(l)=>{ setEditingId(l.id); setEditingName(l.name); };
  const commitRename=(id)=>{ if(editingName.trim()) onRename(id,editingName.trim()); setEditingId(null); };

  return <div style={{ minHeight:'100vh', background:'#f5f5f7', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }}>
    <style>{'.lib-scroll::-webkit-scrollbar{display:none}'}</style>
    <div style={{ maxWidth:780, margin:'0 auto', padding:'48px 24px 60px' }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:36 }}>
        <div>
          <div style={{ fontSize:13, fontWeight:700, color:'#007AFF', letterSpacing:1, textTransform:'uppercase', marginBottom:6 }}>Homescreen Studio</div>
          <h1 style={{ fontSize:32, fontWeight:800, color:'#111', margin:0, letterSpacing:-0.5 }}>My Layouts</h1>
          <p style={{ fontSize:15, color:'#999', margin:'6px 0 0' }}>Your saved configurations — switch anytime</p>
        </div>
        <button onClick={onNewSession} style={{ padding:'12px 22px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:15, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 16px rgba(0,122,255,0.3)' }}>+ New Session</button>
      </div>
      {myLayouts.length===0
        ? <div style={{ textAlign:'center', padding:'80px 0' }}>
            <div style={{ fontSize:48, marginBottom:16 }}>📱</div>
            <div style={{ fontSize:20, fontWeight:700, color:'#333', marginBottom:8 }}>No layouts yet</div>
            <div style={{ fontSize:15, color:'#aaa', marginBottom:28 }}>Start a session to generate your first layout</div>
            <button onClick={onNewSession} style={{ padding:'14px 28px', background:'#007AFF', color:'white', border:'none', borderRadius:14, fontSize:16, fontWeight:700, cursor:'pointer' }}>Start your first session →</button>
          </div>
        : <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:20 }}>
            {myLayouts.map(l=>{
              const isActive=l.id===activeLayoutId, screenIdx=screenIdxMap[l.id]||0;
              const isOriginal = l.id === 'original';
              return <div key={l.id} style={{ background:'white', borderRadius:20, overflow:'hidden', border:`2px solid ${isActive?'#34C759':isOriginal?'#007AFF40':'#eee'}`, boxShadow:isActive?'0 0 0 4px rgba(52,199,89,0.12)':isOriginal?'0 0 0 3px rgba(0,122,255,0.08)':'0 4px 16px rgba(0,0,0,0.06)', transition:'all 0.2s' }}>
                <div style={{ padding:'16px 16px 8px', background:isOriginal?'linear-gradient(180deg,#eef4ff,#f4f8ff)':'linear-gradient(180deg,#f0f2f5,#f8f8f8)', display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <div style={{ alignSelf:'stretch', display:'flex', gap:6 }}>
                    {isOriginal&&<div style={{ background:'#007AFF', color:'white', fontSize:10, fontWeight:700, padding:'2px 10px', borderRadius:10, letterSpacing:0.5 }}>📱 IMPORTED</div>}
                    {isActive&&<div style={{ background:'#34C759', color:'white', fontSize:10, fontWeight:700, padding:'2px 10px', borderRadius:10, letterSpacing:0.5 }}>● ACTIVE</div>}
                  </div>
                  <IPhonePreview layout={l} screenIdx={screenIdx} scale={0.6} />
                  {l.screens.length>1&&<div style={{ display:'flex', gap:6, alignItems:'center' }}>
                    <button onClick={()=>setScreenIdxMap(m=>({...m,[l.id]:Math.max(0,(m[l.id]||0)-1)}))} disabled={screenIdx===0} style={{ width:24, height:24, borderRadius:'50%', border:'none', background:screenIdx>0?'#e0e0e0':'transparent', color:screenIdx>0?'#333':'transparent', cursor:screenIdx>0?'pointer':'default', fontSize:13, fontFamily:'Georgia,serif' }}>‹</button>
                    {l.screens.map((_,i)=><div key={`ml-dot-${l.id}-${i}`} style={{ width:i===screenIdx?12:5, height:5, borderRadius:3, background:i===screenIdx?'#111':'#ddd', transition:'all 0.2s' }} />)}
                    <button onClick={()=>setScreenIdxMap(m=>({...m,[l.id]:Math.min(l.screens.length-1,(m[l.id]||0)+1)}))} disabled={screenIdx>=l.screens.length-1} style={{ width:24, height:24, borderRadius:'50%', border:'none', background:screenIdx<l.screens.length-1?'#e0e0e0':'transparent', color:screenIdx<l.screens.length-1?'#333':'transparent', cursor:screenIdx<l.screens.length-1?'pointer':'default', fontSize:13, fontFamily:'Georgia,serif' }}>›</button>
                  </div>}
                </div>
                <div style={{ padding:'12px 14px 14px' }}>
                  {editingId===l.id
                    ? <input autoFocus value={editingName} onChange={e=>setEditingName(e.target.value)} onBlur={()=>commitRename(l.id)} onKeyDown={e=>{if(e.key==='Enter') commitRename(l.id); if(e.key==='Escape') setEditingId(null);}}
                        style={{ width:'100%', fontSize:15, fontWeight:700, color:'#111', border:'none', borderBottom:'2px solid #007AFF', outline:'none', background:'transparent', marginBottom:8, padding:'2px 0', boxSizing:'border-box' }} />
                    : <div onClick={()=>startRename(l)} style={{ fontSize:15, fontWeight:700, color:'#111', marginBottom:4, cursor:'text', display:'flex', alignItems:'center', gap:6 }}>{l.name} <span style={{ fontSize:11, color:'#ccc' }}>✎</span></div>
                  }
                  <div style={{ fontSize:12, color:'#bbb', marginBottom:12 }}>{l.tagline}</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                    <button onClick={()=>onSetActive(l.id)} style={{ width:'100%', padding:'8px', borderRadius:10, border:`1.5px solid ${isActive?'#34C75940':'#e8e8e8'}`, background:isActive?'#34C75912':'transparent', color:isActive?'#34C759':'#555', fontSize:13, fontWeight:600, cursor:'pointer', transition:'all 0.15s' }}>
                      {isActive?'✓ Active layout':'Set as active'}
                    </button>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={()=>onEditGroups(l)} style={{ flex:1, padding:'7px', borderRadius:10, border:'1.5px solid #e8e8e8', background:'transparent', color:'#555', fontSize:12, fontWeight:500, cursor:'pointer' }}>Edit groups</button>
                      <button onClick={()=>onDelete(l.id)} style={{ width:34, height:34, borderRadius:10, border:'1.5px solid #FF3B3030', background:'#FF3B3008', color:'#FF3B30', fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
                    </div>
                  </div>
                </div>
              </div>;
            })}
          </div>
      }
      {onViewSession&&<div style={{ marginTop:48, paddingTop:32, borderTop:'2px solid #eee' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <div><div style={{ fontSize:16, fontWeight:700, color:'#333' }}>Current session</div><div style={{ fontSize:13, color:'#aaa' }}>Layouts saved this session — promote any to My Layouts</div></div>
          <button onClick={onViewSession} style={{ padding:'8px 16px', background:'transparent', border:'1.5px solid #ddd', borderRadius:10, fontSize:13, color:'#555', cursor:'pointer' }}>View session →</button>
        </div>
      </div>}
    </div>
  </div>;
}

// ─── Edit diff builder ─────────────────────────────────────────────────────────
// Produces a human-readable list of structural changes the user made in FolderEditor.
// This text appears in SessionReview under "What Claude is reading" and is also
// packaged into the AI context object as editDiffs[layoutId].
function buildEditSummary(layout, editedGroups) {
  const origStandalone=[], origFolders={};
  layout.screens.forEach(s=>{ if(s.type!=='home') return; s.grid.forEach(row=>row.forEach(item=>{ if(!item) return; if(typeof item==='string') origStandalone.push(item); else if(item.type==='folder') origFolders[item.name]=[...(origFolders[item.name]||[]),...item.apps]; })); });
  const changes=[];
  Object.entries(origFolders).forEach(([fn,apps])=>apps.forEach(app=>{ if(editedGroups.standalone.includes(app)) changes.push(`${app} → standalone (was in ${fn})`); }));
  origStandalone.forEach(app=>Object.entries(editedGroups.folders).forEach(([fn,apps])=>{ if(apps.includes(app)) changes.push(`${app} → ${fn} folder`); }));
  Object.keys(origFolders).forEach(fn=>{ if(!editedGroups.folders[fn]) changes.push(`Removed ${fn} folder`); });
  Object.keys(editedGroups.folders).forEach(fn=>{ if(!origFolders[fn]) changes.push(`New folder: ${fn}`); });
  editedGroups.library.forEach(app=>{ if(!LIBRARY_DEFAULT.includes(app)&&(origStandalone.includes(app)||Object.values(origFolders).some(a=>a.includes(app)))) changes.push(`${app} → App Library`); });
  return changes;
}

// ─── Session Learning ──────────────────────────────────────────────────────────
// Derives human-readable learning bullets from raw session data.
// Hardcoded logic for now — in production, Claude generates these per session.
function buildSessionLearning(saved, sessionEdits, feedback) {
  const lines = [];
  if (!saved.length) return lines;
  const goodApp = saved.filter(l=>feedback[l.id]?.apps);
  const goodLayout = saved.filter(l=>feedback[l.id]?.layout);
  const bothDots = saved.filter(l=>feedback[l.id]?.apps&&feedback[l.id]?.layout);
  const edited = saved.filter(l=>sessionEdits[l.id]);
  if (saved.length>=3) lines.push(`${saved.length} layouts saved → strong interest signal; Claude will favor ${saved.slice(0,2).map(l=>l.name).join(' and ')} style`);
  else if (saved.length) lines.push(`${saved.length} layout${saved.length>1?'s':''} saved → Claude sees interest in ${[...new Set(saved.map(l=>l.tag))].join(', ')} styles`);
  if (bothDots.length) lines.push(`Both dots marked on ${bothDots.map(l=>l.name).join(', ')} → these are strong seeds; both app selection and structure weighted up`);
  else {
    if (goodApp.length) lines.push(`Good app picks on ${goodApp.map(l=>l.name).join(', ')} → those app selections weighted heavily in the next batch`);
    if (goodLayout.length) lines.push(`Layout feels right on ${goodLayout.map(l=>l.name).join(', ')} → density and folder structure from these layouts weighted up`);
  }
  if (edited.length) lines.push(`${edited.length} manual edit${edited.length>1?'s':''} made → your folder groupings treated as high-fidelity preference signal`);
  return lines;
}

// ─── Session Review ────────────────────────────────────────────────────────────
// Post-swipe screen where the user reviews what they saved, edits groupings,
// selects layouts to use as seeds for a new Claude generation, and promotes
// layouts to My Layouts. Can render full-page (after all cards swiped) or as
// a bottom sheet (opened mid-session from the header).
function SessionReview({ saved, sessionEdits, feedback, onEditLayout, onSaveToMyLayouts, onGenerate, onFreshSet, onReset, onViewMyLayouts, onClose }) {
  const [selected,setSelected]=useState(new Set());
  const [note,setNote]=useState('');
  const [screenIdxMap,setScreenIdxMap]=useState({});
  const [promoted,setPromoted]=useState(new Set());
  const toggleSel=(id)=>setSelected(p=>{ const n=new Set(p); n.has(id)?n.delete(id):n.add(id); return n; });
  const promote=(l)=>{ onSaveToMyLayouts(l); setPromoted(p=>new Set([...p,l.id])); };
  const selectedLayouts=saved.filter(l=>selected.has(l.id));
  const summaryLines=selectedLayouts.map(l=>{ const edits=sessionEdits[l.id]; if(!edits) return {name:l.name,edited:false,changes:[]}; return {name:l.name,edited:true,changes:buildEditSummary(l,edits)}; });
  const isSheet=!!onClose;
  return <div style={{ ...(isSheet?{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', zIndex:300, display:'flex', alignItems:'flex-end', justifyContent:'center' }:{ minHeight:'100vh', background:'#f5f5f7' }), fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif' }} onClick={isSheet?e=>{ if(e.target===e.currentTarget) onClose(); }:undefined}>
    <div style={{ ...(isSheet?{ width:'100%', maxWidth:800, maxHeight:'92vh', borderRadius:'24px 24px 0 0', display:'flex', flexDirection:'column', background:'#f5f5f7', overflow:'hidden' }:{ maxWidth:800, margin:'0 auto', padding:'48px 24px 60px' }) }}>
      <div style={{ padding:isSheet?'24px 28px 16px':'0 0 28px', flexShrink:0, borderBottom:isSheet?'1px solid #eee':'none' }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
          <div>
            <h1 style={{ fontSize:24, fontWeight:800, color:'#111', margin:'0 0 6px', letterSpacing:-0.3 }}>{saved.length} layout{saved.length!==1?'s':''} saved</h1>
            <p style={{ fontSize:14, color:'#888', margin:0, lineHeight:1.5 }}>{selected.size===0?'Edit any layout to refine it, then select one or more to generate new layouts from them.':`${selected.size} selected — Claude will use ${selected.size===1?'this':'these'} as the seed for the next batch.`}</p>
          </div>
          <div style={{ display:'flex', gap:8, flexShrink:0, marginLeft:16 }}>
            {!isSheet&&<button onClick={onViewMyLayouts} style={{ padding:'8px 16px', background:'white', border:'1.5px solid #ddd', borderRadius:12, fontSize:13, color:'#555', cursor:'pointer', fontWeight:500 }}>My Layouts →</button>}
            {isSheet&&<button onClick={onClose} style={{ width:32, height:32, borderRadius:'50%', background:'#e8e8e8', border:'none', fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>}
          </div>
        </div>
      </div>
      <div style={{ ...(isSheet?{ flex:1, overflowY:'auto' }:{}), padding:isSheet?'20px 24px':'0' }}>
        {(()=>{ const learning=buildSessionLearning(saved,sessionEdits,feedback||{}); return learning.length>0&&(
          <div style={{ background:'white', border:'1.5px solid #007AFF20', borderRadius:16, padding:'14px 18px', marginBottom:20 }}>
            <div style={{ fontSize:11, fontWeight:700, color:'#007AFF', letterSpacing:0.8, textTransform:'uppercase', marginBottom:10 }}>What Claude learned this session</div>
            {learning.map((line,i)=>(
              <div key={i} style={{ display:'flex', gap:8, alignItems:'flex-start', marginBottom:i<learning.length-1?6:0 }}>
                <span style={{ fontSize:12, color:'#007AFF', marginTop:1, flexShrink:0 }}>—</span>
                <span style={{ fontSize:12, color:'#555', lineHeight:1.5 }}>{line}</span>
              </div>
            ))}
          </div>
        ); })()}

        {saved.length===0
          ? <div style={{ textAlign:'center', padding:'48px 0', color:'#bbb' }}>No layouts saved yet — keep swiping</div>
          : <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:16, marginBottom:28 }}>
              {saved.map(l=>{ const isSel=selected.has(l.id), isEdited=!!sessionEdits[l.id], isPromoted=promoted.has(l.id), screenIdx=screenIdxMap[l.id]||0;
                return <div key={l.id} onClick={()=>toggleSel(l.id)} style={{ background:'white', borderRadius:18, overflow:'hidden', border:`2.5px solid ${isSel?'#007AFF':'#eee'}`, boxShadow:isSel?'0 0 0 4px rgba(0,122,255,0.1)':'0 4px 14px rgba(0,0,0,0.06)', cursor:'pointer', transition:'all 0.15s', position:'relative' }}>
                  <div style={{ position:'absolute', top:10, left:10, zIndex:10, width:22, height:22, borderRadius:'50%', background:isSel?'#007AFF':'white', border:`2px solid ${isSel?'#007AFF':'#ccc'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:'white', boxShadow:'0 1px 4px rgba(0,0,0,0.15)', transition:'all 0.15s' }}>{isSel&&'✓'}</div>
                  {isEdited&&<div style={{ position:'absolute', top:10, right:10, zIndex:10, background:'#FF9500', color:'white', fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:8 }}>✎ Edited</div>}
                  <div style={{ padding:'28px 14px 8px', background:'linear-gradient(180deg,#f0f2f5,#f8f8f8)', display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                    <IPhonePreview layout={l} screenIdx={screenIdx} scale={0.58} />
                    {l.screens.length>1&&<div style={{ display:'flex', gap:5, alignItems:'center' }}>
                      <button onMouseDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setScreenIdxMap(m=>({...m,[l.id]:Math.max(0,(m[l.id]||0)-1)}))}} disabled={screenIdx===0} style={{ width:22, height:22, borderRadius:'50%', border:'none', background:screenIdx>0?'#ddd':'transparent', color:screenIdx>0?'#333':'transparent', cursor:screenIdx>0?'pointer':'default', fontSize:12, fontFamily:'Georgia,serif' }}>‹</button>
                      {l.screens.map((_,i)=><div key={`sr-dot-${l.id}-${i}`} style={{ width:i===screenIdx?10:4, height:4, borderRadius:2, background:i===screenIdx?'#555':'#ccc', transition:'all 0.2s' }} />)}
                      <button onMouseDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setScreenIdxMap(m=>({...m,[l.id]:Math.min(l.screens.length-1,(m[l.id]||0)+1)}))}} disabled={screenIdx>=l.screens.length-1} style={{ width:22, height:22, borderRadius:'50%', border:'none', background:screenIdx<l.screens.length-1?'#ddd':'transparent', color:screenIdx<l.screens.length-1?'#333':'transparent', cursor:screenIdx<l.screens.length-1?'pointer':'default', fontSize:12, fontFamily:'Georgia,serif' }}>›</button>
                    </div>}
                  </div>
                  <div style={{ padding:'10px 14px 14px' }}>
                    <div style={{ fontSize:14, fontWeight:700, color:'#111', marginBottom:10 }}>{l.name}</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                      <button onMouseDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onEditLayout(l);}} style={{ width:'100%', padding:'7px', borderRadius:9, border:'1.5px solid #e0e0e0', background:'white', color:'#333', fontSize:12, fontWeight:600, cursor:'pointer' }}>{isEdited?'✎ Edit again':'Edit groups'}</button>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onMouseDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();promote(l);}} style={{ flex:1, padding:'6px', borderRadius:9, border:`1.5px solid ${isPromoted?'#34C75940':'#e0e0e0'}`, background:isPromoted?'#34C75910':'white', color:isPromoted?'#34C759':'#555', fontSize:11, fontWeight:600, cursor:'pointer' }}>{isPromoted?'✓ Saved':'Save to My Layouts'}</button>
                        <button onMouseDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} style={{ padding:'6px 10px', borderRadius:9, border:'1.5px solid #e0e0e0', background:'white', color:'#007AFF', fontSize:11, fontWeight:600, cursor:'pointer' }}>Send →</button>
                      </div>
                    </div>
                  </div>
                </div>;
              })}
            </div>
        }
        <div style={{ background:'white', borderRadius:18, border:'2px solid #e8e8e8', overflow:'hidden', marginBottom:16 }}>
          {selected.size>0&&<div style={{ padding:'18px 20px', borderBottom:'1px solid #f0f0f0', background:'#f9f9ff' }}>
            <div style={{ fontSize:12, fontWeight:700, color:'#007AFF', letterSpacing:0.8, textTransform:'uppercase', marginBottom:12 }}>What Claude is reading</div>
            {summaryLines.map(({name,edited,changes},i)=>(
              <div key={i} style={{ marginBottom:i<summaryLines.length-1?12:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                  <span style={{ fontSize:14, fontWeight:700, color:'#111' }}>{name}</span>
                  {edited?<span style={{ fontSize:11, background:'#FF9500', color:'white', padding:'1px 8px', borderRadius:8, fontWeight:600 }}>✎ edited</span>:<span style={{ fontSize:11, color:'#aaa' }}>as generated</span>}
                </div>
                {edited&&changes.length>0&&<div style={{ paddingLeft:12, borderLeft:'2px solid #FF950040' }}>{changes.map((c,j)=><div key={j} style={{ fontSize:12, color:'#777', marginBottom:2 }}>— {c}</div>)}</div>}
              </div>
            ))}
          </div>}
          <div style={{ padding:'16px 20px' }}>
            {selected.size>0
              ? <><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional: anything specific for this batch?" rows={2} style={{ width:'100%', padding:'10px', borderRadius:10, border:'1.5px solid #e8e8e8', fontSize:14, fontFamily:'-apple-system,sans-serif', resize:'none', outline:'none', boxSizing:'border-box', lineHeight:1.5, color:'#111', marginBottom:12 }} />
                <button onClick={()=>onGenerate(selected,note)} style={{ width:'100%', padding:'14px', background:'#007AFF', color:'white', border:'none', borderRadius:12, fontSize:15, fontWeight:700, cursor:'pointer' }}>Generate based on {selected.size} selected layout{selected.size>1?'s':''} →</button></>
              : <div style={{ textAlign:'center', padding:'8px 0', color:'#bbb', fontSize:14 }}>Select layouts above to generate a new batch</div>
            }
          </div>
        </div>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <button onClick={onFreshSet} style={{ flex:1, minWidth:140, padding:'12px 16px', background:'white', color:'#555', border:'1.5px solid #e8e8e8', borderRadius:12, fontSize:13, fontWeight:600, cursor:'pointer', textAlign:'center' }}>Fresh random set</button>
          {!isSheet&&<button onClick={onViewMyLayouts} style={{ flex:1, minWidth:140, padding:'12px 16px', background:'white', color:'#007AFF', border:'1.5px solid #007AFF30', borderRadius:12, fontSize:13, fontWeight:600, cursor:'pointer', textAlign:'center' }}>My Layouts →</button>}
          <button onClick={onReset} style={{ flex:1, minWidth:140, padding:'12px 16px', background:'transparent', border:'1.5px solid #eee', color:'#bbb', borderRadius:12, fontSize:13, cursor:'pointer', textAlign:'center' }}>Start over</button>
        </div>
      </div>
    </div>
  </div>;
}

// ─── Main orchestrator ─────────────────────────────────────────────────────────
// All app state lives here. The step machine drives which screen is shown.
//
// Step order:
//   myLayouts → anchor → page1-review → library-gate → prompt → tinder → session-review
//
// State that gets packaged into Claude's context object when the AI call fires:
//   anchors, demotedFromPage1, rescued (from library gate), feedback, sessionEdits,
//   plus the swipe history (saved/skipped layout ids).
export default function HomescreenTinder() {
  const [step, setStep] = useState('myLayouts');
  const [anchors, setAnchors] = useState(new Set());
  const [demotedFromPage1, setDemotedFromPage1] = useState(new Set());
  const [rescued, setRescued] = useState(new Set());
  const [cardIdx, setCardIdx] = useState(0);
  const [sessionSaved, setSessionSaved] = useState([]);
  const [feedback, setFeedback] = useState({});
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [guaranteed, setGuaranteed] = useState(new Set());
  const [forcedSwipe, setForcedSwipe] = useState(null);
  const [sessionEdits, setSessionEdits] = useState({});
  // folderEditorTarget tracks which layout is open in the editor and from where.
  // folderEditorKey increments every time the editor is opened, forcing a fully
  // fresh component instance (and fresh useState) even for the same layout.
  const [folderEditorTarget, setFolderEditorTarget] = useState(null);
  const [folderEditorKey, setFolderEditorKey] = useState(0);
  const [sessionReviewOpen, setSessionReviewOpen] = useState(false);
  const [myLayouts, setMyLayouts] = useState([ORIGINAL_LAYOUT]);
  const [activeLayoutId, setActiveLayoutId] = useState('original');
  // showOnloadOverlay: true on first launch, dismissed by user or auto-timeout.
  const [showOnloadOverlay, setShowOnloadOverlay] = useState(true);

  const layouts = LAYOUTS;
  const done = cardIdx >= layouts.length;
  const libraryApps = LIBRARY_DEFAULT.filter(a => !rescued.has(a) && !anchors.has(a) && !guaranteed.has(a));

  const handleSwipe = (dir) => {
    if (dir==='right') setSessionSaved(p=>[...p, layouts[cardIdx]]);
    setForcedSwipe(null);
    setTimeout(()=>setCardIdx(i=>i+1), 10);
  };
  const handleFeedback = (layoutId, key, val) => setFeedback(p=>({...p,[layoutId]:{...(p[layoutId]||{}),[key]:val}}));
  const toggleGuaranteed = (nm) => setGuaranteed(prev=>{ const n=new Set(prev); n.has(nm)?n.delete(nm):n.add(nm); return n; });
  const rescueFromLibrary = (nm) => { setGuaranteed(p=>{ const n=new Set(p); n.add(nm); return n; }); setRescued(p=>{ const n=new Set(p); n.add(nm); return n; }); };
  const saveSessionEdit = (layoutId, groups) => setSessionEdits(p=>({...p,[layoutId]:groups}));
  const saveToMyLayouts = (l) => { if(myLayouts.find(m=>m.id===l.id)) return; setMyLayouts(p=>[...p,{...l,savedAt:Date.now()}]); };
  const renameLayout = (id, name) => setMyLayouts(p=>p.map(l=>l.id===id?{...l,name}:l));
  const deleteLayout = (id) => { setMyLayouts(p=>p.filter(l=>l.id!==id)); if(activeLayoutId===id) setActiveLayoutId(null); };
  const saveMyLayoutGroups = (id, groups) => setMyLayouts(p=>p.map(l=>l.id===id?{...l,savedGroups:groups}:l));

  const openFolderEditor = (layout, source) => {
    setFolderEditorKey(k=>k+1); // force fresh FolderEditor instance
    setFolderEditorTarget({ layout, source });
  };
  const closeFolderEditor = () => setFolderEditorTarget(null);
  const saveFolderEdits = (groups) => {
    const { layout, source } = folderEditorTarget;
    if (source==='myLayouts') saveMyLayoutGroups(layout.id, groups);
    else saveSessionEdit(layout.id, groups);
  };

  const reset = () => {
    setStep('anchor'); setAnchors(new Set()); setDemotedFromPage1(new Set());
    setRescued(new Set()); setCardIdx(0); setSessionSaved([]);
    setFeedback({}); setGuaranteed(new Set()); setSessionEdits({});
    setSessionReviewOpen(false);
  };

  // ── Step routing ──
  if (step==='anchor') return <AnchorScreen onDone={a=>{ setAnchors(a); setStep('page1-review'); }} />;

  if (step==='page1-review') return <Page1ReviewScreen onDone={demoted=>{ setDemotedFromPage1(demoted); setStep('library-gate'); }} />;

  if (step==='library-gate') return <LibraryGate anchors={anchors} demotedFromPage1={demotedFromPage1} onDone={r=>{ setRescued(r); setStep('prompt'); }} />;

  if (step==='prompt') return <PromptScreen onDone={()=>{ setCardIdx(0); setStep('tinder'); }} />;

  if (step==='myLayouts') return (
    <>
      <MyLayoutsScreen myLayouts={myLayouts} activeLayoutId={activeLayoutId} onSetActive={setActiveLayoutId}
        onEditGroups={l=>openFolderEditor(l,'myLayouts')} onRename={renameLayout} onDelete={deleteLayout}
        onNewSession={()=>setStep('anchor')} onViewSession={sessionSaved.length>0?()=>setStep('session-review'):null} />
      {/* Onload overlay: appears once when the app first loads, explains that the device
          layout was read and is already saved. Dismissed by the user or auto-times out. */}
      {showOnloadOverlay && <OnloadOverlay onDismiss={()=>setShowOnloadOverlay(false)} />}
      {folderEditorTarget && <FolderEditor key={folderEditorKey} layout={folderEditorTarget.layout} savedGroups={folderEditorTarget.source==='myLayouts' ? myLayouts.find(l=>l.id===folderEditorTarget.layout.id)?.savedGroups : sessionEdits[folderEditorTarget.layout.id]} onSave={saveFolderEdits} onClose={closeFolderEditor} />}
    </>
  );

  if (step==='session-review') return (
    <>
      <SessionReview saved={sessionSaved} sessionEdits={sessionEdits} feedback={feedback}
        onEditLayout={l=>openFolderEditor(l,'review')}
        onSaveToMyLayouts={saveToMyLayouts}
        onGenerate={(sel,note)=>{ setCardIdx(0); setStep('tinder'); }}
        onFreshSet={()=>{ setSessionSaved([]); setSessionEdits({}); setCardIdx(0); setStep('tinder'); }}
        onReset={reset}
        onViewMyLayouts={()=>setStep('myLayouts')} />
      {folderEditorTarget && <FolderEditor key={folderEditorKey} layout={folderEditorTarget.layout} savedGroups={sessionEdits[folderEditorTarget.layout.id]} onSave={saveFolderEdits} onClose={closeFolderEditor} />}
    </>
  );

  if (step==='tinder') {
    // All cards swiped — navigate to session review on next tick to avoid render-during-render
    if (done) { setTimeout(()=>setStep('session-review'),0); return null; }

    return (
      <div style={{ width:'100vw', height:'100vh', background:'linear-gradient(160deg,#f0f2f5 0%,#e8eaf0 100%)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:'-apple-system,BlinkMacSystemFont,sans-serif', position:'relative', overflow:'hidden' }}>
        <style>{'.lib-scroll::-webkit-scrollbar{display:none}'}</style>

        <div style={{ position:'absolute', top:0, left:0, right:0, padding:'18px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', zIndex:50 }}>
          <button onClick={()=>setStep('myLayouts')} style={{ padding:'8px 16px', borderRadius:20, background:'white', border:'1.5px solid #e0e0e0', fontSize:13, fontWeight:600, color:'#555', cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>My Layouts</button>
          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            <button onClick={()=>setSidePanelOpen(true)} style={{ padding:'8px 16px', borderRadius:20, background:'white', border:'1.5px solid #e0e0e0', fontSize:13, fontWeight:600, color:'#555', cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>Apps</button>
            <button onClick={()=>setSessionReviewOpen(true)}
              style={{ padding:'8px 18px', borderRadius:20, background:sessionSaved.length>0?'#111':'white', border:sessionSaved.length>0?'none':'1.5px solid #e0e0e0', color:sessionSaved.length>0?'white':'#aaa', fontSize:13, fontWeight:700, cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', transition:'all 0.2s' }}>
              {sessionSaved.length>0?`Saved (${sessionSaved.length})`:'0 saved'}
            </button>
          </div>
        </div>

        <div style={{ position:'absolute', top:64, left:'50%', transform:'translateX(-50%)', display:'flex', gap:4, zIndex:50 }}>
          {layouts.map((_,i)=><div key={`prog-${i}`} style={{ width:i<cardIdx?20:5, height:5, borderRadius:3, background:i<cardIdx?'#007AFF':i===cardIdx?'#111':'#ccc', transition:'all 0.3s' }} />)}
        </div>

        <div style={{ position:'relative', width:340, height:560 }}>
          {layouts.slice(cardIdx, cardIdx+3).map((l, offset) => {
            const isTop = offset === 0;
            return <SwipeCard key={l.id} layout={l} idx={cardIdx+offset} total={layouts.length} isTop={isTop} stackPos={offset} forcedSwipe={isTop?forcedSwipe:null} onSwipe={isTop?handleSwipe:()=>{}} feedback={feedback[l.id]} onFeedback={(key,val)=>handleFeedback(l.id,key,val)} appList={libraryApps} />;
          })}
        </div>

        {sidePanelOpen && <SidePanel anchors={anchors} guaranteed={guaranteed} libraryApps={libraryApps} onToggle={toggleGuaranteed} onRescueFromLibrary={rescueFromLibrary} onClose={()=>setSidePanelOpen(false)} />}

        {sessionReviewOpen && (
          <>
            <SessionReview saved={sessionSaved} sessionEdits={sessionEdits} feedback={feedback}
              onEditLayout={l=>openFolderEditor(l,'review')}
              onSaveToMyLayouts={saveToMyLayouts}
              onGenerate={(sel,note)=>{ setCardIdx(0); setSessionReviewOpen(false); }}
              onFreshSet={()=>{ setSessionSaved([]); setSessionEdits({}); setCardIdx(0); setSessionReviewOpen(false); }}
              onReset={reset}
              onViewMyLayouts={()=>{ setStep('myLayouts'); setSessionReviewOpen(false); }}
              onClose={()=>setSessionReviewOpen(false)} />
            {folderEditorTarget && <FolderEditor key={folderEditorKey} layout={folderEditorTarget.layout} savedGroups={sessionEdits[folderEditorTarget.layout.id]} onSave={saveFolderEdits} onClose={closeFolderEditor} />}
          </>
        )}
      </div>
    );
  }

  return null;
}
