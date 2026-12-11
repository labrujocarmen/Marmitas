/* macros.js — cálculo de macronutrientes estimados por receita */
const MACRO_DB = {
  // por 100g de produto cru
  'peito de frango':    { prot:31, carb:0,  fat:3.6, kcal:165 },
  'carne picada bovina':{ prot:26, carb:0,  fat:15,  kcal:250 },
  'carne bovina':       { prot:26, carb:0,  fat:15,  kcal:250 },
  'lombo de porco':     { prot:27, carb:0,  fat:6,   kcal:165 },
  'peito de peru':      { prot:29, carb:0,  fat:1,   kcal:135 },
  'salmão':             { prot:25, carb:0,  fat:13,  kcal:208 },
  'pescada (filetes)':  { prot:20, carb:0,  fat:1.5, kcal:92  },
  'bacalhau desfiado':  { prot:29, carb:0,  fat:0.5, kcal:120 },
  'atum fresco':        { prot:30, carb:0,  fat:1,   kcal:130 },
  'ovo':                { prot:13, carb:1,  fat:11,  kcal:155 }, // por 100g
  'batata':             { prot:2,  carb:17, fat:0.1, kcal:77  },
  'batata-doce':        { prot:1.6,carb:20, fat:0.1, kcal:86  },
  'arroz':              { prot:2.7,carb:28, fat:0.3, kcal:130 },
  'massa':              { prot:5,  carb:25, fat:0.9, kcal:131 },
  'esparguete':         { prot:5,  carb:25, fat:0.9, kcal:131 },
  'grão-de-bico cozido':{ prot:9,  carb:27, fat:3,   kcal:164 },
  'lentilhas cozidas':  { prot:9,  carb:20, fat:0.4, kcal:116 },
  'quinoa':             { prot:14, carb:64, fat:6,   kcal:368 },
  'queijo ralado':      { prot:25, carb:1,  fat:33,  kcal:400 },
  'natas':              { prot:2,  carb:3,  fat:35,  kcal:337 },
  'leite':              { prot:3.4,carb:5,  fat:3.6, kcal:65  },
};

function calcMacros(recipe) {
  // Se existirem valores nutricionais confirmados por marmita,
  // utiliza-os diretamente.
  if (recipe.macroOverride) {
    const m = recipe.macroOverride;

    return {
      prot: Number(m.prot) || 0,
      carb: Number(m.carb) || 0,
      fat: Number(m.fat) || 0,
      kcal: Number(m.kcal) || 0
    };
  }

  // Mantém o cálculo antigo para as receitas ainda não revistas.
  let prot = 0, carb = 0, fat = 0, kcal = 0;

  if (Array.isArray(recipe.ings)) {
    recipe.ings.forEach(ing => {
      const key = ing.name.toLowerCase();
      const db = MACRO_DB[key];

      if (!db) return;

      let g;

      if (ing.unit === 'kg' || ing.unit === 'l') {
        g = ing.qty * 1000;
      } else if (ing.unit === 'g' || ing.unit === 'ml') {
        g = ing.qty;
      } else {
        return;
      }

      prot += db.prot * g / 100;
      carb += db.carb * g / 100;
      fat += db.fat * g / 100;
      kcal += db.kcal * g / 100;
    });
  }

  const serv = Math.max(1, recipe.servings || 1);

  return {
    prot: Math.round(prot / serv),
    carb: Math.round(carb / serv),
    fat: Math.round(fat / serv),
    kcal: Math.round(kcal / serv)
  };
}


function renderMacroBar(label, val, max, color) {
  const pct = Math.round(Math.min(100, (val/Math.max(1,max))*100));
  return `<div class="macro-bar">
    <span class="name">${label}</span>
    <div class="bg"><div class="fill" style="width:${pct}%;background:${color};"></div></div>
    <span class="val mono">${val}g</span>
  </div>`;
}

