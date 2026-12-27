(function(){
'use strict';
const KEY='mj-beauty-media-v1';
const slots={
 hero:{name:'Accueil — visuel principal',src:'/mj-beauty-parlor/campaign.webp',alt:'Portrait beauté illustratif, chevelure ondulée et satin'},
 experience:{name:'Accueil — expérience du salon',src:'/mj-beauty-parlor/salon-editorial.webp',alt:'Illustration d’une séance de coiffure en salon'},
 prestations:{name:'Prestations — en-tête',src:'/mj-beauty-parlor/salon-editorial.webp',alt:'Illustration d’un service de coiffure'},
 salons:{name:'Nos salons — en-tête',src:'/mj-beauty-parlor/salon-editorial.webp',alt:'Ambiance de salon illustrative, non représentative des locaux réels'},
 catalogue:{name:'Catalogue — en-tête',src:'/mj-beauty-parlor/wig.webp',alt:'Illustration de perruques et de mèches'},
 promotions:{name:'Promotions — en-tête',src:'/mj-beauty-parlor/manicure-editorial.webp',alt:'Illustration de manucure bordeaux et nude'},
 galerie:{name:'Galerie — en-tête',src:'/mj-beauty-parlor/lashes.webp',alt:'Illustration de beauté du regard'},
 apropos:{name:'À propos — en-tête',src:'/mj-beauty-parlor/salon-editorial.webp',alt:'Illustration du savoir-faire en salon'},
 contact:{name:'Contact — en-tête',src:'/mj-beauty-parlor/manicure-editorial.webp',alt:'Illustration d’un rituel beauté'},
 reservation:{name:'Réservation — en-tête',src:'/mj-beauty-parlor/campaign.webp',alt:'Portrait beauté illustratif'},
 coiffure:{name:'Catégorie — coiffure et tissages',src:'/mj-beauty-parlor/hero.webp',alt:'Illustration d’une coiffure ondulée'},
 perruques:{name:'Catégorie — perruques et mèches',src:'/mj-beauty-parlor/wig.webp',alt:'Illustration de perruques et mèches'},
 ongles:{name:'Catégorie — ongles',src:'/mj-beauty-parlor/manicure-editorial.webp',alt:'Illustration de manucure élégante'},
 cils:{name:'Catégorie — cils et beauté',src:'/mj-beauty-parlor/lashes.webp',alt:'Illustration de cils et de maquillage'},
 pixie:{name:'Catalogue — coupe Pixie',src:'/mj-beauty-parlor/pixie.webp',alt:'Illustration d’une coupe Pixie'},
 french:{name:'Catalogue — manucure French',src:'/mj-beauty-parlor/nail.webp',alt:'Illustration de manucure'},
};
function get(){try{const obj=JSON.parse(localStorage.getItem(KEY)||'{}');return obj&&typeof obj==='object'?obj:{}}catch{return {}}}
function selected(id){const base=slots[id]||slots.coiffure,custom=get()[id];return custom&&typeof custom.src==='string'&&/^data:image\/(?:jpeg|webp|png);base64,[a-zA-Z0-9+/=]+$/.test(custom.src)?{...base,src:custom.src,alt:typeof custom.alt==='string'&&custom.alt.trim()?custom.alt:base.alt,custom:true}:base}
function save(id,value){if(!Object.hasOwn(slots,id))return false;try{const all=get();if(value)all[id]=value;else delete all[id];localStorage.setItem(KEY,JSON.stringify(all));return true}catch{return false}}
function apply(){document.querySelectorAll('img[data-media]').forEach(el=>{const item=selected(el.dataset.media);el.src=item.src;el.alt=item.alt});document.querySelectorAll('[data-media-bg]').forEach(el=>{const item=selected(el.dataset.mediaBg);el.style.backgroundImage='url("'+item.src+'")';el.setAttribute('aria-label',item.alt)})}
window.MJMedia={slots,selected,save,apply};
})();
