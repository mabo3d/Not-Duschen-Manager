'use strict';
const $=id=>document.getElementById(id), main=$('main'), modal=$('modal');
const validAssets = a => Array.isArray(a)&&a.length>0&&a.length<=500&&a.every(d=>d&&typeof d.id==='string'&&/^[\w .:-]{1,80}$/.test(d.id)&&!['__proto__','constructor','prototype'].includes(d.id)&&typeof d.floor==='string'&&d.floor.trim()&&d.floor.length<=80&&typeof d.name==='string'&&d.name.trim()&&d.name.length<=100)&&new Set(a.map(d=>d.id)).size===a.length;
const cleanAssets = a => a.map(({id,floor,name})=>({id,floor,name}));
const floorNames = a => [...new Set(a.map(d=>d.floor))];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>Number(v).toLocaleString('de-DE',{maximumFractionDigits:3});
const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dateText=d=>d.split('-').reverse().join('.');
const validDuration=d=>d===30||d===60;
const durationOf=m=>validDuration(m?.duration)?m.duration:30;
const flowFor=(v,d)=>v*(60/d);
const timerText=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const isDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
function measurementDate(r,m){return isDate(m?.date)?m.date:r.date}
function reportDates(r){return [...new Set(Object.values(r.measurements).map(m=>measurementDate(r,m)))].sort()}
function reportPeriod(r){const ds=reportDates(r);return ds.length?dateText(ds[0])+(ds.length>1?' – '+dateText(ds[ds.length-1]):''):dateText(r.date)}
function preserveDates(r){for(const m of Object.values(r.measurements)){if(!isDate(m.date)){m.date=r.date;m.dateLegacy=true}}}
const defaultBrand=()=>({name:'',department:'',logo:'',standards:'TRGS 526; DIN EN 15154-1; DGUV Information 213-850'});
function validBrand(b){return b&&typeof b.name==='string'&&b.name.length<=160&&typeof b.department==='string'&&b.department.length<=160&&typeof b.standards==='string'&&b.standards.length<=600&&typeof b.logo==='string'&&b.logo.length<=1500000&&(!b.logo||/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b.logo))}
function brandOf(r){return validBrand(r.brand)?r.brand:defaultBrand()}
function validPerson(p){return typeof p==='string'&&p.length<=160}
function defaultPerson(s,r){return r?.signature?r.person:(validPerson(s.lastPerson)?s.lastPerson:(r?.person||''))}
function privateMaster(s){return {format:'notduschen-master',version:1,assets:cleanAssets(s.assets),brand:structuredClone(validBrand(s.brand)?s.brand:defaultBrand()),lastPerson:validPerson(s.lastPerson)?s.lastPerson:''}}
function validPrivateMaster(b){return !!b&&b.format==='notduschen-master'&&b.version===1&&validAssets(b.assets)&&(!('brand' in b)||validBrand(b.brand))&&(!('lastPerson' in b)||validPerson(b.lastPerson))}
function applyPrivateMaster(s,b){if(!validPrivateMaster(b))throw Error('Ungültige private Stammdaten');s.assets=cleanAssets(b.assets);if('brand' in b)s.brand=structuredClone(b.brand);if('lastPerson' in b)s.lastPerson=b.lastPerson.trim()}

function normalizeDraft(r){if(r)preserveDates(r)}

