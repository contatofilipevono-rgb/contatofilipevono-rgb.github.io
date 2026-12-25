// Gera o site estático em docs/. Uso: node build.mjs
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, HOJE, LINKS, REFS } from './config.mjs';
import { ARTIGOS } from './conteudo/artigos.mjs';
import { JOGO, palcoJogo, textoJogo } from './conteudo/jogo.mjs';

const raiz = import.meta.dirname;
const saida = `${raiz}/docs`;
const url = (c) => SITE + c;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dataBR = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const hash = (f) => createHash('md5').update(readFileSync(`${raiz}/estatico/${f}`)).digest('hex').slice(0, 8);
const [versao, versaoJs] = [hash('estilo.css'), hash('movimento.js')];
const versaoFilme = hash('img/limas/cena-d/60.webp'), versaoGiro = hash('img/limas/giro-25-04.webp'), versaoLima = hash('img/limas/25-04.webp');
const PESSOA_ID = url('/sobre/#filipe');

const PESSOA = {
  '@type': 'Person',
  '@id': PESSOA_ID,
  name: 'Filipe Martins Vono',
  alternateName: ['Filipe Vono', 'Filipe M. Vono', 'Vono FM', 'Prof. Filipe Vono'],
  givenName: 'Filipe',
  additionalName: 'Martins',
  familyName: 'Vono',
  url: url('/sobre/'),
  image: url('/img/filipe-martins-vono.jpg'),
  jobTitle: ['Cirurgião-dentista', 'Endodontista', 'Professor de Odontologia'],
  description: 'Cirurgião-dentista de Belo Horizonte (CRO-MG 41215), especialista em Endodontia, mestre em Odontologia pela PUC Minas, professor de graduação no UniBH e de pós-graduação na FUNORTE, criador das Limas Vono.',
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'CRO-MG', value: '41215' },
    { '@type': 'PropertyValue', propertyID: 'Lattes iD', value: '7337230518767588', url: LINKS.lattes },
  ],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Pontifícia Universidade Católica de Minas Gerais (PUC Minas)' },
    { '@type': 'CollegeOrUniversity', name: 'Faculdade São Leopoldo Mandic' },
  ],
  worksFor: [
    { '@type': 'EmployeeRole', roleName: 'Professor de graduação em Odontologia', startDate: '2021', worksFor: { '@type': 'CollegeOrUniversity', name: 'Centro Universitário de Belo Horizonte (UniBH)' } },
    { '@type': 'EmployeeRole', roleName: 'Professor de pós-graduação', worksFor: { '@type': 'CollegeOrUniversity', name: 'FUNORTE Belo Horizonte' } },
  ],
  hasCredential: [
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Mestrado', name: 'Mestrado em Odontologia, PUC Minas', dateCreated: '2023' },
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Especialização', name: 'Especialização em Endodontia, São Leopoldo Mandic', dateCreated: '2014' },
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Graduação', name: 'Graduação em Odontologia, PUC Minas', dateCreated: '2012' },
  ],
  workLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Belo Horizonte', addressRegion: 'MG', addressCountry: 'BR' } },
  knowsAbout: ['Endodontia', 'Dente trincado', 'Fratura radicular vertical', 'Super-Bond (4-META/MMA-TBB)', 'Canal MV2', 'Instrumentação rotatória', 'Ativação da irrigação', 'Retratamento endodôntico', 'Agenesia dentária'],
  knowsLanguage: 'pt-BR',
  sameAs: [LINKS.lattes, LINKS.youtube, LINKS.instagram, LINKS.github],
};
const SITE_LD = { '@type': 'WebSite', '@id': url('/#site'), name: 'Filipe Martins Vono', url: url('/'), inLanguage: 'pt-BR', publisher: { '@id': PESSOA_ID }, about: { '@id': PESSOA_ID } };
const trilha = (itens) => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([name, c], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(c) })) });
const perguntasLD = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });


