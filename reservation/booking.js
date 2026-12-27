'use strict';
(() => {
  const app=window.MJ;
  const $=s=>document.querySelector(s);
  const h=(tag,attrs={},...children)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='onClick')e.addEventListener('click',v);else if(k==='disabled')e.disabled=Boolean(v);else if(v!==undefined&&v!==null)e.setAttribute(k,String(v));}for(const item of children.flat()){if(item===undefined||item===null)continue;e.append(item instanceof Node?item:document.createTextNode(String(item)));}return e;};
  const steps=[['Salon','Choisissez votre salon','Les prestations et disponibilités affichées s’adaptent à l’adresse choisie.'],['Prestations','Composez votre rendez-vous','Sélectionnez une ou plusieurs prestations. Le créneau tient compte de leur durée cumulée.'],['Équipe','Choisissez votre professionnelle','Sélectionnez une professionnelle qualifiée pour l’ensemble des prestations ou optez pour la première disponible.'],['Créneau','Choisissez votre moment','Le planning tient compte des horaires, de la durée des soins et des autres rendez-vous de démonstration.'],['Validation','Vérifiez votre rendez-vous','Relisez votre sélection, puis validez une demande fictive sans transmettre de données personnelles.']];
  let state=app?.get();
  const q=new URLSearchParams(location.search);
  const norm=s=>String(s??'').trim().toLowerCase();
  const getSalon=id=>(app?.salons||[]).find(s=>String(s.id)===String(id));
  const getService=id=>state?.services?.find(s=>String(s.id)===String(id));
  const getStaff=id=>state?.staff?.find(s=>String(s.id)===String(id));
  const match=(arr,v)=>arr.find(r=>String(r.id)===String(v)||norm(r.name)===norm(v));
  const has=(arr,id)=>Array.isArray(arr)&&arr.some(a=>String(a)===String(id));
  const durations=()=>selection.serviceIds.reduce((n,id)=>n+(Number(getService(id)?.duration)||0),0);
  const total=()=>selection.serviceIds.some(id=>getService(id)?.price===null||getService(id)?.price===undefined||!Number.isFinite(Number(getService(id)?.price)))?null:selection.serviceIds.reduce((n,id)=>n+Number(getService(id).price),0);
  const money=n=>n===null||n===undefined?'Sur devis':(app?.money?app.money(n):new Intl.NumberFormat('fr-FR').format(n)+' FCFA');
  const timeMin=t=>{if(typeof t!=='string'||!/^\d{1,2}:\d{2}$/.test(t))return NaN;const[v,m]=t.split(':').map(Number);return v*60+m;};
  const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const dateObject=d=>new Date(d+'T12:00:00');
  const dateText=d=>new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(dateObject(d));
  const datePart=(d,options)=>new Intl.DateTimeFormat('fr-FR',options).format(dateObject(d));
  const durText=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+String(n%60).padStart(2,'0'):'');
  const dateN=n=>app.today(n);
  const slotInterval=()=>Math.max(5,Math.min(120,Number(state.settings?.slotInterval)||30));
  const bookingNoticeMinutes=()=>Math.max(15,(Number(state.settings?.bookingNotice)||0)*60);
  const active=x=>x&&x.active!==false;
  let selection={salonId:null,serviceIds:[],staffId:null,date:null,time:null,allocatedStaff:null,clientName:'Cliente Démo A',consent:false};
  let step=0,dateWindow=0,created=null;
  if(!app||!state){$('#stageTitle').textContent='La démonstration est indisponible';$('#stageDesc').textContent='Actualisez la page ou revenez à l’accueil.';$('#stageActions').hidden=true;return;}
  const initialSalon=match(app.salons||[],q.get('salon'));const initialService=match(state.services||[],q.get('service'));
  if(initialSalon) selection.salonId=initialSalon.id;
  if(initialService&&active(initialService)&&!selection.salonId&&initialService.salonIds?.length)selection.salonId=initialService.salonIds[0];
  if(initialService&&active(initialService)&&has(initialService.salonIds,selection.salonId))selection.serviceIds=[initialService.id];
  if(selection.salonId)step=1;
  if(selection.serviceIds.length)step=2;
  function clearFrom(level){ if(level<=0)selection.serviceIds=[];if(level<=1)selection.staffId=null;if(level<=2){selection.date=null;selection.time=null;selection.allocatedStaff=null;dateWindow=0;}if(level<=3)selection.consent=false; }
  function qualify(){return (state.staff||[]).filter(st=>active(st)&&String(st.salonId)===String(selection.salonId)&&selection.serviceIds.every(id=>has(st.serviceIds,id)));}
  function staffForDate(d){const weekday=dateObject(d).getDay();return qualify().filter(s=>(selection.staffId===null||String(s.id)===String(selection.staffId))&&Array.isArray(s.workingDays)&&s.workingDays.some(x=>Number(x)===weekday));}
  function nowMinutes(){try {const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Libreville',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());return Number(p.find(x=>x.type==='hour')?.value)*60+Number(p.find(x=>x.type==='minute')?.value);}catch(e){const d=new Date();return d.getHours()*60+d.getMinutes();}}
  function occupies(record,sid,d,min,end){if(!record||String(record.staffId)!==String(sid)||record.date!==d||['Annulé','Absent'].includes(record.status))return false;const start=timeMin(record.time);const finish=start+Math.max(1,Number(record.duration)||30);return Number.isFinite(start)&&min<finish&&end>start;}
  function slotsFor(d){if(!d||d<dateN(0)||d>dateN(30))return [];const span=durations();if(!span)return [];const grouped=new Map();const delta=Math.round((dateObject(d)-dateObject(dateN(0)))/86400000);const interval=slotInterval();const earliest=Math.max(0,Math.ceil((nowMinutes()+bookingNoticeMinutes()-delta*1440)/interval)*interval);
    for(const st of staffForDate(d)){const defaultStart=timeMin(state.settings?.defaultOpen),defaultEnd=timeMin(state.settings?.defaultClose);const start=Math.max(timeMin(st.start),Number.isFinite(defaultStart)?defaultStart:0);const end=Math.min(timeMin(st.end),Number.isFinite(defaultEnd)?defaultEnd:1440);if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)continue;
      for(let m=Math.ceil(start/interval)*interval;m+span<=end;m+=interval){if(m<earliest|| (state.appointments||[]).some(a=>occupies(a,st.id,d,m,m+span)))continue;const time=clock(m);if(!grouped.has(time))grouped.set(time,[]);grouped.get(time).push(st);}
    }
    return [...grouped].sort(([a],[b])=>a.localeCompare(b)).map(([time,staff])=>({time,staff:staff.sort((a,b)=>((state.appointments||[]).filter(x=>x.date===d&&x.staffId===a.id&&!['Annulé','Absent'].includes(x.status)).length-(state.appointments||[]).filter(x=>x.date===d&&x.staffId===b.id&&!['Annulé','Absent'].includes(x.status)).length)||String(a.name).localeCompare(String(b.name)))}));
  }
  function error(msg){$('#error').hidden=!msg;$('#error').textContent=msg||'';}
  function choice(title,subtitle,right,selected,fn,multiple=false,disabled=false){return h('button',{type:'button',class:'choice'+(selected?' selected':''),'aria-pressed':selected,onClick:fn,disabled},h('span',{class:'mark'+(multiple?' multiple':''),'aria-hidden':'true',text:selected?'✓':''}),h('span',{},h('strong',{text:title}),subtitle?h('small',{text:subtitle}):null),right?h('span',{class:'right',text:right}):null);}
  function hint(text){return h('p',{class:'hint',text});}
  function list(){return h('div',{class:'choice-list'});}
  function stage(){return $('#stageContent');}
  function renderSalons(){const box=list();for(const sal of app.salons||[]){const avail=(state.services||[]).filter(s=>active(s)&&has(s.salonIds,sal.id)).length;box.append(choice(sal.name,sal.address,avail+' prestations',String(selection.salonId)===String(sal.id),()=>{if(String(selection.salonId)!==String(sal.id)){selection.salonId=sal.id;clearFrom(0);}render(false);}));}stage().append(box,hint('Les quatre salons sont répertoriés pour la démonstration. Les disponibilités réelles devront être confirmées par MJ Beauty.'));}
  function renderServices(){const services=(state.services||[]).filter(s=>active(s)&&has(s.salonIds,selection.salonId));if(!services.length){stage().append(h('p',{class:'empty',text:'Aucune prestation simulée dans ce salon. Choisissez une autre adresse.'}));return;}
    const cats=[...new Set(services.map(s=>s.category||'Autres prestations'))];for(const cat of cats){stage().append(h('h3',{class:'group-heading',text:cat}));const box=list();for(const s of services.filter(i=>(i.category||'Autres prestations')===cat)){const selected=has(selection.serviceIds,s.id);box.append(choice(s.name,(s.description?s.description+' · ':'')+durText(Number(s.duration)||0),money(s.price),selected,()=>{selection.serviceIds=selected?selection.serviceIds.filter(x=>String(x)!==String(s.id)):[...selection.serviceIds,s.id];clearFrom(1);render(false);},true));}stage().append(box);}
    if(selection.serviceIds.length&&!qualify().length)stage().append(hint('Aucune professionnelle ne dispose de toutes ces compétences dans ce salon. Ajustez votre sélection de prestations ou réservez séparément.'));
  }
  function renderStaff(){const qualified=qualify();if(!qualified.length){stage().append(h('p',{class:'empty',text:'Aucune professionnelle n’est qualifiée pour cette combinaison de prestations. Revenez à l’étape précédente.'}));return;}const box=list();box.append(choice('Première professionnelle disponible','Le système attribue le rendez-vous à une personne qualifiée et libre.','Recommandé',selection.staffId===null,()=>{selection.staffId=null;clearFrom(2);render(false);}));for(const staff of qualified){const subtitle=[staff.role||'Professionnelle',staff.start&&staff.end?staff.start+' – '+staff.end:'', 'Profil fictif'].filter(Boolean).join(' · ');box.append(choice(staff.name,subtitle,null,String(selection.staffId)===String(staff.id),()=>{selection.staffId=staff.id;clearFrom(2);render(false);}));}stage().append(box,hint('Les professionnelles sont des profils fictifs. Un seul membre de l’équipe prend en charge l’ensemble des soins sélectionnés dans cette simulation.'));}
  function pickDate(d){selection.date=d;selection.time=null;selection.allocatedStaff=null;selection.consent=false;render(false);}
  function renderDates(){if(!selection.date){for(let i=0;i<=30;i++){const d=dateN(i);if(slotsFor(d).length){selection.date=d;dateWindow=Math.floor(i/7)*7;break;}}}
    const title=datePart(dateN(dateWindow),{month:'long',year:'numeric'});
    const ctrl=h('div',{class:'date-tools'},h('strong',{text:title.charAt(0).toUpperCase()+title.slice(1)}),h('div',{},h('button',{type:'button',class:'date-arrow','aria-label':'Semaine précédente',text:'‹',disabled:dateWindow===0,onClick:()=>{dateWindow=Math.max(0,dateWindow-7);render(false);}}),h('button',{type:'button',class:'date-arrow','aria-label':'Semaine suivante',text:'›',disabled:dateWindow+7>30,onClick:()=>{dateWindow+=7;render(false);}})));
    const row=h('div',{class:'dates','aria-label':'Dates disponibles'});for(let i=dateWindow;i<Math.min(dateWindow+7,31);i++){let d=dateN(i),count=slotsFor(d).length;row.append(h('button',{type:'button',class:'date'+(d===selection.date?' selected':''),disabled:!count,'aria-pressed':d===selection.date,'aria-label':dateText(d)+', '+count+' créneaux',onClick:()=>pickDate(d)},h('small',{text:datePart(d,{weekday:'short'})}),h('strong',{text:datePart(d,{day:'numeric'})}),h('small',{text:count?count+' dispo.':'Complet'})));}
    stage().append(ctrl,row);
    if(!selection.date){stage().append(h('p',{class:'empty',text:'Aucune disponibilité simulée sur les 30 prochains jours pour ces prestations.'}));return;}
    const slots=slotsFor(selection.date);if(!slots.some(s=>s.time===selection.time)){selection.time=null;selection.allocatedStaff=null;}
    stage().append(h('h3',{class:'group-heading',text:dateText(selection.date)}));if(!slots.length){stage().append(h('p',{class:'empty',text:'Cette date ne propose aucun créneau. Sélectionnez une autre date.'}));return;}
    const grid=h('div',{class:'slots',role:'group','aria-label':'Créneaux disponibles'});for(const s of slots)grid.append(h('button',{type:'button',class:'slot'+(s.time===selection.time?' selected':''),'aria-pressed':s.time===selection.time,text:s.time,onClick:()=>{selection.time=s.time;selection.allocatedStaff=s.staff[0].id;selection.consent=false;render(false);}}));stage().append(grid,hint('Créneaux simulés, durée totale '+durText(durations())+'. La fin du rendez-vous ne dépasse pas l’heure de fermeture de la professionnelle.'));
  }
  function recapBox(label,value,span=false){return h('div',{class:span?'span2':''},h('span',{text:label}),h('strong',{text:value}));}
  function renderConfirm(){const staff=getStaff(selection.allocatedStaff||selection.staffId);const rec=h('div',{class:'recap'},recapBox('Salon',getSalon(selection.salonId)?.name||'—'),recapBox('Professionnelle',staff?.name||'Première disponible'),recapBox('Date',dateText(selection.date)),recapBox('Horaire',selection.time+' – '+clock(timeMin(selection.time)+durations())),recapBox('Prestations',selection.serviceIds.map(id=>getService(id)?.name).filter(Boolean).join(' · '),true),recapBox('Durée prévue',durText(durations())),recapBox('Tarif estimé',money(total())));
    stage().append(rec,h('h3',{class:'group-heading',text:'Choisir une cliente fictive'}));
    const box=list();['Cliente Démo A','Cliente Démo B','Cliente Démo C'].forEach((name,i)=>box.append(choice(name,'Profil fictif · aucune coordonnée personnelle',null,selection.clientName===name,()=>{selection.clientName=name;render(false);})));stage().append(box);
    const check=h('input',{type:'checkbox',id:'consent'});check.checked=selection.consent;check.addEventListener('change',()=>{selection.consent=check.checked;error('');});stage().append(h('label',{class:'checkline',for:'consent'},check,h('span',{text:'Je comprends que cette réservation est une simulation et que les horaires et tarifs ne sont pas réels.'})));
  }
  function renderSuccess(){const rec=created;$('.stage-head').hidden=true;$('#stageActions').hidden=true;$('.progress-wrap').hidden=true;stage().append(h('div',{class:'success'},h('div',{class:'success-badge','aria-hidden':'true',text:'✓'}),h('h3',{text:'Demande de démonstration enregistrée'}),h('p',{text:'Le rendez-vous est visible dans le tableau de bord MJ Beauty de ce navigateur, au statut « '+rec.status+' ». Aucun message ou paiement réel n’a été envoyé.'}),h('div',{class:'refcode',text:rec.id}),h('p',{text:getSalon(rec.salonId)?.name+' · '+dateText(rec.date)+' à '+rec.time+' · '+durText(rec.duration)}),h('div',{class:'success-actions'},h('a',{class:'button primary',href:'/mj-beauty-parlor/gestion/',text:'Ouvrir le tableau de bord'}),h('button',{class:'button secondary',type:'button',text:'Nouvelle réservation',onClick:()=>{created=null;selection={salonId:null,serviceIds:[],staffId:null,date:null,time:null,allocatedStaff:null,clientName:'Cliente Démo A',consent:false};step=0;dateWindow=0;$('.stage-head').hidden=false;$('.progress-wrap').hidden=false;$('#stageActions').hidden=false;render();}}))));}
  function summaryLine(label,...children){return h('div',{class:'sumline'},h('span',{text:label}),...children);}
  function renderSummary(){const box=$('#summaryContent');box.replaceChildren();const salon=getSalon(selection.salonId);if(!salon){box.append(h('p',{class:'summary-empty',text:'Votre sélection apparaîtra ici.'}));return;}
    box.append(summaryLine('SALON',h('strong',{text:salon.name}),h('div',{class:'summary-empty',text:salon.address})));
    if(selection.serviceIds.length){const lines=selection.serviceIds.map(getService).filter(Boolean).map(s=>h('div',{class:'item-line'},h('span',{text:s.name}),h('span',{text:money(s.price)})));box.append(summaryLine('PRESTATIONS',...lines),summaryLine('DURÉE PRÉVUE',h('strong',{text:durText(durations())})));if(step>=2){const staff=getStaff(selection.allocatedStaff||selection.staffId);box.append(summaryLine('PROFESSIONNELLE',h('strong',{text:staff?.name||'Première disponible'})));}if(selection.date&&selection.time)box.append(summaryLine('DATE ET HEURE',h('strong',{text:dateText(selection.date)+' · '+selection.time+'–'+clock(timeMin(selection.time)+durations())})));box.append(h('div',{class:'total-line'},h('span',{text:'Total indicatif'}),h('strong',{text:money(total())})));}
  }
  function render(focus=true){state=app.get();stage().replaceChildren();error('');if(created){renderSuccess();renderSummary();return;}
    $('.steps').replaceChildren(...steps.map(([name],i)=>h('li',{class:i===step?'current':i<step?'complete':''},h('button',{type:'button',disabled:i>=step,'aria-current':i===step?'step':undefined,onClick:()=>{step=i;render();}},h('span',{text:i<step?'✓':String(i+1)}),name))));
    $('#stepLabel').textContent='ÉTAPE '+(step+1)+' SUR '+steps.length;$('#stageTitle').textContent=steps[step][1];$('#stageDesc').textContent=steps[step][2];$('#back').hidden=step===0;$('#next').textContent=step===4?'Simuler la demande':'Continuer';$('#next').disabled=false;
    [renderSalons,renderServices,renderStaff,renderDates,renderConfirm][step]();renderSummary();
    if(focus){$('#stageTitle').focus({preventScroll:true});if(window.innerWidth<840)$('.stage').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  }
  function validate(){if(step===0&&!getSalon(selection.salonId))return 'Sélectionnez un salon.';if(step===1){if(!selection.serviceIds.length)return 'Sélectionnez au moins une prestation.';if(!qualify().length)return 'Aucune professionnelle ne peut effectuer toutes ces prestations. Ajustez votre sélection.';}if(step===2&&!qualify().length)return 'Ajustez les prestations pour choisir une professionnelle.';if(step===3){if(!selection.date||!selection.time||!selection.allocatedStaff)return 'Choisissez une date et un créneau disponibles.';if(!slotsFor(selection.date).some(s=>s.time===selection.time&&s.staff.some(st=>String(st.id)===String(selection.allocatedStaff))))return 'Ce créneau n’est plus disponible. Choisissez un autre horaire.';}if(step===4&&!selection.consent)return 'Cochez la confirmation de simulation pour continuer.';return null;}
  function create(){state=app.get();
    if(!selection.serviceIds.every(id=>active(getService(id))&&has(getService(id).salonIds,selection.salonId))){step=1;clearFrom(1);selection.serviceIds=selection.serviceIds.filter(id=>active(getService(id))&&has(getService(id).salonIds,selection.salonId));render();error('Une prestation a changé depuis le début de la réservation. Vérifiez vos choix.');return;}
    const slot=slotsFor(selection.date).find(s=>s.time===selection.time&&s.staff.some(st=>String(st.id)===String(selection.allocatedStaff)));if(!slot){step=3;selection.time=null;selection.allocatedStaff=null;render();error('Ce créneau est désormais occupé ou a été modifié. Choisissez un autre horaire.');return;}
    const rec={id:app.uid('RDV'),salonId:selection.salonId,serviceIds:[...selection.serviceIds],staffId:selection.allocatedStaff,date:selection.date,time:selection.time,duration:durations(),total:total(),status:state.settings?.confirmationMode==='automatique'?'Confirmé':'À confirmer',clientName:selection.clientName,clientPhone:'',notes:'Réservation web simulée · Profil fictif',createdAt:new Date().toISOString()};
    state.appointments=state.appointments||[];state.appointments.push(rec);
    if(!Array.isArray(state.clients))state.clients=[];
    if(!state.clients.some(c=>c.name===rec.clientName))state.clients.push({id:app.uid('CL'),name:rec.clientName,phone:'',visits:0,notes:'Profil fictif de réservation web'});
    try{if(app.save(state)===false)throw new Error('Stockage indisponible');created=rec;render();}catch(e){error('La démonstration n’a pas pu enregistrer le rendez-vous. Réessayez.');}
  }
  $('#next').addEventListener('click',()=>{state=app.get();const msg=validate();if(msg){error(msg);return;}if(step===4){create();return;}step++;render();});
  $('#back').addEventListener('click',()=>{if(step>0){step--;render();}});
  window.addEventListener('storage',()=>{if(!created)render(false);});
  render(false);
})();
