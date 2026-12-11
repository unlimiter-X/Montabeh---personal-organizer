const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0'),dk=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=k=>{const[a,b,c]=k.split('-');return new Date(+a,b-1,+c)},addD=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dk(d)};
const today=()=>dk(new Date()),mon=k=>{const d=pd(k);d.setDate(d.getDate()-((d.getDay()+1)%7));return dk(d)},uid=()=>Math.random().toString(36).slice(2,9);
const fmt=(k,o)=>pd(k).toLocaleDateString('en-GB',o),DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DNW=['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
const KEY='montabeh.v1',DEF={theme:'auto',focus:25,brk:5,long:15,pomo:true};
let S={tasks:[],reviews:{},goals:[],routines:[],rlog:{},sessions:[],set:{}};
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
S.set=Object.assign({},DEF,S.set);
if(S.wk!=='sat'){S.routines.forEach(r=>{r.days=r.days.map(i=>(i+2)%7)});S.goals.forEach(g=>{g.week=mon(g.week)});S.wk='sat';try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)};
const Q=[["The unexamined life is not worth living.","Socrates"],["Well begun is half done.","Aristotle"],["It is not that we have a short time to live, but that we waste a lot of it.","Seneca"],["Nothing in life is to be feared, it is only to be understood.","Marie Curie"],["Imagination is more important than knowledge.","Albert Einstein"],["What stands in the way becomes the way.","Marcus Aurelius"],["If I have seen further, it is by standing on the shoulders of giants.","Isaac Newton"],["The journey of a thousand miles begins with a single step.","Lao Tzu"],["Knowing is not enough; we must apply.","Johann Wolfgang von Goethe"],["The mind is not a vessel to be filled, but a fire to be kindled.","Plutarch"],["Genius is one percent inspiration and ninety-nine percent perspiration.","Thomas Edison"],["Do what you can, with what you have, where you are.","Theodore Roosevelt"],["Energy and persistence conquer all things.","Benjamin Franklin"],["Knowledge is of no value unless you put it into practice.","Anton Chekhov"],["Be less curious about people and more curious about ideas.","Marie Curie"],["Waste no more time arguing what a good man should be. Be one.","Marcus Aurelius"],["We are what we repeatedly do. Excellence, then, is not an act, but a habit.","Will Durant"],["The only true wisdom is in knowing you know nothing.","Socrates"],["A man who dares to waste one hour of time has not discovered the value of life.","Charles Darwin"],["The secret of getting ahead is getting started.","Mark Twain"]];
let qi=Math.floor(Math.random()*Q.length);try{const l=+localStorage.getItem('montabeh.q');if(l===qi)qi=(qi+1)%Q.length;localStorage.setItem('montabeh.q',qi)}catch(e){}
const PW={low:10,med:15,high:25},CATS=['Study','Work','Health','Personal','Other'];
const V={view:(location.hash||'#home').slice(1),day:today(),week:mon(today()),edit:null};
/* ---- stats ---- */
function stats(){
 const done=S.tasks.filter(t=>t.done),gd=S.goals.filter(g=>g.done).length;
 let rc=0;for(const k in S.rlog)rc+=S.rlog[k].length;
 const fm=S.sessions.reduce((a,s)=>a+s.min,0);
 const xp=done.reduce((a,t)=>a+PW[t.pri],0)+gd*40+rc*5+fm;
 const lvl=Math.floor(Math.sqrt(xp/40))+1,base=40*(lvl-1)**2,next=40*lvl**2;
 const act=new Set([...done.map(t=>t.date),...S.sessions.map(s=>s.date),...Object.keys(S.rlog).filter(k=>S.rlog[k].length)]);
 let cur=0,d=today();if(!act.has(d))d=addD(d,-1);while(act.has(d)){cur++;d=addD(d,-1)}
 let best=0,run=0;[...act].sort().forEach((k,i,a)=>{run=i&&addD(a[i-1],1)===k?run+1:1;best=Math.max(best,run)});
 return{xp,lvl,base,next,done:done.length,gd,fm,cur,best,rc};
}
const BADGES=[["🌱","First step",s=>s.done>=1],["✅","Ten down",s=>s.done>=10],["🏛️","Centurion",s=>s.done>=100],["⏱️","Deep work (1h)",s=>s.fm>=60],["🧠","Marathon (10h)",s=>s.fm>=600],["🔥","3-day streak",s=>s.best>=3],["🌟","7-day streak",s=>s.best>=7],["💎","30-day streak",s=>s.best>=30],["🎯","Goal getter (5)",s=>s.gd>=5]];
const pct=(a,b)=>b?Math.round(a/b*100):0;
const ring=(p,sz=96)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--bg)" stroke-width="4"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${p*1.005} 100.5" transform="rotate(-90 20 20)"/><text x="20" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">${p}%</text></svg>`;
function bars(vals,labs,col='var(--acc)'){const m=Math.max(1,...vals),w=100/vals.length;return`<svg viewBox="0 0 300 130" width="100%" role="img">${vals.map((v,i)=>{const h=v/m*85;return`<rect x="${i*42+8}" y="${100-h}" width="28" height="${h}" rx="6" fill="${col}"/><text x="${i*42+22}" y="${95-h}" text-anchor="middle" font-size="10" fill="var(--mut)">${v||''}</text><text x="${i*42+22}" y="118" text-anchor="middle" font-size="10" fill="var(--mut)">${labs[i]}</text>`}).join('')}</svg>`}
const last7=()=>Array.from({length:7},(_,i)=>addD(today(),i-6));
const logo=(s=40)=>`<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="var(--logo)"/><circle cx="32" cy="32" r="23" fill="none" stroke="var(--gold)" stroke-width="2.5" stroke-dasharray="104 41" stroke-linecap="round" transform="rotate(-70 32 32)"/><text x="32" y="44" text-anchor="middle" font-family="'Aref Ruqaa',serif" font-size="38" font-weight="700" fill="#fff">م</text><circle cx="46" cy="14" r="3.5" fill="var(--acc)"/></svg>`;
/* ---- nav ---- */
const NAV=[["home","🏠","Home"],["daily","📋","Daily"],["weekly","🗓️","Weekly"],["focus","⏳","Focus"],["profile","📈","Profile"]];
function renderNav(){const h=$('.hav');if(h)h.innerHTML=avatar(36);$('#nav').innerHTML=NAV.map(n=>`<a data-a="go" data-v="${n[0]}" role="button" tabindex="0" class="${V.view===n[0]?'on':''}"><span>${n[1]}</span><span class="lbl">${n[2]}</span><span style="display:none"></span></a>`).join('').replace(/<span class="lbl">/g,'<span class="lbl" style="display:inline">')+`<div class="sp"></div><a data-a="theme" role="button" tabindex="0"><span>🌓</span><span class="lbl" style="display:inline">Theme</span></a>`}
function applyTheme(){const t=S.set.theme;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t)}
/* ---- views ---- */
const taskRow=t=>`<div class="task ${t.done?'done':''}"><button class="chk ${t.done?'on':''}" data-a="tog" data-id="${t.id}" aria-label="Complete task">${t.done?'✓':''}</button><div class="tt">${esc(t.title)}</div>${t.time?`<span class="tag">${t.time}</span>`:''}<span class="tag ${t.pri}">${t.pri==='med'?'medium':t.pri}</span><span class="tag">${esc(t.cat)}</span><button class="btn sm" data-a="edit" data-id="${t.id}">Edit</button><button class="btn sm d" data-a="del" data-id="${t.id}">Delete</button></div>`;
function home(){const s=stats(),td=S.tasks.filter(t=>t.date===today()),dn=td.filter(t=>t.done).length,fm=S.sessions.filter(x=>x.date===today()).reduce((a,x)=>a+x.min,0);
 const g=new Date().getHours();const hi=g<12?'Good morning':g<18?'Good afternoon':'Good evening';
 const nx=td.filter(t=>!t.done).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')).slice(0,4);
 return`<div class="quote"><p>${esc(Q[qi][0])}</p><span>— ${esc(Q[qi][1])}</span></div>
 <h1>${hi}</h1><p class="sub">${fmt(today(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
 <div class="grid"><div class="card row sb"><div><h2>Today</h2><div class="big">${dn}/${td.length}</div><div class="mut">tasks completed</div></div>${ring(pct(dn,td.length))}</div>
 <div class="card"><h2>Focus today</h2><div class="big">${fm} min</div><div class="mut">Level ${s.lvl} · ${s.cur}-day streak</div><div class="bar" style="margin-top:12px"><i style="width:${pct(s.xp-s.base,s.next-s.base)}%"></i></div></div>
 <div class="card"><h2>Up next</h2>${nx.length?nx.map(t=>`<div class="task"><div class="tt">${esc(t.title)}</div><span class="tag">${t.time||'anytime'}</span></div>`).join(''):'<div class="empty">Nothing pending. Add a task in Daily.</div>'}</div></div>`}