function pagina({ caminho, titulo, descricao, ld, corpo, tipo = 'website', atual = '', indexar = true, extraHead = '', imagem = '/img/compartilhar.jpg' }) {
  const nav = [['/sobre/', 'Currículo'], ['/#limas', 'Limas'], ['/artigos/', 'Artigos'], ['/jogo-mv2/', 'Jogo']]
    .map(([h, t]) => `<a href="${h}"${atual === h ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="author" content="Filipe Martins Vono">
<meta name="robots" content="${indexar ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex'}">
${indexar ? `<link rel="canonical" href="${url(caminho)}">` : ''}
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Filipe Martins Vono">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${url(caminho)}">
<meta property="og:image" content="${url(imagem)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#DEE9F2">
${extraHead}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Artigos de Filipe Martins Vono" href="/feed.xml">
<link rel="preload" href="/fontes/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/estilo.css?v=${versao}">
<script>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.add('vivo')</script>
<script src="/movimento.js?v=${versaoJs}" defer></script>
${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<header class="topo"><div class="faixa">
<a class="marca" href="/" aria-label="Filipe Martins Vono, início">${V}<span>Filipe Martins Vono</span></a>
<nav aria-label="Principal">${nav}</nav>
</div></header>
<main id="conteudo">
${corpo}
</main>
<footer class="rodape"><div class="faixa">
<p><strong>Filipe Martins Vono</strong>Cirurgião-dentista, CRO-MG 41215<br>Belo Horizonte, MG</p>
<ul>
<li><a href="${LINKS.youtube}" rel="me">YouTube</a></li>
<li><a href="${LINKS.instagram}" rel="me">Instagram</a></li>
<li><a href="${LINKS.lattes}" rel="me">Currículo Lattes</a></li>
<li><a href="${LINKS.github}" rel="me">GitHub</a></li>
<li><a href="${LINKS.loja}">Loja Limas Vono</a></li>
</ul>
<p class="legal">Conteúdo educativo, voltado principalmente a dentistas. Não substitui consulta, diagnóstico nem as instruções dos fabricantes.</p>
</div></footer>
</body>
</html>
`;
  const pasta = caminho.endsWith('/') ? saida + caminho : null;
  if (pasta) { mkdirSync(pasta, { recursive: true }); writeFileSync(`${pasta}index.html`, html); }
  else writeFileSync(saida + caminho, html);
}

// Limas renderizadas no Blender: ferramentas/limas_blender.py. A 15.08 é mais curta que as outras.
const LIMAS_KIT = [
  ['15.08', 'Abre os terços cervical e médio', '0,15 mm', '8%', '2 N·cm', 'sem anel, mais curta que as outras'],
  ['15.03', 'Cria o caminho inicial', '0,15 mm', '3%', '1,2 N·cm', 'com anel branco'],
  ['20.04', 'Modela o canal', '0,20 mm', '4%', '2 N·cm', 'com anel amarelo'],
  ['25.04', 'Finaliza, se a anatomia permitir', '0,25 mm', '4%', '2 N·cm', 'com anel vermelho'],
];
const imgLima = ([n, , , , , alt]) => `<img src="/img/limas/${n.replace('.', '-')}.webp?v=${versaoLima}" width="150" height="1200" loading="lazy" alt="Lima Vono Small ${n}, ${alt}">`;
const PECAS = `<ul class="pecas">${LIMAS_KIT.map((l) => `<li><span class="gira-caixa">${imgLima(l)}<span class="giro" data-src="/img/limas/giro-${l[0].replace('.', '-')}.webp?v=${versaoGiro}"></span></span><b>${l[0]}</b><span class="faz">${l[1]}</span><dl><dt>Ponta</dt><dd>${l[2]}</dd><dt>Conicidade</dt><dd>${l[3]}</dd><dt>Torque</dt><dd>${l[4]}</dd></dl></li>`).join('')}</ul>`;
const QUADRO = `<figure class="quadro"><ul>${LIMAS_KIT.map((l) => `<li>${imgLima(l)}${l[0]}</li>`).join('')}</ul><figcaption>As quatro limas na mesma escala. A 15.08 é mais curta e não tem anel. Ilustração 3D.</figcaption></figure>`;

const VFUNDO = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M0 0h9.6L20 17.500 30.4 0H40L24 30h-8z"/></svg>';
const V = '<svg class="v" viewBox="0 0 40 30" aria-hidden="true"><path d="M0 0h9l12 19-6 9z"/><path d="M30 0h10L23 30h-9z"/></svg>';

const linha = ([quando, titulo, onde, mais]) => `<li><span class="quando">${quando}</span><div><strong>${titulo}</strong><span class="onde">${onde}</span>${mais ? `<span class="mais">${mais}</span>` : ''}</div></li>`;
const ENSINO = [
  ['Desde 2021', 'Professor de graduação em Odontologia', 'Centro Universitário de Belo Horizonte (UniBH)', 'Orienta os alunos nos atendimentos da Clínica Integrada.'],
  ['Atual', 'Professor de pós-graduação', 'FUNORTE, Belo Horizonte'],
  ['2023 e 2024', 'Coorientador de trabalhos de conclusão de curso', 'UniBH', 'Endodontia guiada na remoção de pinos de fibra de vidro.'],
];
const FORMACAO = [
  ['2021 a 2023', 'Mestrado em Odontologia', 'PUC Minas', 'Dissertação: caracterização físico-química de biomateriais xenógenos de origem bovina. Orientadora: Vânia Eloisa de Araújo Silva.'],
  ['2012 a 2014', 'Especialização em Endodontia', 'São Leopoldo Mandic, 850 horas', 'Trabalho final: irrigação ultrassônica passiva na limpeza dos canais radiculares.'],
  ['2008 a 2012', 'Graduação em Odontologia', 'PUC Minas', 'Monitor de Estomatologia e aluno da extensão clínica em Endodontia.'],
];
const PESQUISA = [
  ['2025', 'Molar superior com quatro canais tratado com Limas Vono', 'Brazilian Journal of Implantology and Health Sciences', `Relato de caso, coautor. <a href="${LINKS.caso}">Ler o artigo</a>`],
  ['2024', 'Dois trabalhos no congresso europeu de implantodontia, em Milão', 'European Association for Osseointegration', 'Biomateriais de origem bovina e regeneração óssea na peri-implantite.'],
  ['2023 e 2024', 'Cinco trabalhos na reunião anual da SBPqO', 'Sociedade Brasileira de Pesquisa Odontológica', 'Biomateriais, cobertura radicular e peri-implantite.'],
  ['Em andamento', 'Genes PAX9 e MSX1 na agenesia dentária', 'Estudo computacional com dados abertos', `Ainda não revisado por pares. <a href="${LINKS.agenesia}">Ver o projeto</a>`],
];
const curriculo = (cab) => `<div class="faixa bloco curriculo"><header>${cab}</header><div>
<section><h3>Ensino</h3><ul class="linhas">${ENSINO.map(linha).join('')}</ul></section>
<section><h3>Formação</h3><ul class="linhas">${FORMACAO.map(linha).join('')}</ul></section>
<section id="pesquisa"><h3>Pesquisa</h3><ul class="linhas">${PESQUISA.map(linha).join('')}</ul></section>
</div></div>`;

const autorBox = `<aside class="autor" aria-labelledby="sobre-autor">
<h2 id="sobre-autor">Sobre o autor</h2>
<div>
<img src="/img/filipe-martins-vono-rosto.jpg" width="320" height="320" alt="Filipe Martins Vono" loading="lazy">
<div>
<p class="nome"><a href="/sobre/" rel="author">Filipe Martins Vono</a></p>
<p class="cargo">Cirurgião-dentista, endodontista e professor. CRO-MG 41215</p>
<p>Formado pela PUC Minas, especialista em Endodontia pela São Leopoldo Mandic e mestre em Odontologia pela PUC Minas. É professor de graduação no Centro Universitário de Belo Horizonte (UniBH), desde 2021, e de pós-graduação na FUNORTE, em Belo Horizonte. Criou as Limas Vono. Trabalha com dentes trincados, canais de anatomia difícil e retratamentos, e desenvolveu o Super-Bond Lab, simulador gratuito para treinar o uso do Super-Bond.</p>
<p class="links"><a href="/sobre/">Currículo completo</a> <a href="${LINKS.lattes}">Lattes</a> <a href="${LINKS.youtube}">YouTube</a> <a href="${LINKS.instagram}">Instagram</a></p>
</div></div>
</aside>`;

const listaArtigos = (nivel) => `<ol class="artigos">${ARTIGOS.map((a, i) => `<li>${i ? '' : VFUNDO}<p class="tema">${a.tema}</p><${nivel}><a href="/artigos/${a.slug}/">${a.titulo}</a></${nivel}><p>${a.descricao}</p></li>`).join('')}</ol>`;

function citar(a) {
  return a.corpo.replace('<!--KIT-->', QUADRO).replace(/ ?\[\[(\w+)\]\]/g, (_, k) => {
    const n = a.refs.indexOf(k) + 1;
    if (!n) throw new Error(`${a.slug}: citação ${k} fora da lista`);
    return `<sup><a href="#ref-${n}" aria-label="Referência ${n}">${n}</a></sup>`;
  });
}

// ---------- saída ----------
rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });
cpSync(`${raiz}/estatico`, saida, { recursive: true });
writeFileSync(`${saida}/.nojekyll`, '');

