import React from 'react';
import { MYTHS } from '../data';

export default function MythsScreen() {
  return (
    <div className="screen active">
      <div className="container section">
        <div className="section-title">GYM & DIET <span>MYTHS</span></div>
        <div className="section-sub">12 common myths debunked with science — stop training on bro-science</div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:16}}>
          {MYTHS.map((myth, i) => (
            <div key={i} style={{display:'flex',flexDirection:'column',gap:10}}>
              <div className="myth-card">
                <p style={{fontSize:13,fontWeight:600,color:'var(--red)',lineHeight:1.5,paddingRight:48}}>"{myth.m}"</p>
              </div>
              <div className="fact-card">
                <div style={{fontSize:9,color:'var(--green)',fontWeight:700,textTransform:'uppercase',letterSpacing:.8,marginBottom:6,paddingRight:42}}>THE TRUTH:</div>
                <p style={{fontSize:12,color:'var(--muted)',lineHeight:1.55,paddingRight:42}}>{myth.f}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{marginTop:40,background:'var(--card)',border:'1px solid rgba(68,255,204,.2)',borderRadius:14,padding:28,textAlign:'center'}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:2,marginBottom:12}}>THE ONLY <span style={{color:'var(--accent)'}}>RULES</span> THAT MATTER</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:14}}>
            {[
              {icon:'📈',rule:'Progressive Overload',desc:'Lift more over time — add weight, reps, or sets each week'},
              {icon:'🥩',rule:'High Protein',desc:'1.6–2g per kg bodyweight daily, every single day'},
              {icon:'😴',rule:'Sleep 7–9 Hours',desc:'Muscles grow during rest — not during training'},
              {icon:'📅',rule:'Consistency',desc:'3–4 sessions/week for 6+ months beats any program'},
            ].map(r => (
              <div key={r.rule} style={{background:'var(--bg3)',borderRadius:10,padding:16}}>
                <div style={{fontSize:28,marginBottom:8}}>{r.icon}</div>
                <div style={{fontWeight:700,fontSize:13,marginBottom:5,color:'var(--accent2)'}}>{r.rule}</div>
                <div style={{fontSize:12,color:'var(--muted)',lineHeight:1.5}}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
