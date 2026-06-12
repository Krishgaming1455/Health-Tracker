import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getTodayPPL, getCurrentWeek, getPPLData, DAY_NAMES, WARMUP_DATA, WEEKLY_SPLIT } from '../data';

type PplDay = 'push'|'pull'|'legs';

export default function GymScreen() {
  const { pplChecked, setPplChecked, showWorkoutResetPrompt, setShowWorkoutResetPrompt, saveUserData } = useApp();
  const [activeTab, setActiveTab] = useState<PplDay>('push');
  const [gymTab, setGymTab] = useState<'tracker'|'weekly'>('tracker');
  const [openWarmups, setOpenWarmups] = useState<Record<PplDay, boolean>>({push:false,pull:false,legs:false});
  const [openDays, setOpenDays] = useState<Record<number,boolean>>({});

  const todayPPL = getTodayPPL();
  const week = getCurrentWeek();
  const todayName = DAY_NAMES[new Date().getDay()];

  useEffect(() => {
    if (todayPPL) setActiveTab(todayPPL);
  }, [todayPPL]);

  useEffect(() => {
    if (showWorkoutResetPrompt) {
      const hasChecked = Object.values(pplChecked).some(day => Object.values(day).some(Boolean));
      if (hasChecked && window.confirm("New day! Reset yesterday's workout checkboxes?\n[OK] = Reset  [Cancel] = Keep")) {
        setPplChecked({ push:{}, pull:{}, legs:{} });
        saveUserData();
      }
      setShowWorkoutResetPrompt(false);
    }
  }, [showWorkoutResetPrompt]);

  useEffect(() => {
    const todayIdx = WEEKLY_SPLIT.findIndex(d => d.day === todayName);
    if (todayIdx >= 0) setOpenDays({ [todayIdx]: true });
  }, []);

  const toggleExercise = (day: PplDay, key: string) => {
    const updated = {
      ...pplChecked,
      [day]: { ...pplChecked[day], [key]: !pplChecked[day][key] }
    };
    setPplChecked(updated);
    saveUserData();
  };

  const toggleWarmup = (day: PplDay) => {
    setOpenWarmups(prev => ({...prev, [day]: !prev[day]}));
  };

  const renderPPLPanel = (day: PplDay) => {
    const exs = getPPLData(day);
    const warmups = WARMUP_DATA[day] || [];
    const done = Object.values(pplChecked[day]).filter(Boolean).length;
    const total = exs.length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    return (
      <div className={`ppl-panel ${activeTab === day ? 'active' : ''}`} id={`ppl-${day}`}>
        <div className="workout-progress"><div className="workout-progress-fill" style={{width:`${pct}%`}}></div></div>
        <div style={{fontSize:12,color:done===total&&total>0?'var(--green)':'var(--muted)',marginBottom:18}}>
          {done} / {total} exercises completed{done===total&&total>0?' — Great work! 💪':''}
        </div>

        {warmups.length > 0 && (
          <div style={{marginBottom:20}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12,cursor:'pointer'}} onClick={() => toggleWarmup(day)}>
              <span style={{fontSize:18}}>🔥</span>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:'var(--accent3)'}}>WARM-UP PROTOCOL <span style={{fontSize:10,color:'var(--muted)',fontWeight:400}}>(~5–7 min) — tap to expand</span></div>
                <div style={{fontSize:11,color:'var(--muted)'}}>Never skip — cold muscles tear, warm muscles grow</div>
              </div>
            </div>
            {openWarmups[day] && (
              <div>
                {warmups.map((w, i) => (
                  <div key={i} style={{display:'flex',alignItems:'flex-start',gap:12,padding:'11px 14px',background:'rgba(255,107,68,.06)',border:'1px solid rgba(255,107,68,.15)',borderRadius:10,marginBottom:8}}>
                    <span style={{fontSize:20,flexShrink:0}}>{w.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:700,marginBottom:2}}>{w.name}</div>
                      <div style={{fontSize:11,color:'var(--accent3)',fontWeight:700,marginBottom:4}}>{w.duration}</div>
                      <div style={{fontSize:11,color:'var(--muted)',lineHeight:1.4}}>{w.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {exs.map((ex, i) => {
          const done = pplChecked[day][ex.name] || false;
          return (
            <div key={i} className="workout-exercise-item">
              <div className={`workout-checkbox ${done ? 'done' : ''}`} onClick={() => toggleExercise(day, ex.name)}></div>
              <div className="workout-ex-info">
                <div className="workout-ex-name" style={done ? {textDecoration:'line-through',opacity:.5} : {}}>{ex.name}</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:5,marginTop:3}}>
                  <span style={{fontSize:10,color:'var(--muted)',background:'var(--bg3)',border:'1px solid var(--border)',padding:'2px 7px',borderRadius:4}}>🎯 {ex.muscles}</span>
                  <span style={{fontSize:10,color:'var(--accent2)',background:'rgba(68,255,204,.07)',border:'1px solid rgba(68,255,204,.2)',padding:'2px 7px',borderRadius:4}}>🏋️ {ex.equipment}</span>
                </div>
                <div style={{fontSize:11,color:'var(--muted)',marginTop:5,lineHeight:1.4}}>{ex.note}</div>
              </div>
              <div className="workout-ex-badge">{ex.sets} × {ex.reps}</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="screen active">
      <div className="container section">
        <div className="section-title">GYM <span>TRACKER</span></div>
        <div className="section-sub">PPL system with Week A/B alternation — {week}eek {week} active</div>

        {/* Today's Banner */}
        <div style={{background:'var(--card)',border:`1px solid ${todayPPL ? 'rgba(240,255,68,.2)' : 'rgba(170,68,255,.2)'}`,borderRadius:13,padding:'16px 20px',marginBottom:24,display:'flex',alignItems:'center',gap:16}}>
          <span style={{fontSize:28}}>{todayPPL ? (todayPPL==='push'?'💪':todayPPL==='pull'?'🔥':'🦵') : '😴'}</span>
          <div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,letterSpacing:1,color:todayPPL?'var(--accent)':'var(--purple)'}}>
              {todayName} — {todayPPL ? `${todayPPL.charAt(0).toUpperCase()+todayPPL.slice(1)} Day` : 'Rest & Recovery Day'}
            </div>
            <div style={{fontSize:12,color:'var(--muted)'}}>
              {todayPPL ? `Week ${week} programme · ${getPPLData(todayPPL).length} exercises + warmup` : 'Light stretch or walk only. Muscles grow during rest.'}
            </div>
          </div>
        </div>

        {/* Sub tabs */}
        <div className="sub-tabs" style={{marginBottom:16}}>
          <button className={`sub-tab ${gymTab==='tracker'?'active':''}`} onClick={() => setGymTab('tracker')}>💪 Workout Tracker</button>
          <button className={`sub-tab ${gymTab==='weekly'?'active':''}`} onClick={() => setGymTab('weekly')}>📅 Weekly Plan</button>
        </div>

        {gymTab === 'tracker' ? (
          <>
            {/* PPL tabs */}
            <div className="sub-tabs">
              {(['push','pull','legs'] as PplDay[]).map(day => (
                <button key={day} id={`tab-${day}`} className={`ppl-tab ${activeTab===day?'active':''}`} onClick={() => setActiveTab(day)}>
                  {day==='push'?'💪 Push':day==='pull'?'🔥 Pull':'🦵 Legs'}
                </button>
              ))}
            </div>
            {renderPPLPanel('push')}
            {renderPPLPanel('pull')}
            {renderPPLPanel('legs')}
          </>
        ) : (
          <div id="weekly-split">
            {WEEKLY_SPLIT.map((d, i) => {
              const isToday = d.day === todayName;
              const isOpen = openDays[i] !== undefined ? openDays[i] : isToday;
              return (
                <div key={d.day} className={`plan-day-card ${isOpen ? 'open' : ''}`} style={isToday ? {borderColor:d.color,boxShadow:'0 0 18px rgba(68,255,204,.08)'} : {}}>
                  <div className="plan-day-header" onClick={() => setOpenDays(prev => ({...prev, [i]: !isOpen}))}>
                    <div>
                      <div className="plan-day-name" style={{color:d.color}}>
                        {d.day}
                        {isToday && <span style={{fontSize:10,background:d.color,color:'#000',padding:'2px 7px',borderRadius:4,fontWeight:800,verticalAlign:'middle',marginLeft:8}}>TODAY</span>}
                      </div>
                      <div className="plan-day-focus">{d.focus}</div>
                    </div>
                    <span style={{color:'var(--muted)',fontSize:13}}>{isOpen ? '▲' : '▼'}</span>
                  </div>
                  <div className="plan-day-body">
                    {d.exs.map((e, j) => (
                      <div key={j} className="plan-exercise-row">
                        <span className="plan-ex-name">{e.n}</span>
                        <span className="plan-ex-sets">{e.s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