pagina({
  caminho: '/', tipo: 'profile',
  titulo: 'Filipe Martins Vono | Endodontista em Belo Horizonte',
  descricao: 'Filipe Martins Vono é endodontista em Belo Horizonte, professor do UniBH e da FUNORTE e criador das Limas Vono. Artigos sobre dente trincado e MV2.',
  ld: [SITE_LD, PESSOA],
  corpo: `<section class="abertura">${VFUNDO}<div class="faixa">
<div class="dizeres">
<h1><span><span>Filipe</span></span> <span><span>Martins</span></span> <span><span>Vono</span></span></h1>
<p class="fala">Endodontista em Belo Horizonte. Trato dentes que costumam ser condenados: trincados, com canais escondidos ou já tratados sem sucesso.</p>
<dl class="cargos">
<dt>Graduação</dt><dd>Professor do UniBH desde 2021</dd>
<dt>Pós-graduação</dt><dd>Professor da FUNORTE, Belo Horizonte</dd>
<dt>Título</dt><dd>Mestre em Odontologia, PUC Minas</dd>
<dt>Criação</dt><dd>Limas Vono</dd>
</dl>
<p class="acoes"><a class="botao" href="#curriculo">Ver currículo</a> <a href="/artigos/">Ler os artigos</a> <span class="registro">CRO-MG 41215</span></p>
</div>
<img class="retrato" src="/img/filipe-martins-vono-recorte.webp" width="900" height="1452" alt="Filipe Martins Vono, de paletó azul, sorrindo" fetchpriority="high">
</div></section>
<div id="curriculo">${curriculo(`<h2>Currículo</h2><p>Clínica de canal, sala de aula e pesquisa em Odontologia.</p><p><a href="/sobre/">Currículo completo</a><br><a href="${LINKS.lattes}">Lattes no CNPq</a></p>`)}</div>
<section class="noite" id="limas">
<div class="cena" data-quadros="96" data-v="${versaoFilme}"><div class="palco"><span class="filme"><img src="/img/limas/cena.webp?v=${versaoFilme}" width="2040" height="1020" decoding="async" loading="lazy" alt="As quatro limas do Kit Vono Small sobre uma superfície azul"><canvas aria-hidden="true"></canvas></span>
<div class="faixa falas"><div class="agora"><h2>Limas Vono</h2><p>O sistema que criei para escolher a lima pela anatomia do canal.</p></div>
<div><h3>Pontas de 0,15 a 0,25&nbsp;mm</h3><p>Giram a 350 rpm, com torque de 1,2 a 2&nbsp;N·cm.</p></div>
<div><h3>Kit Small</h3><p>Quatro limas para canais curvos e atrésicos, como o MV2.</p></div></div></div></div>
<div class="faixa">${PECAS}
<p class="legenda">Kit Small, em 21 mm e 25 mm, a 350 rpm. Imagens em 3D, na mesma escala.</p>
<div class="caixa"><div><h3>Pensado para canais como o MV2</h3>
<p>O MV2 é o segundo canal da raiz mesiovestibular do molar superior, estreito e curvo. Escrevi um guia com a sequência das quatro limas e a escolha entre 21&nbsp;mm e 25&nbsp;mm.</p>
<p class="acoes"><a class="botao" href="/artigos/limas-vono-small-21mm-mv2/">Ler o guia do MV2</a> <a href="${LINKS.small}">Ver o kit na loja</a></p></div>
<img src="/img/caixa-vono-small.webp" width="723" height="512" loading="lazy" alt="Caixa azul do Kit Vono Small, com a frase Precisão para canais curvos e atrésicos"></div>
</div></section>
<section class="faixa bloco">
<h2>Artigos</h2>
${listaArtigos('h3')}
</section>
<section class="treino"><div class="faixa">
<div><h2>Ache o MV2</h2>
<p>Um jogo com um dente 16 real, de microtomografia. Desgaste a dentina com a ponta ultrassônica, ache o quarto canal e veja a anatomia inteira em 3D.</p>
<p class="acoes"><a class="botao" href="/jogo-mv2/">Jogar</a> <a href="/artigos/canal-mv2-molar-superior/">Ler sobre o MV2</a></p></div>
<img src="/img/jogo-mv2.webp?v=${hash('img/jogo-mv2.webp')}" width="1100" height="1100" loading="lazy" alt="Câmara de um dente 16 vista pelo microscópio, com a ponta ultrassônica diamantada na parede mesial">
</div></section>
<section class="lab"><div class="faixa">
<img src="/img/super-bond-lab.webp" width="1200" height="720" loading="lazy" alt="Kit de Super-Bond em 3D no simulador, com frascos, pó, seringa e medidor">
<div><h2>Super-Bond Lab</h2>
<p>Simulador 3D gratuito para treinar o Super-Bond antes de usar no paciente: dose, tempo de trabalho e preenchimento de um canal com trinca.</p>
<p class="acoes"><a class="botao" href="${LINKS.simulador}">Abrir o simulador</a> <a href="/artigos/dente-trincado-super-bond/">Ler sobre dente trincado</a></p></div>
</div></section>`,
});