function daily(){const ts=S.tasks.filter(t=>t.date===V.day).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||0),dn=ts.filter(t=>t.done).length,e=S.tasks.find(t=>t.id===V.edit)||{};const rv=S.reviews[V.day]||{r:0,n:''};
 return`<h1>Daily planner</h1><p class="sub">${fmt(V.day,{weekday:'long',day:'numeric',month:'long'})}</p>
 <div class="row" style="margin-bottom:16px"><button class="btn" data-a="day" data-n="-1">←</button><button class="btn" data-a="day" data-n="0">Today</button><button class="btn" data-a="day" data-n="1">→</button></div>
 <div class="grid"><div class="card" style="grid-column:1/-1"><form id="tf" class="row"><input type="text" id="tt" required maxlength="120" placeholder="What needs doing?" value="${esc(e.title||'')}" style="flex:2 1 220px;width:auto"><input type="time" id="tm" value="${e.time||''}"><select id="tp"><option value="low"${e.pri==='low'?' selected':''}>Low</option><option value="med"${!e.pri||e.pri==='med'?' selected':''}>Medium</option><option value="high"${e.pri==='high'?' selected':''}>High</option></select><select id="tc">${CATS.map(c=>`<option${e.cat===c?' selected':''}>${c}</option>`).join('')}</select><button class="btn p">${V.edit?'Save changes':'Add task'}</button>${V.edit?'<button type="button" class="btn" data-a="canc">Cancel</button>':''}</form></div>
 <div class="card" style="grid-column:span 2;min-width:0"><div class="row sb"><h2>Tasks</h2>${ring(pct(dn,ts.length),64)}</div>${ts.length?ts.map(taskRow).join(''):'<div class="empty">No tasks for this day. Add your first one above.</div>'}</div>
 ${dayCal()}<div class="card"><h2>Daily review</h2><div class="row" style="margin-bottom:10px">${[1,2,3,4,5].map(i=>`<button class="btn sm ${rv.r>=i?'p':''}" data-a="rate" data-n="${i}" aria-label="Rate ${i}">★</button>`).join('')}</div><textarea id="rn" placeholder="What went well? What will you change tomorrow?">${esc(rv.n)}</textarea><button class="btn p" style="margin-top:10px" data-a="rsave">Save review</button><p class="mut">${ts.length?`Completion: ${pct(dn,ts.length)}%`:'No tasks planned.'}</p></div></div>`}
function weekly(){const w=V.week,days=Array.from({length:7},(_,i)=>addD(w,i)),gs=S.goals.filter(g=>g.week===w),gd=gs.filter(g=>g.done).length;
 let sch=0,ok=0;S.routines.forEach(r=>days.forEach((d,i)=>{if(r.days.includes(i)&&d<=today()){sch++;if((S.rlog[d]||[]).includes(r.id))ok++}}));
 const wt=S.tasks.filter(t=>days.includes(t.date)),wd=wt.filter(t=>t.done).length;
 return`<h1>Weekly planner</h1><p class="sub">${fmt(w,{day:'numeric',month:'short'})} – ${fmt(days[6],{day:'numeric',month:'short',year:'numeric'})}</p>
 <div class="row" style="margin-bottom:16px"><button class="btn" data-a="wk" data-n="-1">←</button><button class="btn ${V.week===mon(today())?'p':''}" data-a="wk" data-n="0">This week</button><button class="btn" data-a="wk" data-n="1">→</button></div>
 <div class="wk7">${days.map((d,i)=>{const n=S.tasks.filter(t=>t.date===d),dn=n.filter(t=>t.done).length,ec=(CAL.ev[w]||[]).filter(e=>e.status!=='cancelled'&&evDate(e)===d).length;return`<div class="wd ${d===today()?'tdy':''}" data-a="godate" data-d="${d}" role="button" tabindex="0"><small>${DNW[i]}</small><b>${pd(d).getDate()}</b><span>${n.length?dn+'/'+n.length:'–'}</span>${ec?`<span>📅 ${ec}</span>`:''}</div>`}).join('')}</div>
 <div class="grid"><div class="card"><h2>Weekly summary</h2><div class="row"><div>${ring(pct(gd,gs.length),70)}<div class="mut">Goals</div></div><div>${ring(pct(ok,sch),70)}<div class="mut">Routines</div></div><div>${ring(pct(wd,wt.length),70)}<div class="mut">Tasks</div></div></div></div>
 <div class="card"><h2>Weekly goals</h2><form id="gf" class="row"><input type="text" id="gt" required maxlength="100" placeholder="Set a goal for this week" style="flex:1"><button class="btn p">Add</button></form>${gs.length?gs.map(g=>`<div class="task ${g.done?'done':''}"><button class="chk ${g.done?'on':''}" data-a="gtog" data-id="${g.id}" aria-label="Toggle goal">${g.done?'✓':''}</button><div class="tt">${esc(g.title)}</div><button class="btn sm d" data-a="gdel" data-id="${g.id}">Delete</button></div>`).join(''):'<div class="empty">No goals yet for this week.</div>'}</div>
 ${calCard(w,days)}<div class="card" style="grid-column:1/-1;overflow-x:auto"><h2>Routines</h2><form id="rf" class="row" style="margin-bottom:14px"><input type="text" id="rt" required maxlength="60" placeholder="New routine, e.g. Morning review" style="flex:1 1 200px;width:auto"><div class="chips">${DNW.map((d,i)=>`<label><input type="checkbox" name="rd" value="${i}" checked><span>${d}</span></label>`).join('')}</div><button class="btn p">Add routine</button></form>
 ${S.routines.length?`<table class="rt"><tr><th></th>${days.map((d,i)=>`<th class="${d===today()?'tdy':''}">${DNW[i]}<br>${pd(d).getDate()}</th>`).join('')}<th></th></tr>${S.routines.map(r=>`<tr><td>${esc(r.title)}</td>${days.map((d,i)=>{if(!r.days.includes(i))return'<td class="mut">–</td>';const on=(S.rlog[d]||[]).includes(r.id);return`<td><button class="chk ${on?'on':''}" data-a="rtog" data-id="${r.id}" data-d="${d}" aria-label="Mark ${DNW[i]}">${on?'✓':''}</button></td>`}).join('')}<td><button class="btn sm d" data-a="rdel" data-id="${r.id}">Delete</button></td></tr>`).join('')}</table>`:'<div class="empty">Add a routine to track it day by day.</div>'}</div></div>`}
function profile(){const s=stats(),l7=last7();
 return`<h1>Profile</h1><p class="sub">${S.av&&S.av.name?esc(S.av.name)+'’s':'Your'} progress dashboard</p>
 <div class="card row" style="gap:20px;margin-bottom:16px"><div style="position:relative">${avatar(86)}<span class="lvb">${s.lvl}</span></div><div style="flex:1;min-width:200px"><h2 style="margin:0">Level ${s.lvl}</h2><div class="mut">${s.xp} XP · ${s.next-s.xp} XP to level ${s.lvl+1}</div><div class="bar" style="margin-top:10px"><i style="width:${pct(s.xp-s.base,s.next-s.base)}%"></i></div></div></div>
 <div class="grid" style="margin-bottom:16px"><div class="card"><div class="big">🔥 ${s.cur}</div><div class="mut">Current streak (best ${s.best})</div></div><div class="card"><div class="big">${s.done}</div><div class="mut">Tasks completed</div></div><div class="card"><div class="big">${s.gd}</div><div class="mut">Weekly goals achieved</div></div><div class="card"><div class="big">${s.fm}</div><div class="mut">Focus minutes</div></div></div>
 <div class="grid" style="margin-bottom:16px"><div class="card"><h2>Tasks completed, last 7 days</h2>${bars(l7.map(d=>S.tasks.filter(t=>t.date===d&&t.done).length),l7.map(d=>DN[(pd(d).getDay()+6)%7]))}</div><div class="card"><h2>Focus minutes, last 7 days</h2>${bars(l7.map(d=>S.sessions.filter(x=>x.date===d).reduce((a,x)=>a+x.min,0)),l7.map(d=>DN[(pd(d).getDay()+6)%7]),'var(--gold)')}</div></div>
 <div class="card" style="margin-bottom:16px"><h2>Achievements</h2><div class="badges">${BADGES.map(b=>`<div class="badge ${b[2](s)?'':'lock'}"><b>${b[0]}</b>${b[1]}</div>`).join('')}</div><p class="mut">XP: tasks 10–25, goals 40, routine check-ins 5, focus minutes 1 each.</p></div>
 ${charCard()}${acctCard()}<div class="card"><h2>Settings</h2><div class="row"><button class="btn" data-a="theme">Switch light/dark</button><button class="btn d" data-a="reset">${V.rs?'Click again to erase everything':'Reset all data'}</button></div></div>`}
