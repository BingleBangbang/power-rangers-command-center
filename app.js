
// Command Center - single-page sheet (final)
const PR_COLORS = {
  red: '#e02020', blue: '#1f7fe0', pink:'#ff6fb3', yellow:'#f5d020', green:'#20c07c', black:'#2b2b2b', white:'#ffffff'
};

const SKILLS = [
  'Athletics','Brawn','Conditioning','Intimidation','Might',
  'Acrobatics','Driving','Finesse','Infiltration','Initiative','Targeting',
  'Alertness','Culture','Science','Survival','Technology',
  'Cleverness','Animal Handling','Deception','Performance','Persuasion','Streetwise'
];

const levels = [0,2,4,6,8,10,12]; // dice steps mapping

let state = {
  meta: { name:'New Ranger', pronouns:'they/them', origin:'', role:'', level:1, description:'' , color:'red' },
  attributes: { strength:10, speed:10, smarts:10, social:10 },
  health: { hp:5, damage:0, personalPower:'', movement:'' },
  skills: {}, attacks: [], weapons: [], armor: [], perks:'', powers:'', notes:'', zords: [], megazords: []
};

function init(){
  // build skills UI
  const grid = document.getElementById('skillsGrid');
  SKILLS.forEach(s=>{
    const el = document.createElement('div'); el.className='skill';
    const dots = levels.map(l=> `<div class="dot" data-skill="${s}" data-d="${l}">${l===0? '0':''}</div>`).join('');
    el.innerHTML = `<div class="skill-name">${s}</div><div class="dots" aria-label="skill-${s}">${dots}</div>`;
    grid.appendChild(el);
    state.skills[s]=0;
  });
  // wire dot clicks
  document.addEventListener('click', function(e){
    const dot = e.target.closest && e.target.closest('.dot');
    if(dot){
      const skill = dot.dataset.skill;
      const d = parseInt(dot.dataset.d);
      // set active for that skill
      const container = dot.parentElement;
      container.querySelectorAll('.dot').forEach(x=> x.classList.toggle('active', parseInt(x.dataset.d)===d));
      state.skills[skill]=d;
      saveLocal();
      return;
    }
    const addBtn = e.target.closest && e.target.closest('#addAttack');
    if(addBtn){ addAttack(); return; }
    const saveBtn = e.target.closest && e.target.closest('#saveBtn');
    if(saveBtn){ saveLocal(); alert('Saved locally'); return; }
    const exportBtn = e.target.closest && e.target.closest('#exportJson');
    if(exportBtn){ downloadJSON(); return; }
    const importBtn = e.target.closest && e.target.closest('#importJson');
    if(importBtn){ promptImport(); return; }
    const pdfBtn = e.target.closest && e.target.closest('#exportPdf');
    if(pdfBtn){ exportPDF(); return; }
  });

  // wire inputs
  ['name','pronouns','origin','role','level','description','personalPower','movement','hp','damage','powers','perks','notes'].forEach(id=>{
    const el = document.getElementById(id);
    if(!el) return;
    el.addEventListener('input', (e)=>{
      if(id in state.meta) state.meta[id]=e.target.value;
      else if(id==='level') state.meta.level = parseInt(e.target.value)||1;
      else if(id==='personalPower') state.health.personalPower = e.target.value;
      else if(id==='movement') state.health.movement = e.target.value;
      else if(id==='hp') state.health.hp = parseInt(e.target.value)||0;
      else if(id==='damage') state.health.damage = parseInt(e.target.value)||0;
      else if(id==='powers') state.powers = e.target.value;
      else if(id==='perks') state.perks = e.target.value;
      else if(id==='notes') state.notes = e.target.value;
      saveLocal();
    });
  });

  ['strength','speed','smarts','social'].forEach(id=>{
    const el = document.getElementById(id);
    if(!el) return;
    el.addEventListener('input', (e)=>{ state.attributes[id=== 'smarts' ? 'smarts' : id]=parseInt(e.target.value)||0; saveLocal(); });
  });

  // color selector
  document.getElementById('color').addEventListener('change', (e)=>{ setTheme(e.target.value); state.meta.color = e.target.value; saveLocal(); });

  // load local and render
  loadLocal();
  renderAll();
  setTheme(state.meta.color || 'red');
  // ensure dots reflect loaded skills
  setTimeout(()=>{ Object.keys(state.skills).forEach(sk=>{
    const ds = Array.from(document.querySelectorAll('.dot')).filter(d=> d.dataset.skill===sk);
    ds.forEach(d=> d.classList.toggle('active', parseInt(d.dataset.d)===state.skills[sk]));
  }) }, 80);

  // register service worker safely
  if('serviceWorker' in navigator){ navigator.serviceWorker && navigator.serviceWorker.register && navigator.serviceWorker.register('sw.js').catch(()=>{}); }
}

function addAttack(){
  state.attacks.push({name:'New Attack', attack:'', range:'', effects:''});
  renderAttacks();
  saveLocal();
}