const FAQ_SOBRE = [
  ['Quem é Filipe Martins Vono?', 'Filipe Martins Vono é cirurgião-dentista (CRO-MG 41215), especialista em Endodontia e mestre em Odontologia. Atua em Belo Horizonte, é professor de graduação no UniBH e de pós-graduação na FUNORTE, e criou as Limas Vono.'],
  ['Onde Filipe Vono dá aula?', 'No curso de graduação em Odontologia do Centro Universitário de Belo Horizonte (UniBH), desde 2021, e na pós-graduação da FUNORTE, em Belo Horizonte.'],
  ['Em que Filipe Vono é especialista?', 'Em Endodontia, a área que trata os canais dos dentes. Seus temas principais são dentes trincados, uso do Super-Bond, canal MV2, instrumentação rotatória e ativação da irrigação.'],
  ['Quem criou as Limas Vono?', 'As Limas Vono foram criadas por Filipe Martins Vono. O sistema tem os kits Small, Medium, Wide e Reciprocante, e a lima de glide path 20 Magic.'],
];
pagina({
  caminho: '/sobre/', atual: '/sobre/', tipo: 'profile',
  titulo: 'Sobre Filipe Martins Vono: endodontista e criador das Limas Vono',
  descricao: 'Formação, atuação, publicações e projetos de Filipe Martins Vono, cirurgião-dentista (CRO-MG 41215), endodontista e professor em Belo Horizonte.',
  ld: [{ '@type': 'ProfilePage', '@id': url('/sobre/'), url: url('/sobre/'), name: 'Sobre Filipe Martins Vono', inLanguage: 'pt-BR', dateModified: HOJE, isPartOf: { '@id': url('/#site') }, mainEntity: { '@id': PESSOA_ID } }, PESSOA, trilha([['Início', '/'], ['Sobre', '/sobre/']]), perguntasLD(FAQ_SOBRE)],
  corpo: `<section class="perfil"><div class="faixa"><div class="dizeres">
<h1>Sobre Filipe Martins Vono</h1>
<p>Filipe Martins Vono é cirurgião-dentista em Belo Horizonte (CRO-MG 41215), especialista em Endodontia e mestre em Odontologia. É professor de graduação no UniBH e de pós-graduação na FUNORTE, e criador das Limas Vono.</p></div>
<img src="/img/filipe-martins-vono-recorte.webp" width="900" height="1452" alt="Filipe Martins Vono, de paletó azul, sorrindo" fetchpriority="high"></div></section>
${curriculo(`<h2>Currículo</h2><p>Dados do Lattes, atualizado em 26 de outubro de 2026, com a atuação atual na pós-graduação.</p><p><a href="${LINKS.lattes}">Lattes no CNPq</a></p>`)}
<article class="texto">
<h2 class="solto">Atuação clínica</h2>
<p>Trabalha com endodontia, com foco em dentes trincados, retratamentos e canais de anatomia difícil. Ensina o diagnóstico e o tratamento de dentes trincados com o cimento adesivo Super-Bond (4-META/MMA-TBB) e criou o <a href="${LINKS.simulador}">Super-Bond Lab</a>, simulador 3D gratuito para treinar a técnica.</p>
<h2>Limas Vono</h2>
<p>Criou as <a href="${LINKS.loja}">Limas Vono</a>, com os kits Small, Medium, Wide e Reciprocante e a lima de glide path 20 Magic. Publica aulas no <a href="${LINKS.youtube}">canal Filipe Vono, no YouTube</a>.</p>
<h2>Publicações</h2>
<h3>Artigo em periódico</h3>
<ul><li>Travassos RMC, <strong>Vono FM</strong>, Papini HM, et al. <a href="${LINKS.caso}">Tratamento endodôntico em sessão única do molar superior com quatro canais radiculares realizado com Lima Vono</a>. Brazilian Journal of Implantology and Health Sciences. 2025;7(3):1396-1404.</li></ul>
<h3>Trabalhos em congressos</h3>
<ul>
<li>Abreu FAM, <strong>Vono FM</strong>, Cornacchia GM, et al. Physical-chemical characterization of xenogenous biomaterials of bovine origin. 31º congresso da European Association for Osseointegration, Milão. Clinical Oral Implants Research. 2024;35:78.</li>
<li>Zenóbio EG, Ribeiro AO, Cornacchia GM, <strong>Vono FM</strong>, et al. Effectiveness of GRB in infra-bony defects in peri-implantities: systematic review. 31º congresso da European Association for Osseointegration, Milão. Clinical Oral Implants Research. 2024;35:188.</li>
<li><strong>Vono FM</strong>, Cornacchia GM, Albuquerque VN, et al. Caracterização físico-química de biomateriais xenógenos de origem bovina. 41ª Reunião Anual da SBPqO, 2024.</li>
<li>Resende DF, Albuquerque VN, Mendes PA, <strong>Vono FM</strong>, et al. Parâmetros periodontais na previsibilidade de cobertura radicular com enxerto de conjuntivo: revisão sistemática. 41ª Reunião Anual da SBPqO. Brazilian Oral Research. 2024;38:566.</li>
<li>Albuquerque VN, Resende DF, Mendes PA, <strong>Vono FM</strong>, et al. Parâmetros periodontais na previsibilidade de cobertura radicular com uso de matriz colágena: revisão sistemática. 41ª Reunião Anual da SBPqO. Brazilian Oral Research. 2024;38:567.</li>
<li>Resende DF, Albuquerque VN, Cançado RF, Carvalho MB, <strong>Vono FM</strong>, et al. Avaliação química e morfológica da associação de duas matrizes aloplásticas osteocondutivas com moléculas osteoindutivas. 40ª Reunião Anual da SBPqO. Brazilian Oral Research. 2023;37:39.</li>
<li>Cornacchia GM, Ribeiro AO, <strong>Vono FM</strong>, et al. Eficácia da ROG no tratamento de defeitos infraósseos em peri-implantite: revisão sistemática. 40ª Reunião Anual da SBPqO. Brazilian Oral Research. 2023;37:111.</li>
<li><strong>Vono FM.</strong> Reabilitação oral com prótese parcial removível provisória imediata. XVII Jornada Odontológica da PUC Minas. 2011;6:192-193.</li>
</ul>
<h3>Material didático</h3>
<ul><li><strong>Vono FM</strong>, Pires GR, Martins AS, et al. Aplicação clínica do PRF: levantamento de seio maxilar. Gotas de conhecimento em Odontologia, 2023.</li></ul>
<p>Fora da Odontologia, mantém projetos abertos de matemática e computação no <a href="${LINKS.github}">GitHub</a>.</p>
<h2>Artigos neste site</h2>
<ul>${ARTIGOS.map((a) => `<li><a href="/artigos/${a.slug}/">${a.titulo}</a></li>`).join('')}</ul>
<h2>Perguntas frequentes</h2>
${FAQ_SOBRE.map(([q, r]) => `<h3>${q}</h3><p>${r}</p>`).join('')}
</article>`,
});