let db,state,page='home',busy=false,cacheReady=false,timer=null,lock=null,audio=null;
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open('notduschen-manager',1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function read(){return new Promise((resolve,reject)=>{let r=db.transaction('state').objectStore('state').get('main');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function write(next){return new Promise((resolve,reject)=>{let t=db.transaction('state','readwrite');t.objectStore('state').put(next,'main');t.oncomplete=resolve;t.onerror=t.onabort=()=>reject(t.error||Error('Speichern abgebrochen'))})}
async function commit(change){if(busy)return false;busy=true;try{let next=structuredClone(state);change(next);await write(next);state=next;return true}catch(e){alert('Speichern fehlgeschlagen: '+e.message);return false}finally{busy=false}}
function toast(msg){$('toast').textContent=msg;$('toast').style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').style.display='none',2600)}
function navigate(p){page=p;render()}
function bind(id,fn){$(id).onclick=fn}
function current(){return state.draft}
function removeDraft(s,id){if(!s.draft||s.draft.id!==id)throw Error('Prüfentwurf hat sich geändert.');s.draft=null}
async function deleteCurrentDraft(){
 const r=current();if(!r||busy)return;
 const count=Object.keys(r.measurements).length;
 if(!confirm('Prüfentwurf wirklich löschen? '+count+' gespeicherte Messung(en) und die Entwurfssignatur gehen verloren. Stammdaten, Einstellungen und archivierte Protokolle bleiben erhalten. Bitte vorher ein JSON-Backup erstellen.'))return;
 if(await commit(s=>removeDraft(s,r.id))){navigate('calendar');toast('Prüfentwurf gelöscht')}
}
function status(r,d){let m=r.measurements[d.id];return !m?'Offen':m.flow>=r.threshold?'OK':'NOK'}
function stats(r){let n=r.assets.filter(d=>r.measurements[d.id]);let ok=n.filter(d=>status(r,d)==='OK').length;return {done:n.length,ok,nok:n.length-ok,total:r.assets.length}}
function progress(r){let s=stats(r);return `<div class="panel"><div class="row"><b>${s.done} / ${s.total} geprüft</b><span>${s.ok} OK · ${s.nok} NOK</span></div><div class="track"><div style="width:${100*s.done/s.total}%"></div></div></div>`}
function render(){if(!state)return;let r=current();if(page==='home'){
main.innerHTML=`<small>${dateText(today())}</small><h1>Notduschen</h1><p class="muted">Monatliche Funktionsprüfung</p><div class="panel"><b style="font-size:35px">${state.assets.length}</b><p>Notduschen · ${floorNames(state.assets).length} Etagen</p><small>${state.assets.length?"Lokale Stammdaten":"Bitte zuerst private Stammdaten importieren."}</small></div>${r?progress(r):''}<button class="primary" id="new">${r?'Prüfung fortsetzen':'Protokoll erstellen'}</button><button class="secondary" id="archive">Archivierte Protokolle (${state.archive.length})</button><button class="secondary" id="settings">Einstellungen & Datensicherung</button>`;
bind('new',async()=>{if(!r){if(!state.assets.length){navigate('settings');return;}if(!await commit(s=>s.draft={id:crypto.randomUUID(),month:today().slice(0,7),date:today(),sessionDay:today(),person:s.lastPerson||'',signature:'',threshold:s.threshold,assets:structuredClone(s.assets),measurements:{},created:new Date().toISOString()}))return;navigate('overview')}else{if(r.sessionDay!==today()){if(!await commit(s=>{preserveDates(s.draft);s.draft.date=today();s.draft.sessionDay=today()}))return}navigate('overview')}});bind('archive',()=>navigate('archive'));bind('settings',()=>navigate('settings'));
}else if(page==='overview'&&r){let s=stats(r);main.innerHTML=`<h1>Prüfprotokoll</h1>${r.month?'<p class="muted">Prüfmonat: '+new Date(r.month+'-01T12:00:00').toLocaleDateString('de-DE',{month:'long',year:'numeric'})+'</p>':''}<div class="row"><span>Prüfdatum: ${dateText(r.date)}</span><button id="details">Datum ändern</button></div><small>Grenzwert: ${fmt(r.threshold)} l/min</small>${progress(r)}${floorNames(r.assets).map(f=>`<h2>${esc(f)}</h2><div class="tiles">${r.assets.filter(d=>d.floor===f).map(d=>{let m=r.measurements[d.id],st=status(r,d);return `<button class="tile ${st.toLowerCase()}" data-id="${esc(d.id)}"><b>${st}</b><span>${esc(d.name)}</span><small>${m?fmt(m.flow)+' l/min · '+dateText(measurementDate(r,m)):'Nicht geprüft'}</small></button>`}).join('')}</div>`).join('')}<button id="draftpdf" class="secondary">Entwurf als PDF / Teilen</button><button id="finish" class="primary" ${s.done!==s.total?'disabled':''}>Protokoll abschließen</button><p class="muted">OK/NOK bewertet ausschließlich den Volumenstrom.</p><button id="deletedraft" class="secondary danger">Prüfentwurf löschen</button><p class="muted">Nur den laufenden Entwurf löschen. Archiv und Stammdaten bleiben erhalten.</p>`;bind('deletedraft',deleteCurrentDraft);bind('details',details);main.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>measure(b.dataset.id));bind('draftpdf',()=>signReport(false));bind('finish',()=>signReport(true));
}else if(page==='archive'){main.innerHTML=`<h1>Protokollarchiv</h1>${state.archive.length?state.archive.map((a,i)=>{let s=stats(a);return `<div class="panel"><b>${reportPeriod(a)}</b><p>${esc(a.person)} · ${s.done} Prüfungen</p><small>${s.ok} OK · ${s.nok} NOK</small><div class="row"><button data-view="${i}">Anzeigen</button><button data-pdf="${i}">PDF / Teilen</button></div></div>`}).join(''):'<div class="panel">Noch keine archivierten Protokolle.</div>'}`;main.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>viewArchive(state.archive[+b.dataset.view]));main.querySelectorAll('[data-pdf]').forEach(b=>b.onclick=()=>exportPDF(state.archive[+b.dataset.pdf]));
}else if(page==='settings'){renderSettings()}else navigate('home')}
function show(html){modal.innerHTML=html;if(!modal.open)modal.showModal()}
function close(){stopTimer();modal.close()}
modal.addEventListener('cancel',e=>{e.preventDefault();close()});
function details(){
 const r=current();if(!r)return;
 show('<div class="row"><h2>Prüfdatum</h2><button id="cancel">Schließen</button></div><label for="workdate">Datum für die nächsten Messungen</label><input id="workdate" type="date" value="'+esc(r.date)+'"><button id="todaydate" class="secondary">Heute</button><p class="muted">Bereits übernommene Messungen behalten ihr Datum. Beim erneuten Öffnen eines Entwurfs an einem neuen Tag wird das aktuelle Datum vorgeschlagen.</p><button id="apply" class="primary">Übernehmen</button>');
 bind('cancel',close);bind('todaydate',()=>$('workdate').value=today());bind('apply',async()=>{const d=$('workdate').value;if(!isDate(d))return alert('Gültiges Prüfdatum auswählen.');if(await commit(s=>{preserveDates(s.draft);s.draft.date=d;s.draft.sessionDay=today()})){close();render()}});
}
function signReport(finish){
 const r=current();if(!r)return;if(finish&&stats(r).done!==stats(r).total)return alert('Noch nicht alle Notduschen geprüft.');
 show('<div class="row"><h2>'+ (finish?'Protokoll abschließen':'Entwurf als PDF')+'</h2><button id="cancel">Schließen</button></div><p>Prüfzeitraum: '+esc(reportPeriod(r))+'</p><p>'+stats(r).done+' / '+stats(r).total+' geprüft</p><label for="person">Name des Prüfers</label><input id="person" autocomplete="name" maxlength="160" value="'+esc(defaultPerson(state,r))+'"><div class="row"><label>Unterschrift</label><button id="clear">Löschen</button></div><canvas class="signature" id="signature" width="900" height="220" aria-label="Unterschrift"></canvas><p class="muted">Bitte dieses Protokoll unterschreiben. Der Name wird für die nächste Prüfung gespeichert.</p><button id="apply" class="primary">'+(finish?'Archivieren & PDF erstellen':'Entwurf signieren & PDF erstellen')+'</button>');
 const c=$('signature'),ctx=c.getContext('2d');let sig='',down=false,drawn=false;ctx.strokeStyle='#152a45';ctx.lineWidth=5;ctx.lineCap='round';
 if(r.signature){const image=new Image();const existing=r.signature;image.onload=()=>{if(!drawn&&!down&&$('person').value.trim()===r.person){ctx.drawImage(image,0,0,c.width,c.height);sig=existing}};image.src=existing}
 const pos=e=>{let b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]};
 c.onpointerdown=e=>{down=true;drawn=true;c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...pos(e))};
 c.onpointermove=e=>{if(down){ctx.lineTo(...pos(e));ctx.stroke();sig=c.toDataURL('image/png')}};
 c.onpointerup=c.onpointercancel=()=>{down=false};
 const clear=()=>{ctx.clearRect(0,0,c.width,c.height);sig='';drawn=true;down=false};bind('clear',clear);$('person').oninput=clear;
 bind('cancel',close);bind('apply',async()=>{const person=$('person').value.trim();if(!person||!sig)return alert('Bitte Prüfername und Unterschrift eingeben.');$('apply').disabled=true;
 let saved;if(await commit(s=>{const d=s.draft;preserveDates(d);d.person=person;d.signature=sig;d.signedAt=new Date().toISOString();d.brand=structuredClone(validBrand(s.brand)?s.brand:defaultBrand());s.lastPerson=person;if(finish){d.closed=new Date().toISOString();s.archive.unshift(d);s.draft=null}saved=d})){close();navigate(finish?'archive':'overview');await exportPDF(saved)}else $('apply').disabled=false;
 });
}
function renderSettings(){
 const b=validBrand(state.brand)?state.brand:defaultBrand();let logo=b.logo,loading=false,saving=false,logoRequest=0;
 main.innerHTML=`<h1>Einstellungen</h1>
 <div class="panel"><h2>Prüfer</h2><label for="defaultperson">Standard-Prüfername</label><input id="defaultperson" autocomplete="name" maxlength="160" value="${esc(validPerson(state.lastPerson)?state.lastPerson:'')}"><p class="muted">Wird beim Protokollabschluss vorausgefüllt. Die Unterschrift erfolgt für jedes Protokoll einzeln.</p></div>
 <div class="panel"><h2>Protokollgestaltung</h2><label for="companyname">Firmenname</label><input id="companyname" maxlength="160" value="${esc(b.name)}"><label for="department">Abteilung</label><input id="department" maxlength="160" value="${esc(b.department)}"><label for="standards">Normen und Prüfgrundlagen</label><textarea id="standards" rows="3" maxlength="600">${esc(b.standards)}</textarea><p class="muted">Prüfgrundlagen und Ausgabe vor Verwendung betrieblich bestätigen.</p><label for="logofile">Firmenlogo (PNG oder JPEG)</label><input id="logofile" type="file" accept="image/png,image/jpeg"><img id="logopreview" alt="Logo-Vorschau" style="max-width:100%;max-height:100px;display:none;background:white"><button id="clearlogo" class="secondary">Logo entfernen</button></div>
 <div class="panel"><h2>Prüfvorgaben</h2><label for="threshold">Mindestvolumenstrom neuer Protokolle (l/min)</label><input id="threshold" type="number" min="1" max="1000" step="0.1" value="${state.threshold}"><p class="muted">Betriebsinterne Vorgabe prüfen. Bestehende Protokolle werden nicht verändert.</p></div>
 <div class="panel"><h2>Anlagenstammdaten</h2><p>${state.assets.length} Notduschen lokal gespeichert.</p><button id="masterimport" class="secondary">Private Stammdaten importieren</button><button id="masterexport" class="secondary" ${state.assets.length?'':'disabled'}>Private Stammdaten exportieren</button><p class="muted">Die private JSON enthält Anlagenstammdaten, Firmenangaben, Abteilung, Logo, Prüfgrundlagen und Standard-Prüfername.</p></div>
 <div class="panel"><h2>Datensicherung</h2><button id="backup" class="secondary">JSON-Backup exportieren</button><button id="import" class="secondary">Backup wiederherstellen</button><button id="persist" class="secondary">Speicherschutz anfragen</button><p class="muted">Daten werden lokal auf diesem Gerät gespeichert. Regelmäßig extern sichern.</p></div>
 <button id="saveall" class="primary">Einstellungen speichern</button><p class="muted">Alle Änderungen werden gemeinsam lokal gespeichert. Vor einem Export bitte speichern.</p>`;
 const save=$('saveall'),picker=$('logofile');
 const alive=()=>page==='settings'&&$('saveall')===save;
 const draftBrand=()=>({name:$('companyname').value.trim(),department:$('department').value.trim(),standards:$('standards').value.trim(),logo});
 const preview=()=>{if(!alive())return;const el=$('logopreview');el.style.display=logo?'block':'none';if(logo)el.src=logo;else el.removeAttribute('src')};
 const dirty=()=>JSON.stringify(draftBrand())!==JSON.stringify(b)||$('defaultperson').value.trim()!==(validPerson(state.lastPerson)?state.lastPerson:'')||Number($('threshold').value)!==state.threshold;
 const ready=()=>{if(loading||saving)return false;if(dirty()){alert('Bitte zuerst die geänderten Einstellungen am Seitenende speichern.');return false}return true};
 const update=()=>{if(!alive())return;save.disabled=loading||saving;picker.disabled=saving;$('clearlogo').disabled=saving};
 preview();
 picker.onchange=async e=>{const f=e.target.files[0];if(!f)return;if(!['image/png','image/jpeg'].includes(f.type)||f.size>10000000){picker.value='';return alert('PNG/JPEG bis 10 MB auswählen.')}const req=++logoRequest;loading=true;update();const u=URL.createObjectURL(f);try{const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=u});if(!alive()||req!==logoRequest)return;const scale=Math.min(1,800/img.width,400/img.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);let next=c.toDataURL('image/png');if(next.length>1500000){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);next=c.toDataURL('image/jpeg',.85)}if(next.length>1500000)throw Error('Logo zu groß');logo=next;preview()}catch{if(alive()&&req===logoRequest)alert('Logo konnte nicht gelesen werden oder ist zu groß.')}finally{URL.revokeObjectURL(u);if(alive()&&req===logoRequest){loading=false;picker.value='';update()}}};
 bind('clearlogo',()=>{logoRequest++;loading=false;logo='';picker.value='';preview();update()});
 bind('saveall',async()=>{if(loading||saving)return;const next=draftBrand(),name=$('defaultperson').value.trim(),threshold=Number($('threshold').value);if(!validBrand(next))return alert('Ungültige Firmenangaben oder Logo zu groß.');if(!validPerson(name))return alert('Ungültiger Prüfername.');if(!Number.isFinite(threshold)||threshold<1||threshold>1000)return alert('Gültigen Mindestvolumenstrom eingeben.');saving=true;update();const ok=await commit(s=>{const previous=validBrand(s.brand)?s.brand:defaultBrand();if(JSON.stringify(previous)!==JSON.stringify(next)&&s.draft){s.draft.signature='';s.draft.signedAt=null}s.brand=next;s.lastPerson=name;s.threshold=threshold});if(!alive())return;saving=false;if(ok){render();toast('Einstellungen lokal gespeichert')}else update()});
 bind('masterimport',()=>{if(ready())$('masterfile').click()});
 bind('masterexport',()=>{if(ready())presentFile(new Blob([JSON.stringify(privateMaster(state),null,2)],{type:'application/json'}),'Not-Duschen-Stammdaten-PRIVAT.json')});
 bind('backup',()=>{if(ready())presentFile(new Blob([JSON.stringify({format:'notduschen-backup',version:1,state},null,2)],{type:'application/json'}),'Not-Duschen-Backup-'+today()+'.json')});
 bind('import',()=>{if(ready())$('restore').click()});
 bind('persist',async()=>{try{let ok=await navigator.storage?.persist?.();toast(ok?'Dauerhafter Speicher bestätigt':'Kein Speicherschutz bestätigt – Backup verwenden')}catch{toast('Speicherschutz nicht verfügbar')}});
}
function stopTimer(){const run=timer;timer=null;if(run&&run.interval!=null)clearInterval(run.interval);const held=lock;lock=null;if(held){try{Promise.resolve(held.release()).catch(()=>{})}catch{}}}
function beep(freq,duration){try{if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=freq;g.gain.value=.18;o.start();o.stop(audio.currentTime+duration)}catch{}}
let activeMeasurementInterrupt=null;
function measure(id){
 const r=current(),d=r.assets.find(x=>x.id===id),old=r.measurements[id];let completed=false,changing=false,closed=false,duration=validDuration(state.timerDuration)?state.timerDuration:30;
 const selectedDate=old?measurementDate(r,old):r.date;
 // Old volume is only prefilled when its measurement duration matches the selected default.
 show(`<div class="row"><small>${esc(d.floor)} · ${esc(d.id)}</small><button id="cancel">Schließen</button></div><h1>${esc(d.name)}</h1><label for="measurementdate">Prüfdatum dieser Messung</label><input id="measurementdate" type="date" value="${esc(selectedDate)}"><label for="duration">Messdauer</label><select id="duration"><option value="30">30 Sekunden</option><option value="60">60 Sekunden</option></select><div class="timer"><strong id="seconds">${timerText(duration)}</strong><small id="phase">Messdauer</small></div><button id="start" class="primary">Timer starten</button><label id="volumeLabel" for="volume">Wassermenge in ${duration} Sekunden (Liter)</label><input id="volume" inputmode="decimal" placeholder="0,0" value="${old&&durationOf(old)===duration?esc(old.volume):''}"><div class="panel row"><span>Volumenstrom</span><b id="flow">– l/min</b></div><p id="status"></p><label for="note">Bemerkung</label><textarea id="note" rows="2" maxlength="500">${esc(old?.note||'')}</textarea><button id="apply" class="primary">Übernehmen</button><p class="muted">Grenzwert: ${fmt(r.threshold)} l/min. Bei manueller Eingabe wird kein vollständiger Timerlauf bestätigt.</p>`);
 const selector=$('duration'),startButton=$('start'),phaseLabel=$('phase'),secondsLabel=$('seconds'),volumeInput=$('volume');selector.value=String(duration);const identity=selector;
 const alive=()=>!closed&&modal.open&&$('duration')===identity;
 const val=()=>{let t=$('volume').value.trim().replace(',','.');return /^\d+(\.\d{1,3})?$/.test(t)?Number(t):NaN};
 function update(){if(!alive())return;let v=val(),valid=Number.isFinite(v)&&v>=0&&v<=500,f=flowFor(v,duration);$('flow').textContent=valid?fmt(f)+' l/min':'– l/min';$('status').textContent=valid?(f>=r.threshold?'OK – Grenzwert erreicht':'NOK – Grenzwert unterschritten'):'';$('status').className=valid?(f>=r.threshold?'ok':'nok'):'';$('apply').disabled=!valid||!!timer||changing;$('volume').disabled=!!timer||changing;selector.disabled=!!timer||changing;$('start').disabled=changing}
 function reset(msg){stopTimer();completed=false;if(!alive())return;phaseLabel.textContent=msg;secondsLabel.textContent=timerText(duration);startButton.textContent='Timer starten';update()}
 activeMeasurementInterrupt=()=>reset('Unterbrochen – bitte neu starten');
 const interrupt=activeMeasurementInterrupt;
 function onMeasurementClose(){if(modal.open&&$('duration')===identity)return;closed=true;modal.removeEventListener('close',onMeasurementClose);if(activeMeasurementInterrupt===interrupt)activeMeasurementInterrupt=null}
 modal.addEventListener('close',onMeasurementClose);
 selector.onchange=async()=>{if(timer||changing)return;const next=Number(selector.value);if(!validDuration(next)){selector.value=String(duration);return}changing=true;update();const saved=await commit(s=>s.timerDuration=next);changing=false;if(!alive())return;if(saved){duration=next;completed=false;$('volume').value='';$('volumeLabel').textContent='Wassermenge in '+duration+' Sekunden (Liter)';reset('Messdauer')}else{selector.value=String(duration);update()}};
 $('volume').oninput=update;update();
 bind('cancel',()=>{closed=true;activeMeasurementInterrupt=null;close()});
 startButton.onclick=()=>{
  if(!alive()||changing)return;
  if(timer){reset('Abgebrochen');return}
  completed=false;
  const run={interval:null,duration,started:performance.now(),lastTick:0,signaled:false};
  run.lastTick=run.started;timer=run;
  function tick(){
   if(timer!==run)return;
   if(!alive()){stopTimer();return}
   try{
    const n=performance.now();
    if(document.hidden||n-run.lastTick>1250){reset('Timer unterbrochen – bitte neu starten');return}
    run.lastTick=n;
    const t=(n-run.started)/1000;
    if(t<3){phaseLabel.textContent='Vorbereitung';secondsLabel.textContent=timerText(Math.ceil(3-t));return}
    if(!run.signaled){run.signaled=true;beep(900,.3)}
    if(t<3+run.duration){phaseLabel.textContent='Messung läuft';secondsLabel.textContent=timerText(Math.ceil(3+run.duration-t));return}
    stopTimer();completed=true;beep(1100,.9);phaseLabel.textContent='Messung beendet';secondsLabel.textContent='00:00';startButton.textContent='Timer erneut starten';update();try{volumeInput.focus()}catch{}
   }catch(e){reset('Timerfehler – bitte neu starten');console.error('Timer',e)}
  }
  try{
   startButton.textContent='Timer abbrechen';volumeInput.value='';phaseLabel.textContent='Vorbereitung';secondsLabel.textContent='00:03';update();
   run.interval=setInterval(tick,50);tick();
  }catch(e){reset('Timer konnte nicht gestartet werden');console.error('Timerstart',e);return}
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();Promise.resolve(audio.resume()).catch(()=>{})}catch{}
  try{if(navigator.wakeLock?.request)Promise.resolve(navigator.wakeLock.request('screen')).then(l=>{if(timer===run&&alive())lock=l;else if(l)return l.release()}).catch(()=>{})}catch{}
 };
 bind('apply',async()=>{let v=val(),note=$('note').value.trim(),date=$('measurementdate').value;if(!isDate(date))return alert('Gültiges Prüfdatum auswählen.');if(!Number.isFinite(v)||v<0||v>500||timer||changing)return;const flow=flowFor(v,duration);if(flow<r.threshold&&!note){alert('Bitte bei NOK eine Bemerkung eintragen.');$('note').focus();return}if(!completed&&!confirm('Ohne bestätigten Timerlauf als manuelle Messung übernehmen?'))return;changing=true;update();if(await commit(s=>{s.timerDuration=duration;s.draft.measurements[id]={volume:v,flow,note,duration,timerCompleted:completed,date,at:new Date().toISOString()};s.draft.signature='';s.draft.signedAt=null})){closed=true;activeMeasurementInterrupt=null;close();render();toast('Messwert gespeichert')}else{changing=false;update()}});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){if(activeMeasurementInterrupt)activeMeasurementInterrupt();else stopTimer()}});
