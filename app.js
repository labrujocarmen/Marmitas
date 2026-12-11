/* app.js — VERSÃO COMPLETA E FUNCIONAL */
'use strict'; 

const DEFAULT_RECIPES = [];
const EXTRA_RECIPES = [];

let S = null;
let saveTimer = null;

function getInitialPantry() {
  const list = [
    { name: 'Bife', cat: 'CARNE' }, { name: 'Costeletas de porco', cat: 'CARNE' }, { name: 'Hambúrguer', cat: 'CARNE' }, { name: 'Camarão', cat: 'CARNE' }, { name: 'Linguiça', cat: 'CARNE' },
    { name: 'Kiwi', cat: 'LEGUMES e FRUTAS' }, { name: 'Limão', cat: 'LEGUMES e FRUTAS' }, { name: 'Morango congelado', cat: 'LEGUMES e FRUTAS' }, { name: 'Melancia', cat: 'LEGUMES e FRUTAS' },
    { name: 'Queijo ralado', cat: 'LATICÍNIOS' }, { name: 'Queijo camembert', cat: 'LATICÍNIOS' }, { name: 'Requeijão', cat: 'LATICÍNIOS' }, { name: 'Queijo para a quiche', cat: 'LATICÍNIOS' },
    { name: 'Desingordurante', cat: 'LIMPEZA' }, { name: 'Desentupidor', cat: 'LIMPEZA' }, { name: 'Sabão lavar roupa', cat: 'LIMPEZA' }, { name: 'Lixívia', cat: 'LIMPEZA' },
    { name: 'Massa de pizza', cat: 'CONGELADOS' }, { name: 'Batata congelada', cat: 'CONGELADOS' },
    { name: 'Molho barbecue', cat: 'MOLHOS e TEMPEROS' }, { name: 'Azeite', cat: 'MOLHOS e TEMPEROS' }, { name: 'Alho em pó', cat: 'MOLHOS e TEMPEROS' }, { name: 'Cebola em pó', cat: 'MOLHOS e TEMPEROS' },
    { name: 'Cerveja', cat: 'BEBIDAS' }, { name: 'Água', cat: 'BEBIDAS' }, { name: 'Água das pedras', cat: 'BEBIDAS' }, { name: 'Refri', cat: 'BEBIDAS' },
    { name: 'Fubá', cat: 'GRÃOS E FARINHA' }, { name: 'Feijão', cat: 'GRÃOS E FARINHA' }, { name: 'Macarrão', cat: 'GRÃOS E FARINHA' }, { name: 'Arroz', cat: 'GRÃOS E FARINHA' },
    { name: 'Wrap', cat: 'PÃES E BISCOITOS' }, { name: 'Pão Rustik', cat: 'PÃES E BISCOITOS' }, { name: 'Biscoito maria', cat: 'PÃES E BISCOITOS' },
    { name: 'Saco areia gato', cat: 'GATO' }, { name: 'Areia gato', cat: 'GATO' }, { name: 'Comida gato', cat: 'GATO' },
    { name: 'Atum', cat: 'ENLATADOS' }, { name: 'Chocolate branco e preto', cat: 'ENLATADOS' }, { name: 'Chili', cat: 'ENLATADOS' }, { name: 'Leite moça', cat: 'ENLATADOS' },
  ];
  return list.map(item => ({ ...item, has: true, status: 'tenho' }));
}

function defaultState() {
  return {
    settings: { kcalTu: 1200, kcalEle: 1800, protTu: 135, protEle: 200, carboTu: 80, carboEle: 100 },
    currentWeek: 1,
    myRecipes: [], 
    selectedLunches: [], 
    selectedSnacks: [],
    selectedInstagramExtras: [],
    pantryStock: getInitialPantry(),
    shoppingList: [],
    invoices: [],
    instagramInspirations: [], 
    searchQuery: '',
    tab: 'dashboard',
    cartList: []
  };
}

async function initAppState() {
  const saved = localStorage.getItem('Marmitas_Pro_Final_v25');
  if (saved) {
    try { S = JSON.parse(saved); } catch(e) { S = defaultState(); }
  } else {
    S = defaultState();
  }

  if (!S || typeof S !== 'object') S = defaultState();
  if (!S.myRecipes) S.myRecipes = [];
  if (!S.selectedLunches) S.selectedLunches = [];
  if (!S.pantryStock || S.pantryStock.length === 0) S.pantryStock = getInitialPantry();
  if (!S.shoppingList) S.shoppingList = [];
  if (!S.invoices) S.invoices = [];
  if (!S.instagramInspirations) S.instagramInspirations = [];
  if (!S.tab) S.tab = 'dashboard';
  if (!S.cartsList) S.cartsList = [];

  try {
    const res = await fetch('./recipes.json');
    const data = await res.json();
    const catMap = { frango: 'Frango', bovina: 'Carne', porco: 'Carne', peixe: 'Peixe', Salada: 'Salada', Sobremesas: 'Sobremesas' };

    const lunches = (data.lunches || []).map(r => ({
      ...r,
      cat: catMap[r.cat] || 'Almoço / Marmita',
      proteinType: r.cat
      
    }));
    const dinners = (data.dinners || []).map(d => ({
      ...d,
      cat: 'Lanches',
      proteinType: d.type
 
    }));
    S.recipes = [...lunches, ...dinners];
  } catch (e) {
    S.recipes = S.recipes || [];
  }

  render();
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => localStorage.setItem('Marmitas_Pro_Final_v25', JSON.stringify(S)), 300);
}

function getAllRecipes() {
  const igRecipes = (S.instagramInspirations || []).map(ig => ({
    id: ig.id, 
    name: '📸 ' + ig.name,
    cat: ig.category || 'Lanches', 
    proteinType: 'lanche',
    bimby: 'Ver link original guardado na aba Insta.', 
    airfryer: '', 
    calories: 0, 
    protein: 0, 
    isSuggestion: false, 
    isFromInstagram: true, 
    link: ig.link, 
    ings: 'Ver detalhes no link original.', 
    steps: 'Seguir os passos do site original.'
  }));

     const jsonRecipes = S.recipes || [];
  return [...jsonRecipes, ...(S.myRecipes || []), ...igRecipes, ...DEFAULT_RECIPES, ...EXTRA_RECIPES];
}

function monthSpend() {
  const ym = new Date().toISOString().slice(0,7);
  if (!S.invoices) return 0;
  return S.invoices.filter(i => i && i.date && i.date.startsWith(ym)).reduce((sum, i) => sum + i.total, 0);
}

window.switchTab = function(tab) { 
  S.tab = tab; 
  render(); 
};

