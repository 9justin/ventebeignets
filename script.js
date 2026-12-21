/* ===== CONFIGURATION (à modifier) ===== */
const CONFIG = {
  devise: 'FCFA',
  whatsapp: '694633662',   // numéro au format international, sans + ni espaces
  livraisonGratuiteDes: 250,
  fraisLivraison: 150
};

/* ===== PRODUITS (ajoutez/modifiez ici) ===== */
const PRODUITS = [
  {id:1,nom:'Framboise glacée',cat:'Glacés',prix:200,desc:'Glaçage framboise, pâte légère.',glaze:'#E8366E',spr:['#fff','#FFC83D']},
  {id:2,nom:'Chocolat noir',cat:'Glacés',prix:250,desc:'Ganache noire intense.',glaze:'#4A2B22',spr:['#FFC83D','#fff']},
  {id:3,nom:'Pistache',cat:'Glacés',prix:300,desc:'Crème de pistache, éclats croquants.',glaze:'#8FD18A',spr:['#2B1A2E','#fff']},
  {id:4,nom:'Citron meringué',cat:'Fourrés',prix:350,desc:'Cœur de crème au citron.',glaze:'#FFE066',spr:['#fff','#2FBF9B']},
  {id:5,nom:'Caramel beurre salé',cat:'Fourrés',prix:350,desc:'Caramel coulant, pointe de sel.',glaze:'#D98A3D',spr:['#fff','#4A2B22']},
  {id:6,nom:'Nature sucré',cat:'Classiques',prix:150,desc:'Sucre fin, simple et tendre.',glaze:'#F3D9A8',spr:['#fff','#fff']},
  {id:7,nom:'Cannelle',cat:'Classiques',prix:200,desc:'Sucre à la cannelle, encore tiède.',glaze:'#C98B5A',spr:['#F3D9A8','#fff']},
  {id:8,nom:'Arc-en-ciel',cat:'Glacés',prix:250,desc:'Glaçage vanille et vermicelles colorés.',glaze:'#FFB3D1',spr:['#2FBF9B','#FFC83D','#E8366E','#4B8BFF']}
];

/* ===== UTILITAIRES ===== */
const $ = s => document.querySelector(s);
const fmt = n => n.toFixed(2).replace('.', ',') + ' ' + CONFIG.devise;
const rnd = (seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280);

