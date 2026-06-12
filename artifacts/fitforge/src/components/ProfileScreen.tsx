import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getCalcValues } from '../data';

const GOAL_TAGS = ['💪 Gain Muscle & Weight','🔥 Lose Fat','🏋️ Get Stronger & Athletic','⚖️ Maintain & Recompose'];
const INJURY_TAGS = ['Lower Back','Knees','Shoulders','None'];

export default function ProfileScreen() {
  const { profile, setProfile, targetCal, targetProtein, setTargetCal, setTargetProtein, saveUserData, isGuest } = useApp();
  const [bmiResult, setBmiResult] = useState<React.ReactNode | null>(null);
  const [aiResult, setAiResult] = useState<React.ReactNode | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const calcBMI = () => {
    const w = parseFloat(profile.weight);
    const h = parseFloat(profile.height);
    if (!w || !h) return;
    const age = parseFloat(profile.age) || 25;
    const goalMap: Record<string,string> = {
      '💪 Gain Muscle & Weight':'gain','🔥 Lose Fat':'loss',
      '🏋️ Get Stronger & Athletic':'strength','⚖️ Maintain & Recompose':'maintenance'
    };
    const goal = goalMap[profile.goalTag] || 'maintenance';
    const calc = getCalcValues(w, h, age, goal, 'moderate');
    const { bmi, tdee, calTarget, proteinTarget } = calc;
    setTargetCal(calTarget);
    setTargetProtein(proteinTarget);

    const status = bmi < 18.5 ? {l:'Underweight',c:'var(--blue)'} :
      bmi < 25 ? {l:'Normal Weight',c:'var(--green)'} :
      bmi < 30 ? {l:'Overweight',c:'var(--accent)'} : {l:'Obese',c:'var(--red)'};
    const pct = Math.min(100, Math.max(0, ((bmi - 10) / 30) * 100));

    let rec = '';
    if (bmi < 18.5) rec = `<div class="info-box" style="background:rgba(68,136,255,.07);border-color:rgba(68,136,255,.2);color:var(--blue)">
      <strong>⚠️ UNDERWEIGHT STATUS</strong><br>BMI ${bmi} — below normal range.
      <ul style="margin-top:8px;margin-left:18px;font-size:12px;line-height:1.6">
        <li>✅ Focus on <strong>MUSCLE GAIN</strong> — eat +400 kcal/day surplus</li>
        <li>✅ Protein: <strong>${Math.round(w*1.9)}g/day</strong> (1.9g/kg)</li>
        <li>✅ Eat 4–5 meals daily: oats, rice, bananas, nuts, whole milk</li>
        <li>✅ Strength training 4–5×/week</li>
        <li>📊 Target: Gain 0.5–1kg/month (mostly muscle)</li>
      </ul></div>`;
    else if (bmi < 25) rec = `<div class="info-box" style="background:rgba(68,255,136,.07);border-color:rgba(68,255,136,.2);color:var(--green)">
      <strong>✅ NORMAL WEIGHT — OPTIMIZATION MODE</strong><br>BMI ${bmi} — healthy range.
      <ul style="margin-top:8px;margin-left:18px;font-size:12px;line-height:1.6">
        <li>✅ Goal: <strong>BODY RECOMPOSITION</strong> — build lean muscle</li>
        <li>✅ Eat at TDEE (${tdee} kcal) or slight surplus (+200 kcal)</li>
        <li>✅ Protein: <strong>${Math.round(w*1.6)}g/day</strong> (1.6g/kg)</li>
        <li>✅ Strength training 4×/week + 1–2 cardio sessions</li>
        <li>💡 Tip: 7–9 hours sleep — critical for muscle growth</li>
      </ul></div>`;
    else if (bmi < 30) rec = `<div class="info-box" style="background:rgba(240,255,68,.07);border-color:rgba(240,255,68,.2);color:var(--accent)">
      <strong>⚠️ OVERWEIGHT</strong><br>BMI ${bmi}.
      <ul style="margin-top:8px;margin-left:18px;font-size:12px;line-height:1.6">
        <li>✅ Primary goal: <strong>FAT LOSS</strong> — -400 kcal/day deficit</li>
        <li>✅ Protein: <strong>${Math.round(w*1.4)}g/day</strong> to preserve muscle</li>
        <li>✅ Cardio 2–3×/week: 20–30 min brisk walk or cycling</li>
        <li>📊 Target: Lose 0.5kg/week</li>
        <li>⏰ Expected: 10–15 weeks to normal BMI</li>
      </ul></div>`;
    else rec = `<div class="info-box" style="background:rgba(255,68,102,.07);border-color:rgba(255,68,102,.2);color:var(--red)">
      <strong>🚨 OBESE — PRIORITY ACTION</strong><br>BMI ${bmi}.
      <ul style="margin-top:8px;margin-left:18px;font-size:12px;line-height:1.6">
        <li>✅ <strong>500 kcal/day deficit</strong> (target: ${Math.round(tdee - 500)} kcal)</li>
        <li>✅ Protein: <strong>${Math.round(w*1.3)}g/day</strong></li>
        <li>✅ Start with LOW-IMPACT cardio: 30–45 min walk daily</li>
        <li>⚠️ Medical check-up recommended before intense exercise</li>
        <li>📊 Target: Lose 1kg/week</li>
      </ul></div>`;

    setBmiResult(
      <div>
        <div className="bmi-display">
          <div className="bmi-number" style={{color:status.c}}>{bmi}</div>
          <div className="bmi-label" style={{color:status.c}}>{status.l}</div>
          <div className="bmi-scale">
            <div style={{flex:1,background:'#4488ff',opacity:.8}}></div>
            <div style={{flex:1.8,background:'#44ff88',opacity:.8}}></div>
            <div style={{flex:1.5,background:'#f0ff44',opacity:.8}}></div>
            <div style={{flex:1.5,background:'#ff4466',opacity:.8}}></div>
          </div>
          <div className="bmi-pointer-wrap"><div className="bmi-pointer" style={{left:`${pct}%`}}>▲ {bmi}</div></div>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:9,color:'var(--muted)',marginTop:3}}><span>&lt;18.5</span><span>18.5–24.9</span><span>25–29.9</span><span>30+</span></div>
        </div>
        <div className="stat-strip">
          <div className="stat-box"><div className="stat-box-label">Weight</div><div className="stat-box-value">{w}<span className="stat-box-unit"> kg</span></div></div>
          <div className="stat-box"><div className="stat-box-label">Height</div><div className="stat-box-value">{h}<span className="stat-box-unit"> cm</span></div></div>
          <div className="stat-box"><div className="stat-box-label">TDEE</div><div className="stat-box-value">{tdee}<span className="stat-box-unit"> kcal</span></div></div>
          <div className="stat-box"><div className="stat-box-label">Protein</div><div className="stat-box-value">{proteinTarget}<span className="stat-box-unit"> g/day</span></div></div>
        </div>
        <div dangerouslySetInnerHTML={{__html: rec}} />
        <div style={{textAlign:'center',padding:'28px',color:'var(--muted)',fontSize:13}}>Click "Get AI Analysis" for personalised recommendations</div>
      </div>
    );
  };

  const generateAIAdvice = async () => {
    const name = profile.name || 'there';
    const age = profile.age || '19';
    const weight = profile.weight || '60';
    const height = profile.height || '175';
    if (!bmiResult) { calcBMI(); setTimeout(generateAIAdvice, 200); return; }
    setAiLoading(true);
    setAiResult(<div className="ai-response"><div style={{display:'inline-flex',alignItems:'center',gap:7,color:'var(--muted)',fontSize:13}}>
      <div style={{width:5,height:5,borderRadius:'50%',background:'var(--accent)',animation:'ldBounce 1s ease infinite'}}></div>
      <div style={{width:5,height:5,borderRadius:'50%',background:'var(--accent)',animation:'ldBounce 1s ease infinite',animationDelay:'.14s'}}></div>
      <div style={{width:5,height:5,borderRadius:'50%',background:'var(--accent)',animation:'ldBounce 1s ease infinite',animationDelay:'.28s'}}></div>
      &nbsp;Generating your plan…</div></div>);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", signal: controller.signal,
        headers:{"Content-Type":"application/json","x-api-key":""},
        body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:1000,messages:[{role:"user",content:`You are a professional gym trainer. Provide advice for: Name: ${name}, Age: ${age}, Weight: ${weight}kg, Height: ${height}cm. Use <h4> tags for headers. Under 300 words.`}]})
      });
      clearTimeout(timeout);
      const data = await res.json();
      if (data.error || !data.content) throw new Error('No response');
      const txt = data.content?.map((c: {text:string}) => c.text||'').join('') || '';
      setAiResult(<div>
        <div style={{fontSize:11,color:'var(--accent2)',fontWeight:700,letterSpacing:.8,marginBottom:8}}>🤖 AI ANALYSIS FOR {name.toUpperCase()}</div>
        <div className="ai-response" dangerouslySetInnerHTML={{__html:txt}} />
      </div>);
    } catch {
      const w = parseFloat(weight) || 60;
      setAiResult(<div className="ai-response">
        <h4>📊 Quick Analysis for {name}</h4>
        <p>At <strong>{w}kg</strong>, here's your personalised plan:</p>
        <h4>🥩 Daily Protein Target</h4>
        <p><strong>{targetProtein || Math.round(w * 1.8)}g protein/day</strong> — eggs, dal, paneer, chicken breast, Greek yoghurt.</p>
        <h4>💪 Training Priority</h4>
        <p>3–4 sessions/week. Progressive overload every 2 weeks (+2.5kg). Sleep 7–9hrs — muscles grow during rest, not in the gym.</p>
        <h4>⚡ Quick Wins</h4>
        <p>Eat within 45 min post-workout. Drink 3L water daily. Creatine monohydrate 5g/day is the most proven supplement.</p>
      </div>);
    }
    setAiLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await saveUserData();
    setSaving(false);
  };

  return (
    <div className="screen active">
      <div className="container section">
        <div className="section-title">PROFILE & <span>BMI</span></div>
        <div className="section-sub">Enter your stats to calculate BMI, TDEE, and personalised targets</div>
        {isGuest && <div className="info-box" style={{marginBottom:20}}>⚠️ <strong>Guest mode</strong> — data won't be saved between sessions</div>}
        <div className="grid2">
          <div className="card" style={{cursor:'default'}}>
            <h3 style={{fontSize:14,fontWeight:700,marginBottom:18,color:'var(--accent2)'}}>📋 Your Stats</h3>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-input" placeholder="Your name" value={profile.name} onChange={e => setProfile({name: e.target.value})} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" placeholder="25" value={profile.age} onChange={e => setProfile({age: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="form-input" type="number" placeholder="70" value={profile.weight} onChange={e => setProfile({weight: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input className="form-input" type="number" placeholder="175" value={profile.height} onChange={e => setProfile({height: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Primary Goal</label>
              <div className="tag-group">
                {GOAL_TAGS.map(tag => (
                  <button key={tag} className={`tag ${profile.goalTag === tag ? 'selected' : ''}`} onClick={() => setProfile({goalTag: tag})}>{tag}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Injury / Limitation Areas</label>
              <div className="tag-group">
                {INJURY_TAGS.map(tag => (
                  <button key={tag} className={`tag ${profile.injuryTags.includes(tag) ? 'selected' : ''}`}
                    onClick={() => setProfile({injuryTags: profile.injuryTags.includes(tag) ? profile.injuryTags.filter(t => t!==tag) : [...profile.injuryTags, tag]})}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              <button className="btn-primary" onClick={calcBMI}>⚖️ Calculate BMI</button>
              <button className="btn-secondary" onClick={handleSave} disabled={saving || isGuest}>{saving ? 'Saving…' : '💾 Save Profile'}</button>
            </div>
          </div>
          <div>
            {bmiResult || (
              <div className="card" style={{textAlign:'center',padding:40,cursor:'default'}}>
                <div style={{fontSize:48,marginBottom:16}}>⚖️</div>
                <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:24,letterSpacing:2,marginBottom:8}}>YOUR BMI ANALYSIS</div>
                <div style={{color:'var(--muted)',fontSize:13}}>Enter your weight and height, then click "Calculate BMI" to see your full analysis and recommendations.</div>
              </div>
            )}
            {bmiResult && (
              <div style={{marginTop:14}}>
                <button className="btn-primary btn-full" onClick={generateAIAdvice} disabled={aiLoading}>
                  {aiLoading ? '⏳ Generating…' : '🤖 Get AI Analysis'}
                </button>
                {aiResult && <div style={{marginTop:14}}>{aiResult}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