function renderAttacks(){
  const el = document.getElementById('attacksList'); el.innerHTML='';
  state.attacks.forEach((a,i)=>{
    const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px'; row.style.marginBottom='6px';
    row.innerHTML = `<input data-i="${i}" data-field="name" value="${a.name}" placeholder="Name"/><input data-i="${i}" data-field="attack" value="${a.attack}" placeholder="Attack"/><input data-i="${i}" data-field="range" value="${a.range}" placeholder="Range"/><input data-i="${i}" data-field="effects" value="${a.effects}" placeholder="Effects"/><button data-del="${i}" class="btn ghost">✕</button>`;
    el.appendChild(row);
    row.querySelectorAll('input').forEach(inp=> inp.addEventListener('input', (e)=>{ const idx = parseInt(e.target.dataset.i); const f = e.target.dataset.field; state.attacks[idx][f]=e.target.value; saveLocal(); }));
    row.querySelector('[data-del]').addEventListener('click', (e)=>{ const i = parseInt(e.currentTarget.dataset.del); state.attacks.splice(i,1); renderAttacks(); saveLocal(); });
  });
}

function saveLocal(){ try{ localStorage.setItem('prcc_sheet', JSON.stringify(state)); }catch(e){ console.warn('saveLocal failed', e); } }
function loadLocal(){ try{ const raw = localStorage.getItem('prcc_sheet'); if(raw){ Object.assign(state, JSON.parse(raw)); } }catch(e){ console.warn('loadLocal failed', e); } }

function renderAll(){
  // meta
  document.getElementById('name').value = state.meta.name || '';
  document.getElementById('pronouns').value = state.meta.pronouns || '';
  document.getElementById('origin').value = state.meta.origin || '';
  document.getElementById('role').value = state.meta.role || '';
  document.getElementById('level').value = state.meta.level || 1;
  document.getElementById('description').value = state.meta.description || '';
  // attributes
  document.getElementById('strength').value = state.attributes.strength || 10;
  document.getElementById('speed').value = state.attributes.speed || 10;
  document.getElementById('smarts').value = state.attributes.smarts || 10;
  document.getElementById('social').value = state.attributes.social || 10;
  // health
  document.getElementById('personalPower').value = state.health.personalPower || '';
  document.getElementById('movement').value = state.health.movement || '';
  document.getElementById('hp').value = state.health.hp || 5;
  document.getElementById('damage').value = state.health.damage || 0;
  // attacks
  renderAttacks();
  // powers/perks/notes
  document.getElementById('powers').value = state.powers || '';
  document.getElementById('perks').value = state.perks || '';
  document.getElementById('notes').value = state.notes || '';
  // color select
  const colorSel = document.getElementById('color'); if(colorSel) colorSel.value = state.meta.color || 'red';
  // zords & megazords render minimal placeholders
}

