import React from 'react';
import { useApp } from '../context/AppContext';
import { getTodayPPL, DAY_NAMES } from '../data';

export default function HomeScreen() {
  const { setScreen, profile, isGuest, currentUser } = useApp();
  const todayPPL = getTodayPPL();
  const todayName = DAY_NAMES[new Date().getDay()];
  const typeLabels: Record<string,string> = {push:'Push Day 💪', pull:'Pull Day 🔥', legs:'Legs Day 🦵'};
  const displayName = isGuest ? 'Guest' : (profile.name || currentUser?.email || '');

  return (
    <div className="screen active">
      <div className="home-hero">
        <div className="container">
          <div className="hero-title">
            FIT<span>FORGE</span>
          </div>
          <div className="hero-sub">
            Your complete gym & diet system — PPL tracker, personalised meal plans, BMI analysis, and recovery protocols. All in one place.
          </div>
          {displayName && (
            <div style={{background:'rgba(240,255,68,.07)',border:'1px solid rgba(240,255,68,.15)',borderRadius:12,padding:'10px 20px',display:'inline-block',marginBottom:24,fontSize:14}}>
              👋 Welcome back, <strong style={{color:'var(--accent)'}}>{displayName}</strong>
            </div>
          )}
          <div style={{display:'flex',gap:12,flexWrap:'wrap',justifyContent:'center',marginBottom:32}}>
            <button className="btn-primary" onClick={() => setScreen('gym')}>💪 Today's Workout</button>
            <button className="btn-secondary" onClick={() => setScreen('diet')}>🥗 Diet Planner</button>
          </div>
          {todayPPL ? (
            <div style={{background:'rgba(240,255,68,.06)',border:'1px solid rgba(240,255,68,.2)',borderRadius:13,padding:'14px 20px',display:'inline-block'}}>
              <div style={{fontSize:12,color:'var(--muted)',marginBottom:4,textTransform:'uppercase',letterSpacing:1,fontWeight:700}}>Today — {todayName}</div>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1,color:'var(--accent)'}}>{typeLabels[todayPPL]}</div>
            </div>
          ) : (
            <div style={{background:'rgba(170,68,255,.06)',border:'1px solid rgba(170,68,255,.2)',borderRadius:13,padding:'14px 20px',display:'inline-block'}}>
              <div style={{fontSize:12,color:'var(--muted)',marginBottom:4,textTransform:'uppercase',letterSpacing:1,fontWeight:700}}>Today — {todayName}</div>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1,color:'var(--purple)'}}>😴 Rest & Recovery Day</div>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{paddingBottom:60}}>
        <div className="feature-grid">
          {[
            {icon:'💪',title:'PPL TRACKER',desc:'Push Pull Legs workout tracker with Week A/B alternation, warmup protocols, and progress checkboxes.',screen:'gym' as const},
            {icon:'🥗',title:'DIET PLANNER',desc:'Get a personalised Indian meal plan based on your weight, goal, and diet type. 6 meals with exact macros.',screen:'diet' as const},
            {icon:'⚖️',title:'BMI & PROFILE',desc:'Calculate BMI, TDEE, and get smart recommendations. AI analysis of your stats.',screen:'profile' as const},
            {icon:'🩹',title:'RECOVERY DESK',desc:'Injury and soreness protocols for back, knees, and shoulders. What to avoid and what to do instead.',screen:'recovery' as const},
            {icon:'🧠',title:'MYTH BUSTERS',desc:'12 common gym & diet myths debunked with evidence. Stop training on bro-science.',screen:'myths' as const},
            {icon:'🍎',title:'FOOD TRACKER',desc:'Log meals, track calories, protein, carbs, fat, and micronutrients with real-time ring display.',screen:'diet' as const},
          ].map(f => (
            <div key={f.title} className="feature-card" onClick={() => setScreen(f.screen)}>
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>

        <div style={{marginTop:48,background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:28}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:2,marginBottom:18}}>
            THE <span style={{color:'var(--accent)'}}>PPL</span> SYSTEM
          </div>
          <div className="grid3">
            {[
              {color:'var(--accent3)',day:'Mon / Thu',focus:'PUSH',desc:'Chest · Shoulders · Triceps',note:'Week A = DB Focus · Week B = Barbell Heavy'},
              {color:'var(--blue)',day:'Tue / Fri',focus:'PULL',desc:'Back · Biceps · Rear Delts',note:'Week A = Machine/Cable · Week B = Free Weights'},
              {color:'var(--green)',day:'Wed / Sat',focus:'LEGS',desc:'Quads · Glutes · Hamstrings',note:'Week A = DB/Machine · Week B = Barbell'},
            ].map(d => (
              <div key={d.focus} style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:11,padding:18}}>
                <div style={{fontSize:11,color:'var(--muted)',textTransform:'uppercase',letterSpacing:.8,fontWeight:700,marginBottom:6}}>{d.day}</div>
                <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:2,color:d.color,marginBottom:4}}>{d.focus}</div>
                <div style={{fontSize:13,fontWeight:600,marginBottom:6}}>{d.desc}</div>
                <div style={{fontSize:11,color:'var(--muted)'}}>{d.note}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop:18,padding:14,background:'rgba(68,255,204,.06)',border:'1px solid rgba(68,255,204,.15)',borderRadius:9,fontSize:12,color:'var(--muted)',lineHeight:1.6}}>
            <strong style={{color:'var(--accent2)'}}>Sunday = REST.</strong> Muscles grow during recovery, not during training. The workout creates the stimulus — sleep and rest days create the adaptation.
          </div>
        </div>
      </div>
    </div>
  );
}