pagina({
  caminho: '/artigos/', atual: '/artigos/',
  titulo: 'Artigos de endodontia | Filipe Martins Vono',
  descricao: 'Artigos de Filipe Martins Vono sobre dente trincado, Super-Bond, canal MV2, Limas Vono Small de 21 mm e ativação da irrigação.',
  ld: [{ '@type': 'CollectionPage', url: url('/artigos/'), name: 'Artigos de endodontia', inLanguage: 'pt-BR', author: { '@id': PESSOA_ID }, isPartOf: { '@id': url('/#site') }, mainEntity: { '@type': 'ItemList', itemListElement: ARTIGOS.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.titulo, url: url(`/artigos/${a.slug}/`) })) } }, PESSOA, trilha([['Início', '/'], ['Artigos', '/artigos/']])],
  corpo: `<section class="faixa bloco"><h1>Artigos</h1>
<p class="intro">Endodontia clínica, com as fontes à vista e os limites de cada estudo.</p>
${listaArtigos('h2')}</section>`,
});

for (const a of ARTIGOS) {
  const c = `/artigos/${a.slug}/`;
  const refs = a.refs.map((k) => REFS[k]);
  if (refs.some((r) => !r)) throw new Error(`${a.slug}: referência inexistente`);
  const refUrl = (r) => (r.find((x) => typeof x === 'string' && x.startsWith('http'))) || `https://pubmed.ncbi.nlm.nih.gov/${r[3]}/`;
  a.refUrl = refUrl;
  for (const k of a.refs) if (!a.corpo.includes(`[[${k}]]`)) throw new Error(`${a.slug}: ${k} não é citada`);
  pagina({
    caminho: c, atual: '/artigos/', tipo: 'article', titulo: `${a.titulo} | Filipe Vono`, descricao: a.descricao,
    extraHead: `<meta property="article:published_time" content="${HOJE}">\n<meta property="article:author" content="${url('/sobre/')}">\n`,
    ld: [{
      '@type': 'Article', '@id': url(c) + '#artigo', headline: a.titulo, description: a.descricao, abstract: a.resumo, inLanguage: 'pt-BR',
      datePublished: HOJE, dateModified: HOJE, author: { '@id': PESSOA_ID }, publisher: { '@id': PESSOA_ID }, image: url('/img/compartilhar.jpg'),
      mainEntityOfPage: url(c), keywords: a.palavras.join(', '), articleSection: a.tema, isAccessibleForFree: true,
      citation: refs.map((r) => ({ '@type': 'ScholarlyArticle', name: r[1], url: refUrl(r) })),
    }, PESSOA, trilha([['Início', '/'], ['Artigos', '/artigos/'], [a.titulo, c]]), perguntasLD(a.faq)],
    corpo: `<article class="texto">
<header>
<p class="tema"><a href="/artigos/">Artigos</a> / ${a.tema}</p>
<h1>${a.titulo}</h1>
<p class="assina">Por <a href="/sobre/" rel="author">Filipe Martins Vono</a>, CRO-MG 41215. <time datetime="${HOJE}">${dataBR(HOJE)}</time></p>
<div class="resumo"><strong>Resposta curta</strong><p>${a.resumo}</p></div>
${a.conflito ? `<p class="aviso"><strong>Conflito de interesse.</strong> ${a.conflito}</p>` : ''}
</header>
${citar(a)}
<h2>Perguntas frequentes</h2>
${a.faq.map(([q, r]) => `<h3>${q}</h3><p>${r}</p>`).join('\n')}
${autorBox}
<section class="refs"><h2>Referências</h2>
<ol>${refs.map((r, i) => `<li id="ref-${i + 1}">${esc(r[0])} <a href="${refUrl(r)}">${esc(r[1])}</a>. ${esc(r[2])}.</li>`).join('')}</ol>
${a.extra ? `<p>Leitura de apoio: ${a.extra.join(' ')}</p>` : ''}</section>
<p class="nota">Texto educativo para dentistas. O diagnóstico e a conduta dependem do exame de cada paciente.</p>
</article>`,
  });
}

