import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { FOOD_DB, getCalcValues } from '../data';
import type { FoodLogItem } from '../context/AppContext';

interface MealFood { name: string; p: number; c: number; f: number; cal: number; }
interface Meal { title: string; em: string; time: string; foods: MealFood[]; }

export default function DietScreen() {
  const { profile, foodLog, setFoodLog, targetCal, targetProtein, setTargetCal, setTargetProtein, saveUserData } = useApp();
  const [dietWeight, setDietWeight] = useState(profile.weight || '');
  const [dietGoal, setDietGoal] = useState('gain');
  const [dietActivity, setDietActivity] = useState('moderate');
  const [dietType, setDietType] = useState('nonveg');
  const [dietResults, setDietResults] = useState<React.ReactNode>(null);
  const [searchQ, setSearchQ] = useState('');
  const [suggestions, setSuggestions] = useState<typeof FOOD_DB>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [activeTab, setActiveTab] = useState<'plan'|'tracker'>('plan');
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const handleSearch = (q: string) => {
    setSearchQ(q);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      if (!q.trim()) { setSuggestions([]); setShowSuggestions(false); return; }
      const results = FOOD_DB.filter(f => f.n.toLowerCase().includes(q.toLowerCase()) || f.s.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    }, 200);
  };

  const addFood = (name: string, idx: number) => {
    const food = FOOD_DB.find(f => f.n === name);
    if (!food) return;
    const q = quantities[idx] || 1;
    const item: FoodLogItem = { ...food, qty: q, uid: Date.now() };
    setFoodLog([...foodLog, item]);
    setSearchQ('');
    setSuggestions([]);
    setShowSuggestions(false);
    saveUserData();
  };

  const removeFood = (uid: number) => {
    setFoodLog(foodLog.filter(f => f.uid !== uid));
    saveUserData();
  };

  const clearLog = () => {
    if (window.confirm('Clear all food entries?')) { setFoodLog([]); saveUserData(); }
  };

  const getTotals = () => foodLog.reduce((a, f) => ({
    cal: a.cal + f.cal*f.qty, p: a.p + f.p*f.qty, c: a.c + f.c*f.qty,
    f: a.f + f.f*f.qty, fi: a.fi + (f.fi||0)*f.qty,
    vitC: a.vitC + (f.vitC||0)*f.qty, vitD: a.vitD + (f.vitD||0)*f.qty,
    ca: a.ca + (f.ca||0)*f.qty, fe: a.fe + (f.fe||0)*f.qty, k: a.k + (f.k||0)*f.qty
  }), {cal:0,p:0,c:0,f:0,fi:0,vitC:0,vitD:0,ca:0,fe:0,k:0});

  const generatePlan = () => {
    const weight = parseFloat(dietWeight);
    if (!weight || weight < 20 || weight > 300) {
      setDietResults(<div className="info-box" style={{borderColor:'rgba(255,68,102,.3)',color:'#ff4466'}}>⚠️ Please enter a valid weight (20–300 kg) before generating your plan.</div>);
      return;
    }
    const height = parseFloat(profile.height) || 175;
    const age = parseFloat(profile.age) || 25;
    const calc = getCalcValues(weight, height, age, dietGoal, dietActivity);
    const { bmi, tdee, calTarget, proteinTarget, proteinFactor, fatTarget, carbTarget } = calc;
    setTargetCal(calTarget); setTargetProtein(proteinTarget);

    const isLoss = dietGoal === 'loss', isGain = dietGoal === 'gain';
    const hasNonVeg = dietType === 'nonveg' || dietType === 'fullnonveg';
    const hasEggs = dietType !== 'veg';
    const eggsCount = isLoss ? (weight > 70 ? 3 : 2) : (isGain ? (weight > 70 ? 4 : 3) : 3);
    const chickenG = hasNonVeg ? (isLoss ? Math.round(weight*1.2) : Math.round(weight*1.4)) : 0;
    const dalG = isLoss ? Math.round(120 + weight*0.3) : (isGain ? Math.round(140 + weight*0.5) : 130);
    const riceG = isLoss ? Math.round(70 + weight*0.2) : (isGain ? Math.round(120 + weight*0.6) : 100);
    const rotiCount = isLoss ? (weight > 80 ? 3 : 2) : (isGain ? (weight > 80 ? 6 : weight > 65 ? 5 : 4) : 3);
    const oatsG = isGain ? Math.round(50 + weight*0.4) : 0;
    const bananaCount = isGain ? (weight > 65 ? 2 : 2) : 1;
    const milkMl = isGain ? Math.round(250 + weight*1.5) : (isLoss ? 250 : 350);
    const paneerG = !hasNonVeg ? (isLoss ? 80 : 120) : 0;
    const soyaG = isLoss && weight > 70 ? 80 : (isLoss ? 60 : 0);

    const m = (name: string, p: number, c: number, f: number, cal: number): MealFood => ({name,p,c,f,cal});
    const meals: Meal[] = [
      {title:"Breakfast",em:"🍳",time:"7:00–8:00 AM",foods:[
        hasEggs ? m(`Boiled Eggs ×${eggsCount}`,eggsCount*6,0,eggsCount*5,eggsCount*78) : m(`Paneer ${paneerG}g`,Math.round(paneerG*0.18),1,Math.round(paneerG*0.21),Math.round(paneerG*2.65)),
        isGain&&oatsG>0 ? m(`Oats ${oatsG}g with milk`,Math.round(oatsG*0.17),Math.round(oatsG*0.66),Math.round(oatsG*0.07),Math.round(oatsG*3.89)) : null,
        m(`Banana ×${bananaCount}`,Math.round(bananaCount*1.1),Math.round(bananaCount*23),0,Math.round(bananaCount*89)),
        m(`Whole Milk ${milkMl}ml`,Math.round(milkMl*0.032),Math.round(milkMl*0.048),Math.round(milkMl*0.033),Math.round(milkMl*0.61)),
        m("Soaked Almonds ×10",2,2,5,58)
      ].filter(Boolean) as MealFood[]},
      {title:isLoss?"Mid-Morning Protein Snack":"Mid-Morning Snack",em:"🥛",time:"10:30–11:00 AM",foods:[
        isLoss&&soyaG>0 ? m(`Spiced Boiled Soya Chunks ${soyaG}g`,Math.round(soyaG*0.52),Math.round(soyaG*0.33),0,Math.round(soyaG*3.45)) : null,
        isLoss ? m("Dahi 150g",5,7,5,92) : null,
        !isLoss ? m("Banana ×1",1,23,0,89) : null
      ].filter(Boolean) as MealFood[]},
      {title:"Lunch",em:"🍱",time:"1:00–1:30 PM",foods:[
        hasNonVeg&&!isLoss ? m(`Grilled Chicken Breast ${Math.round(chickenG*0.5)}g`,Math.round(chickenG*0.5*0.31),0,Math.round(chickenG*0.5*0.036),Math.round(chickenG*0.5*1.65)) : null,
        hasNonVeg&&isLoss ? m(`Grilled Chicken / Paneer ${Math.round(chickenG*0.4)}g`,Math.round(chickenG*0.4*0.31),0,Math.round(chickenG*0.4*0.036),Math.round(chickenG*0.4*1.65)) : null,
        !hasNonVeg ? m(`Paneer ${Math.round(paneerG*0.7)}g`,Math.round(paneerG*0.7*0.18),1,Math.round(paneerG*0.7*0.21),Math.round(paneerG*0.7*2.65)) : null,
        m(`Dal ${dalG}g`,Math.round(dalG*0.09),Math.round(dalG*0.2),0,Math.round(dalG*1.16)),
        m(`Cooked Rice ${riceG}g`,Math.round(riceG*0.027),Math.round(riceG*0.28),0,Math.round(riceG*1.3)),
        m(`Roti ×${Math.ceil(rotiCount*0.4)}`,Math.round(Math.ceil(rotiCount*0.4)*3.5),Math.round(Math.ceil(rotiCount*0.4)*20),Math.round(Math.ceil(rotiCount*0.4)*1.5),Math.round(Math.ceil(rotiCount*0.4)*104)),
        m("Sabzi / Salad 100g",2,9,1,50),
        isLoss ? m("Dahi 100g",3.5,5,3,61) : null
      ].filter(Boolean) as MealFood[]},
      {title:"Pre-Workout Meal",em:"⚡",time:"4:30–5:00 PM",foods:[
        m(`Roti ×${Math.max(1,Math.floor(rotiCount*0.25))}`,Math.max(1,Math.floor(rotiCount*0.25))*3.5,Math.max(1,Math.floor(rotiCount*0.25))*20,Math.max(1,Math.floor(rotiCount*0.25))*1.5,Math.max(1,Math.floor(rotiCount*0.25))*104),
        isGain ? m("Banana ×1",1,23,0,89) : null,
        m("Dal 80g",7,16,0,93)
      ].filter(Boolean) as MealFood[]},
      {title:"Post-Workout (Critical)",em:"🔥",time:"7:30–8:00 PM",foods:[
        hasEggs ? m(`Eggs ×${Math.max(2,Math.floor(eggsCount*0.7))}`,Math.max(2,Math.floor(eggsCount*0.7))*6,0,Math.max(2,Math.floor(eggsCount*0.7))*5,Math.max(2,Math.floor(eggsCount*0.7))*78) : null,
        m(`Whole Milk ${Math.round(milkMl*0.5)}ml`,Math.round(milkMl*0.5*0.032),Math.round(milkMl*0.5*0.048),Math.round(milkMl*0.5*0.033),Math.round(milkMl*0.5*0.61)),
        isGain ? m("Banana ×1",1,23,0,89) : null
      ].filter(Boolean) as MealFood[]},
      {title:"Dinner",em:"🍽️",time:"9:00–9:30 PM",foods:[
        hasNonVeg ? m(`Grilled Chicken / Fish ${Math.round(chickenG*0.3)}g`,Math.round(chickenG*0.3*0.31),0,Math.round(chickenG*0.3*0.036),Math.round(chickenG*0.3*1.65)) : null,
        !hasNonVeg ? m("Paneer / Dal mix 120g",12,10,8,160) : null,
        m(`Roti ×${Math.max(1,Math.floor(rotiCount*0.35))}`,Math.max(1,Math.floor(rotiCount*0.35))*3.5,Math.max(1,Math.floor(rotiCount*0.35))*20,Math.max(1,Math.floor(rotiCount*0.35))*1.5,Math.max(1,Math.floor(rotiCount*0.35))*104),
        isLoss ? m("Spinach / Broccoli 100g",3,4,0.5,40) : m("Sabzi 100g",2,9,1,50),
        m(`Warm Milk ${Math.round(milkMl*0.3)}ml`,Math.round(milkMl*0.3*0.032),Math.round(milkMl*0.3*0.048),Math.round(milkMl*0.3*0.033),Math.round(milkMl*0.3*0.61))
      ].filter(Boolean) as MealFood[]}
    ];

    const bmiNum = parseFloat(String(bmi));
    let bmiWarning = '';
    if (bmiNum < 18.5 && dietGoal === 'loss') bmiWarning = `<div class="info-box" style="background:rgba(255,100,100,.15);border-color:rgba(255,100,100,.3);color:#ff6464;margin-bottom:16px">⚠️ <strong>NOT RECOMMENDED FOR YOUR BMI</strong><br>Your BMI is ${bmi} (Underweight). Losing weight could harm your health.<br><strong>✅ HIGHLY RECOMMENDED:</strong> Weight Gain — Build muscle first!</div>`;
    else if ((bmiNum >= 25) && dietGoal === 'gain') bmiWarning = `<div class="info-box" style="background:rgba(255,200,100,.15);border-color:rgba(255,200,100,.3);color:#ffb844;margin-bottom:16px">⚠️ <strong>RISKY FOR YOUR BMI</strong><br>Your BMI is ${bmi}. Weight gain could increase fat instead of muscle.<br><strong>✅ BETTER CHOICE:</strong> Fat Loss — Lose fat, then gain lean muscle!</div>`;

    let logicNote = '';
    if (dietGoal==='gain') logicNote = `TDEE ${tdee} kcal + 400 surplus = <strong>${calTarget} kcal/day</strong>. Protein at ${proteinFactor}g/kg = <strong>${proteinTarget}g</strong>.`;
    else if (dietGoal==='loss') logicNote = `TDEE ${tdee} kcal − 400 deficit = <strong>${calTarget} kcal/day</strong>. Protein at ${proteinFactor}g/kg = <strong>${proteinTarget}g</strong>.`;
    else if (dietGoal==='strength') logicNote = `+200 kcal surplus = <strong>${calTarget} kcal/day</strong>. Protein at ${proteinFactor}g/kg = <strong>${proteinTarget}g</strong>.`;
    else logicNote = `Eating at TDEE = <strong>${calTarget} kcal/day</strong>. Protein at ${proteinFactor}g/kg = <strong>${proteinTarget}g</strong>.`;

    setDietResults(
      <div>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:20}}>
          {[{l:'Daily Calories',v:calTarget,u:'kcal'},{l:'Protein',v:proteinTarget,u:'g'},{l:'Carbs',v:carbTarget,u:'g'},{l:'Fat',v:fatTarget,u:'g'}].map(s => (
            <div key={s.l} className="stat-box" style={{flex:'1 1 110px'}}>
              <div className="stat-box-label">{s.l}</div>
              <div className="stat-box-value">{s.v}<span className="stat-box-unit"> {s.u}</span></div>
            </div>
          ))}
        </div>
        <div className="info-box" style={{marginBottom:16}}><strong>📊 How calculated:</strong> <span dangerouslySetInnerHTML={{__html:logicNote}} /></div>
        <div dangerouslySetInnerHTML={{__html:bmiWarning}} />
        {meals.map((meal, mi) => {
          const mealCal = Math.round(meal.foods.reduce((a, f) => a + (f.cal||0), 0));
          const mealP = Math.round(meal.foods.reduce((a, f) => a + (f.p||0), 0));
          return (
            <div key={mi} className="diet-meal-card">
              <div className="diet-meal-header">
                <div className="diet-meal-title">{meal.em} {meal.title}<span style={{fontSize:11,color:'var(--muted)',fontWeight:400,marginLeft:8}}>{meal.time}</span></div>
                <div className="diet-meal-cals">~{mealCal} kcal · P:{mealP}g</div>
              </div>
              {meal.foods.map((f, fi) => (
                <div key={fi} className="diet-food-row">
                  <span className="diet-food-name">{f.name}</span>
                  <span className="diet-food-macros">P:{Math.round(f.p||0)}g C:{Math.round(f.c||0)}g F:{Math.round(f.f||0)}g · {Math.round(f.cal||0)}kcal</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    );
    saveUserData();
  };

  const t = getTotals();
  const circumference = 427;
  const pct = Math.min(1, t.cal / targetCal);
  const ringOffset = circumference - pct * circumference;
  const rem = targetCal - t.cal;

  const vitamins = [
    {n:'Vitamin C',v:t.vitC,tg:90,u:'mg',c:'#ff8844'},
    {n:'Vitamin D',v:t.vitD,tg:600,u:'IU',c:'#f0ff44'},
    {n:'Calcium',v:t.ca,tg:1000,u:'mg',c:'#44ffcc'},
    {n:'Iron',v:t.fe,tg:18,u:'mg',c:'#ff4466'},
    {n:'Potassium',v:t.k,tg:4700,u:'mg',c:'#4d8fff'}
  ];

  return (
    <div className="screen active">
      <div className="container section">
        <div className="section-title">DIET <span>PLANNER</span></div>
        <div className="section-sub">Personalised Indian meal plans + food tracker</div>

        <div className="sub-tabs" style={{marginBottom:24}}>
          <button className={`sub-tab ${activeTab==='plan'?'active':''}`} onClick={() => setActiveTab('plan')}>🍽️ Meal Plan Generator</button>
          <button className={`sub-tab ${activeTab==='tracker'?'active':''}`} onClick={() => setActiveTab('tracker')}>📊 Food Tracker</button>
        </div>

        {activeTab === 'plan' ? (
          <div className="grid2">
            <div className="card" style={{cursor:'default'}}>
              <h3 style={{fontSize:14,fontWeight:700,marginBottom:18,color:'var(--accent2)'}}>⚙️ Plan Settings</h3>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="form-input" type="number" placeholder="e.g. 70" value={dietWeight} onChange={e => setDietWeight(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Goal</label>
                <select className="form-select" value={dietGoal} onChange={e => setDietGoal(e.target.value)}>
                  <option value="gain">💪 Muscle Gain (+400 kcal)</option>
                  <option value="loss">🔥 Fat Loss (−400 kcal)</option>
                  <option value="strength">🏋️ Strength (+200 kcal)</option>
                  <option value="maintenance">⚖️ Maintenance</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Activity Level</label>
                <select className="form-select" value={dietActivity} onChange={e => setDietActivity(e.target.value)}>
                  <option value="light">Light (1–2 workouts/week)</option>
                  <option value="moderate">Moderate (3–4 workouts/week)</option>
                  <option value="active">Active (5+ workouts/week)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Diet Type</label>
                <select className="form-select" value={dietType} onChange={e => setDietType(e.target.value)}>
                  <option value="nonveg">Non-Veg (Eggs + Chicken)</option>
                  <option value="fullnonveg">Full Non-Veg (includes Fish)</option>
                  <option value="eggetarian">Eggetarian (Eggs, no meat)</option>
                  <option value="veg">Vegetarian (no eggs, no meat)</option>
                </select>
              </div>
              <button className="btn-primary btn-full" onClick={generatePlan} style={{marginTop:8}}>🥗 Generate My Meal Plan</button>
            </div>
            <div>
              {dietResults || (
                <div className="card" style={{textAlign:'center',padding:40,cursor:'default'}}>
                  <div style={{fontSize:48,marginBottom:16}}>🥗</div>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:24,letterSpacing:2,marginBottom:8}}>YOUR MEAL PLAN</div>
                  <div style={{color:'var(--muted)',fontSize:13}}>Enter your weight and goal, then click "Generate My Meal Plan" to get a personalised 6-meal Indian diet plan with exact macros.</div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            {/* Calorie Ring */}
            <div className="card" style={{marginBottom:20,cursor:'default'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
                <h3 style={{fontSize:14,fontWeight:700,color:'var(--accent2)'}}>📊 Today's Nutrition</h3>
                {foodLog.length > 0 && <button onClick={clearLog} style={{background:'rgba(255,68,102,.1)',border:'1px solid rgba(255,68,102,.2)',color:'var(--red)',padding:'4px 10px',borderRadius:6,cursor:'pointer',fontSize:11,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>Clear All</button>}
              </div>
              <div className="cal-ring-wrap">
                <div style={{position:'relative',display:'inline-block'}}>
                  <svg width="150" height="150" className="ring-svg">
                    <circle className="ring-bg" cx="75" cy="75" r="68" />
                    <circle className="ring-fill" cx="75" cy="75" r="68" stroke="var(--accent)" strokeDasharray={circumference} strokeDashoffset={ringOffset} />
                  </svg>
                  <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:32,letterSpacing:1,lineHeight:1}}>{Math.round(t.cal)}</div>
                    <div style={{fontSize:10,color:'var(--muted)',textTransform:'uppercase',letterSpacing:.8}}>kcal</div>
                    <div style={{fontSize:11,color:rem>0?'var(--accent2)':'var(--red)',fontWeight:700,marginTop:2}}>{rem>0?`${Math.round(rem)} left`:`${Math.round(-rem)} over!`}</div>
                  </div>
                </div>
              </div>
              <div style={{textAlign:'center',fontSize:12,color:'var(--muted)',marginBottom:16}}>Target: <strong style={{color:'var(--text)'}}>{targetCal} kcal</strong></div>
              <div className="nutrition-grid">
                {[{l:'Protein',v:t.p,u:'g',c:'var(--green)'},{l:'Carbs',v:t.c,u:'g',c:'var(--accent)'},{l:'Fat',v:t.f,u:'g',c:'var(--accent3)'},{l:'Fiber',v:t.fi,u:'g',c:'var(--blue)'}].map(n => (
                  <div key={n.l} className="nutrition-item">
                    <div className="nutrition-label">{n.l}</div>
                    <div className="nutrition-value" style={{color:n.c}}>{Math.round(n.v)}</div>
                    <div className="nutrition-unit">{n.u}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Food Search */}
            <div className="card" style={{marginBottom:20,cursor:'default'}}>
              <h3 style={{fontSize:14,fontWeight:700,marginBottom:14,color:'var(--accent2)'}}>🔍 Log Food</h3>
              <div className="food-search-wrap" ref={wrapRef}>
                <input className="food-search" placeholder="Search food — eggs, dal, rice, chicken…" value={searchQ}
                  onChange={e => handleSearch(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)} />
                {showSuggestions && suggestions.length > 0 && (
                  <div className="food-suggestions">
                    {suggestions.map((f, idx) => (
                      <div key={idx} className="food-suggestion-item" style={{flexDirection:'column',alignItems:'stretch',gap:8}}>
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                          <div>
                            <div className="food-item-name">{f.n}</div>
                            <div className="food-item-sub">{f.s} · P:{f.p}g · C:{f.c}g · F:{f.f}g</div>
                          </div>
                          <div className="food-item-cal">{f.cal}kcal</div>
                        </div>
                        <div style={{display:'flex',gap:8,alignItems:'center'}}>
                          <input type="number" min="0.5" max="20" step="0.5" value={quantities[idx] || 1}
                            onChange={e => setQuantities(prev => ({...prev, [idx]: parseFloat(e.target.value)}))}
                            onClick={e => e.stopPropagation()}
                            style={{width:70,background:'var(--bg)',border:'1px solid var(--border)',color:'var(--text)',padding:'5px 8px',borderRadius:7,fontSize:13,fontFamily:"'DM Sans',sans-serif"}} />
                          <span style={{fontSize:11,color:'var(--muted)'}}>servings</span>
                          <button onClick={() => addFood(f.n, idx)} style={{flex:1,background:'var(--accent)',color:'#000',border:'none',padding:'6px 12px',borderRadius:7,fontWeight:700,fontSize:12,cursor:'pointer',fontFamily:"'DM Sans',sans-serif"}}>+ Add</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Food Log */}
            <div className="card" style={{cursor:'default'}}>
              <h3 style={{fontSize:14,fontWeight:700,marginBottom:14,color:'var(--accent2)'}}>📋 Today's Food Log</h3>
              {foodLog.length === 0 ? (
                <div style={{textAlign:'center',padding:24,color:'var(--muted)',fontSize:13}}>Search and add foods above to track today</div>
              ) : (
                foodLog.map(f => (
                  <div key={f.uid} className="food-log-item">
                    <div>
                      <div className="food-log-name">{f.n}{f.qty!==1 ? ` ×${f.qty}` : ''}</div>
                      <div className="food-log-amount">{f.s} × {f.qty} = {Math.round(f.cal*f.qty)} kcal</div>
                    </div>
                    <div style={{display:'flex',alignItems:'center',gap:7}}>
                      <div className="food-log-macros">
                        <span className="macro-pill macro-p">P:{Math.round(f.p*f.qty)}g</span>
                        <span className="macro-pill macro-c">C:{Math.round(f.c*f.qty)}g</span>
                        <span className="macro-pill macro-f">F:{Math.round(f.f*f.qty)}g</span>
                      </div>
                      <button className="remove-food" onClick={() => removeFood(f.uid)}>×</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Vitamins */}
            <div className="card" style={{marginTop:20,cursor:'default'}}>
              <h3 style={{fontSize:14,fontWeight:700,marginBottom:14,color:'var(--accent2)'}}>💊 Micronutrients</h3>
              {vitamins.map(v => {
                const p = Math.min(100, (v.v/v.tg)*100);
                const st = p>=80?{t:'✅ Good',c:'var(--green)'}:p>=40?{t:'⚠️ Low',c:'var(--accent)'}:{t:'❌ Very Low',c:'var(--red)'};
                return (
                  <div key={v.n} className="vitamin-row">
                    <div className="vitamin-name">{v.n}</div>
                    <div className="vitamin-bar-wrap"><div className="vitamin-bar"><div className="vitamin-bar-fill" style={{width:`${p}%`,background:v.c}}></div></div></div>
                    <div className="vitamin-amount">{Math.round(v.v)}/{v.tg}{v.u}</div>
                    <div className="vitamin-status" style={{color:st.c}}>{st.t}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
