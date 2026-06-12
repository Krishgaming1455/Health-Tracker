import React, { useState } from 'react';
import { RECOVERY_DATA } from '../data';

type Area = 'back' | 'knees' | 'shoulders';
type RType = 'doms' | 'acute';

export default function RecoveryScreen() {
  const [area, setArea] = useState<Area>('back');
  const [rtype, setRtype] = useState<RType>('doms');

  const data = RECOVERY_DATA[area]?.[rtype];
  const isAcute = rtype === 'acute';

  return (
    <div className="screen active">
      <div className="container section">
        <div className="section-title">RECOVERY <span>DESK</span></div>
        <div className="section-sub">Smart protocols for injury and soreness — what to avoid and what to do instead</div>

        <div className="recovery-select-row">
          {(['back','knees','shoulders'] as Area[]).map(a => (
            <button key={a} className={`recovery-area-btn ${area===a?'active':''}`} onClick={() => setArea(a)}>
              {a==='back'?'🔙 Lower Back':a==='knees'?'🦵 Knees':'💪 Shoulders'}
            </button>
          ))}
        </div>

        <div className="recovery-type-row">
          <button className={`recovery-type-btn doms ${rtype==='doms'?'active':''}`} onClick={() => setRtype('doms')}>
            😣 Muscle Soreness (DOMS)
          </button>
          <button className={`recovery-type-btn acute ${rtype==='acute'?'active':''}`} onClick={() => setRtype('acute')}>
            ⚠️ Acute Pain
          </button>
        </div>

        {data && (
          <div>
            <div style={{background:isAcute?'rgba(255,68,102,.07)':'rgba(240,255,68,.06)',border:`1px solid ${isAcute?'rgba(255,68,102,.25)':'rgba(240,255,68,.2)'}`,borderRadius:13,padding:20,marginBottom:20}}>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1,color:data.color,marginBottom:8}}>{data.title}</div>
              <p style={{fontSize:13,color:'var(--muted)',lineHeight:1.6}}>{data.desc}</p>
            </div>

            <div className="card" style={{marginBottom:18,cursor:'default'}}>
              <h3 style={{fontSize:14,marginBottom:14,color:data.color}}>
                📋 {isAcute ? '⚠️ Immediate Action Protocol' : 'Recovery Protocol'}
              </h3>
              {data.protocol.map((p, i) => (
                <div key={i} style={{display:'flex',alignItems:'flex-start',gap:11,padding:'9px 0',borderBottom:'1px solid var(--border)',fontSize:13}}>
                  <div style={{width:22,height:22,borderRadius:'50%',background:isAcute?'var(--red)':'var(--accent)',color:isAcute?'#fff':'#000',fontSize:11,fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>{i+1}</div>
                  <span style={{color:'var(--muted)',lineHeight:1.5}}>{p}</span>
                </div>
              ))}
            </div>

            <div className="card" style={{cursor:'default'}}>
              <h3 style={{fontSize:14,marginBottom:14}}>🔄 Exercise Substitutions</h3>
              <div style={{display:'flex',fontSize:10,fontWeight:700,color:'var(--muted)',textTransform:'uppercase',letterSpacing:.8,paddingBottom:8,borderBottom:'1px solid var(--border)',marginBottom:4}}>
                <span style={{flex:1}}>❌ AVOID</span>
                <span style={{width:24}}></span>
                <span style={{flex:1}}>✅ DO INSTEAD</span>
              </div>
              {data.subs.map((s, i) => (
                <div key={i} className="substitution-row">
                  <span className="sub-avoid">{s.avoid}</span>
                  <span className="sub-arrow">→</span>
                  <span className="sub-do">{s.do}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{marginTop:32,background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:24}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:2,marginBottom:12}}>
            GENERAL <span style={{color:'var(--accent)'}}>RECOVERY</span> PRINCIPLES
          </div>
          <div className="grid3" style={{marginBottom:0}}>
            {[
              {icon:'😴',title:'Sleep 7–9 Hours',desc:'Muscles grow during deep sleep — not in the gym. Growth hormone peaks at night. Treat sleep as part of your program.'},
              {icon:'💧',title:'Hydration',desc:'3L water/day minimum. Dehydration reduces strength by 10–15%. Drink before, during, and after training.'},
              {icon:'🥩',title:'Protein Timing',desc:'Eat protein every 3–4 hours to maximise muscle protein synthesis. 20–40g per meal is the effective range.'},
              {icon:'🧊',title:'Ice vs Heat',desc:'Ice for acute pain (first 24h, reduces swelling). Heat for chronic soreness and stiffness (increases blood flow).'},
              {icon:'🚶',title:'Active Recovery',desc:'Light walking, swimming, cycling on rest days. Increases blood flow without adding training stress. Better than complete rest.'},
              {icon:'🧘',title:'Mobility Work',desc:'10 min daily: hip circles, thoracic rotation, shoulder circles. Prevents injuries and improves training performance.'},
            ].map(c => (
              <div key={c.title} style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:11,padding:16}}>
                <div style={{fontSize:24,marginBottom:8}}>{c.icon}</div>
                <div style={{fontWeight:700,fontSize:13,marginBottom:6}}>{c.title}</div>
                <div style={{fontSize:12,color:'var(--muted)',lineHeight:1.5}}>{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