/* ---- focus ---- */
const T={mode:'focus',left:S.set.focus*60,run:false,end:0,cycle:0,id:0};
const sec=k=>S.set[k+'S']!=null?S.set[k+'S']:S.set[k]*60;
const modeMin=m=>sec(m)/60;
const durRow=(l,k)=>{const s=sec(k),f=(u,mx,v)=>`<label><input type="number" min="0" max="${mx}" data-s="${k}" data-u="${u}" value="${v}" aria-label="${l} ${u}">${u}</label>`;return`<div class="dur"><b>${l}</b>${f('h',23,Math.floor(s/3600))}${f('m',59,Math.floor(s%3600/60))}${f('s',59,s%60)}</div>`};
function focusView(){const ts=S.sessions.filter(x=>x.date===today()),l7=last7();
 return`<div class="focus"><h1 class="hide">Focus timer</h1><p class="sub hide">Pomodoro mode ${S.set.pomo?'on':'off'} · cycle ${T.cycle%4}/4</p>
 <div class="modes" role="tablist">${[['focus','Focus'],['brk','Short break'],['long','Long break']].map(m=>`<button data-a="mode" data-m="${m[0]}" class="${T.mode===m[0]?'on':''}">${m[1]}</button>`).join('')}</div>
 <div class="fc" data-a="fcclick" aria-live="off"><div><div class="pair"><div class="d"></div><div class="d"></div></div><em class="lb">Hours</em></div><div class="colon"><i></i><i></i></div><div><div class="pair"><div class="d"></div><div class="d"></div></div><em class="lb">Minutes</em></div><div class="colon"><i></i><i></i></div><div><div class="pair"><div class="d"></div><div class="d"></div></div><em class="lb">Seconds</em></div></div>
 <div class="fsbar"><button class="btn" data-a="startp">${T.run?'Pause':'Resume'}</button><button class="btn" data-a="treset">Reset</button><button class="btn" data-l="black" data-a="look">Black</button><button class="btn" data-l="white" data-a="look">White</button><button class="btn" data-l="site" data-a="look">Website</button><button class="btn" data-a="exitfs">Exit</button></div>
 <div class="ctrl"><button class="btn p" id="go" data-a="startp">${T.run?'Pause':(T.left<modeMin(T.mode)*60?'Resume':'Start')}</button><button class="btn" data-a="treset">Reset</button><button class="btn" data-a="full">Full screen</button></div>
 <div class="cfg hide">${durRow('Focus','focus')}${durRow('Break','brk')}${durRow('Long break','long')}<label><input type="checkbox" data-s="pomo" ${S.set.pomo?'checked':''}> Pomodoro</label></div>
 <div class="grid hide" style="margin-top:30px;text-align:left"><div class="card"><div class="big">${ts.length}</div><div class="mut">Sessions today (${ts.reduce((a,x)=>a+x.min,0)} min)</div></div><div class="card"><h2>Focus minutes, last 7 days</h2>${bars(l7.map(d=>S.sessions.filter(x=>x.date===d).reduce((a,x)=>a+x.min,0)),l7.map(d=>DN[(pd(d).getDay()+6)%7]),'var(--gold)')}</div></div></div>`}
function paint(first){const L=Math.round(Math.max(0,T.left)),h=Math.floor(L/3600),m=Math.floor(L%3600/60),s=L%60,str=pad(h)+pad(m)+pad(s);
 document.querySelectorAll('.d').forEach((d,i)=>flip(d,str[i],first));
 if(T.run)document.title=(h?pad(h)+':':'')+pad(m)+':'+pad(s)+' · Montabeh';else document.title='Montabeh – Personal Organizer'}
const RM=matchMedia('(prefers-reduced-motion:reduce)');
function flip(d,n,first){const o=d.dataset.v;if(o===n)return;d.dataset.v=n;
 if(first||o===undefined||RM.matches){d.innerHTML=`<div class="u"><span>${n}</span></div><div class="l"><span>${n}</span></div>`;return}
 d.innerHTML=`<div class="u"><span>${n}</span></div><div class="l"><span>${o}</span></div><div class="f1"><span>${o}</span></div><div class="f2"><span>${n}</span></div>`;
 d.classList.remove('go');void d.offsetWidth;d.classList.add('go');
 setTimeout(()=>{if(d.dataset.v===n){d.innerHTML=`<div class="u"><span>${n}</span></div><div class="l"><span>${n}</span></div>`;d.classList.remove('go')}},650)}
function tick(){if(!T.run)return;T.left=Math.max(0,Math.round((T.end-Date.now())/1000));paint();if(T.left<=0)finish()}
function beep(){try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=660;g.gain.setValueAtTime(.2,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+1.2);o.start();o.stop(c.currentTime+1.2)}catch(e){}}
function finish(){T.run=false;clearInterval(T.id);beep();if(T.mode==='focus')react('sessiondone');
 if(T.mode==='focus'){const fm=Math.max(1,Math.round(sec('focus')/60));S.sessions.push({date:today(),min:fm});T.cycle++;save();toast('Session complete · +'+fm+' XP')}else toast('Break over');
 const nm=T.mode==='focus'?(S.set.pomo&&T.cycle%4===0?'long':'brk'):'focus';setMode(nm);if(S.set.pomo){startT()}else render()}
function setMode(m){T.mode=m;T.left=modeMin(m)*60;T.run=false;clearInterval(T.id);if(V.view==='focus')render()}
function startT(){T.run=true;T.end=Date.now()+T.left*1000;clearInterval(T.id);T.id=setInterval(tick,250);if(V.view==='focus')render()}
/* ---- render ---- */
function render(){const g=!S.acct&&!S.skip;document.body.classList.toggle('gated',g);if(g){$('#gate').innerHTML=gateHtml();return}document.body.dataset.v=V.view;renderNav();const v={home,daily,weekly,profile,focus:focusView}[V.view]||home;$('#main').innerHTML=v();if(V.view==='focus')paint(true);else document.body.classList.remove('imm');if(CAL.on&&!CAL.busy&&!CAL.err&&(V.view==='weekly'||V.view==='daily')){const w=V.view==='daily'?mon(V.day):V.week;if(!CAL.ev[w])calSync(w)}palSync()}
function go(v){V.view=v;V.rs=false;history.replaceState(null,'','#'+v);render();scrollTo(0,0);const m=$('#main');m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');react('page',{home:'Welcome back.',daily:'What’s on today?',weekly:'Let’s plan the week.',focus:'Ready to focus?',profile:'Look how far you’ve come.'}[v])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 if(a==='godate'){V.day=b.dataset.d;return go('daily')}
 if(a==='calsync')return calSync(b.dataset.w);
 if(a==='signin')return signIn();
 if(a==='skip'){S.skip=true;save();return render()}
 if(a==='gate'){S.skip=false;save();return render()}
 if(a==='signout'){S.acct=null;S.skip=false;CAL.ev={};CAL.on=false;S.set.cal=0;save();return render()}
 if(a==='avcol'){S.av=Object.assign({},S.av,{color:b.dataset.c});save();return render()}
 if(a==='avrm'){S.av=Object.assign({},S.av);delete S.av.photo;save();return render()}
 if(a==='chskin')return chSet('skin',+b.dataset.i);
 if(a==='poke')return poke();
 if(a==='chrand'){const ks=Object.keys(CTRY),c=Object.assign({},CH0,S.av&&S.av.ch);c.country=ks[Math.floor(Math.random()*ks.length)];c.skin=Math.floor(Math.random()*5);c.age=8+Math.floor(Math.random()*70);S.av=Object.assign({},S.av,{ch:c});delete S.av.photo;save();return render()}
 if(a==='chclear'){S.av=Object.assign({},S.av,{noch:1});delete S.av.ch;save();return render()}
 if(a==='go')return go(b.dataset.v);
 if(a==='theme'){const dark=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;S.set.theme=dark?'light':'dark';applyTheme();save();return}
 if(a==='tog'){const t=S.tasks.find(x=>x.id===id);t.done=!t.done;if(t.done){toast('+'+PW[t.pri]+' XP');react(t.date===today()&&allDone()?'alldone':'taskdone')}else react('undo')}
 else if(a==='edit'){V.edit=id}else if(a==='canc'){V.edit=null}
 else if(a==='del'){S.tasks=S.tasks.filter(x=>x.id!==id);react('del')}
 else if(a==='day'){V.day=+b.dataset.n?addD(V.day,+b.dataset.n):today()}
 else if(a==='rate'){const r=S.reviews[V.day]||(S.reviews[V.day]={r:0,n:''});r.r=+b.dataset.n;r.n=$('#rn').value}
 else if(a==='rsave'){S.reviews[V.day]=Object.assign(S.reviews[V.day]||{r:0},{n:$('#rn').value});toast('Review saved')}
 else if(a==='wk'){V.week=+b.dataset.n?addD(V.week,7*b.dataset.n):mon(today())}
 else if(a==='gtog'){const g=S.goals.find(x=>x.id===id);g.done=!g.done;if(g.done){toast('+40 XP');react('goal')}}
 else if(a==='gdel')S.goals=S.goals.filter(x=>x.id!==id);
 else if(a==='rtog'){const l=S.rlog[b.dataset.d]||(S.rlog[b.dataset.d]=[]),i=l.indexOf(id);i<0?l.push(id):l.splice(i,1)}
 else if(a==='rdel'){S.routines=S.routines.filter(x=>x.id!==id);for(const k in S.rlog)S.rlog[k]=S.rlog[k].filter(x=>x!==id)}
 else if(a==='mode')return setMode(b.dataset.m);
 else if(a==='startp'){return T.run?(T.run=false,clearInterval(T.id),render()):startT()}
 else if(a==='treset')return setMode(T.mode);
 else if(a==='full')return enterImm();else if(a==='exitfs')return exitImm();else if(a==='look')return setLook(b.dataset.l);else if(a==='fcclick'){if(!B.classList.contains('imm'))return;return T.run?(T.run=false,clearInterval(T.id),render()):startT()}
 else if(a==='reset'){if(!V.rs){V.rs=true;return render()}S={wk:'sat',tasks:[],reviews:{},goals:[],routines:[],rlog:{},sessions:[],set:Object.assign({},DEF)};V.rs=false;applyTheme();toast('All data erased')}
 save();render()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('nav a,.wd')){e.preventDefault();e.target.click()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.id;
 if(f==='tf'){const o={title:$('#tt').value.trim(),time:$('#tm').value,pri:$('#tp').value,cat:$('#tc').value};if(!o.title)return;if(V.edit){Object.assign(S.tasks.find(t=>t.id===V.edit),o);V.edit=null}else{S.tasks.push({id:uid(),date:V.day,done:false,...o});react('taskadd')}}
 if(f==='gf')S.goals.push({id:uid(),title:$('#gt').value.trim(),week:V.week,done:false});
 if(f==='rf'){const d=[...document.querySelectorAll('[name=rd]:checked')].map(x=>+x.value);if(!d.length)return toast('Pick at least one day');S.routines.push({id:uid(),title:$('#rt').value.trim(),days:d})}
 save();render()});