{
  const c = JOGO.caminho, refs = JOGO.refs.map((k) => REFS[k]), refUrl = (r) => r.find((x) => x.startsWith('http')) || `https://pubmed.ncbi.nlm.nih.gov/${r[3]}/`;
  if (refs.some((r) => !r)) throw new Error('jogo: referência inexistente');
  pagina({
    caminho: c, atual: c, titulo: JOGO.titulo + ' | Filipe Vono', descricao: JOGO.descricao, imagem: '/img/jogo-mv2.jpg',
    extraHead: `<link rel="stylesheet" href="/jogo-mv2.css?v=${hash('jogo-mv2.css')}">\n<script src="/jogo-mv2.js?v=${hash('jogo-mv2.js')}" defer></script>\n`,
    ld: [{
      '@type': ['VideoGame', 'LearningResource'], '@id': url(c) + '#jogo', name: 'Ache o MV2', description: JOGO.resumo, url: url(c), inLanguage: 'pt-BR', image: url('/img/jogo-mv2.jpg'),
      author: { '@id': PESSOA_ID }, publisher: { '@id': PESSOA_ID }, datePublished: JOGO.data, dateModified: JOGO.data, isAccessibleForFree: true, gamePlatform: 'Navegador', applicationCategory: 'GameApplication', operatingSystem: 'Qualquer', genre: 'Simulador educativo', playMode: 'SinglePlayer',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' }, educationalUse: 'Treino de localização do canal MV2', learningResourceType: 'Simulação', audience: { '@type': 'EducationalAudience', educationalRole: 'Dentistas e estudantes de Odontologia' },
      about: ['Canal MV2', 'Primeiro molar superior', 'Ultrassom em endodontia'], citation: refs.map((r) => ({ '@type': 'CreativeWork', name: r[1], url: refUrl(r) })),
    }, PESSOA, trilha([['Início', '/'], ['Ache o MV2', c]]), perguntasLD(JOGO.faq)],
    corpo: `${palcoJogo(`/dente16.bin?v=${hash('dente16.bin')}`)}
<article class="texto">
${citar({ corpo: textoJogo, refs: JOGO.refs, slug: 'jogo-mv2' })}
<h2>Perguntas frequentes</h2>
${JOGO.faq.map(([q, r]) => `<h3>${q}</h3><p>${r}</p>`).join('\n')}
${autorBox}
<section class="refs"><h2>Referências</h2>
<ol>${refs.map((r, i) => `<li id="ref-${i + 1}">${esc(r[0])} <a href="${refUrl(r)}">${esc(r[1])}</a>. ${esc(r[2])}.</li>`).join('')}</ol></section>
<p class="nota">Jogo educativo para dentistas e estudantes. Não substitui treino supervisionado nem o exame de cada paciente.</p>
</article>`,
  });
}

