// Movimento do site. Sem este arquivo, ou com "reduzir movimento" ligado, tudo aparece parado e completo.
(() => {
  const raiz = document.documentElement;

  // O topo assume a cor da seção que está passando por baixo dele
  const escuras = new Set();
  const topo = new IntersectionObserver((es) => {
    for (const e of es) escuras[e.isIntersecting ? 'add' : 'delete'](e.target);
    raiz.classList.toggle('escuro', escuras.size > 0);
  }, { rootMargin: '-34px 0px -95% 0px' });
  document.querySelectorAll('.noite, .rodape').forEach((s) => topo.observe(s));

  if (!raiz.classList.contains('vivo')) return;

  // As limas da ficha giram enquanto descem: carrega as tiras de quadros só quando estão perto
  const fichas = document.querySelector('.pecas');
  if (fichas && CSS.supports('animation-timeline: view()')) {
    const o = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const giros = [...fichas.querySelectorAll('.giro')];
      try {
        await Promise.all(giros.map((g) => { const i = new Image(); i.src = g.dataset.src; g.style.backgroundImage = `url(${g.dataset.src})`; return i.decode(); }));
        fichas.classList.add('gira');
      } catch { /* fica a imagem parada */ }
    }, { rootMargin: '120% 0px' });
    o.observe(fichas);
  }

  // Cena das limas: a rolagem conduz a câmera pelos quadros renderizados no Blender
  const cena = document.querySelector('.cena');
  if (!cena) return;
  const tela = cena.querySelector('canvas');
  const palco = cena.querySelector('.palco');
  const ctx = tela.getContext('2d');
  const falas = [...cena.querySelectorAll('.falas > *')];
  const N = Number(cena.dataset.quadros);
  const economia = navigator.connection?.saveData;
  let modo = '', quadros = [], perto = false, visivel = false, atual = 0, desenhado = -1, antes = 0, pedido = 0;

  const alvo = () => {
    const r = cena.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - palco.offsetHeight)));
  };

  function carregar() {
    const m = innerWidth / innerHeight < .9 ? 'm' : 'd';
    if (!perto || m === modo) return;
    modo = m; quadros = []; desenhado = -1;
    [tela.width, tela.height] = m === 'm' ? [720, 1080] : [1600, 900];
    cena.classList.remove('pronta'); cena.classList.add('cinema');
    // do grosso para o fino: a cena já responde com poucos quadros e vai ficando fluida
    const ordem = new Set([Math.round(alvo() * (N - 1)), 0, N - 1]);
    for (const p of economia ? [16, 8] : [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += p) ordem.add(i);
    const fila = [...ordem], lista = quadros;
    const proximo = () => {
      const i = fila.shift();
      if (i === undefined || lista !== quadros) return;
      const img = new Image();
      img.onload = () => { lista[i] = img; if (lista === quadros) { desenhado = -1; acordar(); } proximo(); };
      img.onerror = () => { if (!lista.some(Boolean)) cena.classList.remove('cinema'); proximo(); };   // sem quadros, volta a imagem parada
      img.src = `/img/limas/cena-${m}/${String(i).padStart(2, '0')}.webp?v=${cena.dataset.v}`;
    };
    for (let k = 0; k < 6; k++) proximo();
  }

  function desenhar(t) {
    pedido = 0;
    const a = alvo();
    const dt = Math.min(64, t - antes || 16); antes = t;
    atual += (a - atual) * (1 - Math.exp(-dt / 110));
    if (Math.abs(a - atual) < .0004) atual = a;
    const q = Math.round(atual * (N - 1));
    if (q !== desenhado) {
      let img;
      for (let d = 0; d < N && !img; d++) img = quadros[q - d] || quadros[q + d];
      if (img) { ctx.drawImage(img, 0, 0, tela.width, tela.height); desenhado = q; cena.classList.add('pronta'); }
    }
    const f = atual < .3 ? 0 : atual < .74 ? 1 : 2;
    falas.forEach((e, i) => e.classList.toggle('agora', i === f));
    if (visivel && atual !== a) acordar();
  }
  const acordar = () => { if (!pedido) pedido = requestAnimationFrame(desenhar); };

  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { perto = true; carregar(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(cena);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) acordar(); }).observe(cena);
  addEventListener('scroll', () => { if (visivel) acordar(); }, { passive: true });
  addEventListener('resize', () => { carregar(); acordar(); });
  atual = alvo();
  acordar();
})();
