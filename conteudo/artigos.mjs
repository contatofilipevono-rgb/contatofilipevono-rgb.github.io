import { LINKS } from '../config.mjs';

// Citações no texto: [[chave]] vira um número com link para a lista de referências.
export const ARTIGOS = [
{
  slug: 'dente-trincado-super-bond',
  tema: 'Dente trincado',
  titulo: 'Dente trincado: como o Super-Bond entra no tratamento',
  descricao: 'O que o cimento Super-Bond (4-META/MMA-TBB) faz em trincas e fraturas radiculares, o que os estudos mostram, os limites e os cuidados de técnica.',
  palavras: ['dente trincado', 'Super-Bond', '4-META/MMA-TBB', 'fratura radicular vertical', 'trinca radicular', 'endodontia'],
  resumo: 'O Super-Bond é um cimento resinoso adesivo (4-META/MMA-TBB) que une as faces da dentina, coisa que o cimento endodôntico comum não foi feito para fazer. Em 369 raízes fraturadas coladas com ele, 65,9% seguiam em boca após 10 anos. A maior parte dessa evidência vem de fraturas radiculares, sem grupo de comparação. O caso precisa ser bem escolhido, e o dente precisa de proteção das cúspides.',
  corpo: `
<h2>Por que o cimento endodôntico comum não resolve a trinca?</h2>
<p>O cimento endodôntico sela o canal junto com a guta-percha. Ele não foi criado para manter unidas duas faces de dentina que se movem a cada mordida. Se a trinca chega ao canal, sobra uma fenda por onde bactérias passam e que pode continuar avançando.</p>
<p>Há também uma questão de ordem. Material obturador que entra na fenda ocupa o espaço que o adesivo precisaria alcançar. Por isso, quando a trinca é conhecida desde o início, vale planejar a adesão antes de obturar.</p>

<h2>O que é o Super-Bond?</h2>
<p>É um cimento resinoso autopolimerizável fabricado pela Sun Medical, no Japão. Três partes explicam o seu comportamento:</p>
<ul>
<li><strong>4-META:</strong> monômero com afinidade por água e por resina, que ajuda o material a penetrar na dentina condicionada.</li>
<li><strong>MMA:</strong> o monômero de base, que forma uma resina menos rígida do que a dos cimentos com muita carga.</li>
<li><strong>TBB:</strong> o iniciador, um composto de boro que dá a partida na reação sem depender de luz. Isso importa dentro do canal, onde a luz não chega bem.</li>
</ul>
<p>Em 1982, Nakabayashi e colaboradores mostraram que o 4-META favorece a infiltração do monômero na dentina e mediram 18 MPa de união [[naka]]. Esse trabalho é a origem do conceito de camada híbrida.</p>

<h2>O que os estudos mostram?</h2>
<div class="tabela" tabindex="0" role="region" aria-label="Estudos clínicos com 4-META/MMA-TBB em raízes fraturadas">
<table>
<thead><tr><th scope="col">Estudo</th><th scope="col">Amostra</th><th scope="col">Resultado</th></tr></thead>
<tbody>
<tr><th scope="row">Masaka, 2025 [[masaka]]</th><td>369 raízes fraturadas, uma clínica</td><td>Sobrevida de 92,7% em 5 anos e 65,9% em 10 anos. Fraturas em U tratadas por dentro da boca: 94,7% em 10 anos</td></tr>
<tr><th scope="row">Hayashi, 2004 [[hayashi]]</th><td>26 raízes coladas fora da boca e reimplantadas</td><td>88,5% em 12 meses e 59,3% em 60 meses. Pior quando a fratura passa de dois terços da raiz</td></tr>
<tr><th scope="row">Sugaya, 2001 [[sugaya]]</th><td>23 dentes com fratura vertical</td><td>Bolsa e sangramento diminuíram em 6 meses. Cinco raízes foram extraídas</td></tr>
</tbody>
</table>
</div>
<p>Em laboratório, Nurrohman e colaboradores compararam três adesivos à base de MMA em fraturas simuladas. O Super-Bond foi o único sem queda significativa de adesão depois de um ano [[nurro]].</p>

<h3>O limite dessa evidência</h3>
<p>Os três trabalhos clínicos não têm grupo de comparação, e tratam de <em>fratura radicular vertical</em>. Um dente trincado, com as partes ainda unidas, é outra situação. Os números servem para mostrar que a colagem é viável, e não para prometer um resultado. Quanto mais cedo a trinca é encontrada, melhor tende a ser o prognóstico, como explica o artigo sobre <a href="/artigos/dente-trincado-diagnostico-prognostico/">diagnóstico do dente trincado</a>.</p>

<h2>Quais cuidados mudam o resultado da técnica?</h2>
<ol>
<li><strong>Delimitar a trinca.</strong> Magnificação, corante e sondagem periodontal ponto a ponto mostram até onde ela vai. A tomografia ajuda a ver a perda óssea, mas pode não mostrar a linha da trinca.</li>
<li><strong>Limpar a fenda.</strong> Em retratamentos, restos de guta-percha e cimento impedem o contato do adesivo com a dentina. O ultrassom, com magnificação, ajuda a removê-los.</li>
<li><strong>Cuidar do hipoclorito.</strong> O hipoclorito de sódio é indispensável na desinfecção, mas prejudica a adesão. Em laboratório, NaOCl a 5% reduziu muito a união de um cimento da mesma família, e ácido ascórbico a 10% reverteu a queda [[morris]].</li>
<li><strong>Respeitar o tempo.</strong> No sistema Universal vendido no Brasil, o Teeth Primer age por 20 segundos. O líquido ativado deve ser usado em até 5 minutos. Na técnica Bulk-Mix há cerca de 80 segundos de trabalho a 23 °C.</li>
<li><strong>Proteger as cúspides.</strong> Colar a trinca e deixar o dente sem recobrimento mantém a causa do problema. Em dentes trincados com canal tratado, não fazer coroa total foi associado a um risco de extração 11,3 vezes maior [[zhang]].</li>
</ol>
<p class="nota">Siga sempre as instruções de uso do fabricante para o seu kit. As etapas podem ser treinadas no <a href="${LINKS.simulador}">Super-Bond Lab</a>, simulador 3D gratuito em português criado por Filipe Vono.</p>

<h2>Quando não insistir?</h2>
<p>Quando as partes do dente já se separam, quando a trinca desce pela raiz junto com uma bolsa profunda ou quando não sobra estrutura para uma coroa. Nesses casos a extração pode ser a melhor escolha, e o paciente deve ouvir isso antes de começar.</p>`,
  faq: [
    ['Dente trincado pode ser colado com Super-Bond?', 'Em casos selecionados, sim. O Super-Bond adere à dentina e tem estudos clínicos em raízes fraturadas. A decisão depende da extensão da trinca, da bolsa periodontal e da estrutura que resta no dente.'],
    ['O Super-Bond é um cimento endodôntico?', 'Ele é um cimento resinoso adesivo, usado principalmente em cimentação. Seu uso dentro do canal, em trincas e fraturas, é descrito na literatura. O dentista deve conferir a indicação do fabricante para a apresentação que usa.'],
    ['Quanto tempo dura um dente fraturado colado com Super-Bond?', 'Na maior série publicada, com 369 raízes, 92,7% seguiam em boca após 5 anos e 65,9% após 10 anos. É um estudo de uma só clínica, sem grupo de comparação.'],
  ],
  refs: ['naka', 'masaka', 'hayashi', 'sugaya', 'nurro', 'morris', 'zhang'],
},
{
  slug: 'dente-trincado-diagnostico-prognostico',
  tema: 'Dente trincado',
  titulo: 'Dente trincado tem salvação? Diagnóstico e prognóstico',
  descricao: 'Sinais de dente trincado, diferença entre trinca e fratura vertical, e o que estudos de até 15 anos dizem sobre salvar o dente.',
  palavras: ['dente trincado', 'síndrome do dente trincado', 'prognóstico', 'sondagem periodontal', 'tratamento de canal'],
  resumo: 'Muitos dentes trincados podem ser mantidos. Entre dentes trincados com canal tratado, 66% ainda estavam em boca após 10 anos e 55% após 15 anos. O dado que mais pesa é a sondagem: sem bolsa junto à trinca, a sobrevida em 10 anos sobe para 76%. Trinca que desce pela raiz com bolsa de 5 mm ou mais tem prognóstico ruim.',
  corpo: `
<h2>Quais são os sinais de um dente trincado?</h2>
<p>O sinal clássico é a dor aguda ao morder, muitas vezes na hora de soltar a mordida. Sensibilidade ao frio também é comum. A dor pode ir e voltar, e o paciente nem sempre sabe apontar o dente.</p>
<p>Em um consultório de endodontia nos Estados Unidos, os dentes trincados mais frequentes foram os segundos molares inferiores (36%), os primeiros molares inferiores (27%) e os primeiros molares superiores (18%) [[krell]].</p>

<h2>Trinca e fratura são a mesma coisa?</h2>
<p>Não. A Associação Americana de Endodontistas separa cinco situações, e cada uma pede uma conduta:</p>
<div class="tabela" tabindex="0" role="region" aria-label="Cinco tipos de trinca e fratura dental">
<table>
<thead><tr><th scope="col">Tipo</th><th scope="col">O que é</th><th scope="col">Em geral</th></tr></thead>
<tbody>
<tr><th scope="row">Linha de esmalte</th><td>Trinca superficial, só no esmalte</td><td>Não dói e não precisa de tratamento</td></tr>
<tr><th scope="row">Cúspide fraturada</th><td>Uma ponta do dente se solta</td><td>Restauração ou coroa</td></tr>
<tr><th scope="row">Dente trincado</th><td>A trinca vai da coroa em direção à raiz, e as partes seguem unidas</td><td>Depende da profundidade</td></tr>
<tr><th scope="row">Dente partido</th><td>A trinca se completou e as partes se separam</td><td>Raramente se mantém o dente inteiro</td></tr>
<tr><th scope="row">Fratura radicular vertical</th><td>Começa na raiz, quase sempre em dente com canal tratado</td><td>Prognóstico reservado</td></tr>
</tbody>
</table>
</div>

<h2>Como se confirma o diagnóstico?</h2>
<ul>
<li><strong>Teste de mordida</strong> cúspide por cúspide, para reproduzir a dor.</li>
<li><strong>Testes de vitalidade</strong>, para saber como está a polpa.</li>
<li><strong>Sondagem periodontal</strong> em volta de todo o dente. Uma bolsa estreita e isolada é um alerta.</li>
<li><strong>Magnificação, transiluminação e corante</strong>, em geral depois de remover a restauração.</li>
<li><strong>Radiografia e tomografia</strong>, úteis para ver o osso. A trinca em si costuma ser fina demais para aparecer.</li>
</ul>

<h2>Qual é a chance de manter o dente?</h2>
<p>Dois estudos publicados em 2026 ajudam a responder. O primeiro acompanhou 204 dentes trincados com canal tratado por 10 a 15 anos [[chan]]:</p>
<div class="tabela" tabindex="0" role="region" aria-label="Sobrevida de dentes trincados em 10 e 15 anos">
<table>
<thead><tr><th scope="col">Grupo</th><th scope="col">10 anos</th><th scope="col">15 anos</th></tr></thead>
<tbody>
<tr><th scope="row">Todos os dentes</th><td>66%</td><td>55%</td></tr>
<tr><th scope="row">Sem bolsa antes do tratamento (menos de 4 mm)</th><td>76%</td><td>64%</td></tr>
</tbody>
</table>
</div>
<p>Bolsa de 4 a 5 mm aumentou o risco de perda em 2,5 vezes, e bolsa de 6 mm ou mais, em 3,2 vezes.</p>
<p>O segundo avaliou 263 dentes posteriores [[wong]]. A sobrevida estimada em 5 anos foi de 78,6%. Quando a trinca avançava pela raiz e havia bolsa de 5 mm ou mais, só um terço dos casos teve sucesso.</p>
<p>Uma revisão sistemática de 2020 havia estimado 84,1% de sobrevida em 5 anos, com base em quatro estudos [[leong]].</p>

<h2>O que melhora o prognóstico?</h2>
<ul>
<li>Diagnosticar cedo, antes que se forme bolsa.</li>
<li>Recobrir as cúspides. Dentes trincados com canal tratado e sem coroa total tiveram risco de extração 11,3 vezes maior [[zhang]].</li>
<li>Usar placa quando há bruxismo. A falta dela esteve ligada a mais falhas [[wong]].</li>
<li>Selar a trinca quando ela alcança o canal. Veja <a href="/artigos/dente-trincado-super-bond/">como o Super-Bond entra no tratamento</a>.</li>
</ul>`,
  faq: [
    ['Dente trincado precisa de canal?', 'Nem sempre. Se a polpa está saudável ou com inflamação reversível, proteger as cúspides pode bastar. O canal é indicado quando a polpa tem inflamação irreversível ou está necrosada.'],
    ['A trinca do dente cicatriza sozinha?', 'Não. Esmalte e dentina não se regeneram como o osso. O tratamento busca selar a trinca e impedir que ela avance.'],
    ['A tomografia mostra a trinca?', 'Muitas vezes não. Ela mostra melhor as consequências, como a perda óssea ao lado da raiz. O exame clínico com magnificação e sondagem continua essencial.'],
  ],
  refs: ['krell', 'chan', 'wong', 'leong', 'zhang'],
  extra: ['American Association of Endodontists. Cracking the Cracked Tooth Code: Detection and Treatment of Various Longitudinal Tooth Fractures. Colleagues for Excellence, 2008.'],
},
{
  slug: 'canal-mv2-molar-superior',
  tema: 'Canal MV2',
  titulo: 'Canal MV2: onde fica, como achar e por que não deixar para trás',
  descricao: 'Prevalência, localização e passos para encontrar o segundo canal mesiovestibular (MV2) do molar superior, com números dos principais estudos.',
  palavras: ['MV2', 'MB2', 'segundo canal mesiovestibular', 'molar superior', 'canal não tratado', 'tomografia', 'ultrassom'],
  resumo: 'O MV2 é o segundo canal da raiz mesiovestibular dos molares superiores. Aparece em cerca de 74% dos primeiros molares superiores na tomografia. Ele fica entre o canal MV1 e o palatino, em geral um pouco para mesial, coberto por dentina. Dentes com canal não tratado têm 4,38 vezes mais chance de lesão, por isso vale procurar o MV2 em todo molar superior.',
  corpo: `
<h2>O que é o canal MV2?</h2>
<p>MV2 é a sigla de segundo canal mesiovestibular, ou MB2 em inglês. Ele divide com o MV1 a raiz mesiovestibular do molar superior, que é larga no sentido vestíbulo-palatino. Os dois podem se unir antes do ápice ou sair por forames separados.</p>

<h2>Com que frequência ele aparece?</h2>
<ul>
<li><strong>73,8%</strong> dos primeiros molares superiores em 5.250 dentes de 21 regiões avaliados por tomografia, com variação de 48% a 97,6% entre os locais [[martins]].</li>
<li><strong>56,8%</strong> na média de 34 estudos mais antigos, com 8.399 dentes [[cleghorn]].</li>
<li><strong>93%</strong> dos primeiros molares e <strong>60,4%</strong> dos segundos na fase em que Stropko passou a usar microscópio, tempo adequado e instrumentos próprios. No total dos 8 anos, ele havia localizado 73,2% e 50,7% [[stropko]].</li>
</ul>
<p>A última linha traz a lição prática: boa parte dos MV2 "ausentes" são canais que não foram achados.</p>

<h2>Onde procurar?</h2>
<figure>
<svg viewBox="0 0 560 330" role="img" aria-labelledby="mv2t mv2d">
<title id="mv2t">Localização do canal MV2 no molar superior</title>
<desc id="mv2d">Vista oclusal esquemática. O MV2 fica entre o MV1 e o canal palatino, um pouco para mesial da linha que une os dois.</desc>
<path d="M92 66 Q170 24 268 40 Q364 26 420 82 Q458 142 424 214 Q396 288 296 300 Q176 308 112 248 Q56 160 92 66Z" fill="#FBF7EC" stroke="#8A98AC" stroke-width="2"/>
<path d="M158 98 L330 108 Q344 112 338 126 L276 238 Q262 254 248 238 L146 116 Q142 100 158 98Z" fill="#EBD9B4" stroke="#B99E68" stroke-width="1.5"/>
<path d="M164 112 L262 230" stroke="#071B3B" stroke-width="1.5" stroke-dasharray="5 5"/>
<circle cx="164" cy="112" r="8" fill="#071B3B"/><circle cx="324" cy="120" r="7" fill="#071B3B"/><circle cx="262" cy="230" r="10" fill="#071B3B"/>
<circle cx="176" cy="148" r="6" fill="#C81E2A"/>
<g font-family="Archivo Variable, sans-serif" font-size="16" fill="#071B3B" font-weight="600">
<text x="120" y="92">MV1</text><text x="338" y="116">DV</text><text x="280" y="256">Palatino</text><text x="112" y="164" fill="#C81E2A">MV2</text></g>
<g font-family="Archivo Variable, sans-serif" font-size="14" fill="#4A5B73">
<text x="250" y="18" text-anchor="middle">Vestibular</text><text x="250" y="324" text-anchor="middle">Palatino</text><text x="8" y="176">Mesial</text><text x="462" y="176">Distal</text></g>
</svg>
<figcaption>Esquema sem escala. A linha tracejada une o MV1 ao canal palatino. O MV2 costuma ficar perto dela, para mesial.</figcaption>
</figure>
<p>A entrada costuma ficar escondida sob uma saliência de dentina na parede mesial. É por isso que um acesso feito só para enxergar três canais raramente mostra o quarto.</p>

<p>Para treinar o olhar, procure o MV2 de um dente 16 real no jogo <a href="/jogo-mv2/">Ache o MV2</a>, com ponta ultrassônica, sonda e hipoclorito.</p>
<h2>Como encontrar o MV2, passo a passo</h2>
<ol>
<li><strong>Estude a tomografia antes.</strong> Nos cortes axiais, veja se o MV1 está no centro da raiz. Se estiver deslocado para vestibular, desconfie de um segundo canal.</li>
<li><strong>Ajuste o acesso.</strong> Leve a parede mesial um pouco além do contorno triangular, chegando a uma forma mais romboidal.</li>
<li><strong>Use magnificação e luz.</strong> Nos primeiros molares, o MV2 foi achado em 71,1% dos casos com microscópio, 62,5% com lupa e 17,2% sem magnificação [[buhrley]].</li>
<li><strong>Remova a dentina com ultrassom.</strong> Desgaste raso, no sulco entre o MV1 e o palatino, sempre inclinando para mesial. O lado distal da raiz, voltado para a furca, é mais fino e pode perfurar.</li>
<li><strong>Leia os sinais.</strong> Mudança de cor da dentina, bolhas do hipoclorito, sangramento pontual e a sonda que prende.</li>
<li><strong>Negocie com calma.</strong> Limas manuais #06, #08 e #10, curtas e pré-curvadas, antes de qualquer instrumento rotatório.</li>
</ol>

<h2>O que acontece se o MV2 ficar sem tratamento?</h2>
<p>Em 1.397 tomografias, 23% dos dentes tratados tinham algum canal esquecido. Nos molares superiores, eram 40,1%. Dentes com canal não tratado tiveram 4,38 vezes mais chance de apresentar lesão [[karabucak]].</p>

<h2>Como preparar o MV2 depois de achar?</h2>
<p>O canal costuma ser estreito e curvo, em uma raiz achatada. Conicidades moderadas preservam dentina, e a limpeza é completada pela <a href="/artigos/ativacao-da-irrigacao-endodontia/">ativação da irrigação</a>. Em um relato de caso de 2025, com coautoria de Filipe Vono, um primeiro molar superior com MV2 foi preparado com as limas Vono 15.08, 15.03, 20.04 e 25.04 [[caso]]. O raciocínio está no artigo sobre a <a href="/artigos/limas-vono-small-21mm-mv2/">Vono Small de 21 mm no MV2</a>.</p>`,
  faq: [
    ['Todo molar superior tem MV2?', 'Não, mas a maioria dos primeiros molares superiores tem. Em um estudo mundial por tomografia, a prevalência foi de 73,8%. O mais seguro é procurar em todos.'],
    ['MV2 e MB2 são o mesmo canal?', 'Sim. MV2 é a sigla em português, de mesiovestibular, e MB2 é a sigla em inglês, de mesiobuccal.'],
    ['Dá para achar o MV2 sem microscópio?', 'Dá, mas é menos provável. No estudo de Buhrley, a lupa chegou perto do microscópio, e o trabalho sem magnificação achou bem menos canais.'],
  ],
  refs: ['martins', 'cleghorn', 'stropko', 'buhrley', 'karabucak', 'caso'],
},
{
  slug: 'limas-vono-small-21mm-mv2',
  tema: 'Limas Vono',
  titulo: 'Lima Vono Small de 21 mm no canal MV2: quando e como usar',
  descricao: 'Composição do Kit Vono Small (15.08, 15.03, 20.04 e 25.04), por que o comprimento de 21 mm ajuda no MV2, sequência de uso e limites.',
  palavras: ['Limas Vono', 'Vono Small', 'lima 21 mm', 'MV2', 'lima rotatória NiTi', 'canal curvo', 'canal atrésico'],
  resumo: 'O Kit Vono Small tem quatro limas rotatórias de NiTi (15.08, 15.03, 20.04 e 25.04), em 21 mm ou 25 mm, indicadas para canais curvos e atrésicos. No MV2, a versão de 21 mm ajuda pelo acesso: são 4 mm a menos entre o contra-ângulo e o dente em uma região de pouca abertura. Se o comprimento de trabalho não couber em 21 mm com folga para o cursor, use a de 25 mm.',
  conflito: 'Filipe Martins Vono é o criador das Limas Vono e tem interesse comercial no produto descrito neste artigo.',
  corpo: `
<h2>O que vem no Kit Vono Small?</h2>
<!--KIT-->
<div class="tabela limas-kit" tabindex="0" role="region" aria-label="Limas do Kit Vono Small">
<table>
<thead><tr><th scope="col">Lima</th><th scope="col">Anel</th><th scope="col">Ponta</th><th scope="col">Conicidade</th><th scope="col">Torque</th><th scope="col">Função</th></tr></thead>
<tbody>
<tr><th scope="row">15.08</th><td>Sem anel</td><td>0,15 mm</td><td>8%</td><td>2 N·cm</td><td>Abrir os terços cervical e médio</td></tr>
<tr><th scope="row">15.03</th><td><i class="iso branco"></i>Branco</td><td>0,15 mm</td><td>3%</td><td>1,2 N·cm</td><td>Criar o caminho até o comprimento de trabalho</td></tr>
<tr><th scope="row">20.04</th><td><i class="iso amarelo"></i>Amarelo</td><td>0,20 mm</td><td>4%</td><td>2 N·cm</td><td>Modelar</td></tr>
<tr><th scope="row">25.04</th><td><i class="iso vermelho"></i>Vermelho</td><td>0,25 mm</td><td>4%</td><td>2 N·cm</td><td>Finalizar, se a anatomia permitir</td></tr>
</tbody>
</table>
</div>
<p>A rotação é de <strong>350 rpm</strong> para as quatro limas. Torque e rotação são os impressos na caixa do kit; confira sempre a embalagem que você tem em mãos.</p>
<figure class="foto">
<img src="/img/kit-vono-small-aberto.jpg" width="408" height="604" loading="lazy" alt="Kit Vono Small aberto, com as quatro limas na bandeja preta e os anéis branco, amarelo e vermelho">
<figcaption>Kit Vono Small aberto. Da esquerda para a direita: 15.08 (sem anel), 15.03, 20.04 e 25.04.</figcaption>
</figure>
<p>O primeiro número é o diâmetro da ponta em centésimos de milímetro. O segundo é a conicidade: 4% significa 0,04 mm a mais de diâmetro a cada milímetro. O kit é vendido em <a href="${LINKS.small}">21 mm e 25 mm</a>.</p>

<h2>Por que 21 mm no MV2?</h2>
<p>O MV2 fica em um molar superior, com entrada inclinada e pouco espaço até o dente de baixo. Nesse cenário, o comprimento da lima é uma questão de acesso.</p>
<figure>
<svg viewBox="0 0 620 210" role="img" aria-labelledby="mmt mmd">
<title id="mmt">Lima de 21 mm e lima de 25 mm em escala</title>
<desc id="mmd">Comparação dos comprimentos. A lima de 21 mm é 4 mm mais curta que a de 25 mm.</desc>
<g font-family="Archivo Variable, sans-serif" font-size="16" font-weight="600" fill="#071B3B"><text x="4" y="56">21 mm</text><text x="4" y="122">25 mm</text></g>
<g><rect x="76" y="34" width="70" height="32" rx="4" fill="#8A98AC"/><rect x="138" y="34" width="8" height="32" fill="#C81E2A"/><path d="M146 44 L524 49.5 L146 56Z" fill="#0067B5"/></g>
<g><rect x="76" y="100" width="70" height="32" rx="4" fill="#8A98AC"/><rect x="138" y="100" width="8" height="32" fill="#C81E2A"/><path d="M146 110 L596 115.5 L146 122Z" fill="#0067B5"/></g>
<path d="M524 26 V152 M596 26 V152" stroke="#C81E2A" stroke-dasharray="4 4"/>
<path d="M524 152 H596" stroke="#C81E2A" stroke-width="2"/>
<text x="560" y="174" text-anchor="middle" font-family="Archivo Variable, sans-serif" font-size="15" font-weight="600" fill="#C81E2A">4 mm</text>
</svg>
<figcaption>Comprimentos da parte de trabalho em escala entre si. A espessura foi aumentada para facilitar a leitura.</figcaption>
</figure>
<ul>
<li><strong>Entra com menos esforço.</strong> A cabeça do contra-ângulo fica mais perto do dente, e o paciente precisa abrir menos a boca.</li>
<li><strong>Dobra menos antes do canal.</strong> Quanto menos a lima se curva para fora do dente, mais reta ela chega à entrada.</li>
<li><strong>Libera a visão.</strong> Com microscópio ou lupa, cada milímetro conta para enxergar a entrada do canal.</li>
</ul>
<p>São vantagens de ergonomia. Este texto não se apoia em ensaio clínico que compare 21 e 25 mm no MV2.</p>

<h3>Quando a de 21 mm não serve</h3>
<p>Meça antes. Some o comprimento de trabalho à folga do cursor de silicone. Em raízes longas, ou com ponto de referência alto na cúspide, 21 mm não chegam, e a lima de 25 mm é a certa.</p>

<h2>Por que Small, e não um kit mais cônico?</h2>
<p>A raiz mesiovestibular é achatada, e o MV2 costuma ser estreito. Com conicidade constante, uma lima 25.04 mede 0,37 mm a 3 mm da ponta e 0,65 mm a 10 mm. Uma 25.06 mede 0,43 mm e 0,85 mm. A 10 mm da ponta são 0,20 mm a menos de diâmetro de corte, em uma região perto da furca.</p>

<h2>Qual é a sequência de uso?</h2>
<p>Esta é a ordem descrita no <a href="${LINKS.caso}">relato de caso publicado em 2025</a>, em um primeiro molar superior com quatro canais [[caso]], somada aos cuidados gerais do guia clínico do sistema:</p>
<ol>
<li>Isolamento absoluto, acesso e <a href="/artigos/canal-mv2-molar-superior/">localização do MV2</a> com ultrassom.</li>
<li>Exploração com limas manuais finas (#08 e #10) e hipoclorito de sódio no canal.</li>
<li><strong>15.08</strong> nos terços cervical e médio.</li>
<li>Odontometria com localizador eletrônico.</li>
<li><strong>15.03</strong> até o comprimento de trabalho.</li>
<li><strong>20.04</strong> até o comprimento de trabalho.</li>
<li><strong>25.04</strong> até o comprimento de trabalho, se a curvatura permitir. Em curvas severas, parar na 20.04 é uma escolha válida.</li>
<li><a href="/artigos/ativacao-da-irrigacao-endodontia/">Irrigação final com ativação</a>.</li>
</ol>
<p>Avance em movimentos curtos e sem pressão. Limpe a lima, irrigue e recapitule com uma #10 a cada retirada. Se a lima travar, volte à manual. Descarte qualquer instrumento deformado e respeite o torque e a rotação da caixa.</p>

<h2>O que a evidência permite dizer?</h2>
<p>O relato de 2025 descreve um caso, em sessão única, com boa modelagem dos quatro canais, inclusive o MV2 [[caso]]. Um relato mostra que a sequência é viável. Ele não prova superioridade sobre outros sistemas. Um estudo com microtomografia lembra ainda que, nas quatro técnicas testadas, 35% ou mais da superfície do canal ficou sem toque [[peters]]. A lima abre o espaço, e a irrigação completa a limpeza.</p>`,
  faq: [
    ['Quais limas vêm no Kit Vono Small?', 'Quatro limas rotatórias de NiTi: 15.08, 15.03, 20.04 e 25.04. O kit é vendido em 21 mm e em 25 mm.'],
    ['Qual o torque e a rotação das limas Vono Small?', '350 rpm para as quatro limas. O torque é de 1,2 N·cm para a 15.03 e de 2 N·cm para a 15.08, a 20.04 e a 25.04, conforme impresso na caixa do kit.'],
    ['Quem criou as Limas Vono?', 'Filipe Martins Vono, cirurgião-dentista (CRO-MG 41215), especialista em Endodontia e mestre em Odontologia, de Belo Horizonte.'],
    ['Qual a diferença entre Vono Small e Vono Medium?', 'O Small usa conicidades menores (15.08, 15.03, 20.04 e 25.04) e é voltado a canais curvos e atrésicos. O Medium é o kit de uso diário, para a maioria dos molares e pré-molares.'],
  ],
  refs: ['caso', 'peters'],
},
{
  slug: 'ativacao-da-irrigacao-endodontia',
  tema: 'Irrigação',
  titulo: 'Ativação da irrigação: por que agitar o hipoclorito no canal',
  descricao: 'Por que ativar a substância irrigante no tratamento de canal, como funcionam os métodos sônico e ultrassônico, um protocolo e o que a ciência ainda não provou.',
  palavras: ['ativação da irrigação', 'irrigação ultrassônica passiva', 'PUI', 'hipoclorito de sódio', 'EDTA', 'smear layer', 'endodontia'],
  resumo: 'As limas deixam 35% ou mais da parede do canal sem toque. Quem alcança o resto é a solução irrigante, e ativá-la ajuda a remover restos de polpa e raspas de dentina que a seringa sozinha deixa. Já a cura da lesão não foi melhor com ultrassom nos ensaios disponíveis. A ativação complementa volume, tempo e renovação da solução, e não os substitui.',
  corpo: `
<h2>Por que a lima não basta?</h2>
<p>O canal não é um tubo. Tem istmos, achatamentos e ramificações. Em molares superiores avaliados por microtomografia, todas as técnicas de preparo deixaram <strong>35% ou mais</strong> da superfície sem alteração [[peters]]. Nessas áreas, só a química e o movimento do líquido chegam.</p>

<h2>O que a seringa não consegue fazer?</h2>
<p>O canal é fechado na ponta. O ar fica preso no terço apical, efeito chamado de <em>vapor lock</em>, e impede a troca do líquido. Em laboratório, canais fechados ficaram com mais detritos em todos os terços do que canais abertos [[tay]].</p>

<h2>O que muda quando a solução é ativada?</h2>
<p>Ativar é pôr o irrigante em movimento dentro do canal. No ultrassom, uma ponta fina oscila sem cortar e cria correntes no líquido. Uma revisão de 2007 concluiu que a irrigação ultrassônica passiva remove mais tecido orgânico, bactérias livres e raspas de dentina do que a seringa [[sluis]].</p>
<div class="tabela" tabindex="0" role="region" aria-label="Métodos de ativação da irrigação">
<table>
<thead><tr><th scope="col">Método</th><th scope="col">Como funciona</th><th scope="col">Ponto de atenção</th></tr></thead>
<tbody>
<tr><th scope="row">Ultrassônico (PUI)</th><td>Ponta fina oscila em alta frequência</td><td>Precisa vibrar solta; tocar na parede reduz o efeito</td></tr>
<tr><th scope="row">Sônico</th><td>Ponta flexível em frequência menor</td><td>Na revisão de 2007, removeu menos raspas que o ultrassom</td></tr>
<tr><th scope="row">Mecânico, com ponta plástica</th><td>Instrumento de plástico girado pelo motor</td><td>Seguir a rotação indicada pelo fabricante</td></tr>
<tr><th scope="row">Manual, com cone</th><td>Cone de guta-percha bem adaptado, em vaivém</td><td>Barato, mas depende da mão do operador</td></tr>
</tbody>
</table>
</div>

<h2>A ativação aumenta a chance de cura?</h2>
<p>Aqui é preciso separar <strong>limpeza</strong> de <strong>cura</strong>.</p>
<ul>
<li>Na limpeza, o ultrassom foi melhor que a seringa para remover restos de polpa e raspas de dentina, em estudos clínicos e de laboratório [[caputa]].</li>
<li>Na cura, um ensaio com 84 dentes de uma só raiz teve redução ou desaparecimento da lesão em 95,1% com ultrassom e 88,4% com seringa. A diferença não foi significativa [[liang]].</li>
<li>Uma metanálise de 2023 também não encontrou diferença de cura em 12 meses [[meire]].</li>
</ul>
<p>Esses ensaios têm poucos dentes. O de 2013 incluiu só dentes de raiz única, de anatomia mais simples. Molares com istmos, onde a ativação teria mais a oferecer, foram pouco estudados [[caputa]]. A conclusão honesta: ativar limpa melhor, é simples de fazer, e o ganho em cura ainda não está demonstrado.</p>

<h2>Um protocolo de irrigação</h2>
<ol>
<li><strong>Durante o preparo:</strong> hipoclorito de sódio a 2,5%, renovado a cada troca de lima, com o canal sempre cheio. O hipoclorito é a solução principal porque dissolve tecido e tem ação antimicrobiana ampla [[zehnder]].</li>
<li><strong>Agulha:</strong> fina, solta no canal e aquém do comprimento de trabalho, com pressão leve. Isso reduz o risco de extravasamento.</li>
<li><strong>Depois do preparo:</strong> hipoclorito novo e ativação em ciclos curtos, de 10 a 20 segundos, com troca da solução entre eles.</li>
<li><strong>EDTA a 17%</strong> por cerca de 1 minuto, para remover a parte mineral da <em>smear layer</em>.</li>
<li><strong>Enxágue final</strong> e secagem com cones de papel.</li>
</ol>
<p class="aviso"><strong>Não misture hipoclorito com clorexidina.</strong> A combinação forma um precipitado em que já foi detectada para-cloroanilina. Remova todo o hipoclorito antes de usar clorexidina [[basrani]].</p>

<h2>Onde isso mais importa?</h2>
<p>Em canais preparados com calibre conservador, como muitos <a href="/artigos/canal-mv2-molar-superior/">canais MV2</a>, e em dentes com trinca. Se o plano inclui colar a trinca com <a href="/artigos/dente-trincado-super-bond/">Super-Bond</a>, lembre que o hipoclorito prejudica a adesão e precisa ser considerado no protocolo.</p>
<p>O tema acompanha Filipe Vono desde a especialização. Seu trabalho de conclusão na São Leopoldo Mandic foi "Irrigação ultrassônica passiva na limpeza dos canais radiculares".</p>`,
  faq: [
    ['O que é irrigação ultrassônica passiva (PUI)?', 'É a ativação do irrigante com uma ponta fina que vibra em ultrassom dentro do canal já preparado, sem a intenção de cortar dentina. A vibração cria correntes no líquido.'],
    ['Qual substância irrigante deve ser ativada?', 'Principalmente o hipoclorito de sódio, depois do preparo. O EDTA também pode ser ativado. As duas soluções devem ser usadas em momentos separados.'],
    ['Ativar o hipoclorito é perigoso?', 'O risco principal é o extravasamento pelo ápice, que pode ocorrer com qualquer técnica. Isolamento absoluto, ponta solta e aquém do comprimento de trabalho e pressão leve reduzem esse risco.'],
  ],
  refs: ['peters', 'tay', 'sluis', 'caputa', 'liang', 'meire', 'zehnder', 'basrani'],
},
];