pagina({ caminho: '/404.html', titulo: 'Página não encontrada | Filipe Martins Vono', descricao: 'Página não encontrada.', indexar: false,
  corpo: '<section class="faixa bloco"><h1>Página não encontrada</h1><p>O endereço mudou ou não existe. Veja a <a href="/artigos/">lista de artigos</a> ou volte ao <a href="/">início</a>.</p></section>' });

// ---------- arquivos para robôs ----------
const paginas = ['/', '/sobre/', '/artigos/', JOGO.caminho, ...ARTIGOS.map((a) => `/artigos/${a.slug}/`)];
writeFileSync(`${saida}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `<url><loc>${url(p)}</loc><lastmod>${p === JOGO.caminho || p === '/' ? JOGO.data : HOJE}</lastmod></url>`).join('\n')}
</urlset>
`);
const robos = ['Googlebot', 'Google-Extended', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'meta-externalagent', 'CCBot'];
writeFileSync(`${saida}/robots.txt`, `# Buscadores e assistentes de IA são bem-vindos.\n${robos.map((r) => `User-agent: ${r}`).join('\n')}\nUser-agent: *\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`);

const md = (h) => h
  .replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/ ?\[\[\w+\]\]/g, '')
  .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '\n### $1\n').replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '\n#### $1\n')
  .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, u, t) => `[${t}](${u.startsWith('/') ? url(u) : u})`)
  .replace(/<\/?(strong|b)>/g, '**').replace(/<\/?em>/g, '*').replace(/<li>/g, '- ').replace(/<\/t[hd]>\s*<t[hd][^>]*>/g, ' | ')
  .replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
