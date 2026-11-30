/* ===== JEU : HABILLE TON PROVENÇAL ===== */
(function(){
const zone=document.getElementById('habille');
if(!zone)return;

/* Couleurs proposées (nom, code) : tu peux en ajouter ou en changer */
const COULEURS=[["Rouge garance","#B23A3A"],["Bleu nuit","#1F2A4A"],["Vert olive","#5B6140"],["Lavande","#9A86C0"],["Safran","#D9A93B"],["Rose","#D98FA0"],["Lin","#F5F0E4"],["Noir","#2F2D24"]];

/* Les vêtements, du dessous (jupon) au dessus (coiffe).
   n = nom, c = couleur de départ, b = zone de la vignette, t = petit texte, d = dessin */
const V={
jupon:{n:"Le jupon",c:"#F5F0E4",b:[60,280,180,176],t:"Le jupon se porte sous la jupe : son bord dépasse un peu en bas.",
  d:'<path class="hc" d="M100 285L200 285L232 452L68 452Z"/><path class="hs" d="M71 436L229 436L232 452L68 452Z"/>'},
jupe:{n:"La jupe",c:"#B23A3A",b:[70,264,160,172],t:"Longue et plissée, la jupe tombe jusqu’aux chevilles.",
  d:'<path class="hc" d="M104 268L196 268L226 432L74 432Z"/><path class="hl" d="M128 275L112 430M150 275L150 432M172 275L188 430"/>'},
corset:{n:"Le corset",c:"#1F2A4A",b:[90,144,120,126],t:"Le corsage est ajusté au buste et se ferme sur le devant.",
  d:'<path class="hc" d="M104 152L132 148L150 190L168 148L196 152L204 205Q190 234 188 266L112 266Q110 234 96 205Z"/><path class="hl" d="M150 190L150 266M139 214L161 214M139 233L161 233M139 252L161 252"/>'},
tablier:{n:"Le tablier",c:"#5B6140",b:[104,266,92,162],t:"Le tablier protège la jupe pendant le travail.",
  d:'<path class="hc" d="M118 270L182 270L192 424L108 424Z"/><path class="hs" d="M118 270L182 270L182 282L118 282Z"/>'},
chale:{n:"Le châle",c:"#9A86C0",b:[86,114,128,194],t:"Le châle se croise sur la poitrine et s’épingle.",
  d:'<path class="hc" d="M90 146L128 134L150 176L172 134L210 146L202 232L150 304L98 232Z"/><path class="hd" d="M90 146L128 134L150 176L172 134L210 146L202 232L150 304L98 232Z"/>'},
coiffe:{n:"La coiffe",c:"#2F2D24",b:[116,38,68,40],t:"La coiffe se fixe sur le chignon et accompagne le costume.",
  d:'<path class="hc" d="M120 72Q122 42 150 42Q178 42 180 72Q150 60 120 72Z"/><path class="hs" d="M146 45L154 45L156 62L144 62Z"/>'}
};
const ordre=Object.keys(V);
const col={},porte={};
ordre.forEach(k=>{col[k]=V[k].c;porte[k]=false});

/* ----- construction de la page du jeu ----- */
const pieces=ordre.map(k=>`<g class="hp" data-g="${k}" style="display:none;--c:${col[k]}">${V[k].d}</g>`).join('');
const pastilles=COULEURS.map(function(c){
  return '<button type="button" title="'+c[0]+'" aria-label="'+c[0]+'" data-h="'+c[1]+'" style="background:'+c[1]+'"></button>';
}).join('');
function ligne(k){
  return '<div class="hab-item" data-g="'+k+'" style="--c:'+col[k]+'">'
    +'<div class="hab-drag" data-g="'+k+'" tabindex="0" role="button" aria-label="Mettre ou retirer : '+V[k].n+'"><svg viewBox="'+V[k].b.join(' ')+'"><g>'+V[k].d+'</g></svg></div>'
    +'<div><strong>'+V[k].n+'</strong><div class="hab-sw">'+pastilles+'<input type="color" value="'+col[k]+'" aria-label="Autre couleur"></div></div>'
    +'</div>';
}
const liste=ordre.slice().reverse().map(ligne).join('');

zone.innerHTML=`<svg id="hab-svg" viewBox="0 0 300 470" role="img" aria-label="Silhouette à habiller">
  <defs><pattern id="hab-dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.6" fill="rgba(255,255,255,.55)"/></pattern></defs>
  <g class="hb">
    <circle cx="150" cy="78" r="30"/><rect x="138" y="104" width="24" height="26"/>
    <path d="M98 142L76 152Q60 215 68 290L84 290Q88 220 102 178Z"/><path d="M202 142L224 152Q240 215 232 290L216 290Q212 220 198 178Z"/>
    <path d="M98 140Q150 124 202 140L210 205Q190 235 188 262Q206 300 212 332L88 332Q94 300 112 262Q110 235 90 205Z"/>
    <rect x="118" y="330" width="30" height="125"/><rect x="152" y="330" width="30" height="125"/>
  </g>
  ${pieces}
</svg>
<div>
  <p class="hab-help">Fais glisser un vêtement sur la silhouette, puis choisis sa couleur. Pour l’enlever, fais-le glisser hors de la silhouette (ou touche-le dans la liste).</p>
  ${liste}
  <p class="hab-msg" id="hab-msg" aria-live="polite"></p>
  <button class="btn alt" type="button" id="hab-reset">Tout retirer</button>
</div>`;

const svg=document.getElementById('hab-svg'),msg=document.getElementById('hab-msg');
const item=k=>zone.querySelector('.hab-item[data-g="'+k+'"]');
const piece=k=>zone.querySelector('.hp[data-g="'+k+'"]');

/* ----- changer la couleur ----- */
function couleur(k,h){
  col[k]=h;
  item(k).style.setProperty('--c',h);
  piece(k).style.setProperty('--c',h);
  item(k).querySelector('input').value=h;
}
zone.addEventListener('click',e=>{const b=e.target.closest('.hab-sw button');if(b)couleur(b.closest('.hab-item').dataset.g,b.dataset.h)});
zone.addEventListener('input',e=>{if(e.target.type==='color')couleur(e.target.closest('.hab-item').dataset.g,e.target.value)});

/* ----- mettre / retirer un vêtement ----- */
function habiller(k,oui){
  porte[k]=oui;
  piece(k).style.display=oui?'':'none';
  item(k).classList.toggle('on',oui);
  msg.textContent=oui?(ordre.every(x=>porte[x])?'Tenue complète, bravo ! ':'')+V[k].t:'Vêtement retiré.';
}
document.getElementById('hab-reset').onclick=()=>{ordre.forEach(k=>habiller(k,false));msg.textContent='La silhouette est de nouveau libre.'};

/* ----- glisser-déposer (souris ET doigt) ----- */
function glisser(e,k,depuisCorps){
  e.preventDefault();
  const x0=e.clientX,y0=e.clientY;let bouge=false;
  const g=document.createElement('div');
  g.className='hab-ghost';g.hidden=true;g.style.setProperty('--c',col[k]);
  g.innerHTML=`<svg viewBox="${V[k].b.join(' ')}"><g>${V[k].d}</g></svg>`;
  document.body.append(g);
  const dedans=ev=>{const r=svg.getBoundingClientRect();return ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom};
  function move(ev){
    if(!bouge&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>6){
      bouge=true;g.hidden=false;
      if(depuisCorps)piece(k).style.display='none'; /* on le « décroche » du corps */
    }
    if(bouge){g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';svg.classList.toggle('over',dedans(ev))}
  }
  function fin(ev){
    removeEventListener('pointermove',move);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin);
    g.remove();svg.classList.remove('over');
    if(!bouge){if(!depuisCorps)habiller(k,!porte[k]);return} /* simple touche dans la liste = mettre / retirer */
    if(dedans(ev))habiller(k,true);
    else if(depuisCorps)habiller(k,false);
  }
  addEventListener('pointermove',move);addEventListener('pointerup',fin);addEventListener('pointercancel',fin);
}
zone.addEventListener('pointerdown',e=>{
  const d=e.target.closest('.hab-drag'),p=e.target.closest('.hp');
  if(d)glisser(e,d.dataset.g,false);else if(p)glisser(e,p.dataset.g,true);
});
zone.addEventListener('keydown',e=>{
  const d=e.target.closest('.hab-drag');
  if(d&&(e.key==='Enter'||e.key===' ')){e.preventDefault();habiller(d.dataset.g,!porte[d.dataset.g])}
});
})();