document.addEventListener('change',e=>{const k=e.target.dataset.s;if(!k)return;
 if(k==='pomo'){S.set.pomo=e.target.checked;save();return render()}
 const r=e.target.closest('.dur'),g=u=>Math.max(0,Math.floor(+r.querySelector('[data-u='+u+']').value||0)),t=Math.min(86399,Math.max(1,g('h')*3600+g('m')*60+g('s'))),f=(u,v)=>{r.querySelector('[data-u='+u+']').value=v};
 f('h',Math.floor(t/3600));f('m',Math.floor(t%3600/60));f('s',t%60);S.set[k+'S']=t;save();
 if(!T.run){T.left=modeMin(T.mode)*60;paint();const gb=$('#go');if(gb)gb.textContent='Start'}});
document.addEventListener('visibilitychange',tick);
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(NAV.some(n=>n[0]===v)&&v!==V.view){V.view=v;render()}});
addEventListener('scroll',()=>document.documentElement.classList.toggle('sm',scrollY>30),{passive:true});
const CAL={ev:{},on:!!S.set.cal,err:'',busy:false};let MCP=null;
const evDate=e=>((e.start&&(e.start.dateTime||e.start.date))||'').slice(0,10),evTime=e=>e.start&&e.start.dateTime?e.start.dateTime.slice(11,16):'All day';
const evRow=e=>`<div class="task"><span class="tag">${evTime(e)}</span><div class="tt">${esc(e.summary||'(No title)')}${e.location?`<div class="mut" style="font-size:13px">${esc(e.location)}</div>`:''}</div>${String(e.htmlLink||'').startsWith('https://')?`<a class="btn sm" href="${esc(e.htmlLink)}" target="_blank" rel="noopener">Open</a>`:''}</div>`;
const calMsg=c=>({server_not_connected:'Connect Google Calendar in claude.ai Settings → Connectors, then press Sync now.',needs_reauth:'Reconnect Google Calendar in claude.ai Settings → Connectors, then press Sync now.',approval_required:'Access to Google Calendar wasn’t approved. Press Sync now to ask again.',not_in_manifest:'Access to Google Calendar wasn’t approved. Press Sync now to ask again.',blocked_by_policy:'Google Calendar isn’t available for this page.',unavailable:'Calendar sync works when this page is opened inside claude.ai.',not_granted:'Calendar sync works when this page is opened inside claude.ai.',capability_disabled:'Calendar sync works when this page is opened inside claude.ai.',held_export:'Calendar sync works when this page is opened inside claude.ai.',server_unavailable:'Google Calendar didn’t respond. Try again in a moment.',upstream_error:'Google Calendar didn’t respond. Try again in a moment.'}[c]||'Couldn’t sync with Google Calendar. Try again.');
async function calSync(w){if(CAL.busy)return;CAL.busy=true;CAL.err='';render();
 try{if(MCP===null)MCP=(window.claude&&window.claude.use&&await window.claude.use('mcp'))||false;
  if(!MCP)throw{code:'unavailable'};
  const r=await MCP.callTool('Google Calendar','list_events',{startTime:w+'T00:00:00',endTime:addD(w,7)+'T00:00:00',orderBy:'startTime',pageSize:100},{cache:false});
  let p=r.payload;if(typeof p==='string'){try{p=JSON.parse(p)}catch(e){p=null}}
  CAL.ev[w]=(p&&Array.isArray(p.events))?p.events:[];CAL.on=true;S.set.cal=1;save();react('sync')}
 catch(e){CAL.err=(e&&e.code)||'error'}
 CAL.busy=false;render()}
function calCard(w,days){const ev=CAL.ev[w];let body;
 if(CAL.busy)body='<div class="empty">Syncing with Google Calendar…</div>';
 else if(CAL.err)body=`<div class="empty">${calMsg(CAL.err)}</div>`;
 else if(!ev)body='<div class="empty">Press Sync now to show your Google Calendar events here.</div>';
 else{const L=ev.filter(e=>e.status!=='cancelled');body=L.length?days.map(d=>{const x=L.filter(e=>evDate(e)===d);return x.length?`<h2 style="font-size:14px;color:var(--mut);margin:10px 0 0">${fmt(d,{weekday:'long',day:'numeric',month:'short'})}</h2>`+x.map(evRow).join(''):''}).join(''):'<div class="empty">No events this week.</div>'}
 return`<div class="card" style="grid-column:1/-1"><div class="row sb"><h2>Google Calendar</h2><button class="btn ${ev?'':'p'} sm" data-a="calsync" data-w="${w}">${ev?'Refresh':'Sync now'}</button></div>${body}</div>`}
function dayCal(){const w=mon(V.day),ev=CAL.ev[w];
 if(CAL.busy)return'<div class="card"><h2>Google Calendar</h2><div class="empty">Syncing…</div></div>';
 if(!ev)return`<div class="card"><h2>Google Calendar</h2>${CAL.err?`<div class="empty">${calMsg(CAL.err)}</div>`:''}<button class="btn p sm" data-a="calsync" data-w="${w}">Sync now</button></div>`;
 const x=ev.filter(e=>e.status!=='cancelled'&&evDate(e)===V.day);
 return`<div class="card"><div class="row sb"><h2>Google Calendar</h2><button class="btn sm" data-a="calsync" data-w="${w}">Refresh</button></div>${x.length?x.map(evRow).join(''):'<div class="empty">No events on this day.</div>'}</div>`}