function viewArchive(r){show(`<div class="row"><h2>${reportPeriod(r)}</h2><button id="cancel">Schließen</button></div><p>${esc(r.person)}</p><table><thead><tr><th>Notdusche</th><th>Datum</th><th>l/min</th><th>Status</th></tr></thead><tbody>${r.assets.map(d=>`<tr><td>${esc(d.floor+' · '+d.name)}</td><td>${r.measurements[d.id]?dateText(measurementDate(r,r.measurements[d.id])):'–'}</td><td>${r.measurements[d.id]?fmt(r.measurements[d.id].flow):'–'}</td><td>${status(r,d)}</td></tr>`).join('')}</tbody></table><button id="pdf" class="primary">PDF exportieren / Teilen</button>`);bind('cancel',close);bind('pdf',()=>exportPDF(r))}
async function exportPDF(r){try{let blob=await makeReportPDF(r);presentFile(blob,`Not-Duschen-${r.date}-${r.id.slice(0,8)}.pdf`)}catch(e){alert('PDF-Erstellung fehlgeschlagen: '+e.message)}}
// Prepare the file first, then share on a fresh user gesture (required on iOS).
function presentFile(blob,name){
 const file=new File([blob],name,{type:blob.type});
 let supported=false;try{supported=typeof navigator.share==='function'&&navigator.canShare?.({files:[file]})===true}catch{}
const dialog=document.createElement('dialog');
 dialog.innerHTML=`<h2>Datei weitergeben</h2><p style="overflow-wrap:anywhere">${esc(name)}</p><p class="muted">${Math.ceil(file.size/1024)} KB · ${supported?'Im iOS-Teilen-Menü Outlook oder Teams auswählen.':'Direktes Teilen von Dateien wird hier nicht unterstützt. Datei speichern und in Outlook oder Teams anhängen.'}</p><button class="primary" data-share ${supported?'':'disabled'}>Teilen – Outlook / Teams</button><button class="secondary" data-download>In Dateien speichern / Download</button><p class="muted" role="status" data-result>Zum tatsächlichen Versand ist eine Verbindung erforderlich. Die App sendet nichts automatisch.</p><button class="secondary" data-close>Schließen</button>`;
 document.body.appendChild(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelector('[data-download]').onclick=()=>downloadBlob(file,name);
 const share=dialog.querySelector('[data-share]'),result=dialog.querySelector('[data-result]');
 share.onclick=async()=>{share.disabled=true;try{await navigator.share({files:[file]});result.textContent='Datei an das Teilen-Menü übergeben. Versandstatus in Outlook oder Teams prüfen.'}catch(e){result.textContent=e.name==='AbortError'?'Teilen abgebrochen.':'Teilen fehlgeschlagen. Datei speichern und manuell anhängen.'}finally{share.disabled=false}};
 dialog.showModal();
}

function validRecord(r,closed){return r&&typeof r.id==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&(!('month' in r)||(typeof r.month==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(r.month)))&&typeof r.person==='string'&&typeof r.signature==='string'&&(!r.signature||/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(r.signature))&&Number.isFinite(r.threshold)&&r.threshold>0&&Array.isArray(r.assets)&&validAssets(r.assets)&&r.measurements&&Object.entries(r.measurements).every(([id,m])=>r.assets.some(d=>d.id===id)&&m&&Number.isFinite(m.volume)&&m.volume>=0&&m.volume<=500&&(!('duration' in m)||validDuration(m.duration))&&m.flow===flowFor(m.volume,durationOf(m))&&(!('date' in m)||isDate(m.date))&&typeof m.note==='string'&&m.note.length<=500)&&(!('brand' in r)||validBrand(r.brand))&&(!closed||(typeof r.closed==='string'&&Object.keys(r.measurements).length===r.assets.length&&r.person.trim()&&r.signature))}
$('restore').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>50*1024*1024)throw Error('Datei zu groß');let b=JSON.parse(await f.text()),s=b.state;if(b.format!=='notduschen-backup'||b.version!==1||!s||!Number.isFinite(s.threshold)||s.threshold<=0||!Array.isArray(s.archive)||!s.archive.every(r=>validRecord(r,true))||(s.draft!==null&&!validRecord(s.draft,false)))throw Error('Ungültiges Backup');if('timerDuration' in s&&!validDuration(s.timerDuration))throw Error('Ungültige Timer-Einstellung im Backup');if('brand' in s&&!validBrand(s.brand))throw Error('Ungültige Firmenangaben im Backup');let a=s.assets??s.draft?.assets??s.archive[0]?.assets??[];if(!Array.isArray(a)||(a.length&&!validAssets(a)))throw Error('Ungültige Stammdaten im Backup');if(confirm('Alle aktuellen lokalen Protokolle und Stammdaten durch dieses Backup ersetzen?')){if(await commit(n=>{n.threshold=s.threshold;n.timerDuration=validDuration(s.timerDuration)?s.timerDuration:30;n.lastPerson=validPerson(s.lastPerson)?s.lastPerson:'';n.archive=s.archive;n.draft=s.draft;normalizeDraft(n.draft);n.brand=validBrand(s.brand)?s.brand:defaultBrand();n.assets=cleanAssets(a)})){navigate('home');toast('Backup wiederhergestellt')}}}catch(e){alert('Import fehlgeschlagen: '+e.message)}finally{e.target.value=''}};
$('masterfile').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>3*1024*1024)throw Error('Datei zu groß');let b=JSON.parse(await f.text());if(!validPrivateMaster(b))throw Error('Ungültige Stammdatendatei, Firmenangaben, Prüfername oder doppelte IDs');const extras=[('brand' in b)?'Firmenangaben, Abteilung, Logo und Prüfgrundlagen':'',('lastPerson' in b)?'Standard-Prüfername':''].filter(Boolean);if(!confirm(`${b.assets.length} Notduschen${extras.length?' sowie '+extras.join(' und '):''} für zukünftige Protokolle importieren? Bestehende Protokolle bleiben unverändert.`))return;if(await commit(s=>applyPrivateMaster(s,b))){render();toast('Stammdaten lokal importiert')}}catch(e){alert('Import fehlgeschlagen: '+e.message)}finally{e.target.value=''}};
function downloadBlob(blob,name){let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
const APP_VERSION='1.3.7';
function connection(){$('offline').textContent=(!navigator.onLine?(cacheReady?'Offline bereit':'Offline'):(cacheReady?'Offline bereit':'Online'))+' · V'+APP_VERSION}
window.addEventListener('online',connection);window.addEventListener('offline',connection);bind('home',()=>navigate('home'));
(async()=>{try{db=await openDB();state=await read();if(!state){state={threshold:30,timerDuration:30,lastPerson:'',draft:null,archive:[],assets:[]};await write(state)}else if(!Array.isArray(state.assets)){let a=state.draft?.assets??state.archive[0]?.assets??[];state.assets=validAssets(a)?cleanAssets(a):[];await write(state)}if(state.draft){normalizeDraft(state.draft);await write(state)}render();connection();if('serviceWorker'in navigator){try{await navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;cacheReady=true;connection()}catch(e){$('offline').textContent='Offline-Cache fehlt'}}else $('offline').textContent='HTTPS nötig'}catch(e){main.innerHTML='<h1>Datenbank nicht verfügbar</h1><p>Bitte die App in Safari über HTTPS öffnen. '+esc(e.message)+'</p>'}})();
