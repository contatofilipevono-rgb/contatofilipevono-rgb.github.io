// Página do jogo "Ache o MV2". O jogo em si está em estatico/jogo-mv2.js; o dente, em ferramentas/dente_mv2.py.
export const JOGO = {
  caminho: '/jogo-mv2/', data: '2026-12-25',
  titulo: 'Ache o MV2: jogo com um dente 16 real em 3D',
  descricao: 'Jogo gratuito de endodontia: ache o canal MV2 em um dente 16 real, de microtomografia, com ponta ultrassônica diamantada. No celular ou no computador.',
  resumo: 'Jogo gratuito em que você procura o canal MV2 de um primeiro molar superior direito (dente 16) com as pontas ultrassônicas E6D, E2D e The Finder, magnificação, linhas-guia, hipoclorito, fluoresceína e sonda. Os canais MV1, MV2, DV e palatino vêm da microtomografia de um dente real.',
  refs: ['buhrley', 'camacho', 'krasner', 'coelho', 'su', 'pais', 'helse', 'pretoria', 'tonelli', 'martins'],
  faq: [
    ['Onde fica o MV2 no dente 16?', 'Na raiz mesiovestibular, entre o MV1 e o canal palatino, em geral um pouco para mesial da linha que une os dois. A entrada costuma ficar escondida sob uma borda de dentina na parede mesial.'],
    ['Por que usar ponta ultrassônica diamantada?', 'Ela desgasta pouca dentina por vez e deixa o campo visível no microscópio, porque é fina e não tem a cabeça de uma caneta de alta rotação. Use com pausas e irrigação, para não aquecer o dente.'],
    ['Qual a diferença entre as pontas E6D, E2D e The Finder?', 'As três são diamantadas, da Helse. A E6D tem forma de pera e remove mais dentina. A E2D é cônica e corta de lado e na ponta, boa para abrir o sulco. A The Finder (E15) tem cerca de 0,7 mm na ponta e haste longa e fina, que deixa ver o fundo enquanto trabalha.'],
    ['O dente do jogo é real?', 'Os canais e a câmara são de uma microtomografia de um dente 16, publicada pela Universidade de Pretória. A coroa e o contorno externo das raízes foram modelados em volta deles.'],
    ['O jogo substitui o treino em dentes extraídos?', 'Não. Ele treina a localização e o raciocínio. A força, o tato e o controle da ponta se aprendem em dentes extraídos, com supervisão.'],
  ],
};
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  e6d: ic('M21 3 12.500 11.500M13.500 10.500l-4.200 4.200a2.600 2.600 0 0 1-3.700-3.700l4.200-4.200z'), e2d: ic('M21 3 15 9M16.500 10.500 5 19.500 13.500 7.500z'), e15: ic('M21 3 9.500 14.500M10.500 15.500l-2.600 2.600a1.400 1.400 0 0 1-2-2l2.600-2.600z'), sonda: ic('M21 3 12 9c-4 3-6 6-5 12'),
  corante: ic('M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9'), linhas: ic('M5 6 19 9 12 20zM5 6l7 14'),
  agua: ic('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'), bolha: ic('M9 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'),
};
const PASSOS = [['magnificacao', 'Magnificação'], ['mapa', 'Mapa do assoalho'], ['linhas', 'Linhas-guia'], ['ultrassom', 'Prateleira mesial'], ['bolhas', 'Bolhas'], ['corante', 'Fluoresceína'], ['sonda', 'Sonda no MV2']];
const roteiro = `<ul class="roteiro">${PASSOS.map(([k, n]) => `<li data-passo="${k}">${n}</li>`).join('')}</ul>`;
export const palcoJogo = (dados) => `<section class="jogo" data-estado="carga" data-dente="${dados}" aria-label="Jogo Ache o MV2">
<canvas class="cena3d" tabindex="0" aria-label="Dente 16 visto pelo microscópio. Setas movem a ponta, espaço desgasta, W A S D inclinam, 1 a 4 trocam o instrumento, mais e menos mudam a magnificação, L mostra as linhas-guia, I irriga, H aplica hipoclorito, F aplica fluoresceína."></canvas>
<canvas class="bolhas" aria-hidden="true"></canvas>
<div class="capa"><h1>Ache o MV2</h1>
<p>Um dente 16 real, em 3D. MV1, DV e palatino já estão abertos. Falta o quarto canal.</p>
<fieldset><legend>Dente</legend>
<label><input type="radio" name="nivel" value="real" checked><span><b>Como foi escaneado</b>A entrada fica sob a dentina mesial</span></label>
<label><input type="radio" name="nivel" value="calcificado"><span><b>Calcificado</b>Dentina reacional simulada cobre a entrada</span></label></fieldset>
<p class="acoes"><button class="botao" type="button" data-faz="comecar" disabled>Carregando o dente</button> <button class="liga" type="button" data-faz="erros">Ver os cinco erros</button></p>
<p class="falha" role="alert"></p>
<noscript><p>O jogo precisa de JavaScript. A explicação completa está logo abaixo.</p></noscript></div>
<div class="campo" aria-hidden="true"><i>Vestibular</i><i>Distal</i><i>Mesial</i><i>Palatino</i></div>
<div class="visor"><dl><div><dt>Tempo</dt><dd class="tempo">0:00</dd></div><div><dt>Desgaste</dt><dd class="tirado">0,0 mm³</dd></div><div><dt>Calor</dt><dd class="calor"><i></i></dd></div></dl>
<p class="fala-jogo" role="status"></p></div>
<div class="lado"><button type="button" data-faz="som" aria-pressed="false">Som</button><button type="button" data-faz="tela">Tela cheia</button><button type="button" data-faz="ver">Desistir</button></div>
<div class="passos">${roteiro}</div>
<div class="olhar" role="group" aria-label="Magnificação"><b class="visao" role="status">Olho nu</b><button type="button" data-faz="menos" aria-label="Menos magnificação">−</button><button type="button" data-faz="mais" aria-label="Mais magnificação">+</button>
<span><button type="button" data-faz="cima" aria-label="Inclinar para vestibular">▲</button><button type="button" data-faz="esq" aria-label="Inclinar para distal">◀</button><button type="button" data-faz="centro" aria-label="Centralizar">●</button><button type="button" data-faz="dir" aria-label="Inclinar para mesial">▶</button><button type="button" data-faz="baixo" aria-label="Inclinar para palatino">▼</button></span></div>
<div class="bancada"><div role="group" aria-label="Instrumentos">${[['e6d', 'E6D', 'pera'], ['e2d', 'E2D', 'cônica'], ['e15', 'The Finder', 'E15'], ['sonda', 'Sonda', 'reta']].map(([k, n, d], i) => `<button type="button" data-ferr="${k}" aria-pressed="${!i}">${I[k]}<span>${n} <small>${d}</small></span></button>`).join('')}</div>
<div role="group" aria-label="Testes"><button type="button" data-faz="irrigar">${I.agua}<span>Irrigar</span></button><button type="button" data-faz="linhas" aria-pressed="false">${I.linhas}<span>Linhas<i>-guia</i></span></button><button type="button" data-faz="hipo">${I.bolha}<span>Hipoclorito <b class="resta">3</b></span></button><button type="button" data-faz="corante">${I.corante}<span>Fluoresceína <b class="resta-cor">2</b></span></button></div></div>
<div class="resultado"><h2 tabindex="-1">Você achou o MV2</h2><p class="nota-final"></p><p class="conta"></p><p class="faltou" hidden></p>${roteiro}
<p class="acoes"><button class="botao" type="button" data-faz="denovo">Jogar de novo</button> <button class="liga" type="button" data-faz="capa">Trocar o dente</button> <button class="liga" type="button" data-faz="erros">Ver os erros</button> <button class="liga compartilhar" type="button" data-faz="mandar">Compartilhar</button></p>
<p class="ver"><label><input type="checkbox" class="verdente" checked> Mostrar o dente em volta</label></p></div>
<div class="aula"><div class="trilho" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h2></h2><p class="aula-fala" role="status"></p>
<p class="aquece" aria-hidden="true">Calor <span class="calor"><i></i></span></p>
<p class="acoes"><button type="button" data-faz="pausa">Pausar</button><button type="button" data-faz="pular">Avançar</button><button type="button" data-faz="capa">Sair</button></p>
<p class="acoes no-fim"><button class="botao" type="button" data-faz="denovo">Jogar</button> <button class="liga" type="button" data-faz="erros">Ver de novo</button></p></div>
<div class="rotulos" aria-hidden="true"><b class="rotulo" data-c="MV1">MV1</b><b class="rotulo" data-c="MV2">MV2</b><b class="rotulo" data-c="DV">DV</b><b class="rotulo" data-c="P">Palatino</b></div>
</section>`;
export const textoJogo = `<h2>Como jogar</h2>
<p>Comece a olho nu e aumente a magnificação. Segure o botão do mouse, ou o dedo na tela, para desgastar. Faça pausas: a ponta aquece o dente. Quando uma entrada aparecer, confirme com a sonda.</p>
<p>A pontuação soma técnica e método. Cada um dos sete princípios usados vale 50 pontos.</p>
<p>No teclado, as setas movem a ponta e a barra de espaço desgasta. As teclas W, A, S e D inclinam a visão. Use 1 a 4 para os instrumentos, + e − para a magnificação, L para as linhas-guia, H para o hipoclorito e F para a fluoresceína.</p>
<h2>Os sete princípios do jogo</h2>
<ol>
<li><strong>Magnificação e luz.</strong> Nos primeiros molares, o MV2 foi localizado em 71,1% dos casos com microscópio, 62,5% com lupa e 17,2% sem magnificação.[[buhrley]] No jogo, a olho nu a imagem perde detalhe e a luz não chega ao fundo.</li>
<li><strong>Mapa do assoalho.</strong> O assoalho é mais escuro que as paredes. Os orifícios ficam na junção entre os dois, nos ângulos, no fim das linhas de fusão das raízes.[[krasner]] Confira MV1, DV e palatino com a sonda.</li>
<li><strong>Linhas-guia.</strong> Una o MV1 ao palatino. O MV2 costuma ficar para mesial dessa linha, em média a 1,91&nbsp;mm do MV1.[[su]] Uma revisão cita de 2 a 3&nbsp;mm.[[coelho]] A faixa do jogo vai de 1 a 3&nbsp;mm.</li>
<li><strong>Prateleira mesial.</strong> A dentina clara da parede mesial costuma cobrir a entrada. O desgaste com ultrassom, em até 2&nbsp;mm de profundidade, ajuda a achar o canal.[[coelho]] Microscópio e ultrassom juntos chegaram a 86% de sensibilidade, contra 79% só com sonda e espelho.[[camacho]]</li>
<li><strong>Bolhas.</strong> O hipoclorito reage com o tecido pulpar. As bolhas podem indicar onde há uma entrada.[[coelho]]</li>
<li><strong>Fluoresceína.</strong> A solução a 1% se liga ao tecido e brilha sob luz azul. Em um estudo em laboratório, com filtro azul no microscópio, ela ajudou a achar mais canais.[[pais]] Na clínica, fica até 2 minutos e pede irrigação abundante depois, porque pode manchar.[[coelho]]</li>
<li><strong>Sonda.</strong> É a confirmação. A ponta entra e prende na entrada do canal.</li>
</ol>
<p>Nenhum sinal basta sozinho. No jogo, a fluoresceína não mostra o MV2 enquanto a dentina o cobre, como pode acontecer no paciente.</p>
<h2 id="erros">Cinco erros que escondem o MV2</h2>
<p>O botão “Ver os cinco erros” abre uma animação de um minuto no mesmo dente do jogo.</p>
<ol>
<li><strong>Alta rotação.</strong> A cabeça da caneta fica entre o microscópio e o assoalho. Você corta sem ver. A ponta ultrassônica deixa o campo visível, e por isso é preferível à broca nessa etapa.[[coelho]]</li>
<li><strong>Sem magnificação.</strong> A olho nu, a taxa de localização caiu para 17,2% nos primeiros molares.[[buhrley]]</li>
<li><strong>Desgastar para a furca.</strong> O centro do assoalho não tem canal. Abaixo dele está a furca, e o risco é perfurar.</li>
<li><strong>Desgastar a seco.</strong> O pó cobre as referências de cor, e o atrito aquece o dente. Trabalhe em toques curtos e irrigue.</li>
<li><strong>Parar no terceiro canal.</strong> Em tomografias, 73,8% dos primeiros molares superiores tinham o MV2.[[martins]] Procure sempre.</li>
</ol>
<p class="nota">A caneta da animação é um modelo genérico, e o desgaste foi acelerado.</p>
<h2>As pontas</h2>
<div class="tabela"><table><caption>Insertos diamantados da Helse usados no jogo</caption><thead><tr><th>Ponta</th><th>Forma</th><th>Quando usar no jogo</th></tr></thead><tbody>
<tr><th>E6D</th><td>Pera</td><td>Remover a prateleira de dentina</td></tr>
<tr><th>E2D</th><td>Cônica, corta de lado e na ponta</td><td>Abrir o sulco entre MV1 e palatino</td></tr>
<tr><th>The Finder (E15)</th><td>Cerca de 0,7 mm na ponta, haste longa e fina</td><td>Localizar a entrada em profundidade, sem perder a visão</td></tr></tbody></table></div>
<p>As formas e as indicações seguem a página do fabricante.[[helse]] Só os 0,7&nbsp;mm da The Finder são dado informado por ele. As outras medidas foram estimadas nas fotos do catálogo, e a velocidade de desgaste é do jogo.</p>
<p>O passo a passo clínico está no artigo <a href="/artigos/canal-mv2-molar-superior/">Canal MV2 no molar superior</a>, e a sequência de limas, no <a href="/artigos/limas-vono-small-21mm-mv2/">guia do Kit Vono Small</a>.</p>
<h2>O dente do jogo</h2>
<p>A câmara e os canais são de um dente 16 humano, escaneado por microtomografia e publicado pela Universidade de Pretória com licença aberta.[[pretoria]] As posições não foram alteradas.</p>
<p>Neste dente, o MV1 e o MV2 saem juntos do assoalho, em forma de fenda. Eles se separam cerca de 1,5&nbsp;mm abaixo, a 1,1&nbsp;mm um do outro, e voltam a se unir mais adiante na raiz. O MV2 está no limite próximo da faixa das linhas-guia: um bom lembrete de que a média não é regra. Em tomografias de 21 regiões do mundo, 73,8% dos primeiros molares superiores tinham esse canal.[[martins]]</p>
<div class="tabela"><table><caption>Distância entre o MV1 e o MV2</caption><thead><tr><th>Fonte</th><th>Distância</th><th>Método</th></tr></thead><tbody>
<tr><th>Dente do jogo</th><td>1,1 a 1,6 mm</td><td>Microtomografia, de 1,5 a 2,3 mm abaixo do assoalho</td></tr>
<tr><th>Su e colaboradores[[su]]</th><td>1,91 ± 0,59 mm</td><td>Tomografia de 108 dentes</td></tr>
<tr><th>Tonelli e colaboradores[[tonelli]]</th><td>2,30 ± 0,57 mm</td><td>Microtomografia, 43 raízes com MV2</td></tr></tbody></table></div>
<p>O arquivo original só tem a câmara e os canais. A coroa, o esmalte e o contorno externo das raízes foram modelados em volta deles, com medidas médias. Por isso, a espessura de parede no jogo é aproximada.</p>
<p class="nota">Dados dos canais: Casper Jonker, Universidade de Pretória, CC BY 4.0. Adaptação: conversão para volume, coroa e raízes modeladas, acesso e nível calcificado simulados. E2D, E6D e The Finder são nomes de produtos da Helse Ultrasonic.</p>`;