function donutSVG(glaze, spr, seed = 7) {
  const r = rnd(seed);
  let dots = '';
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = 38 + r() * 34;
    const x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d;
    dots += `<rect x="${x-5}" y="${y-1.5}" width="10" height="3" rx="1.5" fill="${spr[i % spr.length]}" transform="rotate(${Math.round(r()*180)} ${x} ${y})"/>`;
  }
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Beignet">
    <circle cx="100" cy="106" r="88" fill="#C98B5A"/>
    <circle cx="100" cy="100" r="88" fill="#E3A96B"/>
    <circle cx="100" cy="100" r="78" fill="${glaze}"/>
    ${dots}
    <circle cx="100" cy="100" r="24" fill="#FFF1F4"/>
    <circle cx="100" cy="100" r="24" fill="none" stroke="#C98B5A" stroke-width="3"/>
  </svg>`;
}

/* ===== ÉTAT DU PANIER ===== */
let panier = {};
try { panier = JSON.parse(localStorage.getItem('panier') || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem('panier', JSON.stringify(panier)); } catch (e) {} };

/* ===== AFFICHAGE DES PRODUITS ===== */
let filtre = 'Tous';
function renderFilters() {
  const cats = ['Tous', ...new Set(PRODUITS.map(p => p.cat))];
  $('#filters').innerHTML = cats.map(c => `<button class="${c === filtre ? 'on' : ''}" data-c="${c}">${c}</button>`).join('');
}
function renderGrid() {
  $('#grid').innerHTML = PRODUITS.filter(p => filtre === 'Tous' || p.cat === filtre).map(p => `
    <article class="card">
      ${donutSVG(p.glaze, p.spr, p.id * 13)}
      <h3>${p.nom}</h3><p>${p.desc}</p>
      <div class="row"><span class="price">${fmt(p.prix)}</span>
      <button class="add" data-id="${p.id}">Ajouter</button></div>
    </article>`).join('');
}

/* ===== PANIER ===== */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800);
}
function sousTotal() {
  return Object.entries(panier).reduce((s, [id, q]) => s + PRODUITS.find(p => p.id == id).prix * q, 0);
}
function fraisLivraison() {
  const livraison = document.querySelector('[name=mode]').value === 'Livraison';
  return livraison && sousTotal() < CONFIG.livraisonGratuiteDes && sousTotal() > 0 ? CONFIG.fraisLivraison : 0;
}
function renderCart() {
  const ids = Object.keys(panier);
  $('#cartCount').textContent = Object.values(panier).reduce((a, b) => a + b, 0);
  $('#cartItems').innerHTML = ids.length ? ids.map(id => {
    const p = PRODUITS.find(x => x.id == id), q = panier[id];
    return `<div class="line"><strong>${p.nom}</strong><span>${fmt(p.prix * q)}</span>
      <div class="qty"><button data-d="-1" data-id="${id}" aria-label="Retirer un ${p.nom}">−</button>${q}
      <button data-d="1" data-id="${id}" aria-label="Ajouter un ${p.nom}">+</button></div></div>`;
  }).join('') : '<p class="empty">Votre panier est vide. Ajoutez un beignet pour commencer.</p>';
  $('#cartTotal').textContent = fmt(sousTotal() + fraisLivraison());
  save();
}
function ouvrir(o) {
  ['#drawer', '#overlay'].forEach(s => $(s).classList.toggle('on', o));
  $('#drawer').setAttribute('aria-hidden', !o);
}

/* ===== ÉVÉNEMENTS ===== */
document.addEventListener('click', e => {
  const f = e.target.closest('[data-c]');
  if (f) { filtre = f.dataset.c; renderFilters(); renderGrid(); }
  const a = e.target.closest('.add');
  if (a) { panier[a.dataset.id] = (panier[a.dataset.id] || 0) + 1; renderCart(); toast('Ajouté au panier'); }
  const q = e.target.closest('[data-d]');
  if (q) {
    const id = q.dataset.id; panier[id] += +q.dataset.d;
    if (panier[id] <= 0) delete panier[id];
    renderCart();
  }
});
$('#openCart').onclick = () => ouvrir(true);
$('#closeCart').onclick = $('#overlay').onclick = () => ouvrir(false);
document.addEventListener('keydown', e => e.key === 'Escape' && ouvrir(false));
document.querySelector('[name=mode]').onchange = renderCart;

$('#orderForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!Object.keys(panier).length) return toast('Votre panier est vide');
  const d = Object.fromEntries(new FormData(e.target));
  if (d.mode === 'Livraison' && !d.adresse.trim()) return toast('Indiquez votre adresse');
  const lignes = Object.entries(panier).map(([id, q]) => {
    const p = PRODUITS.find(x => x.id == id); return `- ${q} x ${p.nom} (${fmt(p.prix * q)})`;
  }).join('\n');
  const msg = `Nouvelle commande\n${lignes}\nTotal : ${fmt(sousTotal() + fraisLivraison())}\nMode : ${d.mode}${d.mode === 'Livraison' ? '\nAdresse : ' + d.adresse : ''}\nNom : ${d.nom}\nTél : ${d.tel}`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  panier = {}; renderCart(); e.target.reset(); ouvrir(false); toast('Commande envoyée, merci !');
});

/* ===== INIT ===== */
$('#heroDonut').innerHTML = donutSVG('#E8366E', ['#fff', '#FFC83D', '#2FBF9B', '#2B1A2E'], 21);
$('#year').textContent = new Date().getFullYear();
renderFilters(); renderGrid(); renderCart();
