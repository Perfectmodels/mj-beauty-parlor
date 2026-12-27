(function(){
'use strict';
const KEY='mj-beauty-demo-v2';
const salons=[{id:'iai',name:'IAI',address:'Près de l’échangeur, en bordure de route.'},{id:'angondje',name:'Angondjé',address:'Carrefour de la Paix, face à l’école turco-gabonaise.'},{id:'nzeng',name:'Nzeng-Ayong',address:'Face à la pharmacie de GP.'},{id:'pk8',name:'PK8',address:'Marché Babane.'}];
const all=salons.map(s=>s.id);
function today(offset=0){const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Libreville',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const y=Number(f.find(x=>x.type==='year').value),m=Number(f.find(x=>x.type==='month').value),d=Number(f.find(x=>x.type==='day').value);return new Date(Date.UTC(y,m-1,d+offset)).toISOString().slice(0,10)}
function uid(prefix='MJ'){return prefix+'-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase()}
function money(n){return n===null||n===undefined||!Number.isFinite(Number(n))?'Sur devis':new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(Number(n))+' FCFA'}
function seed(){
const services=[
{id:'pixie',name:'Pixie + pose',category:'Coiffure',price:15000,duration:90,salonIds:all,active:true,description:'Une coiffure courte, élégante et facile à porter.'},
{id:'virgin',name:'Virgin + pose',category:'Coiffure',price:26000,duration:120,salonIds:all,active:true,description:'Un carré ou un tissage selon votre préférence.'},
{id:'boucles',name:'Mèches bouclées + pose',category:'Perruques & mèches',price:18000,duration:120,salonIds:all,active:true,description:'L’exemple d’une offre boucles, mèches et pose comprises.'},
{id:'kinky',name:'Kinky curly · 16 pouces',category:'Perruques & mèches',price:33000,duration:150,salonIds:all,active:true,description:'Texture bouclée et volume généreux.'},
{id:'kinky18',name:'Kinky curly · 18 pouces',category:'Perruques & mèches',price:38000,duration:150,salonIds:all,active:true,description:'Longueur supplémentaire et pose complète.'},
{id:'kinky20',name:'Kinky curly · 20 pouces',category:'Perruques & mèches',price:45000,duration:150,salonIds:all,active:true,description:'Une longueur glamour pour une chevelure généreuse.'},
{id:'vernis',name:'Vernis permanent mains + pieds',category:'Onglerie',price:10000,duration:75,salonIds:all,active:true,description:'Vernis permanent, sans décoration.'},
{id:'french',name:'French mains + pieds',category:'Onglerie',price:15000,duration:90,salonIds:all,active:true,description:'Une finition intemporelle et soignée.'},
{id:'cils',name:'Pose de cils',category:'Cils & beauté',price:null,duration:60,salonIds:['angondje','iai'],active:true,description:'Une mise en beauté délicate, selon le salon.'}
];
const staff=[];const hair=services.filter(x=>['Coiffure','Perruques & mèches'].includes(x.category)).map(x=>x.id),nail=services.filter(x=>x.category==='Onglerie').map(x=>x.id);
for(const s of salons){staff.push({id:s.id+'-coiffure-1',name:'Coiffeuse A · démo',role:'Coiffure',salonId:s.id,serviceIds:hair,active:true,workingDays:[1,2,3,4,5,6],start:'09:00',end:'18:00'},{id:s.id+'-coiffure-2',name:'Coiffeuse B · démo',role:'Coiffure',salonId:s.id,serviceIds:hair,active:true,workingDays:[0,2,3,4,5,6],start:'10:00',end:'19:00'},{id:s.id+'-beaute-1',name:'Technicienne beauté · démo',role:'Onglerie et beauté',salonId:s.id,serviceIds:[...nail,...(['angondje','iai'].includes(s.id)?['cils']:[])],active:true,workingDays:[0,1,2,3,4,5,6],start:'09:00',end:'18:00'});}
const appointments=[];const clients=[];const times=['10:00','11:00','13:30','15:00'];const sts=['Confirmé','À confirmer','Terminé','Annulé','En cours','Absent'];
for (let i=0;i<28;i++){const sal=salons[i%4],serv=services.filter(x=>x.salonIds.includes(sal.id))[i%services.filter(x=>x.salonIds.includes(sal.id)).length];const date=today(Math.floor(i/4)-3),time=times[i%times.length],weekday=new Date(date+'T12:00:00').getDay();const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));const st=staff.find(x=>x.salonId===sal.id&&x.serviceIds.includes(serv.id)&&x.workingDays.includes(weekday)&&mins(time)>=mins(x.start)&&mins(time)+serv.duration<=mins(x.end));const status=i<12?(i%4===2?'Annulé':'Terminé'):i>=20?'À confirmer':sts[i%sts.length];const name='Cliente démo '+String(i+1).padStart(2,'0');clients.push({id:'C-'+(i+1),name,phone:'DÉMO',visits:status==='Terminé'?1:0,notes:'Fiche fictive de démonstration'});appointments.push({id:'RDV-'+String(i+1).padStart(3,'0'),salonId:sal.id,serviceIds:[serv.id],staffId:st?.id||'',date,time,duration:serv.duration,total:serv.price,status,clientName:name,clientPhone:'DÉMO',notes:'',createdAt:date+'T08:00:00'});}
const inventory=[];for(const sal of salons){[['Mèches virgin','Cheveux',14,5,12000],['Colle lace','Coiffure',6,4,3500],['Vernis permanent','Onglerie',sal.id==='pk8'?2:12,5,1600],['Cils classiques','Beauté',4,5,2500],['Shampoing professionnel','Soins',8,5,4500]].forEach(([name,category,qty,min,unitPrice],i)=>inventory.push({id:sal.id+'-ST'+i,name,category,salonId:sal.id,qty,min,unitPrice}))}
const sales=appointments.filter(a=>a.status==='Terminé'&&a.total>0).map((a,i)=>({id:'VENTE-'+String(i+1).padStart(3,'0'),date:a.date,salonId:a.salonId,amount:a.total,method:['Espèces','Airtel Money','Moov Money'][i%3],kind:'Prestation',status:'Payé'}));
const promotions=[{id:'promo-1',name:'Rituel beauté',description:'Exemple d’offre sur les services sélectionnés.',discount:10,active:true},{id:'promo-2',name:'Offre découverte',description:'Exemple d’avantage de bienvenue à configurer.',discount:5,active:false}];
return {appointments,services,staff,clients,inventory,sales,promotions,settings:{brand:'MJ Beauty Parlor',currency:'XAF',timeZone:'Africa/Libreville',bookingNotice:24,cancellationNotice:24,confirmationMode:'manuelle',slotInterval:30,defaultOpen:'09:00',defaultClose:'18:00',demo:true},stockMovements:[]}
}
function get(){try{const raw=localStorage.getItem(KEY);if(raw){const d=JSON.parse(raw);if(d&&Array.isArray(d.appointments)&&Array.isArray(d.services)&&Array.isArray(d.staff))return d;}}catch(e){}return seed()}
function save(state){try{localStorage.setItem(KEY,JSON.stringify(state));window.dispatchEvent(new Event('mj-data-change'));return true}catch(e){console.warn('Stockage local indisponible');return false}}
function reset(){const state=seed();save(state);return state}
window.MJ={get,save,reset,uid,today,money,salons};
try{if(!localStorage.getItem(KEY))save(seed());}catch(e){}
})();