const AVC=['#12857B','#C9801A','#14233F','#8E4B9E','#C2493D','#2F6FB5'],GA={busy:false,err:''};
const ini=()=>{const n=(S.av&&S.av.name)||(S.acct&&S.acct.email&&S.acct.email.split('@')[0])||'M';return(n.trim().slice(0,2)||'M').toUpperCase()};
const avatar=sz=>{const a=S.av||{};if(a.ch&&!(a.photo&&String(a.photo).startsWith('data:image/')))return charSVG(a.ch,sz,a.color);return a.photo&&String(a.photo).startsWith('data:image/')?`<img src="${a.photo}" alt="" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;display:block">`:`<span class="av" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.4)}px;background:${a.color||AVC[0]}">${esc(ini())}</span>`};
function gateHtml(){const c=GA.err?`<p class="gerr">${calMsg(GA.err).replace(/[Pp]ress Sync now/,'Press Continue with Google')}</p>`:'';return`<div class="gbox card"><svg viewBox="0 0 64 64" width="84" height="84" aria-hidden="true"><use href="#mk"/></svg><div class="gname" lang="ar" dir="rtl">مُنتَبِه</div><p class="mut">Sign in once to sync your calendar, and anything else you connect later.</p>${c}<button class="gbtn" data-a="signin" ${GA.busy?'disabled':''}><span class="gg">G</span>${GA.busy?'Connecting…':'Continue with Google'}</button><button class="glink" data-a="skip">Continue without syncing</button><p class="mut gfine">Uses your Google connector in claude.ai. Montabeh only reads your calendar.</p></div>`}
async function signIn(){if(GA.busy)return;GA.busy=true;GA.err='';render();
 try{if(MCP===null)MCP=(window.claude&&window.claude.use&&await window.claude.use('mcp'))||false;
  if(!MCP)throw{code:'unavailable'};
  const r=await MCP.callTool('Google Calendar','list_events',{pageSize:1},{cache:false});
  let p=r.payload;if(typeof p==='string'){try{p=JSON.parse(p)}catch(e){p=null}}
  S.acct={email:(p&&typeof p.summary==='string'&&p.summary)||'Google account',at:Date.now()};S.skip=false;CAL.on=true;S.set.cal=1;save()}
 catch(e){GA.err=(e&&e.code)||'error'}
 GA.busy=false;render()}
function acctCard(){const a=S.av||{};return`<div class="card" style="margin-bottom:16px"><h2>Account and avatar</h2><div class="row" style="gap:18px;align-items:flex-start">${avatar(72)}<div style="flex:1;min-width:220px"><div class="mut" style="margin-bottom:8px">${S.acct?'Signed in with Google · '+esc(S.acct.email):'Not signed in. Calendar sync is off.'}</div><input type="text" id="avn" maxlength="24" placeholder="Display name" value="${esc(a.name||'')}" style="margin-bottom:10px"><div class="row" style="margin-bottom:10px">${AVC.map(c=>`<button class="sw ${(a.color||AVC[0])===c?'on':''}" style="background:${c}" data-a="avcol" data-c="${c}" aria-label="Avatar colour"></button>`).join('')}</div><div class="row"><label class="btn sm" style="cursor:pointer">Upload photo<input type="file" id="avf" accept="image/*" hidden></label>${a.photo?'<button class="btn sm d" data-a="avrm">Remove photo</button>':''}${S.acct?'<button class="btn sm d" data-a="signout">Sign out</button>':'<button class="btn sm p" data-a="gate">Sign in with Google</button>'}</div></div></div></div>`}
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='avn'){S.av=Object.assign({},S.av,{name:t.value.trim()});save();render()}
 if(t.id==='avf'&&t.files&&t.files[0]){const f=t.files[0];if(!/^image\//.test(f.type))return toast('Choose an image file');
  const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),m=Math.min(im.width,im.height);c.width=c.height=256;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,256,256);S.av=Object.assign({},S.av,{photo:c.toDataURL('image/jpeg',.85)});save();render()};im.onerror=()=>toast('Couldn’t read that image');im.src=fr.result};fr.readAsDataURL(f)}});
const SK=['#F6D8BE','#E9BD93','#D49E6E','#B87D50','#8B5A3A'];
const CH0={country:'Egypt',gender:'m',age:25,skin:2,style:'trad',scarf:true,facial:'auto'};
const CTRY={
'Algeria':{m:['hd','#e9e2d0','#e9e2d0','djel'],f:['sc','#f4f1ea','#f4f1ea','robe'],ac:'#1F8A4C'},
'Bahrain':{m:['gh','#fff','#f6f3ea','robe'],f:['sc','#1a1a1a','#1a1a1a','abaya'],ac:'#B3262B'},
'Comoros':{m:['tq','#fff','#f4efe3','robe'],f:['sc','#c0392b','#e0b341','wrap'],ac:'#2E8B57'},
'Djibouti':{m:['tq','#f2efe6','#8fb8d8','robe'],f:['sc','#d1495b','#3d8f9a','wrap'],ac:'#4A90C2'},
'Egypt':{m:['tq','#f5f3ec','#9DB7CC','robe'],f:['sc','#2A8C82','#7A5C45','robe'],ac:'#C99A2E'},
'Iraq':{m:['shr','#fff','#8c8f94','robe'],f:['sc','#1a1a1a','#1a1a1a','abaya'],ac:'#2F7D4A'},
'Jordan':{m:['shr','#fff','#6b5b4a','robe'],f:['sc','#e8e1d4','#2f2f2f','embroid'],ac:'#B3262B'},
'Kuwait':{m:['gh','#fff','#f6f3ea','robe'],f:['sc','#1a1a1a','#1a1a1a','abaya'],ac:'#2E8B57'},
'Lebanon':{m:['fz','#B3262B','#5b6b7a','vest'],f:['sc','#ece7dd','#8b3a3a','robe'],ac:'#2E8B57'},
'Libya':{m:['fz','#8e1f24','#c8b891','robe'],f:['sc','#efe9dc','#6e4a3a','wrap'],ac:'#2F7D4A'},
'Mauritania':{m:['tb','#8fc3e0','#8fc3e0','robe'],f:['sc','#2F8F83','#2F8F83','wrap'],ac:'#D9A21B'},
'Morocco':{m:['hd','#7a5a3c','#7a5a3c','djel'],f:['sc','#3d8f6a','#a23b4a','robe'],ac:'#B3262B'},
'Oman':{m:['km','#fbfaf5','#f3efe2','robe'],f:['sc','#7b3f7f','#2b2b3a','robe'],ac:'#B3262B'},
'Palestine':{m:['kbw','#fff','#3b3b3b','robe'],f:['sc','#f3efe6','#1d1d1d','embroid'],ac:'#2E8B57'},
'Qatar':{m:['gh','#fff','#f6f3ea','robe'],f:['sc','#1a1a1a','#1a1a1a','abaya'],ac:'#8A1538'},
'Saudi Arabia':{m:['gh','#fff','#f6f3ea','robe'],f:['sc','#1a1a1a','#1a1a1a','abaya'],ac:'#1B7F4B'},
'Somalia':{m:['tq','#f5f2ea','#e9e6dc','robe'],f:['sc','#d1495b','#3a7bd5','wrap'],ac:'#4A90C2'},
'Sudan':{m:['tb','#fff','#fbfaf6','robe'],f:['sc','#c75b7a','#e4b04a','wrap'],ac:'#B3262B'},
'Syria':{m:['fz','#8e1f24','#c9c1ad','vest'],f:['sc','#e7ddd0','#6c4a5e','robe'],ac:'#2E8B57'},
'Tunisia':{m:['fz','#B3262B','#f4f1ea','robe'],f:['sc','#f1ece2','#b5473a','wrap'],ac:'#B3262B'},
'UAE':{m:['gh','#fff','#fbfaf6','robe'],f:['sc','#1a1a1a','#1a1a1a','abaya'],ac:'#B3262B'},
'Yemen':{m:['tb','#b5472d','#d8cfb8','vest'],f:['sc','#241a2b','#241a2b','abaya'],ac:'#B3262B'}};
const ageGroup=a=>a<13?'Child':a<20?'Teen':a<35?'Young adult':a<50?'Adult':a<65?'Mature':'Elder';
function hw(t,col,h,rx,ry){const top=h-ry,L=100-rx,R=100+rx,E='rgba(0,0,0,.16)';
 if(t==='gh'||t==='shr'||t==='kbw'){const fl=t==='gh'?col:t==='shr'?'url(#pr)':'url(#pb)';
  return[`<path d="M${L-8} ${h+4}Q${L-8} ${top-14} 100 ${top-14}Q${R+8} ${top-14} ${R+8} ${h+4}L${R+22} ${h+ry+16}Q100 ${h+ry+30} ${L-22} ${h+ry+16}Z" fill="${fl}" stroke="#cfc9ba"/>`,
  `<path d="M${L+2} ${top+16}Q100 ${top-20} ${R-2} ${top+16}Q100 ${top+2} ${L+2} ${top+16}Z" fill="${fl}" stroke="#cfc9ba"/><path d="M${L+1} ${top+18}Q100 ${top-10} ${R-1} ${top+18}" fill="none" stroke="#151515" stroke-width="5" stroke-linecap="round"/>`]}
 if(t==='tq'||t==='km'){const em=t==='km'?`<path d="M${L+10} ${top+15}Q100 ${top+1} ${R-10} ${top+15}M${L+16} ${top+6}Q100 ${top-6} ${R-16} ${top+6}" fill="none" stroke="#c9a24a" stroke-width="2.5" stroke-dasharray="3 3"/>`:`<path d="M${L+12} ${top+14}Q100 ${top+2} ${R-12} ${top+14}" fill="none" stroke="${E}" stroke-dasharray="2 3"/>`;
  return['',`<path d="M${L+4} ${top+24}Q${L+2} ${top-4} 100 ${top-7}Q${R-2} ${top-4} ${R-4} ${top+24}Q100 ${top+13} ${L+4} ${top+24}Z" fill="${col}" stroke="${E}"/>${em}`]}
 if(t==='fz')return['',`<path d="M74 ${top+12}L78 ${top-30}L122 ${top-30}L126 ${top+12}Q100 ${top+20} 74 ${top+12}Z" fill="${col}" stroke="${E}"/><path d="M100 ${top-30}Q124 ${top-28} 126 ${top-6}" fill="none" stroke="#111" stroke-width="3"/><circle cx="126" cy="${top-4}" r="3.5" fill="#111"/>`];
 if(t==='tb')return['',`<ellipse cx="100" cy="${top+12}" rx="${rx+5}" ry="16" fill="${col}" stroke="${E}"/><ellipse cx="100" cy="${top-1}" rx="${rx-4}" ry="15" fill="${col}" stroke="${E}"/><path d="M${L+1} ${top+10}Q100 ${top+28} ${R-1} ${top+10}M${L+7} ${top-2}Q100 ${top+14} ${R-7} ${top-2}" fill="none" stroke="${E}" stroke-width="2"/>`];
 if(t==='hd')return[`<path d="M${L-14} ${h+ry+14}Q${L-16} ${h-8} 100 ${top-44}Q${R+16} ${h-8} ${R+14} ${h+ry+14}Z" fill="${col}"/>`,`<path d="M${L} ${top+16}Q100 ${top-30} ${R} ${top+16}Q100 ${top-4} ${L} ${top+16}Z" fill="${col}"/><path d="M${L+2} ${h+10}Q${L-2} ${top} 100 ${top-6}Q${R+2} ${top} ${R-2} ${h+10}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="4"/>`];
 if(t==='sc')return[`<path d="M${L-10} ${h+4}Q${L-12} ${top-14} 100 ${top-16}Q${R+12} ${top-14} ${R+10} ${h+4}L${R+20} ${h+ry+30}Q100 ${h+ry+40} ${L-20} ${h+ry+30}Z" fill="${col}"/>`,`<path d="M${L+3} ${top+26}Q${L-2} ${top-6} 100 ${top-8}Q${R+2} ${top-6} ${R-3} ${top+26}Q100 ${top+10} ${L+3} ${top+26}Z" fill="${col}"/><path d="M${L+3} ${top+26}Q100 ${top+10} ${R-3} ${top+26}" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2.5"/>`];
 return['','']}
