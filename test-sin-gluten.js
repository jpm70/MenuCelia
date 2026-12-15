// node test-sin-gluten.js  -> comprueba la coherencia y la seguridad de la base de datos.
const D = require('./datos.js');
const fallos = [];
const ko = (m) => fallos.push(m);
const PROHIBIDO = /\b(trigo|cebada|centeno|espelta|kamut|cusc[uú]s|bulgur|s[eé]mola|seit[aá]n|pan rallado|rebozad|empanad|cerveza|malta|fideos?|galletas?|macarrones|tostada de pan)\b/i;
const sinGlutenIng = (n) => /sin gluten/i.test(n);

for (const [id, g] of Object.entries(D.ing)) {
  const txt = g.n + ' ' + (g.nota || '');
  if (PROHIBIDO.test(g.n)) ko(`ingrediente ${id}: nombre con gluten (${g.n})`);
  if (!['natural', 'envasado', 'especial'].includes(g.t)) ko(`ingrediente ${id}: tipo inválido`);
  if (!['g', 'ml', 'ud'].includes(g.u) || !(g.c > 0)) ko(`ingrediente ${id}: unidad/precio inválidos`);
  if (!D.pasillos.includes(g.p)) ko(`ingrediente ${id}: pasillo desconocido`);
  if (/avena/i.test(g.n) && !sinGlutenIng(g.n)) ko(`ingrediente ${id}: avena sin «SIN GLUTEN» en el nombre`);
  if (/\bsoja\b/i.test(g.n) && !/tamari/i.test(g.n)) ko(`ingrediente ${id}: soja que no es tamari`);
  if (/(pan|pasta|pizza)\b/i.test(g.n) && !/(pan|pasta|pizza)\s*(de|con)\s*(huevo|tomate)/i.test(g.n) && g.t !== 'especial' && !/tortit|cacao|pasta de/i.test(g.n)) ko(`ingrediente ${id}: pan/pasta que no es «especial»`);
  if (/harina/i.test(g.n) && g.t === 'natural') ko(`ingrediente ${id}: harina marcada natural`);
  if (g.t === 'especial' && !/sin gluten|tamari|mezcla/i.test(txt)) ko(`ingrediente ${id}: especial sin referencia a sin gluten`);
  if (g.t === 'natural' && /lata|bote|caldo|embutido|salsa/i.test(g.n)) ko(`ingrediente ${id}: procesado marcado como natural`);
}

const ids = new Set();
for (const r of D.recetas) {
  if (ids.has(r.id)) ko(`receta ${r.id}: id repetido`); ids.add(r.id);
  if (!['desayuno', 'comida', 'cena'].includes(r.t)) ko(`receta ${r.id}: turno inválido`);
  const txt = [r.n, ...r.p, r.c || ''].join(' ');
  if (PROHIBIDO.test(txt.replace(/nada de pan rallado[^.]*\./i, ''))) ko(`receta ${r.id}: menciona un ingrediente con gluten (${r.n})`);
  if (!Object.keys(r.i).length) ko(`receta ${r.id}: sin ingredientes`);
  for (const [i, q] of Object.entries(r.i)) {
    if (!D.ing[i]) ko(`receta ${r.id}: ingrediente desconocido ${i}`);
    if (!(q > 0)) ko(`receta ${r.id}: cantidad inválida ${i}`);
  }
  if (!r.p.length) ko(`receta ${r.id}: sin pasos`);
  if (!r.e.length || r.e.some(e => !D.estilos[e])) ko(`receta ${r.id}: estilos inválidos`);
  const tieneProcesado = Object.keys(r.i).some(i => D.ing[i] && D.ing[i].t !== 'natural');
  if (/tamari/i.test(txt) && !/SIN GLUTEN/.test(txt)) ko(`receta ${r.id}: tamari sin recordar «SIN GLUTEN»`);
}

// variedad mínima por turno y por cada exclusión
for (const t of ['desayuno', 'comida', 'cena']) {
  const base = D.recetas.filter(r => r.t === t);
  if (base.length < 6) ko(`turno ${t}: pocas recetas (${base.length})`);
  for (const a of Object.keys(D.evitar)) {
    const n = base.filter(r => !Object.keys(r.i).some(i => (D.ing[i].a || []).includes(a))).length;
    if (n < 3) ko(`turno ${t} evitando ${a}: solo ${n} recetas`);
  }
}

// vegetariano (sin carne ni pescado) y sobras
for (const t of ['desayuno', 'comida', 'cena']) {
  const n = D.recetas.filter(r => r.t === t && !Object.keys(r.i).some(i => (D.ing[i].a || []).some(a => a === 'carne' || a === 'pescado'))).length;
  if (n < 3) ko(`turno ${t} vegetariano: solo ${n} recetas`);
}
for (const id of D.sobrasOk) if (!D.recetas.some(r => r.id === id)) ko(`sobrasOk: ${id} no existe`);
for (const id of D.sobrasOk) { const r = D.recetas.find(x => x.id === id); if (r && r.t === 'desayuno') ko(`sobrasOk: ${id} es un desayuno`); if (r && Object.keys(r.i).some(i => (D.ing[i].a || []).includes('pescado') && /merluza|salmon|dorada|bacalao/.test(i))) ko(`sobrasOk: ${id} lleva pescado fresco (no apto para repetir)`); }

// nutrición: todos los ingredientes con datos coherentes (kcal ≈ 4P + 4(H−F) + 9G + 2F, con tolerancia)
const SIN_CHEQUEO_ENERGIA = ['cacao']; // fibra muy alta: las tablas reales se apartan de la fórmula
for (const id of Object.keys(D.ing)) {
  const v = D.nut[id];
  if (!v || v.length !== 5 || v.some(x => !(x >= 0))) { ko(`nutrición ${id}: faltan datos o no son válidos`); continue; }
  const [k, p, h, g, f] = v;
  if (h < f) ko(`nutrición ${id}: la fibra supera a los hidratos`);
  if (!SIN_CHEQUEO_ENERGIA.includes(id)) {
    const est = 4 * p + 4 * (h - f) + 9 * g + 2 * f;
    if (Math.abs(k - est) > Math.max(10, k * 0.3)) ko(`nutrición ${id}: ${k} kcal no cuadra con sus macros (estimado ${Math.round(est)})`);
  }
  if (D.ing[id].u === 'ud' && !(D.gud[id] > 0)) ko(`nutrición ${id}: unidad sin gramos por unidad`);
}
for (const id of Object.keys(D.nut)) if (!D.ing[id]) ko(`nutrición: ${id} no es un ingrediente`);
for (const r of D.recetas) { // sanidad por ración: nada absurdo
  let k = 0; for (const [i, q] of Object.entries(r.i)) k += D.nut[i][0] * (D.ing[i].u === 'ud' ? q * D.gud[i] : q) / 100;
  if (k < 80 || k > 1100) ko(`receta ${r.id}: ${Math.round(k)} kcal por persona parece fuera de rango`);
}

const n = D.recetas.length, m = Object.keys(D.ing).length;
if (fallos.length) { console.error(`FALLOS (${fallos.length}):\n- ` + fallos.join('\n- ')); process.exit(1); }
console.log(`OK · ${n} recetas, ${m} ingredientes, sin fallos`);
