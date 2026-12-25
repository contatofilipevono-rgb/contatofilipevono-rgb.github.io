// Página do jogo "Ache o MV2". O jogo em si está em estatico/jogo-mv2.js; o dente, em ferramentas/dente_mv2.py.
export const JOGO = {
  caminho: '/jogo-mv2/', data: '2026-12-25',
  titulo: 'Ache o MV2: jogo com um dente 16 real em 3D',
  descricao: 'Jogo gratuito de endodontia: ache o canal MV2 em um dente 16 real, de microtomografia, com ponta ultrassônica diamantada. No celular ou no computador.',
  resumo: 'Jogo gratuito em que você procura o canal MV2 de um primeiro molar superior direito (dente 16) com ponta ultrassônica diamantada, sonda e hipoclorito. Os canais MV1, MV2, DV e palatino vêm da microtomografia de um dente real.',
  refs: ['pretoria', 'su', 'tonelli', 'martins', 'buhrley'],
  faq: [
    ['Onde fica o MV2 no dente 16?', 'Na raiz mesiovestibular, entre o MV1 e o canal palatino, em geral um pouco para mesial da linha que une os dois. A entrada costuma ficar escondida sob uma borda de dentina na parede mesial.'],
    ['Por que usar ponta ultrassônica diamantada?', 'Ela desgasta pouca dentina por vez e deixa o campo visível no microscópio, porque é fina e não tem a cabeça de uma caneta de alta rotação. Use com pausas e irrigação, para não aquecer o dente.'],
    ['O dente do jogo é real?', 'Os canais e a câmara são de uma microtomografia de um dente 16, publicada pela Universidade de Pretória. A coroa e o contorno externo das raízes foram modelados em volta deles.'],
    ['O jogo substitui o treino em dentes extraídos?', 'Não. Ele treina a localização e o raciocínio. A força, o tato e o controle da ponta se aprendem em dentes extraídos, com supervisão.'],
  ],
};
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  esferica: ic('M21 3 11 11M11.500 11.500a3.200 3.200 0 1 0-4.500 4.500 3.200 3.200 0 0 0 4.500-4.500z'), fina: ic('M21 3 13 10 5 19l9-8z'), sonda: ic('M21 3 12 9c-4 3-6 6-5 12'),
  agua: ic('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'), bolha: ic('M9 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'),
};
export const palcoJogo = (dados) => `<section class="jogo" data-estado="carga" data-dente="${dados}" aria-label="Jogo Ache o MV2">
<canvas class="cena3d" tabindex="0" aria-label="Dente 16 visto pelo microscópio. Setas movem a ponta, espaço desgasta, W A S D inclinam, 1 2 3 trocam a ponta, I irriga, H aplica hipoclorito."></canvas>
<canvas class="bolhas" aria-hidden="true"></canvas>
<div class="capa"><h1>Ache o MV2</h1>
<p>Um dente 16 real, em 3D. MV1, DV e palatino já estão abertos. Falta o quarto canal.</p>
<fieldset><legend>Dente</legend>
<label><input type="radio" name="nivel" value="real" checked><span><b>Como foi escaneado</b>A entrada fica sob a dentina mesial</span></label>
<label><input type="radio" name="nivel" value="calcificado"><span><b>Calcificado</b>Dentina reacional simulada cobre a entrada</span></label></fieldset>
<p class="acoes"><button class="botao" type="button" data-faz="comecar" disabled>Carregando o dente</button></p>
<p class="falha" role="alert"></p>
<noscript><p>O jogo precisa de JavaScript. A explicação completa está logo abaixo.</p></noscript></div>
<div class="campo" aria-hidden="true"><i>Vestibular</i><i>Distal</i><i>Mesial</i><i>Palatino</i></div>
<div class="visor"><dl><div><dt>Tempo</dt><dd class="tempo">0:00</dd></div><div><dt>Desgaste</dt><dd class="tirado">0,0 mm³</dd></div><div><dt>Calor</dt><dd class="calor"><i></i></dd></div></dl>
<p class="fala-jogo" role="status"></p></div>
<div class="lado"><button type="button" data-faz="som" aria-pressed="false">Som</button><button type="button" data-faz="tela">Tela cheia</button><button type="button" data-faz="ver">Desistir</button></div>
<div class="olhar" role="group" aria-label="Microscópio"><button type="button" data-faz="mais" aria-label="Aproximar">+</button><button type="button" data-faz="menos" aria-label="Afastar">−</button>
<span><button type="button" data-faz="cima" aria-label="Inclinar para vestibular">▲</button><button type="button" data-faz="esq" aria-label="Inclinar para distal">◀</button><button type="button" data-faz="centro" aria-label="Centralizar">●</button><button type="button" data-faz="dir" aria-label="Inclinar para mesial">▶</button><button type="button" data-faz="baixo" aria-label="Inclinar para palatino">▼</button></span></div>
<div class="bancada"><div role="group" aria-label="Pontas"><button type="button" data-ferr="esferica" aria-pressed="true">${I.esferica}<span>Diamantada esférica</span></button><button type="button" data-ferr="fina" aria-pressed="false">${I.fina}<span>Diamantada fina</span></button><button type="button" data-ferr="sonda" aria-pressed="false">${I.sonda}<span>Sonda</span></button></div>
<div role="group" aria-label="Irrigação"><button type="button" data-faz="irrigar">${I.agua}<span>Irrigar</span></button><button type="button" data-faz="hipo">${I.bolha}<span>Hipoclorito <b class="resta">3</b></span></button></div></div>
<div class="resultado"><h2 tabindex="-1">Você achou o MV2</h2><p class="nota-final"></p><p class="conta"></p>
<p class="acoes"><button class="botao" type="button" data-faz="denovo">Jogar de novo</button> <button class="liga" type="button" data-faz="capa">Trocar o dente</button> <button class="liga compartilhar" type="button" data-faz="mandar">Compartilhar</button></p>
<p class="ver"><label><input type="checkbox" class="verdente" checked> Mostrar o dente em volta</label></p></div>
<div class="rotulos" aria-hidden="true"><b class="rotulo" data-c="MV1">MV1</b><b class="rotulo" data-c="MV2">MV2</b><b class="rotulo" data-c="DV">DV</b><b class="rotulo" data-c="P">Palatino</b></div>
</section>`;
export const textoJogo = `<h2>Como jogar</h2>
<p>Segure o botão do mouse, ou o dedo na tela, para desgastar. Faça pausas: a ponta aquece o dente. Irrigue para tirar o pó. Quando uma entrada aparecer, confirme com a sonda.</p>
<p>No teclado, as setas movem a ponta e a barra de espaço desgasta. As teclas W, A, S e D inclinam o microscópio, e 1, 2 e 3 trocam o instrumento.</p>
<h2>Como se acha o MV2</h2>
<ol>
<li>Localize o MV1, na ponta mesiovestibular da câmara, e o palatino.</li>
<li>Procure o sulco que sai do MV1 em direção ao palatino. O MV2 costuma estar nele, um pouco para mesial.</li>
<li>Desgaste a borda de dentina da parede mesial. Neste dente, ela cobre a entrada.</li>
<li>Siga a mudança de cor. A dentina clara e recente dá lugar à dentina mais escura do assoalho.</li>
<li>Não desgaste para distal: ali está a furca, onde a parede é mais fina.</li>
</ol>
<p>O ganho com a magnificação é grande. Em um estudo clínico, o MV2 dos primeiros molares foi localizado em 71,1% dos casos com microscópio e em 17,2% sem magnificação.[[buhrley]] Em tomografias de 21 regiões do mundo, 73,8% dos primeiros molares superiores tinham esse canal.[[martins]]</p>
<p>O passo a passo clínico está no artigo <a href="/artigos/canal-mv2-molar-superior/">Canal MV2 no molar superior</a>, e a sequência de limas, no <a href="/artigos/limas-vono-small-21mm-mv2/">guia do Kit Vono Small</a>.</p>
<h2>O dente do jogo</h2>
<p>A câmara e os canais são de um dente 16 humano, escaneado por microtomografia e publicado pela Universidade de Pretória com licença aberta.[[pretoria]] As posições não foram alteradas.</p>
<p>Neste dente, o MV1 e o MV2 saem juntos do assoalho, em forma de fenda. Eles se separam cerca de 1,5&nbsp;mm abaixo, a 1,4&nbsp;mm um do outro, e voltam a se unir mais adiante na raiz.</p>
<div class="tabela"><table><caption>Distância entre o MV1 e o MV2</caption><thead><tr><th>Fonte</th><th>Distância</th><th>Método</th></tr></thead><tbody>
<tr><th>Dente do jogo</th><td>1,4 mm</td><td>Microtomografia, 1,5 mm abaixo do assoalho</td></tr>
<tr><th>Su e colaboradores[[su]]</th><td>1,91 ± 0,59 mm</td><td>Tomografia de 108 dentes</td></tr>
<tr><th>Tonelli e colaboradores[[tonelli]]</th><td>2,30 ± 0,57 mm</td><td>Microtomografia, 43 raízes com MV2</td></tr></tbody></table></div>
<p>O arquivo original só tem a câmara e os canais. A coroa, o esmalte e o contorno externo das raízes foram modelados em volta deles, com medidas médias. Por isso, a espessura de parede no jogo é aproximada. A posição do MV2 muda de um paciente para outro: este é um dente, não uma regra.</p>
<p class="nota">Dados dos canais: Casper Jonker, Universidade de Pretória, CC BY 4.0. Adaptação: conversão para volume, coroa e raízes modeladas, acesso e nível calcificado simulados.</p>`;