function render() {
  const root = document.getElementById('app-root') || document.body;
  if (!root) return;

  let view = renderDashboard();
  if (S.tab === 'recipes') view = renderRecipes();
  if (S.tab === 'pantry') view = renderPantry();
  if (S.tab === 'shopping') view = renderShopping();
  if (S.tab === 'instagram') view = renderInstagram(); 
  if (S.tab === 'gastos') view = renderGastos();

  root.innerHTML = `
    <nav style="display:grid; grid-template-columns: repeat(6, 1fr); background:#111; color:#fff; font-size:10px; text-align:center; font-weight:bold; border-bottom:3px solid #007bff; font-family:sans-serif;">
      <div onclick="switchTab('dashboard')" style="padding:14px 1px; cursor:pointer; background:${S.tab==='dashboard'?'#007bff':''};">📋 Painel</div>
      <div onclick="switchTab('recipes')" style="padding:14px 1px; cursor:pointer; background:${S.tab==='recipes'?'#007bff':''};">📖 Receitas</div>
      <div onclick="switchTab('pantry')" style="padding:14px 1px; cursor:pointer; background:${S.tab==='pantry'?'#007bff':''};">🗄️ Despensa</div>
      <div onclick="switchTab('shopping')" style="padding:14px 1px; cursor:pointer; background:${S.tab==='shopping'?'#007bff':''};">🛒 Compras</div>
      <div onclick="switchTab('instagram')" style="padding:14px 1px; cursor:pointer; background:${S.tab==='instagram'?'#007bff':''};">📸 Insta</div>
      <div onclick="switchTab('gastos')" style="padding:14px 1px; cursor:pointer; background:${S.tab==='gastos'?'#007bff':''};">💰 Gastos</div>
    </nav>
    <div style="padding:15px; max-width:600px; margin:0 auto; font-family:sans-serif; background:#f8f9fa; min-height:100vh; box-sizing:border-box;">
      ${view}
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', initAppState);
if (document.readyState === "complete" || document.readyState === "interactive") { initAppState(); }

window.registerInvoice = function() {
  const val = parseFloat(prompt("Valor total do talão do supermercado (€):"));
  if (isNaN(val) || val <= 0) return;
  S.invoices.push({ id: 'inv_'+Date.now(), date: new Date().toISOString().slice(0,10), total: val });
  save(); render();
};

window.generateWeeklyMenu = function() {
  const all = getAllRecipes();
  if (all.length === 0) return;

  // 1. PEGAR OS INGREDIENTES VERDES DA DESPENSA (Estado 'Tenho')
  const ingredientesDisponiveis = S.pantryStock 
    ? S.pantryStock.filter(item => item.status === 'tenho' || item.status === 'Tenho').map(item => item.name.toLowerCase())
    : [];

  // 2. FILTRAR AS RECEITAS REAIS QUE COMBINAM COM A DESPENSA
  const receitasFiltradas = all.filter(r => {
    if (ingredientesDisponiveis.length === 0) return true; // Se a despensa estiver vazia, mostra tudo
    
    // Verifica se o nome da receita ou os ingredientes batem com o que está verde
    const nomeBate = ingredientesDisponiveis.some(ing => r.name.toLowerCase().includes(ing));
    const ingsBatem = r.ings ? r.ings.some(ing => ingredientesDisponiveis.includes(ing.name.toLowerCase())) : false;
    
    return nomeBate || ingsBatem;
  });

   // 2. SISTEMA DE PREFERÊNCIA DINÂMICO (Não esconde nada, apenas dá prioridade)
  // O código analisa todas as receitas e coloca as que têm ingredientes verdes no topo
  const poolOrdenado = [...all].sort((a, b) => {
    if (ingredientesDisponiveis.length === 0) return 0;

    // Conta quantos ingredientes verdes cada receita tem
    const aTemVerde = (a.ings && a.ings.some(ing => ingredientesDisponiveis.includes(ing.name.toLowerCase()))) || 
                      (a.name && ingredientesDisponiveis.some(ing => a.name.toLowerCase().includes(ing)));
                      
    const bTemVerde = (b.ings && b.ings.some(ing => ingredientesDisponiveis.includes(ing.name.toLowerCase()))) || 
                      (b.name && ingredientesDisponiveis.some(ing => b.name.toLowerCase().includes(ing)));

    // Se a receita 'a' tem ingredientes comprados e 'b' não tem, 'a' passa para a frente
    return (bTemVerde ? 1 : 0) - (aTemVerde ? 1 : 0);
  });

  const almocosValidos = poolOrdenado.filter(r => ['Frango', 'Carne', 'Peixe', 'Almoço / Marmita', 'Almoço/Marmita', 'bovina', 'frango', 'porco', 'peixe'].includes(r.cat) || (r.isFromInstagram && /almo|marmita/i.test(r.cat)));
  const lanchesValidos = poolOrdenado.filter(r => ['Jantar', 'Lanche', 'Lanches'].includes(r.cat) || ['wrap', 'tosta', 'sopa', 'omelete', 'hamburguer'].includes(r.type) || (r.isFromInstagram && !/almo|marmita|salada|sobremesa/i.test(r.cat)));
  const saladasValidas = poolOrdenado.filter(r => ['Saladas', 'saladas', 'salada'].includes(r.cat) || (r.isFromInstagram && /salada/i.test(r.cat)));
  const sobremesasValidas = poolOrdenado.filter(r => ['Sobremesas', 'sobremesas', 'sobremesa'].includes(r.cat) || (r.isFromInstagram && /sobremesa/i.test(r.cat)));

  const almocosSorteados = [...almocosValidos].sort(() => 0.5 - Math.random());
  const lanchesSorteados = [...lanchesValidos].sort(() => 0.5 - Math.random());
  const saladasSorteadas = [...saladasValidas].sort(() => 0.5 - Math.random());
  const sobremesasSorteadas = [...sobremesasValidas].sort(() => 0.5 - Math.random());

  S.selectedLunches = almocosSorteados.length > 0 ? Array.from({length: 5}, (_, i) => almocosSorteados[i % almocosSorteados.length].id) : [];
  S.selectedSnacks = lanchesSorteados.length > 0 ? Array.from({length: 5}, (_, i) => lanchesSorteados[i % lanchesSorteados.length].id) : [];
  S.selectedSalads = saladasSorteadas.length > 0 ? Array.from({length: 5}, (_, i) => saladasSorteadas[i % saladasSorteadas.length].id) : [];
  S.selectedDesserts = sobremesasSorteadas.length > 0 ? Array.from({length: 5}, (_, i) => sobremesasSorteadas[i % sobremesasSorteadas.length].id) : [];

  // 5. SALVAR E RENDERIZAR (Mantendo a estrutura nativa da sua App)
  save();
  render();
  alert("✨ Menu inteligente baseado na Despensa gerado com sucesso!");
};


window.addInstagramLink = function() {
  const name = prompt("Nome da receita do Instagram:");
  if (!name) return;
  const category = prompt("Categoria (ex: Lanche, Almoço/Marmita):", "Lanche") || "Lanche";
  const link = prompt("Cole o link completo da receita:");
  if (!link) return;
  
  S.instagramInspirations.push({ id: 'ig_'+Date.now(), name, category, link });
  save(); render();
};

window.deleteInstagramLink = function(id) {
  if (confirm("Remover esta inspiração?")) {
    S.instagramInspirations = S.instagramInspirations.filter(i => i.id !== id);
    save(); render();
  }
};

window.addCustomShoppingItem = function() {
  const name = prompt("O que precisas de comprar para casa?");
  if (!name) return;
  const cat = prompt("Categoria (ex: Limpeza, Laticínios):", "Geral") || "Geral";
  S.shoppingList.push({ id: 'item_'+Date.now(), name, cat, done: false });
  save(); render();
};

window.setPantryStatus = function(index, newStatus) {
  if (!S.pantryStock || !S.pantryStock[index]) return;
  const item = S.pantryStock[index];
  
  item.status = newStatus;
  
  // Mantém a lógica interna do programador
  if (newStatus === 'tenho') {
    item.has = true;
  } else if (newStatus === 'falta') {
    item.has = false;
  } else if (newStatus === 'nao_usar') {
    item.has = true;
  }

  // LOGÍSTICA COMPRAS (Sexta/Segunda): Liga a Despensa ao Carrinho
  const itemName = item.name;
  if (!S.shoppingList) S.shoppingList = [];

  if (newStatus === 'falta') {
    // Se marcou que falta, põe na lista de compras
    if (!S.shoppingList.includes(itemName)) {
      S.shoppingList.push(itemName);
    }
  } else if (newStatus === 'tenho') {
    // Se comprou e marcou 'tenho', tira da lista de compras automaticamente
    S.shoppingList = S.shoppingList.filter(name => name !== itemName);
  }

  save(); 
  render();
};

window.toggleSelectInstagramRecipe = function(id) {
  if (!S.selectedInstagramExtras) S.selectedInstagramExtras = [];
  const idx = S.selectedInstagramExtras.indexOf(id);
  if (idx > -1) {
    S.selectedInstagramExtras.splice(idx, 1);
  } else {
    S.selectedInstagramExtras.push(id);
  }
  save(); 
  render(); 
};

function renderDashboard() {
  const totalGasto = monthSpend();
  
  // Garante que todas as configurações de macros existem na memória ou assume o padrão
  if (!S.settings) S.settings = {};
  if (!S.settings.kcalTu) S.settings.kcalTu = 1200;
  if (!S.settings.kcalEle) S.settings.kcalEle = 1800;
  if (!S.settings.protTu) S.settings.protTu = 135; 
  if (!S.settings.protEle) S.settings.protEle = 200; 
  if (!S.settings.carboTu) S.settings.carboTu = 80;   // Teu carboidrato padrão por marmita
  if (!S.settings.carboEle) S.settings.carboEle = 100; // Carboidrato dele padrão por marmita

  // AGORA OS HIDRATOS SÃO DINÂMICOS: recalculam automaticamente com base no que definires
  const carneNecessaria = ((S.settings.protTu * 6) + (S.settings.protEle * 6)) / 1000; 
  const hidratosNecessarios = ((S.settings.carboTu * 6) + (S.settings.carboEle * 6)) / 1000; 

  // Função do botão atualizada para incluir também a edição dos hidratos/carbos
  window.changeMacrosPrompt = function() {
    S.settings.kcalTu = parseInt(prompt("As tuas Calorias Diárias (Kcal):", S.settings.kcalTu)) || 1200;
    S.settings.protTu = parseInt(prompt("A tua Proteína por Marmita (g):", S.settings.protTu)) || 135;
    S.settings.carboTu = parseInt(prompt("Os teus Hidratos por Marmita (g):", S.settings.carboTu)) || 80;
    
    S.settings.kcalEle = parseInt(prompt("Calorias Diárias Dele (Kcal):", S.settings.kcalEle)) || 1800;
    S.settings.protEle = parseInt(prompt("Proteína Dele por Marmita (g):", S.settings.protEle)) || 200;
    S.settings.carboEle = parseInt(prompt("Hidratos Dele por Marmita (g):", S.settings.carboEle)) || 100;
    
    save(); 
    render(); 
  };

  const dias = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira'];
  const allRecs = getAllRecipes();

  return `
    <!-- 🩸 BLOCO DE SAÚDE: ALIMENTAÇÃO LIPEDEMA -->
    <div style="background:#fff0f6; border-left:5px solid #d62976; padding:15px; border-radius:8px; margin-bottom:15px; box-shadow:0 2px 4px rgba(0,0,0,0.02);">
      <small style="color:#c2185b; font-weight:bold; display:block;">🩺 GUIA DE SAÚDE & LIPEDEMA</small>
      <p style="margin:5px 0; font-size:12px; color:#555; line-height:1.4;">
        Para controlar a inflamação e a retenção, foca em alimentos ricos em <b>potássio e antioxidantes</b>. 
        Tenta incluir no teu stock semanal:
      </p>
      <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:8px;">
        <span style="background:#fff; border:1px solid #f8bbd0; color:#c2185b; font-size:11px; padding:2px 6px; border-radius:4px; font-weight:500;">🥝 Kiwi / Frutos Vermelhos</span>
        <span style="background:#fff; border:1px solid #f8bbd0; color:#c2185b; font-size:11px; padding:2px 6px; border-radius:4px; font-weight:500;">🥑 Abacate / Espinafres</span>
        <span style="background:#fff; border:1px solid #f8bbd0; color:#c2185b; font-size:11px; padding:2px 6px; border-radius:4px; font-weight:500;">🥦 Brócolos / Beterraba</span>
        <span style="background:#fff; border:1px solid #f8bbd0; color:#c2185b; font-size:11px; padding:2px 6px; border-radius:4px; font-weight:500;">🐟 Salmão / Sardinha</span>
        <span style="background:#fff; border:1px solid #f8bbd0; color:#c2185b; font-size:11px; padding:2px 6px; border-radius:4px; font-weight:500;">🫒 Azeite / Tomate</span>
      </div>
    </div>

    <!-- 📊 PAINEL DE METAS METABÓLICAS COM BOTÃO DE CONFIGURAÇÃO -->
    <div style="background:#fff; padding:15px; border-radius:8px; margin-bottom:15px; border:1px solid #eee; box-shadow:0 2px 4px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <small style="color:#6c757d; font-weight:bold; text-transform:uppercase; letter-spacing:0.5px;">⚖️ METAS SEMANAIS DA FAMÍLIA</small>
        <button onclick="changeMacrosPrompt()" style="background:#f0f0f0; border:1px solid #ccc; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">⚙️ Alterar</button>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-top:10px;">
        <div style="background:#f1f3f5; padding:10px; border-radius:6px; text-align:center;">
          <b style="font-size:13px; color:#333; display:block;">👩‍🍳 A tua Ementa</b>
          <span style="font-size:16px; font-weight:bold; color:#007bff;">${S.settings.kcalTu} Kcal</span>
          <small style="display:block; font-size:10px; color:#666; margin-top:4px;">🍗 120g Prot<br>🥦 40% Legumes<br>🍚 ${S.settings.carboTu}g Hidratos</small>
        </div>
        <div style="background:#f1f3f5; padding:10px; border-radius:6px; text-align:center;">
          <b style="font-size:13px; color:#333; display:block;">👨‍🦱 Marido (6 Marmitas)</b>
          <span style="font-size:16px; font-weight:bold; color:#6f42c1;">${S.settings.kcalEle} Kcal</span>
          <small style="display:block; font-size:10px; color:#666; margin-top:4px;">🥩 200g Prot<br>🥦 40% Legumes<br>🍚 ${S.settings.carboEle}g Hidratos</small>
        </div>
      </div>
    </div>

    <!-- 🛒 WIDGET DE GESTÃO DE COMPRAS EM MASSA -->
    <div style="background:#fff; padding:15px; border-radius:8px; margin-bottom:15px; border:1px solid #eee; box-shadow:0 2px 4px rgba(0,0,0,0.04);">
      <small style="color:#6c757d; font-weight:bold; display:block; text-transform:uppercase; letter-spacing:0.5px;">📦 GUIA DE COMPRAS DE MATÉRIA-PRIMA</small>
      <p style="margin:5px 0 12px 0; font-size:12px; color:#666;">Para garantires <b>12 marmitas</b> variadas com 2 a 3 tipos de proteína diferentes:</p>
      <div style="font-size:13px; color:#333; line-height:1.6;">
        🔸 <b>Proteínas Totais:</b> Compra pelo menos <span style="color:#28a745; font-weight:bold;">${carneNecessaria.toFixed(1)} kg</span> de carne/peixe limpos.<br>
        🔸 <b>Hidratos Totais:</b> Prepara aprox. <span style="color:#007bff; font-weight:bold;">${hidratosNecessarios.toFixed(1)} kg</span> de base (Arroz/Batata/Feijão).<br>
        🔸 <b>Legumes Totais:</b> Garante uma proporção de 40% de vegetais ao vapor ou assados.
      </div>
    </div>

    <!-- 💰 CONTROLO MONETÁRIO SIMPLIFICADO -->
    <div style="background:#eef9f0; border-left:5px solid #28a745; padding:15px; border-radius:8px; margin-bottom:15px;">
      <small style="color:#6c757d; font-weight:bold; display:block;">💰 GASTOS REAIS REGISTADOS DESTE MÊS</small>
      <h2 style="margin:5px 0 10px 0; color:#28a745;">€${totalGasto.toFixed(2)}</h2>
      <button onclick="registerInvoice()" style="background:#28a745; color:#fff; padding:8px 12px; border:none; border-radius:4px; font-weight:bold; cursor:pointer; width:100%; font-size:13px;">Registar Fatura do Lidl / Continente / Mercadona</button>
    </div>

       <!-- 🍱 SELEÇÃO SEMANAL COM DIAS DA SEMANA (ATUALIZADO) -->
    <div style="background:#fff; padding:15px; border-radius:8px; box-shadow:0 2px 4px rgba(0,0,0,0.05); border:1px solid #eee;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; color:#333; font-size:15px;">🍱 Menu Escolhido para a Semana</h3>
        <button onclick="generateWeeklyMenu()" style="background:#6f42c1; color:#fff; border:none; padding:6px 12px; border-radius:4px; font-weight:bold; cursor:pointer; font-size:12px;">✨ Gerar Menu Aleatório</button>
      </div>
      
      <div style="display:flex; flex-direction:column; gap:10px; margin-top:10px;">
        ${dias.map((dia, idx) => {
          // Inicializa e lê de forma 100% segura as 4 gavetas de refeições da semana
          const lunchId = S.selectedLunches && S.selectedLunches.length > 0 ? S.selectedLunches[idx % S.selectedLunches.length] : null;
          const snackId = S.selectedSnacks && S.selectedSnacks.length > 0 ? S.selectedSnacks[idx % S.selectedSnacks.length] : null;
          const saladId = S.selectedSalads && S.selectedSalads.length > 0 ? S.selectedSalads[idx % S.selectedSalads.length] : null;
          const dessertId = S.selectedDesserts && S.selectedDesserts.length > 0 ? S.selectedDesserts[idx % S.selectedDesserts.length] : null;

          const lunchRec = allRecs.find(x => x.id === lunchId);
          const snackRec = allRecs.find(x => x.id === snackId);
          const saladRec = allRecs.find(x => x.id === saladId);
          const dessertRec = allRecs.find(x => x.id === dessertId);

          return `
            <div style="padding:10px; background:#f8f9fa; border-radius:6px; border-left:4px solid #6f42c1; font-size:13px; margin-bottom:4px;">
              <b style="color:#6f42c1; display:block; margin-bottom:6px; font-size:14px;">📅 ${dia}</b>
              <div style="color:#222; margin-bottom:3px;">🍗 <b>Almoço:</b> ${lunchRec ? lunchRec.name : '<span style="color:#aaa;">Não definido</span>'}</div>
              <div style="color:#28a745; margin-bottom:3px;">🥗 <b>Salada:</b> ${saladRec ? saladRec.name : '<span style="color:#aaa;">Não definida</span>'}</div>
              <div style="color:#555; margin-bottom:3px;">🥪 <b>Lanche:</b> ${snackRec ? snackRec.name : '<span style="color:#aaa;">Não definido</span>'}</div>
              <div style="color:#e2185b;">🍰 <b>Sobremesa:</b> ${dessertRec ? dessertRec.name : '<span style="color:#aaa;">Não definida</span>'}</div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- 💡 IDEIAS EXTRA ESCOLHIDAS DO INSTA / INTERNET (MANTIDO E PROTEGIDO!) -->
      ${S.selectedInstagramExtras && S.selectedInstagramExtras.length > 0 ? `
        <div style="margin-top:15px; padding-top:15px; border-top:1px dashed #ddd;">
          <b style="color:#d62976; display:block; margin-bottom:8px; font-size:13px;">💡 Receitas Extra para Testar esta Semana:</b>
          <ul style="padding-left:20px; margin:0; font-size:13px; color:#333; line-height:1.6;">
            ${S.selectedInstagramExtras.map(id => {
              const itemInspiracion = (S.instagramInspirations || []).find(x => x.id === id);
              return itemInspiracion ? `
                <li style="font-weight:500; margin-bottom:4px;">
                  📸 ${itemInspiracion.name} <small style="color:#6c757d;">(${itemInspiracion.category})</small> 
                  — <a href="${itemInspiracion.link}" target="_blank" style="color:#d62976; font-weight:bold; text-decoration:none; font-size:11px;">Abrir Link ➡️</a>
                </li>
              ` : '';
            }).join('')}
          </ul>
        </div>
      ` : ''}
    </div>
  `;
}



function renderRecipes() {
  const all = getAllRecipes();
  if (!S.currentRecipeFilter) S.currentRecipeFilter = 'todos';

  const query = (S.searchQuery || '').toLowerCase().trim();
  
  // Função auxiliar para remover acentos na pesquisa (Resolve o problema do Hambúrguer)
  const normalizar = (txt) => (txt || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const queryNormalizada = normalizar(query);

  // 1. FILTRO DE BUSCA INTELIGENTE (Não falha com acentos nem maiúsculas)
  let filtered = all.filter(r => {
    const nomeNorm = normalizar(r.name);
    const catNorm = normalizar(r.cat);
    return nomeNorm.includes(queryNormalizada) || catNorm.includes(queryNormalizada);
  });

  // 2. MAPEAMENTO DE CATEGORIAS AUTOMÁTICO (Traduz o JSON para os botões da App)
  const currentF = S.currentRecipeFilter.toLowerCase();
  if (currentF !== 'todos') {
    if (currentF === 'frango') {
      filtered = filtered.filter(r => r.cat === 'frango' || r.cat === 'peru' || (r.name && r.name.toLowerCase().includes('frango')));
    } else if (currentF === 'carne') {
      filtered = filtered.filter(r => r.cat === 'bovina' || r.cat === 'porco' || r.cat === 'Carne' || (r.name && (r.name.toLowerCase().includes('vaca') || r.name.toLowerCase().includes('porco') || r.name.toLowerCase().includes('hamburguer') || r.name.toLowerCase().includes('carne'))));
    } else if (currentF === 'peixe') {
      filtered = filtered.filter(r => r.cat === 'peixe' || (r.name && r.name.toLowerCase().includes('peixe')));
    } else if (currentF === 'lanches') {
      filtered = filtered.filter(r => r.cat === 'Lanches' || r.cat === 'lanches' || r.type === 'wrap' || r.type === 'tosta' || (r.name && r.name.toLowerCase().includes('lanche')));
    } else if (currentF === 'saladas') {
      filtered = filtered.filter(r => r.cat === 'Saladas' || r.cat === 'saladas');
    } else if (currentF === 'sobremesas') {
      filtered = filtered.filter(r => r.cat === 'Sobremesas' || r.cat === 'sobremesas');
    }
  }

  // 3. SELEÇÃO DE CATEGORIAS DISPONÍVEIS
  const categories = ['Todos', 'Frango', 'Carne', 'Peixe', 'Lanches', 'Saladas', 'Sobremesas'];


  window.setRecipeFilter = function(filterName) { S.currentRecipeFilter = filterName; save(); render(); };
  window.executeSearch = function(txt) { S.searchQuery = txt; save(); render(); setTimeout(() => { const input = document.getElementById('recipe-search-bar'); if (input) { input.focus(); input.setSelectionRange(txt.length, txt.length); } }, 50); };

    return `
    <h3 style="margin-top:0; color:#333;">❤️ Livro de Receitas Favoritas</h3>

    <!-- Formulário Fixo no Topo com Novas Categorias -->
    <div style="background:#fff; padding:15px; border-radius:8px; border:1px solid #ddd; margin-bottom:15px; box-shadow:0 2px 4px rgba(0,0,0,0.02);">
      <b style="display:block; font-size:12px; font-weight:bold; color:#007bff; margin-bottom:8px; text-transform:uppercase;">➕ Criar e Incluir Nova Receita:</b>
      
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:10px;">
        <div>
          <label style="display:block; font-size:11px; font-weight:bold; color:#495057; margin-bottom:4px;">Nome do Prato</label>
          <input type="text" id="new-rec-name" placeholder="Ex: Salada de grão à Rita Lobo" style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px;">
        </div>
        <div>
          <label style="display:block; font-size:11px; font-weight:bold; color:#495057; margin-bottom:4px;">Tipo de Refeição</label>
          <select id="new-rec-cat" style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px; height:34px;">
            <option value="Almoço/Marmita">Almoço / Marmita</option>
            <option value="Lanches">Lanches</option>
            <option value="Saladas">Saladas</option>
            <option value="Sobremesas">Sobremesas</option>
          </select>
        </div>
      </div>
      
      <div style="margin-bottom:10px;">
        <label style="display:block; font-size:11px; font-weight:bold; color:#495057; margin-bottom:4px;">Ingredientes Necessários</label>
        <input type="text" id="new-rec-ings" placeholder="Escreve os ingredientes..." style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px;">
      </div>
      
      <div style="margin-bottom:12px;">
        <label style="display:block; font-size:11px; font-weight:bold; color:#495057; margin-bottom:4px;">Modo de Fazer / Passos</label>
        <input type="text" id="new-rec-steps" placeholder="Escreve o passo a passo..." style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px;">
      </div>
      
      <button onclick="addNewRecipe()" style="background:#007bff; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; width:100%; font-size:13px; text-transform:uppercase;">
        💾 Guardar Receita no Livro
      </button>
    </div>

    <!-- Calculador de Porção Cozinhada (Etapa 2) -->
    <div style="background:#f8fbf8; padding:14px; border-radius:8px; border:1px solid #c3e6cb; margin-bottom:15px;">
      <b style="display:block; font-size:12px; color:#28a745; margin-bottom:8px; text-transform:uppercase;">⚖️ Balança: Calcular Marmita Cozinhada</b>
      <div style="display:grid; grid-template-columns: 2fr 1fr; gap:8px; margin-bottom:8px;">
        <select id="calc-food-1" onchange="updateCookedCalc()" style="padding:7px; border:1px solid #ccc; border-radius:6px; font-size:12px;">
          <option value="">-- 1. Escolhe o Carboidrato --</option>
          <option value="Arroz branco/vaporizado cozido" selected>Arroz branco cozido</option>
          <option value="Arroz integral cozido">Arroz integral cozido</option>
          <option value="Massa / Esparguete cozido">Massa / Esparguete cozido</option>
          <option value="Batata cozida ou assada">Batata cozida/assada</option>
          <option value="Batata-doce cozida/assada">Batata-doce cozida/assada</option>
          <option value="Feijão cozido (preto/carioca)">Feijão cozido</option>
        </select>
        <input type="number" id="calc-grams-1" value="70" oninput="updateCookedCalc()" placeholder="g" style="padding:7px; border:1px solid #ccc; border-radius:6px; font-size:12px;">
      </div>
      <div style="display:grid; grid-template-columns: 2fr 1fr; gap:8px; margin-bottom:8px;">
        <select id="calc-food-2" onchange="updateCookedCalc()" style="padding:7px; border:1px solid #ccc; border-radius:6px; font-size:12px;">
          <option value="">-- 2. Escolhe a Proteína --</option>
          <option value="Peito de frango grelhado/cozido" selected>Peito de frango cozido/grelhado</option>
          <option value="Coxa de frango assada s/ pele">Coxa de frango assada s/ pele</option>
          <option value="Carne picada bovina refogada">Carne picada bovina refogada</option>
          <option value="Bife de vaca / Lagarto grelhado">Bife de vaca / Lagarto grelhado</option>
          <option value="Lombo de porco assado">Lombo de porco assado</option>
          <option value="Salmão grelhado/forno">Salmão grelhado/forno</option>
          <option value="Pescada / Peixe branco cozido">Pescada / Peixe branco</option>
          <option value="Atum em lata ao natural">Atum em lata ao natural</option>
          <option value="Ovo inteiro (1 unid ≈ 55g)">Ovo inteiro (55g = 1 unid)</option>
        </select>
        <input type="number" id="calc-grams-2" value="110" oninput="updateCookedCalc()" placeholder="g" style="padding:7px; border:1px solid #ccc; border-radius:6px; font-size:12px;">
      </div>
      <div style="display:grid; grid-template-columns: 2fr 1fr; gap:8px; margin-bottom:10px;">
        <select id="calc-food-3" onchange="updateCookedCalc()" style="padding:7px; border:1px solid #ccc; border-radius:6px; font-size:12px;">
          <option value="">-- 3. Legumes / Extra --</option>
          <option value="Legumes cozidos (brócolos/cenoura)" selected>Legumes cozidos (brócolos/cenoura)</option>
          <option value="Feijão cozido (preto/carioca)">Feijão cozido</option>
          <option value="Queijo fatiado light / flamengo">Queijo fatiado</option>
          <option value="Azeite (1 fio ≈ 5g / 1 c. chá)">Azeite (5g = 1 fio)</option>
        </select>
        <input type="number" id="calc-grams-3" value="100" oninput="updateCookedCalc()" placeholder="g" style="padding:7px; border:1px solid #ccc; border-radius:6px; font-size:12px;">
      </div>
      <div id="calc-result-box" style="background:#fff; padding:8px 10px; border-radius:6px; border:1px solid #e2e8f0; font-size:12px; font-weight:bold; color:#333; text-align:center;">
        🔥 306 kcal | 🥩 38g Prot | 🍚 26g Carb | 🥑 4g Gord
      </div>
    </div>

    <!-- Barra de Pesquisa -->
    <div style="margin-bottom:12px;">
      <input type="text" id="recipe-search-bar" placeholder="🔍 Digita para pesquisar receita..." value="${S.searchQuery || ''}" oninput="executeSearch(this.value)" style="width:100%; padding:10px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box;">
    </div>

    <!-- Abas de Proteína Expandidas -->
    <div style="display:flex; gap:4px; overflow-x:auto; padding-bottom:8px; margin-bottom:15px; -webkit-overflow-scrolling:touch;">
      <button onclick="setRecipeFilter('todos')" style="background:${currentF==='todos'?'#007bff':'#eee'}; color:${currentF==='todos'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">✨ Todos</button>
      <button onclick="setRecipeFilter('frango')" style="background:${currentF==='frango'?'#20c997':'#eee'}; color:${currentF==='frango'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">🍗 Frango</button>
      <button onclick="setRecipeFilter('carne')" style="background:${currentF==='carne'?'#6f42c1':'#eee'}; color:${currentF==='carne'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">🥩 Carne</button>
      <button onclick="setRecipeFilter('peixe')" style="background:${currentF==='peixe'?'#17a2b8':'#eee'}; color:${currentF==='peixe'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">🐟 Peixe</button>
      <button onclick="setRecipeFilter('lanches')" style="background:${currentF==='lanches'?'#fd7e14':'#eee'}; color:${currentF==='lanches'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">🥛 Lanches</button>
      <button onclick="setRecipeFilter('saladas')" style="background:${currentF==='saladas'?'#28a745':'#eee'}; color:${currentF==='saladas'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">🥗 Saladas</button>
      <button onclick="setRecipeFilter('sobremesas')" style="background:${currentF==='sobremesas'?'#e2185b':'#eee'}; color:${currentF==='sobremesas'?'#fff':'#333'}; border:none; padding:6px 12px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer; white-space:nowrap;">🍰 Sobremesas</button>
    </div>
  
     ${filtered.length === 0 ? '<p style="color:#888; font-size:12px; text-align:center; padding:20px 0;">Nenhuma receita encontrada nesta aba.</p>' : ''}

    ${filtered.map(r => {
      const isSelected = (S.selectedLunches && S.selectedLunches.includes(r.id)) || 
                         (S.selectedSnacks && S.selectedSnacks.includes(r.id)) ||
                         (S.selectedSalads && S.selectedSalads.includes(r.id)) ||
                         (S.selectedDesserts && S.selectedDesserts.includes(r.id));
         const isCustom = !r.isSuggestion && !r.isFromInstagram;
    const m = typeof calcMacros === 'function' ? calcMacros(r) : { kcal: 0, prot: 0, carb: 0, fat: 0 };
    const ingsDisplay = Array.isArray(r.ings) ? r.ings.map(i => i.name).join(', ') : (r.ings || 'A gosto.');

    return `
      <div style="background:#fff; padding:12px; border-radius:8px; margin-bottom:12px; border:1px solid #ddd; box-shadow:0 2px 4px rgba(0,0,0,0.02);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b style="font-size:14px; color:#222;">${r.name}</b>
          <div style="display:flex; gap:6px; align-items:center;">
            <button onclick="toggleSelectRecipe('${r.id}')" style="background:${isSelected ? '#dc3545':'#28a745'}; color:#fff; border:none; padding:5px 12px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">
              ${isSelected ? 'Remover' : 'Escolher'}
            </button>
            ${isCustom ? `<button onclick="deleteCustomRecipe('${r.id}')" style="background:none; border:none; color:#dc3545; cursor:pointer; font-size:14px; padding:0 4px;">✕</button>` : ''}
          </div>
        </div>
        <div style="margin-top:8px; display:flex; gap:5px; flex-wrap:wrap;">
          <span style="background:#e9ecef; color:#495057; font-size:10px; padding:2px 6px; border-radius:4px; font-weight:bold;">${r.cat}</span>
          ${m.kcal > 0 ? `<span style="background:#fff3cd; color:#856404; font-size:10px; padding:2px 6px; border-radius:4px; font-weight:bold;">🔥 ${m.kcal} kcal · 🥩 ${m.prot}g P · 🍚 ${m.carb}g C · 🥑 ${m.fat}g G</span>` : ''}
          ${r.isSuggestion ? `<span style="background:#e2f0d9; color:#155724; font-size:10px; padding:2px 6px; border-radius:4px; font-weight:bold;">💡 Sistema</span>` : ''}
          ${r.isFromInstagram ? `<span style="background:#fce4ec; color:#c2185b; font-size:10px; padding:2px 6px; border-radius:4px; font-weight:bold;">📸 Insta</span>` : ''}
        </div>
        <div style="background:#f9f9fa; padding:10px; border-radius:6px; margin-top:10px; border:1px solid #f0f0f0; line-height:1.4;">
          <div style="margin-bottom:4px;"><b>🛒 Ingredientes:</b> <span style="color:#555;">${ingsDisplay}</span></div>
          <div><b>👩‍🍳 Passo a Passo:</b> <span style="color:#555;">${r.steps || r.airfryer || r.bimby || 'A gosto.'}</span></div>
        </div>
      </div>
    `;

      
    }).join('')}
  `;
}
window.updateCookedCalc = function() {
  if (typeof calcCookedPortion !== 'function') return;
  const items = [
    { name: document.getElementById('calc-food-1')?.value, grams: document.getElementById('calc-grams-1')?.value },
    { name: document.getElementById('calc-food-2')?.value, grams: document.getElementById('calc-grams-2')?.value },
    { name: document.getElementById('calc-food-3')?.value, grams: document.getElementById('calc-grams-3')?.value }
  ];
  const res = calcCookedPortion(items);
  const box = document.getElementById('calc-result-box');
  if (box) {
    box.innerHTML = `🔥 ${res.kcal} kcal | 🥩 ${res.prot}g Prot | 🍚 ${res.carb}g Carb | 🥑 ${res.fat}g Gord`;
  }
};


/* DESPENSA */
function renderPantry() {
  const groups = {};
  
  S.pantryStock.forEach((item, index) => {
    if (!groups[item.cat]) groups[item.cat] = [];
    groups[item.cat].push({ ...item, realIndex: index });
  });

  return `
    <h3 style="margin-top:0; color:#333;">🗄️ Despensa</h3>
    <p style="color:#6c757d; font-size:12px; margin-bottom:15px;">Clica nos botões para mudar o estado do item:</p>
    ${Object.keys(groups).map(cat => `
      <div style="margin-bottom:20px;">
        <b style="color:#495057; font-size:12px; text-transform:uppercase; display:block; margin-bottom:8px; letter-spacing:0.5px;">${cat}</b>
        ${groups[cat].map(item => {
          let currentStatus = item.status || 'tenho';
          let textStyle = 'color: #333; text-decoration: none; font-weight:600;';

          if (currentStatus === 'falta') {
            textStyle = 'color: #c82333; text-decoration: none; font-weight:600;';
          } else if (currentStatus === 'nao_usar') {
            textStyle = 'color: #aaa; text-decoration: line-through; font-weight:normal;';
          }

          return `
            <div style="padding:10px; border-radius:6px; margin-bottom:5px; border:1px solid #f0f0f0; background:#fff; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span style="${textStyle} font-size:13px;">${item.name}</span>
              <div style="display:flex; gap:4px;">
                <button onclick="setPantryStatus(${item.realIndex}, 'tenho')" style="background:#28a745; color:#fff; border:none; padding:5px 8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">✅ Tenho</button>
                <button onclick="setPantryStatus(${item.realIndex}, 'falta')" style="background:#dc3545; color:#fff; border:none; padding:5px 8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">❌ Falta</button>
                <button onclick="setPantryStatus(${item.realIndex}, 'nao_usar')" style="background:#6c757d; color:#fff; border:none; padding:5px 8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">🚫 Não Usar</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `).join('')}
  `;
}

/* COMPRAS */
function renderShopping() {
  if (!S.cartList) S.cartList = [];
  const missingFromPantry = S.pantryStock.filter(x => x && x.status === 'falta');

  window.putItemInCartFromPantry = function(index, name, cat) {
    S.cartList.push({ type: 'pantry', realIdx: index, name: name, cat: cat });
    save(); render();
  };

  window.putItemInCartFromExtra = function(id, name, cat) {
    S.cartList.push({ type: 'extra', id: id, name: name, cat: cat });
    S.shoppingList = S.shoppingList.filter(item => item.id !== id);
    save(); render();
  };

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
      <h3 style="margin:0; color:#333;">🛒 Lista de Compras</h3>
      <button onclick="addCustomShoppingItem()" style="background:#007bff; color:#fff; border:none; padding:8px 12px; border-radius:4px; font-weight:bold; cursor:pointer; font-size:13px;">➕ Artigo Extra</button>
    </div>
    
    <b style="color:#c82333; font-size:11px; text-transform:uppercase; display:block; margin-bottom:8px;">🚨 Preciso de Comprar (Marcados como Falta):</b>
    <div style="background:#fff; padding:15px; border-radius:8px; border:1px solid #eee; margin-bottom:20px; display:flex; flex-direction:column; gap:8px;">
      ${missingFromPantry.length === 0 ? '<p style="color:#28a745; font-size:12px; margin:0; font-weight:bold;">✅ Nada em falta na Despensa!</p>' : ''}
      
      ${S.pantryStock.map((item, index) => {
        const alreadyInCart = S.cartList.some(c => c.type === 'pantry' && c.realIdx === index);
        if (item.status !== 'falta' || alreadyInCart) return ''; 
        
        return `
          <div onclick="putItemInCartFromPantry(${index}, '${item.name}', '${item.cat}')" style="padding:12px; background:#fdf2f2; border:1px solid #f5c6cb; border-radius:6px; cursor:pointer; font-size:13px; color:#c82333; font-weight:600; display:flex; align-items:center; justify-content:space-between;">
            <span>🔸 ${item.name} <small style="color:#6c757d; font-weight:normal;">(${item.cat})</small></span>
            <span style="font-size:11px; color:#28a745; font-weight:normal;">🛒 Carrinho</span>
          </div>
        `;
      }).join('')}
    </div>

    <b style="color:#495057; font-size:11px; text-transform:uppercase; display:block; margin-bottom:8px;">🏡 Outras Coisas / Lista Extra:</b>
    <div style="background:#fff; padding:15px; border-radius:8px; border:1px solid #eee; display:flex; flex-direction:column; gap:8px;">
      ${S.shoppingList.map(item => `
        <div onclick="putItemInCartFromExtra('${item.id}', '${item.name}', '${item.cat}')" style="padding:12px; background:#fff; border:1px solid #eee; border-radius:6px; cursor:pointer; font-size:13px; color:#333; font-weight:600; display:flex; align-items:center; justify-content:space-between;">
          <span>🔹 ${item.name} <small style="color:#6c757d; font-weight:normal;">(${item.cat})</small></span>
          <span style="font-size:11px; color:#28a745; font-weight:normal;">🛒 Carrinho</span>
        </div>
      `).join('')}
      ${S.shoppingList.length === 0 ? '<p style="color:#888; font-size:12px; margin:0;">Nenhum artigo extra adicionado.</p>' : ''}
    </div>
  `;
}

/* GASTOS */
function renderGastos() {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyInvoices = (S.invoices || []).filter(i => i && i.date && i.date.startsWith(currentMonth));
  const totalMes = monthlyInvoices.reduce((sum, i) => sum + (Number(i.total) || 0), 0);
  if (!S.cartList) S.cartList = [];

  const mercadoTotais = {};
  monthlyInvoices.forEach(i => {
    if (i) {
      const nomeMercado = i.market || 'Manual/Outro';
      const valorTotal = Number(i.total) || 0;
      mercadoTotais[nomeMercado] = (mercadoTotais[nomeMercado] || 0) + valorTotal;
    }
  });

  window.finalizePriceAndCheckout = function(cartIdOrIdx, type, name, cat, realIndexInPantry) {
    const priceInput = document.getElementById('price-cart-' + cartIdOrIdx);
    const marketSelect = document.getElementById('market-cart-' + cartIdOrIdx);
    const price = parseFloat(priceInput ? priceInput.value : 0) || 0;
    const market = marketSelect ? marketSelect.value : 'Lidl';

    if (type === 'pantry') {
      S.pantryStock[realIndexInPantry].has = true;
    }

    if (price > 0) {
      S.invoices.push({
        id: 'inv_' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        market: market,
        total: price,
        details: name + ' (' + cat + ')'
      });
    }

    if (type === 'pantry') {
      S.cartList = S.cartList.filter(c => !(c.type === 'pantry' && c.realIdx === realIndexInPantry));
    } else {
      S.cartList = S.cartList.filter(c => !(c.type === 'extra' && c.id === cartIdOrIdx));
    }

    save(); render();
  };

  window.clearHistoryGastos = function() {
    if (confirm("Desejas limpar todo o teu histórico de gastos acumulado?")) {
      S.invoices = [];
      save(); render();
    }
  };

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
      <h3 style="margin:0; color:#333;">📊 Fecho de Caixa das Compras</h3>
      <button onclick="clearHistoryGastos()" style="background:#dc3545; color:#fff; border:none; padding:6px 10px; border-radius:4px; font-weight:bold; cursor:pointer; font-size:11px;">🗑️ Limpar</button>
    </div>

    <div style="background:#eef9f0; border-left:5px solid #28a745; padding:15px; border-radius:8px; margin-bottom:15px; text-align:center;">
      <small style="color:#6c757d; font-weight:bold; display:block; text-transform:uppercase;">💰 INVESTIMENTO EM REFEIÇÕES DESTE MÊS</small>
      <h2 style="margin:5px 0 0 0; color:#28a745; font-size:26px;">€${totalMes.toFixed(2)}</h2>
    </div>

    <div style="background:#fff; padding:12px; border-radius:8px; border:1px solid #eee; margin-bottom:15px; font-size:13px;">
      <b style="color:#495057; display:block; margin-bottom:8px; text-transform:uppercase; font-size:11px; letter-spacing:0.5px;">🛒 Gasto Acumulado por Estabelecimento:</b>
      ${Object.keys(mercadoTotais).length === 0 ? '<p style="color:#aaa; margin:0; font-size:12px; text-align:center;">Nenhum gasto registado ainda.</p>' : ''}
      ${Object.keys(mercadoTotais).map(m => `
        <div style="display:flex; justify-content:space-between; padding:3px 0; border-bottom:1px dashed #f0f0f0;">
          <span>🏪 <b>${m}:</b></span>
          <span style="font-weight:700; color:#333;">€${mercadoTotais[m].toFixed(2)}</span>
        </div>
      `).join('')}
    </div>

    <b style="color:#495057; display:block; margin-bottom:8px; text-transform:uppercase; font-size:11px; letter-spacing:0.5px;">📝 Dar Baixa e Colocar Preço nos Artigos Comprados:</b>
    <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:20px;">
      ${S.cartList.length === 0 ? `
        <p style="color:#888; font-size:13px; text-align:center; background:#fff; padding:15px; border-radius:8px; border:1px solid #eee; margin:0;">
          🛒 O carrinho de faturas está vazio.
        </p>
      ` : ''}
      
      ${S.cartList.map(item => {
        const idKey = item.type === 'pantry' ? item.realIdx : item.id;
        return `
          <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #eee; display:flex; align-items:center; justify-content:space-between; gap:6px;">
            <div style="flex:1;">
              <span style="font-size:13px; font-weight:600; color:#222;">${item.name}</span>
              <small style="display:block; color:#6c757d; font-size:10px; text-transform:uppercase;">${item.cat}</small>
            </div>
            <div style="display:flex; align-items:center; gap:4px;">
              <select id="market-cart-${idKey}" style="padding:4px; font-size:12px; border:1px solid #ccc; border-radius:4px;">
                <option value="Lidl">Lidl</option>
                <option value="Mercadona">Mercadona</option>
                <option value="Continente">Continente</option>
                <option value="Pingo Doce">Pingo Doce</option>
                <option value="Outro">Outro</option>
              </select>
              <input type="number" id="price-cart-${idKey}" placeholder="0.00€" step="0.01" style="width:60px; padding:4px; font-size:12px; border:1px solid #ccc; border-radius:4px; text-align:center;">
              <button onclick="finalizePriceAndCheckout('${idKey}', '${item.type}', '${item.name}', '${item.cat}', ${item.realIdx || 0})" style="background:#28a745; color:#fff; border:none; padding:5px 8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">✅</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <b style="color:#495057; display:block; margin-bottom:8px; text-transform:uppercase; font-size:11px; letter-spacing:0.5px;">📜 Histórico Recente de Artigos Pagos:</b>
    <div style="display:flex; flex-direction:column; gap:6px;">
      ${[...monthlyInvoices].reverse().slice(0, 10).map(item => `
        <div style="background:#fff; padding:8px 12px; border-radius:6px; border:1px solid #eee; display:flex; justify-content:space-between; align-items:center; font-size:12px;">
          <div>
            <b style="color:#222;">${item.details || 'Fatura Geral'}</b>
            <small style="display:block; color:#888; font-size:10px;">🏪 ${item.market || 'Geral'} — 📅 ${item.date}</small>
          </div>
          <span style="font-weight:700; color:#28a745;">+ €${(Number(item.total) || 0).toFixed(2)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

/* INSTAGRAM */
function renderInstagram() {
  const list = [...(S.instagramInspirations || [])].reverse();

  window.saveInstagramInspiracionClassic = function() {
    const linkInput = document.getElementById('insp-url-input');
    const nameInput = document.getElementById('insp-name-input');
    const catInput = document.getElementById('insp-cat-input');

    const link = linkInput ? linkInput.value.trim() : '';
    const name = nameInput ? nameInput.value.trim() : '';
    const category = catInput ? catInput.value.trim() : 'Lanche';

    if (!name || !link) {
      alert("Preencha o Nome e o Link!");
      return;
    }

    const hoje = new Date().toISOString().slice(0, 10);
    S.instagramInspirations.push({
      id: 'ig_' + Date.now(),
      name: name,
      category: category,
      link: link,
      date: hoje
    });

    save();
    render();
  };

  return `
    <div style="background:#fff; padding:15px; border-radius:8px; border:1px solid #ddd; margin-bottom:15px;">
      <div style="margin-bottom:10px;">
        <label style="display:block; font-size:12px; font-weight:bold; color:#495057; margin-bottom:4px;">Link</label>
        <input type="url" id="insp-url-input" placeholder="https://instagram.com…" style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px;">
      </div>
      <div style="margin-bottom:10px;">
        <label style="display:block; font-size:12px; font-weight:bold; color:#495057; margin-bottom:4px;">Nome</label>
        <input type="text" id="insp-name-input" placeholder="ex: wrap de frango" style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px;">
      </div>
      <div style="margin-bottom:12px;">
        <label style="display:block; font-size:12px; font-weight:bold; color:#495057; margin-bottom:4px;">Categoria</label>
        <input type="text" id="insp-cat-input" value="Lanche" placeholder="Lanche ou Almoço/Marmita" style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; font-size:13px;">
      </div>
      <button onclick="saveInstagramInspiracionClassic()" style="background:#556b2f; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; width:100%; font-size:13px;">📌 Guardar</button>
    </div>

    <div style="display:flex; flex-direction:column; gap:10px;">
      ${list.map(item => {
        const isSelected = S.selectedInstagramExtras && S.selectedInstagramExtras.includes(item.id);
        return `
          <div style="background:#fff; padding:12px; border-radius:8px; border:1px solid #eee;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
              <span style="font-weight:700; color:#222; font-size:14px; flex:1;">
                ${item.name} <small style="color:#6c757d;">(${item.category})</small>
              </span>
            </div>
            <div style="margin-top:4px;">
              <a href="${item.link}" target="_blank" style="color:#008080; font-size:12px; word-break:break-all; text-decoration:none;">${item.link}</a>
            </div>
            <div style="display:flex; gap:8px; margin-top:10px;">
              <button onclick="toggleSelectInstagramRecipe('${item.id}')" style="background:${isSelected ? '#dc3545':'#556b2f'}; color:#fff; border:none; padding:5px 10px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;">
                ${isSelected ? '✕ Remover' : '🍽️ Escolher'}
              </button>
              <button onclick="deleteInstagramLink('${item.id}')" style="background:none; border:none; color:#dc3545; cursor:pointer; font-size:14px; margin-left:auto;">✕</button>
            </div>
          </div>
        `;
      }).join('')}
      
      ${list.length === 0 ? '<div style="text-align:center; color:#888; font-size:13px; padding:20px;">📌 Sem inspirações.</div>' : ''}
    </div>
  `;
}

window.addNewRecipe = function() {
  const nameInput = document.getElementById('new-rec-name');
  const catSelect = document.getElementById('new-rec-cat');
  const ingsInput = document.getElementById('new-rec-ings');
  const stepsInput = document.getElementById('new-rec-steps');

  const name = nameInput ? nameInput.value.trim() : '';
  const cat = catSelect ? catSelect.value : 'Almoço/Marmita';
  const ings = ingsInput ? ingsInput.value.trim() : 'Ingredientes a gosto.';
  const steps = stepsInput ? stepsInput.value.trim() : 'Preparar a gosto.';

  if (!name) {
    alert("Por favor, introduza pelo menos o Nome da receita!");
    return;
  }

  // Deteta a proteína automaticamente por palavras-chave para organizar as abas sozito
  let proteinType = 'frango'; 
  const lowName = name.toLowerCase();
  
  if (cat.toLowerCase().includes('lanche')) {
    proteinType = 'lanche';
  } else if (lowName.includes('carne') || lowName.includes('vaca') || lowName.includes('porco') || lowName.includes('picada') || lowName.includes('almôndegas') || lowName.includes('lombo') || lowName.includes('empadão') || lowName.includes('jardineira')) {
    proteinType = 'carne';
  } else if (lowName.includes('peixe') || lowName.includes('bacalhau') || lowName.includes('salmão') || lowName.includes('atum') || lowName.includes('pescada') || lowName.includes('camarão')) {
    proteinType = 'peixe';
  }

  // Guarda na tua gaveta pessoal de receitas criadas à mão
  if (!S.myRecipes) S.myRecipes = [];
  S.myRecipes.push({ 
    id: 'my_' + Date.now(), 
    name: name, 
    cat: cat, 
    proteinType: proteinType, 
    ings: ings, 
    steps: steps, 
    isSuggestion: false 
  });
  
  // Limpa as caixas de texto após guardar para ficar pronto para a próxima
  if (nameInput) nameInput.value = '';
  if (ingsInput) ingsInput.value = '';
  if (stepsInput) stepsInput.value = '';

  save(); 
  render();
  alert("✨ Nova receita guardada com sucesso e adicionada ao teu livro!");
};

// NOVA FUNÇÃO: Para poderes eliminar receitas criadas por ti se te enganares!
window.deleteCustomRecipe = function(id) {
  if (confirm("Tens a certeza que queres eliminar permanentemente esta receita do teu livro?")) {
    S.myRecipes = S.myRecipes.filter(r => r.id !== id);
    // Remove também das seleções da semana caso estivesse ativa
    if (S.selectedLunches) S.selectedLunches = S.selectedLunches.filter(x => x !== id);
    if (S.selectedSnacks) S.selectedSnacks = S.selectedSnacks.filter(x => x !== id);
    save(); 
    render();
  }
};

window.toggleSelectRecipe = function(id) {
  if (!S.selectedLunches) S.selectedLunches = [];
  if (!S.selectedSnacks) S.selectedSnacks = [];
  if (!S.selectedSalads) S.selectedSalads = [];
  if (!S.selectedDesserts) S.selectedDesserts = [];

  const all = getAllRecipes();
  const found = all.find(x => x.id === id);
  const catLower = found && found.cat ? found.cat.toLowerCase() : '';

  if (catLower.includes('lanche')) {
    const idx = S.selectedSnacks.indexOf(id);
    if (idx > -1) S.selectedSnacks.splice(idx, 1); else S.selectedSnacks.push(id);
  } else if (catLower.includes('salada')) {
    const idx = S.selectedSalads.indexOf(id);
    if (idx > -1) S.selectedSalads.splice(idx, 1); else S.selectedSalads.push(id);
  } else if (catLower.includes('sobremesa')) {
    const idx = S.selectedDesserts.indexOf(id);
    if (idx > -1) S.selectedDesserts.splice(idx, 1); else S.selectedDesserts.push(id);
  } else {
    const idx = S.selectedLunches.indexOf(id);
    if (idx > -1) S.selectedLunches.splice(idx, 1); else S.selectedLunches.push(id);
  }

  save(); 
  render();
};

