'use strict';
// Local-only extensions. No network calls or external chart services.
function v13History(id){
 const rows=state.archive.filter(r=>r.assets.some(a=>a.id===id)&&r.measurements[id]).map(r=>({date:measurementDate(r,r.measurements[id]),flow:r.measurements[id].flow,threshold:r.threshold})).sort((a,b)=>a.date.localeCompare(b.date));
 const asset=state.assets.find(a=>a.id===id)||state.archive.flatMap(r=>r.assets).find(a=>a.id===id);
 const max=Math.max(1,...rows.flatMap(r=>[r.flow,r.threshold]))*1.1;
 const x=i=>40+i*300/Math.max(1,rows.length-1),y=v=>170-v/max*150;
 const line=key=>rows.map((r,i)=>x(i)+','+y(r[key])).join(' ');
 show('<div class="row"><h2>Messwert-Historie</h2><button id="cancel">Schließen</button></div><p>'+esc(asset?.name||id)+'</p>'+(rows.length?'<svg viewBox="0 0 360 200" role="img" aria-label="Historischer Volumenstrom in Liter pro Minute" style="width:100%;height:auto"><path d="M40 10V170H345" stroke="currentColor" fill="none"/><text x="0" y="20" font-size="10" fill="currentColor">'+fmt(max)+'</text><text x="15" y="174" font-size="10" fill="currentColor">0</text><polyline points="'+line('threshold')+'" stroke="#b65c21" stroke-dasharray="4 4" fill="none"/><polyline points="'+line('flow')+'" stroke="#007aff" stroke-width="2" fill="none"/>'+rows.map((r,i)=>'<circle cx="'+x(i)+'" cy="'+y(r.flow)+'" r="3" fill="#007aff"/>').join('')+'</svg><p>Blau: Messwert · Orange: jeweiliger Grenzwert</p><table><thead><tr><th>Datum</th><th>l/min</th><th>Grenzwert</th></tr></thead><tbody>'+rows.slice().reverse().map(r=>'<tr><td>'+dateText(r.date)+'</td><td>'+fmt(r.flow)+'</td><td>'+fmt(r.threshold)+'</td></tr>').join('')+'</tbody></table>':'<p>Noch keine archivierten Messungen.</p>'));
 bind('cancel',close);
}
function v13HistoryList(){
 const assets=new Map([...state.archive.flatMap(r=>r.assets),...state.assets].map(a=>[a.id,a]));
 main.innerHTML='<h1>Messwert-Historie</h1>'+([...assets.values()].map(a=>'<button class="secondary" data-hist="'+esc(a.id)+'">'+esc(a.floor+' · '+a.name)+'</button>').join('')||'<p>Keine Anlagen vorhanden.</p>');
 main.querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>v13History(b.dataset.hist));
}
const CALENDAR_START_YEAR=2027;
function calendarYear(year){return Math.max(CALENDAR_START_YEAR,year)}
function calendarMatches(r,key){return r.month?r.month===key:reportDates(r).some(d=>d.startsWith(key))}
function calendarDraftMatches(r,key){return !!r&&(r.month?r.month===key:r.date.startsWith(key)||reportDates(r).some(d=>d.startsWith(key)))}
async function openCalendarMonth(key,year){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)||key<'2027-01')return;
 const records=state.archive.filter(r=>calendarMatches(r,key));
 if(calendarDraftMatches(state.draft,key)){
  if(state.draft.sessionDay!==today()&&!await commit(s=>{preserveDates(s.draft);s.draft.date=today();s.draft.sessionDay=today()}))return;
  navigate('overview');return;
 }
 if(records.length){
  show('<div class="row"><h2>'+esc(key)+'</h2><button id="cancel">Schließen</button></div>'+records.map((r,i)=>'<button class="secondary" data-rec="'+i+'">'+reportPeriod(r)+' · '+esc(r.person)+'</button>').join(''));
  bind('cancel',close);modal.querySelectorAll('[data-rec]').forEach(x=>x.onclick=()=>{close();viewArchive(records[+x.dataset.rec])});return;
 }
 if(key>today().slice(0,7)){toast('Dieser Monat ist noch geplant.');return}
 if(state.draft){alert('Ein anderes Prüfprotokoll ist noch offen. Bitte zuerst abschließen. Es wird nichts überschrieben.');return}
 if(!state.assets.length){alert('Bitte zuerst Anlagenstammdaten importieren.');navigate('settings');return}
 if(await commit(s=>{s.draft={id:crypto.randomUUID(),month:key,date:today(),sessionDay:today(),person:s.lastPerson||'',signature:'',threshold:s.threshold,assets:structuredClone(s.assets),measurements:{},created:new Date().toISOString()}})){navigate('overview')}
}
function v13Calendar(year=new Date().getFullYear()){
 year=calendarYear(year);
 main.innerHTML='<h1>Prüfkalender</h1><div class="row"><button id="prevyear" '+(year===CALENDAR_START_YEAR?'disabled':'')+'>‹</button><b>'+year+'</b><button id="nextyear">›</button></div><p class="muted">Monatliche Übersicht nach Prüfdatum; keine automatische Aussage zur Vollständigkeit des Anlagenbestands.</p><div class="calendargrid">'+Array.from({length:12},(_,i)=>{let key=year+'-'+String(i+1).padStart(2,'0'),rs=state.archive.filter(r=>calendarMatches(r,key)),draft=calendarDraftMatches(state.draft,key),future=key>today().slice(0,7);return '<button class="tile '+(rs.length?'ok':draft?'':'offen')+'" data-month="'+key+'"><b>'+new Date(year,i,1).toLocaleString('de-DE',{month:'short'})+'</b><small>'+(draft?'Entwurf fortsetzen':rs.length?rs.length+' archiviert':future?'Geplant':'Offen · Start')+'</small></button>'}).join('')+'</div>';
 bind('prevyear',()=>{if(year>CALENDAR_START_YEAR)v13Calendar(year-1)});bind('nextyear',()=>v13Calendar(year+1));
 main.querySelectorAll('[data-month]').forEach(b=>b.onclick=()=>openCalendarMonth(b.dataset.month,year));
}
function v13Editor(){
 main.innerHTML='<h1>Stammdateneditor</h1><p class="muted">Änderungen gelten nur für neue Protokolle. Anlagen-ID bleibt bei Umbenennung unverändert.</p><button id="addasset" class="primary">Notdusche hinzufügen</button>'+state.assets.map(a=>'<div class="panel row"><div><b>'+esc(a.name)+'</b><br><small>'+esc(a.floor+' · '+a.id)+'</small></div><button data-edit="'+esc(a.id)+'">Bearbeiten</button></div>').join('');
 bind('addasset',()=>v13Edit());main.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>v13Edit(b.dataset.edit));
}
function v13Edit(id){
 const a=state.assets.find(x=>x.id===id);
 show('<div class="row"><h2>Notdusche '+(a?'bearbeiten':'hinzufügen')+'</h2><button id="cancel">Schließen</button></div><label for="aid">Anlagen-ID</label><input id="aid" maxlength="80" '+(a?'readonly':'')+' value="'+esc(a?.id||'')+'"><label for="afloor">Etage</label><input id="afloor" maxlength="80" value="'+esc(a?.floor||'')+'"><label for="aname">Bezeichnung</label><input id="aname" maxlength="100" value="'+esc(a?.name||'')+'"><button id="apply" class="primary">Speichern</button>'+(a?'<button id="removeasset" class="secondary">Aus künftigem Bestand entfernen</button>':''));
 bind('cancel',close);bind('apply',async()=>{const item={id:$('aid').value.trim(),floor:$('afloor').value.trim(),name:$('aname').value.trim()},next=a?state.assets.map(x=>x.id===id?item:x):[...state.assets,item];if(!validAssets(next))return alert('Ungültige Eingabe oder doppelte ID.');if(!a&&(state.archive.some(r=>r.assets.some(x=>x.id===item.id))||state.draft?.assets.some(x=>x.id===item.id)))return alert('ID bereits historisch verwendet. Bitte eindeutige neue ID vergeben.');if(await commit(s=>s.assets=next)){close();v13Editor()}});
 if(a)bind('removeasset',async()=>{if(confirm('Anlage nur aus zukünftigen Protokollen entfernen? Historie bleibt erhalten.')&&await commit(s=>s.assets=s.assets.filter(x=>x.id!==id))){close();v13Editor()}});
}
const v13BaseRender=render;
render=function(){if(!state)return;if(page==='history')return v13HistoryList();if(page==='calendar')return v13Calendar();if(page==='editor')return v13Editor();v13BaseRender();if(page==='home'){main.insertAdjacentHTML('beforeend','<div class="panel"><h2>Auswertung & Verwaltung</h2><button id="history13" class="secondary">Messwert-Historie</button><button id="calendar13" class="secondary">Prüfkalender</button><button id="editor13" class="secondary">Stammdateneditor</button></div>');bind('history13',()=>navigate('history'));bind('calendar13',()=>navigate('calendar'));bind('editor13',()=>navigate('editor'))}};