function garment(k,c){const d='rgba(0,0,0,.14)';
 if(k==='abaya')return`<path d="M60 160Q70 185 64 202M140 160Q130 185 136 202" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="3"/>`;
 if(k==='djel')return`<path d="M86 144L100 170L114 144" fill="none" stroke="#c9a24a" stroke-width="3"/><path d="M100 170V202" stroke="${d}" stroke-width="2"/>`;
 if(k==='vest')return`<path d="M18 202C22 160 58 142 84 143L90 202Z" fill="rgba(40,40,40,.6)"/><path d="M182 202C178 160 142 142 116 143L110 202Z" fill="rgba(40,40,40,.6)"/>`;
 if(k==='embroid')return`<path d="M88 144L100 164L112 144" fill="none" stroke="${d}" stroke-width="2.5"/><path d="M72 172H128L134 202H66Z" fill="#a8322d"/><path d="M76 180H124M74 188H126M72 196H128" stroke="#e8c36a" stroke-width="2.5" stroke-dasharray="3 3"/>`;
 if(k==='wrap')return`<path d="M30 192L170 160" stroke="rgba(255,255,255,.4)" stroke-width="7"/><path d="M34 204L178 176" stroke="rgba(0,0,0,.16)" stroke-width="5"/>`;
 if(k==='shirt')return`<path d="M84 144L100 162L116 144L110 139L100 150L90 139Z" fill="rgba(255,255,255,.9)"/>`;
 return`<path d="M88 144L100 164L112 144" fill="none" stroke="${d}" stroke-width="2.5"/><path d="M100 164V202" stroke="${d}" stroke-width="2"/>`}
