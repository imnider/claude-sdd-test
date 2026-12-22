// Hook PostToolUse (y `npm run specs`): comprueba que especificaciones y pruebas coincidan.
// Reglas: 1 a 6 criterios por especificación; una especificación aprobada no tiene decisiones sin confirmar;
// y, si ya existe su archivo de pruebas, los CA de la especificación y los de las pruebas son los mismos.
const fs = require('node:fs');
const path = require('node:path');

const raiz = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const carpeta = path.join(raiz, 'docs', 'specs');
const problemas = [];

for (const nombre of fs.readdirSync(carpeta).filter((n) => /^\d{3}-.+\.md$/.test(n))) {
  const texto = fs.readFileSync(path.join(carpeta, nombre), 'utf8');
  const criterios = [...texto.matchAll(/^- \*\*(CA-\d{2})\*\*/gm)].map((m) => m[1]);
  if (criterios.length < 1 || criterios.length > 6) problemas.push(`${nombre}: tiene ${criterios.length} criterios (deben ser de 1 a 6)`);
  if (new Set(criterios).size !== criterios.length) problemas.push(`${nombre}: hay criterios repetidos`);
  if (/\*\*Estado:\*\* aprobada/.test(texto) && /\| Claude \(confirmar\) \|/.test(texto)) {
    problemas.push(`${nombre}: está aprobada pero tiene decisiones «Claude (confirmar)»`);
  }

  const pruebas = (texto.match(/`(tests\/[\w.-]+\.test\.js)`/) || [])[1];
  if (!pruebas) {
    problemas.push(`${nombre}: no dice cuál es su archivo de pruebas`);
    continue;
  }
  const archivo = path.join(raiz, pruebas);
  if (!fs.existsSync(archivo)) continue; // Todavía en la etapa de especificar.
  const probados = [...fs.readFileSync(archivo, 'utf8').matchAll(/^test\(['"`](CA-\d{2})/gm)].map((m) => m[1]);
  for (const ca of criterios) if (!probados.includes(ca)) problemas.push(`${nombre}: ${ca} no tiene prueba en ${pruebas}`);
  for (const ca of new Set(probados)) if (!criterios.includes(ca)) problemas.push(`${pruebas}: ${ca} no existe en ${nombre}`);
}

if (problemas.length) {
  console.error('Especificaciones y pruebas no coinciden:\n- ' + problemas.join('\n- '));
  process.exit(2); // Claude ve este mensaje
}
console.log('Especificaciones y pruebas coinciden.');
