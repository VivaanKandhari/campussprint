'use strict';
const $=id=>document.getElementById(id);
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let state={settings:{start:today,weekday:2,weekend:3,time:'18:00'},tasks:[]};
const key='campussprint-v1';
try {const stored=JSON.parse(localStorage.getItem(key));if(stored&&Array.isArray(stored.tasks)&&stored.settings&&/^\d{4}-\d{2}-\d{2}$/.test(stored.settings.start)&&/^\d{2}:\d{2}$/.test(stored.settings.time)&&[stored.settings.weekday,stored.settings.weekend].every(v=>Number.isFinite(Number(v))&&v>=0&&v<=8)&&stored.tasks.every(t=>typeof t.id==='string'&&typeof t.title==='string'&&typeof t.course==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.due)&&Number(t.hours)>0&&Number(t.hours)<=200))state=stored;} catch { $('notice').textContent='Saved plan unavailable. You can still plan this session.'; }
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{$('notice').textContent='Browser storage unavailable; export your calendar before closing.';}}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function hours(m){return (Math.round(m/6)/10)+'h';}
function clock(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
function sample(){const d=state.settings.start;state.tasks=[{id:crypto.randomUUID(),title:'Economics essay: first draft',course:'ECON101',due:CampusPlanner.dayAfter(d,2),hours:3,priority:2,done:false},{id:crypto.randomUUID(),title:'Programming problem set',course:'COMP102',due:CampusPlanner.dayAfter(d,4),hours:4,priority:1,done:false},{id:crypto.randomUUID(),title:'Prepare seminar presentation',course:'COMM201',due:CampusPlanner.dayAfter(d,7),hours:3,priority:1,done:false}];save();render();}
function render(){
 for(const name of ['start','weekday','weekend','time'])$(name).value=state.settings[name];
 $('due').value||=CampusPlanner.dayAfter(state.settings.start,3);
 const p=CampusPlanner.plan(state.tasks,state.settings);window.currentPlan=p;
 $('stat-work').textContent=hours(p.results.reduce((s,t)=>s+t.required,0));$('stat-planned').textContent=hours(p.results.reduce((s,t)=>s+t.scheduled,0));const risks=p.results.filter(t=>t.remaining);$('stat-risk').textContent=risks.length;
 $('alerts').replaceChildren();
 for(const t of risks){const a=el('div',undefined,'alert');a.append(el('strong',t.title+' needs more room'),el('span',hours(t.remaining)+' cannot fit before '+t.due+'. Reduce scope, add study time, or discuss the deadline.'));$('alerts').append(a);}
 if(p.results.length&&!risks.length)$('alerts').append(el('div','All remaining work fits before its deadlines. Recheck your estimates as you go.','alert good'));
 $('schedule').replaceChildren();
 for(const d of p.days){const row=el('div',undefined,'day');const label=el('div',new Date(d.date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}),'day-label');label.append(el('small',hours(d.used)+' / '+hours(d.capacity)));const blocks=el('div',undefined,'blocks');for(const b of d.blocks){const box=el('div',undefined,'block');const text=el('div');text.append(el('strong',b.title),el('small',b.course));box.append(el('time',clock(b.start)+'–'+clock(b.start+b.minutes)),text,el('span',b.minutes+' min','duration'));blocks.append(box);}if(!d.blocks.length)blocks.append(el('div',d.capacity?'Room to breathe.':'No study time planned.','free'));row.append(label,blocks);$('schedule').append(row);}
 $('tasks').replaceChildren();for(const t of state.tasks){const row=el('div',undefined,'task'+(t.done?' done':''));const check=el('input');check.type='checkbox';check.checked=t.done;check.setAttribute('aria-label','Mark '+t.title+' complete');check.onchange=()=>{t.done=check.checked;save();render();};const detail=el('div',undefined,'details');detail.append(el('strong',t.title),el('small',t.course+' · '+hours(t.hours*60)+' left · Due '+t.due+(Number(t.priority)===2?' · High priority':'')));const del=el('button','Remove','remove');del.setAttribute('aria-label','Remove '+t.title);del.onclick=()=>{state.tasks=state.tasks.filter(x=>x.id!==t.id);save();render();};row.append(check,detail,del);$('tasks').append(row);}
 $('export').disabled=!p.days.some(d=>d.blocks.length);
}
$('settings-form').onsubmit=e=>{e.preventDefault();state.settings={start:$('start').value,weekday:Number($('weekday').value),weekend:Number($('weekend').value),time:$('time').value};save();render();};
$('task-form').onsubmit=e=>{e.preventDefault();const title=$('title').value.trim(),course=$('course').value.trim();if(!title||!course){$('notice').textContent='Enter an assignment name and course.';return;}state.tasks.push({id:crypto.randomUUID(),title,course,due:$('due').value,hours:Number($('hours').value),priority:Number($('priority').value),done:false});save();$('title').value='';$('course').value='';render();};
$('sample').onclick=()=>{if(!state.tasks.length||confirm('Replace your assignments with fictional demo data?'))sample();};
$('reset').onclick=()=>{if(confirm('Clear your saved assignments?')){state.tasks=[];save();render();}};
$('export').onclick=()=>{const blob=new Blob([CampusPlanner.calendar(currentPlan)],{type:'text/calendar;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='CampusSprint.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('notice').textContent='Calendar exported in Hong Kong time.';};
render();