let CHU=0;
const shd=(hx,t)=>{const n=parseInt(hx.slice(1),16),f=t<0?0:255,p=Math.abs(t);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.round((f-v)*p+v).toString(16).padStart(2,'0')).join('')};
function charSVG(c0,sz,bg,o){o=o||{};const c=Object.assign({},CH0,c0),a=Math.min(99,Math.max(3,Math.round(+c.age||25))),f=c.gender==='f',T=CTRY[c.country]||CTRY.Egypt,P=f?T.f:T.m,sk=SK[c.skin]||SK[2],U='u'+(++CHU);
 const kid=a<13,teen=a<20,h=kid?104:teen?98:94,rx=kid?39:teen?35:34,ry=kid?37:teen?40:43,bs=kid?.74:teen?.9:1,k=kid?1.22:teen?1.05:1,L=100-rx,R=100+rx,top=h-ry,y=h+(kid?22:24);
 const hc=a<40?'#1d1612':a<50?'#35291f':a<65?'#77716b':'#e8e6e1',bc=a<65?hc:'#d9d6d0',lc=f?'#b0525a':shd(sk,-.3),dk=shd(sk,-.3);
 let hd,hcol,gcol,kind;
 if(c.style==='mod'){const MC=['#2F4A6B','#6B4E71','#3A6B5F','#7A4B3A','#34506B'],mc=MC[Object.keys(CTRY).indexOf(c.country)%5];hd=f&&c.scarf?'sc':'no';hcol=mc;gcol=mc;kind='shirt'}else{hd=f&&!c.scarf?'no':P[0];hcol=P[1];gcol=P[2];kind=P[3]}
 const [hb,hf]=hw(hd,hcol,h,rx,ry),bare=['no','tq','fz','km'].includes(hd),ears=['no','tq','fz','km','tb'].includes(hd)&&!(f&&hd==='sc');
 const fh=c.facial==='auto'?(f||a<25?'none':a<50?'must':'beard'):c.facial,fx=!f&&fh!=='none'&&a>=14?fh:'none';
 const nk=142-(1-bs)*60;
 let s=`<svg class="chr${o.live?' live':''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${sz}" height="${sz}" role="img" aria-label="Character avatar"><defs><clipPath id="cc"><circle cx="100" cy="100" r="100"/></clipPath><pattern id="pr" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><path d="M0 0H4V4H0ZM4 4H8V8H4Z" fill="#c0392b"/></pattern><pattern id="pb" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><path d="M0 0H4V4H0ZM4 4H8V8H4Z" fill="#222"/></pattern><linearGradient id="${U}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shd(sk,.1)}"/><stop offset="1" stop-color="${shd(sk,-.1)}"/></linearGradient><linearGradient id="${U}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>`;
 s+=o.nobg?'<g>':`<circle cx="100" cy="100" r="100" fill="${bg||T.ac}"/><g clip-path="url(#cc)"><circle cx="100" cy="100" r="78" fill="rgba(255,255,255,.14)"/>`;
 s+=`<g class="bd"><g transform="translate(100 200) scale(${bs}) translate(-100 -200)"><path d="M16 202C20 160 58 142 100 142C142 142 180 160 184 202Z" fill="${gcol}"/>${garment(kind,gcol)}<path d="M16 202C20 160 58 142 100 142C142 142 180 160 184 202Z" fill="url(#${U}b)"/></g>`;
 s+=`<g class="tea"><path d="M140 158L143 190Q153 194 163 190L166 158Z" fill="rgba(255,255,255,.55)" stroke="#d9d3c4"/><path d="M141.5 168H164.5L162.5 188Q153 191 144 188Z" fill="#b5651d"/><path d="M147 150q-3 -6 0 -11M156 150q-3 -6 0 -11" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2" stroke-linecap="round"/></g>`;
 s+=`<g class="hdg">${hb}`;
 if(f&&hd==='no')s+=`<path d="M${L-6} ${h-4}Q${L-18} ${h+ry+30} ${L+2} ${h+ry+46}L${R-2} ${h+ry+46}Q${R+18} ${h+ry+30} ${R+6} ${h-4}Z" fill="${hc}"/>`;
 s+=`<path d="M89 ${h+ry-10}L89 ${nk}Q100 ${nk+10} 111 ${nk}L111 ${h+ry-10}Z" fill="url(#${U}s)"/><ellipse cx="100" cy="${h+ry+1}" rx="15" ry="6" fill="rgba(60,30,10,.22)"/>`;
 if(ears)s+=`<ellipse cx="${L-1}" cy="${h+4}" rx="6" ry="9" fill="${sk}"/><ellipse cx="${R+1}" cy="${h+4}" rx="6" ry="9" fill="${sk}"/><path d="M${L-2} ${h+1}q-3 4 0 8M${R+2} ${h+1}q3 4 0 8" fill="none" stroke="${dk}" stroke-width="1.4" opacity=".5"/>`;
 s+=`<path d="M${L} ${h-4}C${L} ${top-6} ${R} ${top-6} ${R} ${h-4}C${R} ${h+ry*.62} ${100+rx*.5} ${h+ry} 100 ${h+ry}C${100-rx*.5} ${h+ry} ${L} ${h+ry*.62} ${L} ${h-4}Z" fill="url(#${U}s)"/>`;
 s+=`<ellipse cx="76" cy="${h+11}" rx="8" ry="5.5" fill="#e0705f" opacity="${kid?.32:f?.2:.1}"/><ellipse cx="124" cy="${h+11}" rx="8" ry="5.5" fill="#e0705f" opacity="${kid?.32:f?.2:.1}"/><ellipse cx="100" cy="${h-ry+16}" rx="14" ry="6" fill="#fff" opacity=".07"/>`;
 if(a>=50){const w=a>=65?.42:.22;s+=`<path d="M80 ${h-27}Q100 ${h-32} 120 ${h-27}M84 ${h-21}Q100 ${h-25} 116 ${h-21}M69 ${h-2}l-6 -3M69 ${h+3}l-6 2M131 ${h-2}l6 -3M131 ${h+3}l6 2M83 ${h+10}Q80 ${h+20} 86 ${h+28}M117 ${h+10}Q120 ${h+20} 114 ${h+28}" fill="none" stroke="rgba(80,40,20,${w})" stroke-width="1.6" stroke-linecap="round"/>`}
 if(bare&&(!f||hd==='no')||hd==='tq'||hd==='fz'||hd==='km')s+=`<path d="M${L-1} ${h-2}Q${L-3} ${top-8} 100 ${top-9}Q${R+3} ${top-8} ${R+1} ${h-2}Q${R-5} ${top+16} 100 ${top+13}Q${L+5} ${top+16} ${L-1} ${h-2}Z" fill="${hc}"/><path d="M${L+8} ${top+2}Q100 ${top-8} ${R-8} ${top+2}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2.5" stroke-linecap="round"/>`;
 if(fx==='beard')s+=`<path d="M${L+2} ${h+6}Q${L} ${h+ry+14} 100 ${h+ry+16}Q${R} ${h+ry+14} ${R-2} ${h+6}Q${R-10} ${h+31} 100 ${h+33}Q${L+10} ${h+31} ${L+2} ${h+6}Z" fill="${bc}"/>`;
 const eye=(x,cl)=>{const so=x<100?-1:1;return`<g class="${cl}"><g class="eo"><ellipse cx="${x}" cy="${h-3}" rx="${7*k}" ry="${5.2*k}" fill="#fff"/><g class="pu"><circle cx="${x}" cy="${h-3}" r="${3.7*k}" fill="#4a2d1a"/><circle cx="${x}" cy="${h-3}" r="${1.9*k}" fill="#120a06"/><circle cx="${x+1.3*k}" cy="${h-4.6*k+1}" r="${k}" fill="#fff"/></g><path d="M${x-7*k} ${h-3}Q${x} ${h-3-7.6*k} ${x+7*k} ${h-3}" fill="none" stroke="#2a1812" stroke-width="${f?2.3:1.9}" stroke-linecap="round"/>${f?`<path d="M${x+so*7*k} ${h-3}l${so*3.2} -2.6M${x+so*5.4*k} ${h-6}l${so*2.6} -3" stroke="#2a1812" stroke-width="1.5" stroke-linecap="round"/>`:''}</g><path class="eh" d="M${x-7*k} ${h-1}Q${x} ${h-9.5*k} ${x+7*k} ${h-1}" fill="none" stroke="#2a1812" stroke-width="2.6" stroke-linecap="round"/></g>`};
 s+=`<g class="eyes">${eye(85,'e1')}${eye(115,'e2')}</g>`;
 const bw=a>=65?'#bdbab5':hc,bt=kid?2.4:f?2.8:3.6;
 s+=`<path class="br b1" d="M74 ${h-14.5}Q85 ${h-21} 95 ${h-15.5}" fill="none" stroke="${bw}" stroke-width="${bt}" stroke-linecap="round"/><path class="br b2" d="M105 ${h-15.5}Q115 ${h-21} 126 ${h-14.5}" fill="none" stroke="${bw}" stroke-width="${bt}" stroke-linecap="round"/>`;
 s+=`<path d="M100 ${h-5}Q98 ${h+6} 94 ${h+11}Q100 ${h+14.5} 106 ${h+11}Q102 ${h+6} 100 ${h-5}" fill="none" stroke="${dk}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><ellipse cx="96.5" cy="${h+11.5}" rx="1.6" ry="1" fill="${dk}" opacity=".5"/><ellipse cx="103.5" cy="${h+11.5}" rx="1.6" ry="1" fill="${dk}" opacity=".5"/><ellipse cx="101" cy="${h+4}" rx="1.6" ry="4" fill="#fff" opacity=".2"/>`;
 if(fx==='must'||fx==='beard')s+=`<path d="M85 ${y-7}Q93 ${y-13} 100 ${y-9}Q107 ${y-13} 115 ${y-7}Q107 ${y-3} 100 ${y-5}Q93 ${y-3} 85 ${y-7}Z" fill="${bc}"/>`;
 const ln='#6e2e2e';
 s+=`<g class="mo m-n"><path d="M92 ${y}Q96 ${y-2.4} 100 ${y-1.2}Q104 ${y-2.4} 108 ${y}Q100 ${y+5.5} 92 ${y}Z" fill="${lc}"/><path d="M92 ${y}Q100 ${y+1.4} 108 ${y}" fill="none" stroke="${ln}" stroke-width="1.3" stroke-linecap="round"/></g>`;
 s+=`<g class="mo m-s"><path d="M90 ${y-1}Q100 ${y+9} 110 ${y-1}Q100 ${y+2.5} 90 ${y-1}Z" fill="${lc}" stroke="${ln}" stroke-width="1.2" stroke-linejoin="round"/></g>`;
 s+=`<g class="mo m-b"><path d="M88 ${y-2}Q100 ${y+16} 112 ${y-2}Q100 ${y+3} 88 ${y-2}Z" fill="#7a2a2a"/><path d="M91 ${y-1}Q100 ${y+3.5} 109 ${y-1}L108 ${y+2}Q100 ${y+6} 92 ${y+2}Z" fill="#fff"/><path d="M94 ${y+9}Q100 ${y+5.5} 106 ${y+9}Q100 ${y+13} 94 ${y+9}Z" fill="#d2655f"/></g>`;
 s+=`<g class="mo m-o"><ellipse cx="100" cy="${y+2}" rx="4.2" ry="5.4" fill="#7a2a2a"/></g><g class="mo m-sad"><path d="M92 ${y+3}Q100 ${y-3} 108 ${y+3}Q100 ${y-.5} 92 ${y+3}Z" fill="${lc}" stroke="${ln}" stroke-width="1.1"/></g><g class="mo m-sm"><path d="M92 ${y}Q101 ${y+3.5} 110 ${y-4}Q101 ${y+1} 92 ${y}Z" fill="${lc}" stroke="${ln}" stroke-width="1.2" stroke-linejoin="round"/></g><g class="mo m-f"><path d="M93 ${y+1}H107" stroke="${ln}" stroke-width="2.4" stroke-linecap="round"/></g>`;
 s+=hf;
 s+=`<g class="hp"><path d="M${L-6} ${h-2}Q${L-6} ${top-12} 100 ${top-12}Q${R+6} ${top-12} ${R+6} ${h-2}" fill="none" stroke="#2b2f3a" stroke-width="5"/><rect x="${L-13}" y="${h-10}" width="13" height="26" rx="6.5" fill="#2b2f3a"/><rect x="${R}" y="${h-10}" width="13" height="26" rx="6.5" fill="#2b2f3a"/></g>`;
 s+=`<g class="zz" fill="#fff" stroke="#5B6B85" stroke-width=".8" font-family="Figtree,sans-serif" font-weight="700"><text x="136" y="${top+4}" font-size="18">Z</text><text x="150" y="${top-12}" font-size="13">z</text></g>`;
 s+=`</g></g>`+(o.nobg?'</g>':'</g>')+`</svg>`;return s}