function downloadJSON(){
  const blob = new Blob([JSON.stringify(state,null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = (state.meta.name || 'ranger') + '.prpg.json'; a.click(); URL.revokeObjectURL(url);
}

function promptImport(){
  const inp = document.createElement('input'); inp.type='file'; inp.accept='.json,application/json'; inp.addEventListener('change', e=>{
    const f = e.target.files[0]; if(!f) return;
    const r = new FileReader(); r.onload = ()=>{ try{ const parsed = JSON.parse(r.result); Object.assign(state, parsed); renderAll(); saveLocal(); alert('Imported'); }catch(err){ alert('Invalid JSON'); } }; r.readAsText(f);
  }); inp.click();
}

async function exportPDF(){
  // dynamic jsPDF usage if loaded
  if(!window.jspdf){ alert('PDF exporter not loaded.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit:'pt', format:'a4' });
  doc.setFontSize(18); doc.text(state.meta.name || 'Ranger', 40, 60);
  doc.setFontSize(11); doc.text(`${state.meta.origin || ''} • ${state.meta.role || ''} — L${state.meta.level || 1}`, 40, 80);
  doc.text(`STR:${state.attributes.strength} SPD:${state.attributes.speed} SMT:${state.attributes.smarts} SOC:${state.attributes.social}`, 40, 104);
  doc.text('Skills:', 40, 130);
  let y = 146;
  Object.keys(state.skills).forEach(k=>{ if(y > 740){ doc.addPage(); y = 60; } doc.text(`${k}: D${state.skills[k]}`, 40, y); y += 12; });
  doc.save((state.meta.name||'ranger') + '.pdf');
}

function setTheme(color){
  const c = PR_COLORS[color] || PR_COLORS.red;
  document.documentElement.style.setProperty('--accent', c);
  const credit = document.getElementById('creditLine');
  if(credit) credit.style.color = c;
}

// load jsPDF
(function(){ const s = document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; document.head.appendChild(s); })();

window.addEventListener('load', function(){ try{ init(); }catch(e){ console.error('init error', e); } });



// additional render functions for weapons/armor/zords
document.addEventListener('DOMContentLoaded', function(){
  // weapons
  document.getElementById('addWeapon').addEventListener('click', function(){
    state.weapons.push({name:'Weapon',attack:'',range:'',traits:'',effects:''}); renderWeapons(); saveLocal();
  });
  document.getElementById('addArmor').addEventListener('click', function(){
    state.armor.push({type:'Armor',desc:'',effect:'',traits:''}); renderArmor(); saveLocal();
  });
  document.getElementById('addZord').addEventListener('click', function(){
    if(state.zords.length < 6){ state.zords.push({name:'Zord',ranger:'',color:'',hp:10,str:10,spd:10,attacks:[]}); renderZords(); saveLocal(); }
  });
  document.getElementById('addMegazord').addEventListener('click', function(){
    state.megazords.push({name:'Megazord',features:''}); renderMegazords(); saveLocal();
  });
});

function renderWeapons(){
  const el = document.getElementById('weaponsList'); el.innerHTML='';
  state.weapons.forEach((w,i)=>{
    const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px'; row.style.marginBottom='6px';
    row.innerHTML = `<input data-i="${i}" data-field="name" value="${w.name}" placeholder="Name"/><input data-i="${i}" data-field="attack" value="${w.attack}" placeholder="Attack"/><input data-i="${i}" data-field="range" value="${w.range}" placeholder="Range"/><input data-i="${i}" data-field="traits" value="${w.traits}" placeholder="Traits"/><button data-del="${i}" class="btn ghost">✕</button>`;
    el.appendChild(row);
    row.querySelectorAll('input').forEach(inp=> inp.addEventListener('input', function(e){ state.weapons[parseInt(e.target.dataset.i)][e.target.dataset.field] = e.target.value; saveLocal(); }));
    row.querySelector('[data-del]').addEventListener('click', function(e){ state.weapons.splice(parseInt(e.currentTarget.dataset.del),1); renderWeapons(); saveLocal(); });
  });
}

function renderArmor(){
  const el = document.getElementById('armorList'); el.innerHTML='';
  state.armor.forEach((a,i)=>{
    const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px'; row.style.marginBottom='6px';
    row.innerHTML = `<input data-i="${i}" data-field="type" value="${a.type}" placeholder="Type"/><input data-i="${i}" data-field="desc" value="${a.desc}" placeholder="Description"/><input data-i="${i}" data-field="effect" value="${a.effect}" placeholder="Effect"/><button data-del="${i}" class="btn ghost">✕</button>`;
    el.appendChild(row);
    row.querySelectorAll('input').forEach(inp=> inp.addEventListener('input', function(e){ state.armor[parseInt(e.target.dataset.i)][e.target.dataset.field] = e.target.value; saveLocal(); }));
    row.querySelector('[data-del]').addEventListener('click', function(e){ state.armor.splice(parseInt(e.currentTarget.dataset.del),1); renderArmor(); saveLocal(); });
  });
}

function renderZords(){
  const el = document.getElementById('zordList'); el.innerHTML='';
  state.zords.forEach((z,i)=>{
    const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px'; row.style.marginBottom='6px'; 
    row.innerHTML = `<input data-i="${i}" data-field="name" value="${z.name}" placeholder="Name"/><input data-i="${i}" data-field="hp" value="${z.hp}" placeholder="HP"/><input data-i="${i}" data-field="str" value="${z.str}" placeholder="STR"/><input data-i="${i}" data-field="spd" value="${z.spd}" placeholder="SPD"/><button data-del="${i}" class="btn ghost">✕</button>`;
    el.appendChild(row);
    row.querySelectorAll('input').forEach(inp=> inp.addEventListener('input', function(e){ const idx = parseInt(e.target.dataset.i); const f = e.target.dataset.field; state.zords[idx][f] = e.target.value; saveLocal(); }));
    row.querySelector('[data-del]').addEventListener('click', function(e){ state.zords.splice(parseInt(e.currentTarget.dataset.del),1); renderZords(); saveLocal(); });
  });
}

function renderMegazords(){
  const el = document.getElementById('megazordList'); el.innerHTML='';
  state.megazords.forEach((m,i)=>{
    const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px'; row.style.marginBottom='6px'; 
    row.innerHTML = `<input data-i="${i}" data-field="name" value="${m.name}" placeholder="Name"/><input data-i="${i}" data-field="features" value="${m.features}" placeholder="Features"/><button data-del="${i}" class="btn ghost">✕</button>`;
    el.appendChild(row);
    row.querySelectorAll('input').forEach(inp=> inp.addEventListener('input', function(e){ const idx = parseInt(e.target.dataset.i); const f = e.target.dataset.field; state.megazords[idx][f] = e.target.value; saveLocal(); }));
    row.querySelector('[data-del]').addEventListener('click', function(e){ state.megazords.splice(parseInt(e.currentTarget.dataset.del),1); renderMegazords(); saveLocal(); });
  });
}

// hook into initial render cycle to ensure these functions exist
window.addEventListener('load', function(){ renderWeapons(); renderArmor(); renderZords(); renderMegazords(); });