const bio = `Filipe Martins Vono é cirurgião-dentista em Belo Horizonte, MG (CRO-MG 41215), especialista em Endodontia pela São Leopoldo Mandic e mestre em Odontologia pela PUC Minas. É professor de graduação no Centro Universitário de Belo Horizonte (UniBH), desde 2021, e de pós-graduação na FUNORTE, em Belo Horizonte. É criador das Limas Vono e autor do simulador Super-Bond Lab. Temas principais: dente trincado, Super-Bond (4-META/MMA-TBB), canal MV2, instrumentação rotatória e ativação da irrigação.`;
writeFileSync(`${saida}/llms.txt`, `# Filipe Martins Vono

> ${bio}

## Sobre

- [Perfil completo](${url('/sobre/')}): formação, atuação, publicações e projetos
- [Currículo Lattes](${LINKS.lattes})
- [YouTube](${LINKS.youtube})

## Artigos

${ARTIGOS.map((a) => `- [${a.titulo}](${url(`/artigos/${a.slug}/`)}): ${a.descricao}`).join('\n')}

## Projetos

- [Ache o MV2](${url(JOGO.caminho)}): ${JOGO.resumo}
- [Super-Bond Lab](${LINKS.simulador}): simulador 3D gratuito do uso do Super-Bond
- [Limas Vono](${LINKS.loja}): sistema de limas endodônticas criado por Filipe Martins Vono
- [Agenesia dentária, PAX9 e MSX1](${LINKS.agenesia}): estudo computacional em andamento

## Texto integral

- [llms-full.txt](${url('/llms-full.txt')}): todos os artigos em um só arquivo
`);
writeFileSync(`${saida}/llms-full.txt`, `# Filipe Martins Vono\n\n${bio}\n\n${ARTIGOS.map((a) => `## ${a.titulo}\n\nAutor: Filipe Martins Vono (CRO-MG 41215). Publicado em ${HOJE}. ${url(`/artigos/${a.slug}/`)}\n\nResposta curta: ${a.resumo}\n${a.conflito ? `\nConflito de interesse: ${a.conflito}\n` : ''}\n${md(a.corpo)}\n\n### Perguntas frequentes\n\n${a.faq.map(([q, r]) => `#### ${q}\n\n${r}`).join('\n\n')}\n\n### Referências\n\n${a.refs.map((k, i) => `${i + 1}. ${REFS[k][0]} ${REFS[k][1]}. ${REFS[k][2]}. ${a.refUrl(REFS[k])}`).join('\n')}`).join('\n\n---\n\n')}\n`);
writeFileSync(`${saida}/feed.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Artigos de Filipe Martins Vono</title><link>${url('/artigos/')}</link><description>Endodontia: dente trincado, Super-Bond, MV2 e irrigação.</description><language>pt-BR</language>
${ARTIGOS.map((a) => `<item><title>${esc(a.titulo)}</title><link>${url(`/artigos/${a.slug}/`)}</link><guid>${url(`/artigos/${a.slug}/`)}</guid><pubDate>${new Date(`${HOJE}T12:00:00Z`).toUTCString()}</pubDate><description>${esc(a.resumo)}</description></item>`).join('\n')}
</channel></rss>
`);
if (!SITE.endsWith('github.io')) writeFileSync(`${saida}/CNAME`, new URL(SITE).host + '\n');
console.log(`${paginas.length} páginas geradas em docs/ para ${SITE}`);