function chSet(k,v){const c=Object.assign({},CH0,S.av&&S.av.ch);c[k]=v;S.av=Object.assign({},S.av,{ch:c});delete S.av.photo;save();render()}
function charCard(){const a=S.av||{},c=Object.assign({},CH0,a.ch),f=c.gender==='f',sel=(k,o)=>`<select data-ch="${k}">${o.map(x=>`<option value="${x[0]}"${String(c[k])===String(x[0])?' selected':''}>${x[1]}</option>`).join('')}</select>`;
 return`<div class="card" style="margin-bottom:16px"><div class="row sb"><h2>Your character</h2><span class="mut">${ageGroup(c.age)} \u00b7 ${esc(c.country)}</span></div><div class="row" style="gap:22px;align-items:flex-start"><div style="flex:none">${charSVG(c,150,a.color)}</div><div class="chg">
 <label>Country${sel('country',Object.keys(CTRY).map(k=>[k,k]))}</label>
 <label>Gender${sel('gender',[['m','Male'],['f','Female']])}</label>
 <label>Age<input type="number" min="3" max="99" data-ch="age" value="${c.age}"></label>
 <label>Style${sel('style',[['trad','Traditional'],['mod','Modern']])}</label>
 ${f?`<label class="ck"><input type="checkbox" data-ch="scarf" ${c.scarf?'checked':''}> Headscarf</label>`:`<label>Facial hair${sel('facial',[['auto','Auto by age'],['none','None'],['must','Mustache'],['beard','Beard']])}</label>`}
 <div class="chs"><span class="mut">Skin tone</span><div class="row">${SK.map((s,i)=>`<button class="sw ${c.skin===i?'on':''}" style="background:${s}" data-a="chskin" data-i="${i}" aria-label="Skin tone ${i+1}"></button>`).join('')}</div></div>
 <div class="chs"><span class="mut">Background</span><div class="row"><button class="btn sm ${a.color?'':'p'}" data-a="avcol" data-c="">Country colour</button>${AVC.map(x=>`<button class="sw ${a.color===x?'on':''}" style="background:${x}" data-a="avcol" data-c="${x}" aria-label="Background colour"></button>`).join('')}</div></div>
 <div class="row chs" style="flex-direction:row"><button class="btn sm" data-a="chrand">Randomize</button>${a.ch?'<button class="btn sm d" data-a="chclear">Use initials instead</button>':''}</div></div></div><p class="mut" style="margin:12px 0 0;font-size:13px">Choose a country and an age and the outfit and look follow. Changing anything makes this your avatar.</p></div>`}
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.ch;if(!k)return;let v=t.type==='checkbox'?t.checked:t.value;if(k==='age')v=Math.min(99,Math.max(3,Math.round(+v||25)));if(k==='skin')v=+v;chSet(k,v)});
const B=document.body;let uiT=0;
function showUi(){B.classList.add('ui');clearTimeout(uiT);uiT=setTimeout(()=>B.classList.remove('ui'),2500)}
function enterImm(){B.classList.add('imm','lk-'+(S.set.look||'black'));showUi();try{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{})}catch(x){}}
function exitImm(){B.classList.remove('imm','ui','lk-black','lk-white','lk-site');try{document.fullscreenElement&&document.exitFullscreen()}catch(x){}}
function setLook(l){B.classList.remove('lk-black','lk-white','lk-site');B.classList.add('lk-'+l);S.set.look=l;save()}
['pointermove','pointerdown'].forEach(ev=>document.addEventListener(ev,()=>{if(B.classList.contains('imm'))showUi()},{passive:true}));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)exitImm()});
document.addEventListener('keydown',e=>{if(!B.classList.contains('imm'))return;showUi();const k=e.key;if(k==='Escape')exitImm();else if(k===' '){e.preventDefault();T.run?(T.run=false,clearInterval(T.id),render()):startT()}else if(k.toLowerCase()==='l'){const o=['black','white','site'];setLook(o[(o.indexOf(S.set.look||'black')+1)%3])}});
applyTheme();
const PAL={mood:'idle',tt:0,bt:0,last:Date.now(),lvl:null,nb:null,run:undefined,key:''};
const RX={taskdone:['cheer',1900,['Nice one!','Another one down!','You\u2019re on fire!','Well done!']],alldone:['cheer',3200,['All done for today. Proud of you!'],1],undo:['surprised',1200,['Oops, back on the list.']],taskadd:['happy',1400,['Added. Let\u2019s get it done.','Good plan.']],del:['surprised',1200,['Gone!','Cleared.']],goal:['cheer',2200,['Goal achieved!']],sessiondone:['cheer',3500,['Session complete! Take a short break.'],1],levelup:['cheer',3500,['Level up! Keep going!'],1],badge:['cheer',3200,['New badge unlocked!'],1],sync:['happy',1800,['Calendar synced.']],greet:['happy',2600,[]],page:['happy',1600,[]]};
const pick=a=>a[Math.floor(Math.random()*a.length)],allDone=()=>{const t=S.tasks.filter(x=>x.date===today());return t.length>0&&t.every(x=>x.done)};
function palBase(){const h=new Date().getHours();if(T.run)return T.mode==='focus'?'focus':'relax';return(Date.now()-PAL.last>90000||h>=23||h<5)?'sleepy':'idle'}
function palMood(m){PAL.mood=m;const p=$('#pal'),s=$('#pal svg');if(p)p.dataset.m=m;if(s)s.dataset.m=m}
function say(t,ms){const b=$('#pb');if(!b)return;b.textContent=t;b.classList.add('on');clearTimeout(PAL.bt);PAL.bt=setTimeout(()=>b.classList.remove('on'),ms||3200)}
function confetti(){const p=$('#pal');if(!p)return;for(let i=0;i<18;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${10+Math.random()*80}%;background:${['#F0B54A','#2FC4B2','#C2493D','#8E4B9E','#2F6FB5'][i%5]};animation-delay:${Math.random()*.3}s;--dx:${Math.round(Math.random()*90-45)}px`;p.appendChild(e);setTimeout(()=>e.remove(),2100)}}
function greet(){const h=new Date().getHours(),n=S.av&&S.av.name?', '+S.av.name:'';return h<5?'It\u2019s late'+n+'. Rest soon.':h<12?'Good morning'+n+'!':h<18?'Good afternoon'+n+'!':'Good evening'+n+'!'}
function react(k,txt){const r=RX[k];if(!r||!$('#pal svg'))return;clearTimeout(PAL.tt);palMood(r[0]);const m=txt||(k==='greet'?greet():r[2].length?pick(r[2]):'');if(m)say(m,r[1]+900);if(r[3])confetti();PAL.tt=setTimeout(()=>{PAL.tt=0;palMood(palBase())},r[1])}
function poke(){PAL.last=Date.now();const p=pick([['wink','Hehe, hi!'],['laugh','That tickles!'],['surprised','Oh! You startled me.'],['happy','Need something?']]);clearTimeout(PAL.tt);palMood(p[0]);say(p[1],2600);PAL.tt=setTimeout(()=>{PAL.tt=0;palMood(palBase())},1600)}
function palMount(){const p=$('#pal');if(!p)return;const a=S.av||{};if(!a.ch||(!S.acct&&!S.skip)){p.style.display='none';PAL.key='';return}p.style.display='';const key=JSON.stringify(a.ch);if(PAL.key!==key){PAL.key=key;$('#pal .pc').innerHTML=charSVG(a.ch,150,'',{live:1,nobg:1});palMood(PAL.mood)}}
function palSync(){palMount();const s=stats(),nb=BADGES.filter(b=>b[2](s)).length;
 if(PAL.lvl!==null&&s.lvl>PAL.lvl)react('levelup');else if(PAL.nb!==null&&nb>PAL.nb)react('badge');PAL.lvl=s.lvl;PAL.nb=nb;
 const run=T.run?T.mode:'';if(PAL.run!==undefined&&PAL.run!==run&&$('#pal svg')){if(run==='focus')say('Focus mode. I\u2019m with you.');else if(run)say('Break time. Enjoy your tea.');else if(PAL.run)say('Paused. Take a breath.')}PAL.run=run;
 if(!PAL.tt)palMood(palBase())}
let palRaf=0;
document.addEventListener('pointermove',ev=>{PAL.last=Date.now();if(PAL.mood==='sleepy'&&!PAL.tt)palMood(palBase());if(palRaf)return;palRaf=requestAnimationFrame(()=>{palRaf=0;const s=$('#pal svg');if(!s)return;const r=s.getBoundingClientRect(),cl=v=>Math.max(-1,Math.min(1,v));s.style.setProperty('--px',cl((ev.clientX-(r.left+r.width/2))/innerWidth*3));s.style.setProperty('--py',cl((ev.clientY-(r.top+r.height*.4))/innerHeight*3))})},{passive:true});
document.addEventListener('keydown',()=>{PAL.last=Date.now()},{passive:true});
setInterval(()=>{if(!PAL.tt&&!T.run){const b=palBase();if(PAL.mood!==b){if(PAL.mood==='sleepy')say('Welcome back!',2200);palMood(b)}}},10000);
if(!(window.claude&&window.claude.use)&&!S.acct)S.skip=true;
if(!S.av||(!S.av.ch&&!S.av.noch)){S.av=Object.assign({},S.av,{ch:Object.assign({},CH0)});save()}
render();setTimeout(()=>react('greet'),1400);
