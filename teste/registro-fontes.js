/* Teste do REGISTRO DE FONTES (pendência 9: licença de cada fonte lida na página oficial).
     - Câmara (API e arquivos) e Senado (API legislativa) têm a licença anotada, com a data da leitura; não ficam "a confirmar"
     - fonte cuja página ainda não foi lida continua "a confirmar" (Portal da Transparência: a página não abriu em 31/12/2026)
     - o .md e o .json dizem a mesma coisa (os dois saem de robos/gera-registro-fontes.py)
   Uso: node teste/registro-fontes.js   (não precisa de navegador) */
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'docs', 'fontes');
const reg = JSON.parse(fs.readFileSync(path.join(DIR, 'registro-de-fontes.json'), 'utf8'));
const md = fs.readFileSync(path.join(DIR, 'registro-de-fontes.md'), 'utf8');
const fonte = id => reg.fontes.find(f => f.id === id);
let falhas = 0;
const conferir = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) falhas++; };

for (const id of ['camara-api-v2', 'camara-arquivos', 'senado-legis-v3']) {
  const f = fonte(id);
  conferir(!!f, id + ' existe no registro');
  conferir(f && !/^a confirmar/.test(f.licenca), id + ': licença anotada (não está "a confirmar")');
  conferir(f && /\d\d\/\d\d\/\d{4}/.test(f.licenca), id + ': a licença diz a data em que a página foi lida');
  conferir(f && md.includes(f.licenca), id + ': o .md traz a mesma licença do .json');
}
conferir(/Câmara dos Deputados/.test(fonte('camara-api-v2').licenca), 'Câmara: a licença diz que é preciso citar a fonte "Câmara dos Deputados"');
conferir(/proveniência/.test(fonte('senado-legis-v3').licenca), 'Senado: a licença diz que é preciso citar a proveniência');
conferir(/^a confirmar/.test(fonte('portal-transparencia-api').licenca), 'Portal da Transparência: segue "a confirmar" (página não lida)');
conferir(/cc-by/i.test(fonte('tse-dados-abertos').licenca), 'TSE: segue CC-BY');
conferir(reg.total === reg.fontes.length && reg.total === 173, 'o registro segue com 173 datasets');

console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
