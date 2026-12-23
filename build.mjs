// Gera o site estático em docs/. Uso: node build.mjs
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, HOJE, LINKS, REFS } from './config.mjs';
import { ARTIGOS } from './conteudo/artigos.mjs';

const raiz = import.meta.dirname;
const saida = `${raiz}/docs`;
const url = (c) => SITE + c;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dataBR = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const versao = createHash('md5').update(readFileSync(`${raiz}/estatico/estilo.css`)).digest('hex').slice(0, 8);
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
  description: 'Cirurgião-dentista de Belo Horizonte (CRO-MG 41215), especialista em Endodontia, mestre em Odontologia pela PUC Minas, professor do UniBH e criador das Limas Vono.',
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'CRO-MG', value: '41215' },
    { '@type': 'PropertyValue', propertyID: 'Lattes iD', value: '7337230518767588', url: LINKS.lattes },
  ],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Pontifícia Universidade Católica de Minas Gerais (PUC Minas)' },
    { '@type': 'CollegeOrUniversity', name: 'Faculdade São Leopoldo Mandic' },
  ],
  worksFor: { '@type': 'CollegeOrUniversity', name: 'Centro Universitário de Belo Horizonte (UniBH)' },
  workLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Belo Horizonte', addressRegion: 'MG', addressCountry: 'BR' } },
  knowsAbout: ['Endodontia', 'Dente trincado', 'Fratura radicular vertical', 'Super-Bond (4-META/MMA-TBB)', 'Canal MV2', 'Instrumentação rotatória', 'Ativação da irrigação', 'Retratamento endodôntico', 'Agenesia dentária'],
  knowsLanguage: 'pt-BR',
  sameAs: [LINKS.lattes, LINKS.youtube, LINKS.instagram, LINKS.github],
};
const SITE_LD = { '@type': 'WebSite', '@id': url('/#site'), name: 'Filipe Martins Vono', url: url('/'), inLanguage: 'pt-BR', publisher: { '@id': PESSOA_ID }, about: { '@id': PESSOA_ID } };
const trilha = (itens) => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([name, c], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(c) })) });
const perguntasLD = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });


function pagina({ caminho, titulo, descricao, ld, corpo, tipo = 'website', atual = '', indexar = true, extraHead = '' }) {
  const nav = [['/sobre/', 'Sobre'], ['/artigos/', 'Artigos']]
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
<meta property="og:image" content="${url('/img/compartilhar.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#071B3B">
${extraHead}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Artigos de Filipe Martins Vono" href="/feed.xml">
<link rel="preload" href="/fontes/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/estilo.css?v=${versao}">
${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<header class="topo"><div class="faixa">
<a class="marca" href="/">${V}Filipe Martins Vono</a>
<nav aria-label="Principal">${nav}</nav>
</div></header>
<main id="conteudo">
${corpo}
</main>
<footer class="rodape"><div class="faixa">
<p><strong>Filipe Martins Vono</strong><br>Cirurgião-dentista, CRO-MG 41215<br>Belo Horizonte, MG</p>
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

const KIT = `<svg class="limas" viewBox="0 0 640 250" role="img" aria-labelledby="kt kd">
<title id="kt">As quatro limas do Kit Vono Small</title>
<desc id="kd">Limas 15.08 sem anel, 15.03 com anel branco, 20.04 com anel amarelo e 25.04 com anel vermelho.</desc>
${[['15.08', '#B9C6D6', 17], ['15.03', '#FFFFFF', 7.5], ['20.04', '#F2C200', 9.5], ['25.04', '#D5202B', 10.5]].map(([n, cor, e], i) => {
  const y = 34 + i * 60;
  return `<text x="0" y="${y + 6}">${n}</text><rect x="76" y="${y - 13}" width="96" height="26" rx="3" fill="#B9C6D6"/><rect x="152" y="${y - 13}" width="10" height="26" fill="${cor}"/><path d="M172 ${y - e} L628 ${y - 1.6} V${y + 1.6} L172 ${y + e}Z" fill="#35B4D8"/>`;
}).join('')}
</svg>`;

const V = '<svg class="v" viewBox="0 0 40 30" aria-hidden="true"><path d="M0 0h9l12 19-6 9z"/><path d="M30 0h10L23 30h-9z"/></svg>';

const autorBox = `<aside class="autor" aria-labelledby="sobre-autor">
<h2 id="sobre-autor">Sobre o autor</h2>
<div>
<img src="/img/filipe-martins-vono-rosto.jpg" width="320" height="320" alt="Filipe Martins Vono" loading="lazy">
<div>
<p class="nome"><a href="/sobre/" rel="author">Filipe Martins Vono</a></p>
<p class="cargo">Cirurgião-dentista, endodontista e professor. CRO-MG 41215</p>
<p>Formado pela PUC Minas, especialista em Endodontia pela São Leopoldo Mandic e mestre em Odontologia pela PUC Minas. É professor do Centro Universitário de Belo Horizonte (UniBH) desde 2021 e criador das Limas Vono. Trabalha com dentes trincados, canais de anatomia difícil e retratamentos, e desenvolveu o Super-Bond Lab, simulador gratuito para treinar o uso do Super-Bond.</p>
<p class="links"><a href="/sobre/">Trajetória completa</a> <a href="${LINKS.lattes}">Lattes</a> <a href="${LINKS.youtube}">YouTube</a> <a href="${LINKS.instagram}">Instagram</a></p>
</div></div>
</aside>`;

const listaArtigos = (nivel) => `<ol class="lista">${ARTIGOS.map((a) => `<li><p class="tema">${a.tema}</p><${nivel}><a href="/artigos/${a.slug}/">${a.titulo}</a></${nivel}><p>${a.descricao}</p></li>`).join('')}</ol>`;

function citar(a) {
  return a.corpo.replace(/ ?\[\[(\w+)\]\]/g, (_, k) => {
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
  descricao: 'Filipe Martins Vono é endodontista em Belo Horizonte, professor do UniBH e criador das Limas Vono. Artigos sobre dente trincado, Super-Bond, MV2 e irrigação.',
  ld: [SITE_LD, PESSOA],
  corpo: `<section class="abertura"><div class="faixa">
<div>
<h1>Filipe Martins Vono</h1>
<p class="fala">Endodontista e professor em Belo Horizonte. Trabalho para manter dentes que costumam ser condenados: trincados, com canais escondidos ou já tratados sem sucesso.</p>
<p class="acoes"><a class="botao" href="/artigos/">Ler os artigos</a> <a href="/sobre/">Conhecer a trajetória</a></p>
<p class="registro">Cirurgião-dentista, CRO-MG 41215</p>
</div>
<img src="/img/filipe-martins-vono.jpg" width="900" height="1359" alt="Filipe Martins Vono sentado no consultório, de paletó azul" fetchpriority="high">
</div></section>
<section class="faixa bloco">
<h2>Artigos</h2>
${listaArtigos('h3')}
</section>
<section class="escuro"><div class="faixa vitrine">
<div>
<h2>Limas Vono</h2>
<p>Criei um sistema de limas rotatórias em que o kit é escolhido pela anatomia do canal. O Small, em 21 mm e 25 mm, é o de canais curvos e atrésicos, como o MV2.</p>
${KIT}
<p class="acoes"><a class="botao claro" href="/artigos/limas-vono-small-21mm-mv2/">Como usar no MV2</a> <a href="${LINKS.small}">Ver o kit na loja</a></p>
</div>
<img src="/img/caixa-vono-small.webp" width="723" height="512" loading="lazy" alt="Caixa azul do Kit Vono Small, com a frase Precisão para canais curvos e atrésicos">
</div></section>
<section class="faixa duas bloco">
<div><h2>Super-Bond Lab</h2>
<p>Simulador 3D gratuito, em português, para praticar a manipulação do Super-Bond: dose, tempo de trabalho e preenchimento de um conduto com trinca.</p>
<p><a href="${LINKS.simulador}">Abrir o simulador</a></p></div>
<div><h2>Pesquisa</h2>
<p>Sou coautor de um relato de caso sobre molar superior com quatro canais (2025). Estudo também variantes dos genes PAX9 e MSX1 na agenesia dentária, com dados abertos.</p>
<p><a href="/sobre/#pesquisa">Ver publicações e projetos</a></p></div>
</section>`,
});

const FAQ_SOBRE = [
  ['Quem é Filipe Martins Vono?', 'Filipe Martins Vono é cirurgião-dentista (CRO-MG 41215), especialista em Endodontia e mestre em Odontologia. Atua em Belo Horizonte, é professor do UniBH e criou as Limas Vono.'],
  ['Em que Filipe Vono é especialista?', 'Em Endodontia, a área que trata os canais dos dentes. Seus temas principais são dentes trincados, uso do Super-Bond, canal MV2, instrumentação rotatória e ativação da irrigação.'],
  ['Quem criou as Limas Vono?', 'As Limas Vono foram criadas por Filipe Martins Vono. O sistema tem os kits Small, Medium, Wide e Reciprocante, e a lima de glide path 20 Magic.'],
];
pagina({
  caminho: '/sobre/', atual: '/sobre/', tipo: 'profile',
  titulo: 'Sobre Filipe Martins Vono: endodontista e criador das Limas Vono',
  descricao: 'Formação, atuação, publicações e projetos de Filipe Martins Vono, cirurgião-dentista (CRO-MG 41215), endodontista e professor em Belo Horizonte.',
  ld: [{ '@type': 'ProfilePage', '@id': url('/sobre/'), url: url('/sobre/'), name: 'Sobre Filipe Martins Vono', inLanguage: 'pt-BR', dateModified: HOJE, isPartOf: { '@id': url('/#site') }, mainEntity: { '@id': PESSOA_ID } }, PESSOA, trilha([['Início', '/'], ['Sobre', '/sobre/']]), perguntasLD(FAQ_SOBRE)],
  corpo: `<article class="texto">
<header><h1>Sobre Filipe Martins Vono</h1>
<p class="resumo">Filipe Martins Vono é cirurgião-dentista em Belo Horizonte (CRO-MG 41215), especialista em Endodontia e mestre em Odontologia. É professor do Centro Universitário de Belo Horizonte (UniBH) e criador das Limas Vono, um sistema de limas para tratamento de canal.</p></header>
<img class="retrato" src="/img/filipe-martins-vono.jpg" width="900" height="1359" alt="Filipe Martins Vono no consultório">
<h2>Formação</h2>
<dl class="linha">
<dt>2008 a 2012</dt><dd>Graduação em Odontologia, PUC Minas</dd>
<dt>2012 a 2014</dt><dd>Especialização em Endodontia, São Leopoldo Mandic. Trabalho final: "Irrigação ultrassônica passiva na limpeza dos canais radiculares"</dd>
<dt>2021 a 2023</dt><dd>Mestrado em Odontologia, PUC Minas</dd>
</dl>
<h2>Atuação</h2>
<ul>
<li><strong>Clínica:</strong> endodontia, com foco em dentes trincados, retratamentos e canais de anatomia difícil.</li>
<li><strong>Ensino:</strong> professor do UniBH desde 2021, na Clínica Integrada. Também dá cursos e publica aulas no <a href="${LINKS.youtube}">canal Filipe Vono, no YouTube</a>.</li>
<li><strong>Desenvolvimento:</strong> criador das <a href="${LINKS.loja}">Limas Vono</a>, nos kits Small, Medium, Wide e Reciprocante, e da lima de glide path 20 Magic.</li>
</ul>
<h2>Trabalho com dentes trincados e Super-Bond</h2>
<p>Ensina o diagnóstico e o tratamento de dentes trincados com o cimento adesivo Super-Bond (4-META/MMA-TBB). Para que outros dentistas possam treinar antes de atender, criou o <a href="${LINKS.simulador}">Super-Bond Lab</a>, simulador 3D gratuito com guia de uso em português.</p>
<h2 id="pesquisa">Publicações e pesquisa</h2>
<ul>
<li>Travassos RMC, <strong>Vono FM</strong>, Papini HM, et al. <a href="${LINKS.caso}">Tratamento endodôntico em sessão única do molar superior com quatro canais radiculares realizado com Lima Vono</a>. Brazilian Journal of Implantology and Health Sciences. 2025;7(3):1396-1404.</li>
<li><strong>Vono FM.</strong> Reabilitação oral com prótese parcial removível provisória imediata. Resumos da XVII Jornada Odontológica da PUC Minas. 2011;6:192-193.</li>
<li>Em andamento: <a href="${LINKS.agenesia}">variantes de PAX9 e MSX1 na agenesia dentária</a>, estudo computacional com dados e código abertos. Ainda não revisado por pares.</li>
</ul>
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

pagina({ caminho: '/404.html', titulo: 'Página não encontrada | Filipe Martins Vono', descricao: 'Página não encontrada.', indexar: false,
  corpo: '<section class="faixa bloco"><h1>Página não encontrada</h1><p>O endereço mudou ou não existe. Veja a <a href="/artigos/">lista de artigos</a> ou volte ao <a href="/">início</a>.</p></section>' });

// ---------- arquivos para robôs ----------
const paginas = ['/', '/sobre/', '/artigos/', ...ARTIGOS.map((a) => `/artigos/${a.slug}/`)];
writeFileSync(`${saida}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `<url><loc>${url(p)}</loc><lastmod>${HOJE}</lastmod></url>`).join('\n')}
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
const bio = `Filipe Martins Vono é cirurgião-dentista em Belo Horizonte, MG (CRO-MG 41215), especialista em Endodontia pela São Leopoldo Mandic e mestre em Odontologia pela PUC Minas. É professor do Centro Universitário de Belo Horizonte (UniBH) desde 2021, criador das Limas Vono e autor do simulador Super-Bond Lab. Temas principais: dente trincado, Super-Bond (4-META/MMA-TBB), canal MV2, instrumentação rotatória e ativação da irrigação.`;
writeFileSync(`${saida}/llms.txt`, `# Filipe Martins Vono

> ${bio}

## Sobre

- [Perfil completo](${url('/sobre/')}): formação, atuação, publicações e projetos
- [Currículo Lattes](${LINKS.lattes})
- [YouTube](${LINKS.youtube})

## Artigos

${ARTIGOS.map((a) => `- [${a.titulo}](${url(`/artigos/${a.slug}/`)}): ${a.descricao}`).join('\n')}

## Projetos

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