function renderMacrosPanel() {
  if (!S || !curWeek) return '';
  const items = curWeek().lunches.map(l => {
    const r = findRecipe(l.id); return r ? {...r, batches:l.batches} : null;
  }).filter(Boolean);
  if (!items.length) return '<div class="empty"><span class="ic">🧬</span>Sem receitas no cardápio.</div>';
  const totals = { prot:0, carb:0, fat:0, kcal:0 };
  const cards = items.map(r => {
    const m = calcMacros(r);
    totals.prot += m.prot; totals.carb += m.carb; totals.fat += m.fat; totals.kcal += m.kcal;
    return `<div class="card"><div style="font-weight:700;font-size:13.5px;margin-bottom:8px;">${r.name}</div>
      ${renderMacroBar('Proteína', m.prot, 50, 'var(--terracotta)')}
      ${renderMacroBar('Carb', m.carb, 80, 'var(--gold)')}
      ${renderMacroBar('Gordura', m.fat, 30, 'var(--teal)')}
      <div class="muted" style="font-size:12px;margin-top:4px;">🔥 ${m.kcal} kcal / porção</div>
    </div>`;
  }).join('');
  const target = S.settings.proteinPerPerson;
  return `
  <div class="card">
    <h3>Totais médios por marmita</h3>
    ${renderMacroBar('Proteína', totals.prot/items.length|0, target, 'var(--terracotta)')}
    ${renderMacroBar('Carb', totals.carb/items.length|0, 100, 'var(--gold)')}
    ${renderMacroBar('Gordura', totals.fat/items.length|0, 40, 'var(--teal)')}
    <div class="muted" style="margin-top:4px;">Meta proteína: ${target}g/pessoa · ${target<(totals.prot/items.length|0)?'✅ atingida':'⚠️ abaixo da meta'}</div>
  </div>
  ${cards}`;
}
// =========================================================
// ETAPA 2: CALCULADOR DE PORÇÃO COZINHADA (POR 100g PRONTOS)
// =========================================================
const COOKED_DB = {
  'Arroz branco/vaporizado cozido': { prot: 2.5, carb: 28.0, fat: 0.3, kcal: 128 },
  'Arroz integral cozido':          { prot: 2.6, carb: 25.5, fat: 1.0, kcal: 123 },
  'Massa / Esparguete cozido':      { prot: 5.0, carb: 25.0, fat: 0.9, kcal: 131 },
  'Batata cozida ou assada':        { prot: 2.0, carb: 17.5, fat: 0.1, kcal: 80  },
  'Batata-doce cozida/assada':      { prot: 1.6, carb: 20.0, fat: 0.1, kcal: 86  },
  'Feijão cozido (preto/carioca)':  { prot: 8.5, carb: 22.0, fat: 0.5, kcal: 127 },
  'Grão-de-bico cozido':            { prot: 8.9, carb: 27.4, fat: 2.6, kcal: 164 },
  'Peito de frango grelhado/cozido':{ prot: 31.0, carb: 0.0, fat: 3.6, kcal: 165 },
  'Coxa de frango assada s/ pele':  { prot: 24.0, carb: 0.0, fat: 8.0, kcal: 172 },
  'Carne picada bovina refogada':   { prot: 26.0, carb: 0.0, fat: 12.0, kcal: 215 },
  'Bife de vaca / Lagarto grelhado':{ prot: 29.0, carb: 0.0, fat: 7.5, kcal: 185 },
  'Lombo de porco assado':          { prot: 27.0, carb: 0.0, fat: 8.5, kcal: 188 },
  'Salmão grelhado/forno':          { prot: 22.0, carb: 0.0, fat: 14.0, kcal: 216 },
  'Pescada / Peixe branco cozido':  { prot: 21.0, carb: 0.0, fat: 1.5, kcal: 98  },
  'Atum em lata ao natural':        { prot: 24.0, carb: 0.0, fat: 1.0, kcal: 105 },
  'Ovo inteiro (1 unid ≈ 55g)':     { prot: 12.6, carb: 0.7, fat: 9.5, kcal: 143 },
  'Queijo fatiado light / flamengo': { prot: 24.0, carb: 1.5, fat: 18.0, kcal: 265 },
  'Legumes cozidos (brócolos/cenoura)': { prot: 2.0, carb: 6.0, fat: 0.3, kcal: 35 },
  'Azeite (1 fio ≈ 5g / 1 c. chá)':  { prot: 0.0, carb: 0.0, fat: 100.0, kcal: 884 }
};

function calcCookedPortion(items) {
  let prot = 0, carb = 0, fat = 0, kcal = 0;
  (items || []).forEach(it => {
    const db = COOKED_DB[it.name];
    const g = Number(it.grams) || 0;
    if (!db || g <= 0) return;
    prot += (db.prot * g) / 100;
    carb += (db.carb * g) / 100;
    fat  += (db.fat  * g) / 100;
    kcal += (db.kcal * g) / 100;
  });
  return {
    prot: Math.round(prot),
    carb: Math.round(carb),
    fat: Math.round(fat),
    kcal: Math.round(kcal)
  };
}
