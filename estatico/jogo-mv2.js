// Jogo "Ache o MV2": dente 16 desgastável em WebGL2. Dados: ferramentas/dente_mv2.py.
// Eixos em mm: X mesial, Y vestibular, Z oclusal; Z = 0 no assoalho da câmara.
(() => {
  const jogo = document.querySelector('.jogo');
  if (!jogo) return;
  const $ = (s) => jogo.querySelector(s), $$ = (s) => [...jogo.querySelectorAll(s)];
  const tela = $('.cena3d'), bolhasTela = $('.bolhas'), b2 = bolhasTela.getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const soma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const esc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const uni = (a) => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  const falha = (t) => { jogo.dataset.estado = 'falha'; $('.falha').textContent = t; };
  const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !window.DecompressionStream) return falha('Este navegador não abre o jogo em 3D. Atualize o navegador ou tente em outro aparelho. A explicação completa está logo abaixo.');

  // ---------- estado ----------
  // Pontas Helse. Perfil medido nas fotos do catálogo, na escala dos 0,7 mm informados para a E15 (mm):
  // raio na ponta, raio no fim do diamante, comprimento do diamante, raio do pescoço, raio na curva, haste até a curva, desgaste em mm/s
  const FERR = {
    e6d: { nome: 'E6D', raio: .55, raio2: .55, dia: 1.55, colo: .35, curva: .74, haste: 14, corte: .3 }, e2d: { nome: 'E2D', raio: .26, raio2: .46, dia: 4.4, colo: .42, curva: .85, haste: 14, corte: .32 },
    e15: { nome: 'The Finder', raio: .35, raio2: .35, dia: 1.65, colo: .19, curva: .36, haste: 17, corte: .38 }, sonda: { nome: 'Sonda', raio: .05, raio2: .13, dia: 3, colo: .15, curva: .5, haste: 14, corte: 0 },
    alta: { nome: 'Alta rotação', raio: .7, raio2: .7, dia: 1.3, colo: .5, curva: .8, haste: 10, corte: .5 },   // só na animação dos erros: broca esférica e cabeça de caneta genérica
  };
  // campo em mm, detalhe visível em mm, luz disponível e quanto a luz entra alinhada ao olhar
  const VISAO = [
    { nome: 'Olho nu', campo: 11, det: .085, luz: .62, eixo: 0, c: [-.2, -.3, 1] }, { nome: 'Lupa 3,5×', campo: 6.6, det: .034, luz: .82, eixo: .45, c: [-.15, -.35, .7] },
    { nome: 'Microscópio 8×', campo: 4.4, det: 0, luz: 1, eixo: 1, c: [0, -.4, .2] }, { nome: 'Microscópio 13×', campo: 2.9, det: 0, luz: 1, eixo: 1, c: [.45, .75, -.2] }, { nome: 'Microscópio 20×', campo: 1.9, det: 0, luz: 1, eixo: 1, c: [.95, 1.45, -.5] },
  ];
  const vis = () => e.vista || VISAO[e.zoom];
  const PASSOS = ['magnificacao', 'mapa', 'linhas', 'ultrassom', 'bolhas', 'corante', 'sonda'];
  let D, sd, sd0, mat, N, NM, H, LO, HM;
  const e = {
    fase: 'capa', nivel: 'real', ferr: 'e6d', zoom: 0, como: '', feito: new Set(), achados: new Set(), corante: 2, brilho: 0, fimBrilho: 0, linhas: false, incl: [0, 0], giro: .5, alt: .95, ponta: [0, 0, 1], eixo: [0, 0, 1], temPonta: false,
    pedal: false, inicio: 0, tempo: 0, tirado: 0, calor: 0, trava: 0, hipo: 3, erros: 0, quente: 0, pistas: 0, molhado: 0, limpa: 0, liquido: 0, abre0: 1, aberto: 0, msg: 0, avisos: {},
  };
  let cam = {}, sujo = true, escala = 1;

  // ---------- shaders ----------
  const CAM = `uniform vec3 ro, cr, cu, cf; uniform float campo, dcam; uniform vec2 asp;`;
  const VS = `#version 300 es
  in vec2 a; out vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler3D;
  ${CAM}
  in vec2 v; out vec4 cor;
  uniform sampler3D S, M; uniform sampler2D Po;
  uniform vec3 lo, ext, extm, T, A, B; uniform vec4 fa; uniform vec3 fb; uniform float liga, tempo, molha, mascara, calc, liquido, fino, luz, coax, brilho, motor; uniform vec4 sang;
  float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float ruido(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float dente(vec3 p){ vec3 q = (p - lo) / ext, c = abs(q - .5) - .5;
    if (max(c.x, max(c.y, c.z)) > 0.) return length(max(c, 0.) * ext) + .12;
    return texture(S, q).r; }
  float ferro(vec3 p){ if (liga < .5) return 99.; vec3 q = p - T; float h = dot(q, A), L = fb.z;
    float r = mix(mix(fa.x, fa.y, clamp(h / fa.z, 0., 1.)), mix(fb.x, fb.y, clamp((h - fa.z) / (L - fa.z), 0., 1.)), smoothstep(fa.z - .12, fa.z + .12, h));
    float a = length(q - A * clamp(h, 0., L)) - r;
    if (motor > .5) { vec3 w = q - A * 16.; float y = dot(w, A), x = length(w - A * y); vec2 e = vec2(x - 4.5, abs(y) - 5.6); float c = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .8; c = max(c, .16 - length(vec2(x - 3.3, y - 6.4))); float g = clamp(dot(w, B), 0., 40.), k = length(w - B * g) - mix(4.4, 3.6, smoothstep(4., 16., g)); return min(a, min(c, k)) * .9; }
    vec3 k = q - A * L; float g = clamp(dot(k, B), 0., 30.); float b = length(k - B * g) - mix(fb.y, 1.5, smoothstep(3., 9., g));
    float m = clamp(.5 + .5 * (b - a) / .3, 0., 1.); return (mix(b, a, m) - .1 * m * (1. - m)) * .82; }
  float mapa(vec3 p){ return min(dente(p), ferro(p)); }
  void main(){
    vec2 s = v * asp; float r2 = length(v * asp / min(asp.x, asp.y)); vec3 fundo = mix(vec3(.004, .012, .035), vec3(.010, .035, .085), smoothstep(1.5, .1, length(s - vec2(0., -.1))));
    float borda = mix(1., smoothstep(.985, .955, r2), mascara);
    if (borda <= 0.) { cor = vec4(.0078, .0392, .0941, 1.); return; }
    vec3 rd = normalize(cf * dcam + (cr * s.x + cu * s.y) * campo), col = fundo;
    float t = dcam - 27., d = 0.; bool hit = false;
    for (int i = 0; i < 110; i++) { d = mapa(ro + rd * t); if (d < .006) { hit = true; break; } t += max(d * .93, .012); if (t > dcam + 14.) break; }
    if (hit) {
      vec3 p = ro + rd * t; bool aco = ferro(p) < dente(p);
      vec2 k = vec2(1., -1.) * (aco ? .02 : .085);
      vec3 n = normalize(k.xyy * mapa(p + k.xyy) + k.yyx * mapa(p + k.yyx) + k.yxy * mapa(p + k.yxy) + k.xxx * mapa(p + k.xxx));
      vec3 L = normalize(-rd * mix(.62, 1., coax) + cr * mix(.52, .34, coax) + cu * mix(.62, .42, coax)); float dl = max(dot(n, L), 0.), nv = max(dot(n, -rd), 0.), spec = pow(max(dot(n, normalize(L - rd)), 0.), 1.);
      float som = 1.;
      if (fino > .5) { float u = .12; for (int i = 0; i < 16; i++) { vec3 w = p + n * .03 + L * u, k = abs((w - lo) / ext - .5); if (max(k.x, max(k.y, k.z)) > .497) break; float q = mapa(w); som = min(som, 7. * q / u); u += clamp(q, .07, .5); if (som < .02 || u > 6.) break; } som = clamp(som, 0., 1.); }
      float ao = clamp(.25 + .75 * (dente(p + n * .25) / .25 * .45 + dente(p + n * .55) / .55 * .55), .12, 1.);
      if (aco) {
        float h = dot(p - T, A); vec3 rf = reflect(rd, n); float env = .22 + .9 * smoothstep(-.2, .9, dot(rf, cu * .7 + cr * .4 - cf * .5)) + .35 * smoothstep(.75, .95, abs(dot(rf, cr)));
        col = vec3(.50, .55, .62) * env;
        if (motor > .5 && h > 9.) { vec3 w = p - T - A * 16.; float x = length(w - A * dot(w, A)); col *= dot(n, A) > .8 ? (.34 + .09 * sin(x * 30.) * (.5 + .5 * ruido(p * 3.)) + .28 * pow(abs(dot(normalize(w - A * dot(w, A) + 1e-4), normalize(cr + cu * .6))), 6.)) * (x < 3.3 ? 1.15 : .9) : .8; }
        if (fa.w > .5) { float g = ruido(p * 34.) * .6 + ruido(p * 71.) * .4; float dia = smoothstep(fa.z + .04, fa.z - .04, h);
          vec3 cd = vec3(.62, .52, .33) * (.35 + .75 * dl) * (.55 + .8 * g) + vec3(1., .95, .8) * pow(max(ruido(p * 60. + tempo * 2.), 0.), 14.) * 1.4; col = mix(col, cd, dia); }
        col *= .45 + .55 * som;
      } else {
        vec3 m = texture(M, clamp((p - lo) / extm, 0., 1.)).rgb; float P = m.g * 2.5, es = smoothstep(.35, .65, m.r);
        float g = ruido(p * vec3(5., 5., 3.)) * .6 + ruido(p * vec3(17., 17., 9.)) * .4, fio = ruido(vec3(p.xy * 40., p.z * 6.));
        vec3 creme = mix(vec3(.80, .60, .345), vec3(.90, .735, .475), g), assoalho = vec3(.46, .30, .165) * (.75 + .5 * g), den = mix(assoalho, creme, smoothstep(.02, .55, P + (g - .5) * .16));
        den *= .93 + .14 * fio;
        den = mix(den, vec3(.20, .085, .055), smoothstep(-.25, -1.3, p.z) * smoothstep(.10, .0, P));
        if (calc > .5) { vec3 b = abs(p - vec3(1.4, .85, -.6)) - vec3(1.05, 1.05, .85); den = mix(den, vec3(.93, .87, .72) * (.86 + .2 * g), smoothstep(.12, -.05, max(b.x, max(b.y, b.z))) * smoothstep(.14, .04, P)); }
        vec3 esm = mix(vec3(.80, .82, .80), vec3(.90, .89, .84), g); esm = mix(esm, vec3(.62, .72, .84), pow(1. - nv, 2.) * .6);
        vec3 b = mix(den, esm, es);
        float po = texture(Po, (p.xy - lo.xy) / ext.xy).r * smoothstep(2.4, 1.2, p.z); b = mix(b, vec3(.93, .90, .84) * (.8 + .3 * fio), clamp(po * 1.5 * (.45 + g), 0., .94));
        float fun = mix(1., .60, smoothstep(1., -2.6, p.z));
        col = b * (.10 + dl * (.25 + .75 * som) * 1.05) * mix(1., ao, .85) * fun + b * vec3(1., .55, .3) * .06 * ao;
        float br = mix(18., 70., max(es, molha)); col += vec3(1., .98, .94) * pow(spec, br) * mix(.05, .32, max(es, molha)) * som * ao * (1. - po);
        col *= smoothstep(-4.9, -2.2, p.z) * .97 + .03;
        if (sang.w > .01) { float q = length((p - sang.xyz) * vec3(1., 1., .35)) + (g - .5) * .35; col = mix(col, vec3(.30, .006, .012) * (.35 + dl) + vec3(1., .8, .8) * pow(spec, 40.) * .35, smoothstep(sang.w, sang.w * .72, q)); }
        if (brilho > .01) { float gl = smoothstep(.16, .01, P) * smoothstep(-.22, -.65, p.z) * (.75 + .5 * g); vec3 az = vec3(.012, .045, .20) * (.25 + dot(col, vec3(.8, 1.4, .8))) + vec3(.20, .95, .10) * gl * (.55 + .45 * nv) * 1.15; col = mix(col, az, brilho); }
      }
      if (liquido > .01 && p.z < 1.35) { float z = 1.35; float tt = (z - ro.z) / rd.z; vec3 w = ro + rd * tt; float f = ruido(vec3(w.xy * 2.2, tempo * .9)) + .5 * ruido(vec3(w.xy * 5., tempo * 1.7));
        if (!aco && tt < t) { col = mix(col, col * vec3(.93, 1., .80) + vec3(.012, .02, .004), liquido); col += vec3(.9, 1., .85) * pow(max(f - .80, 0.) * 1.5, 3.) * liquido * .5; } }
    }
    if (!hit && sang.w > .01) { vec3 w = ro + rd * ((sang.z - ro.z) / rd.z); col = mix(col, vec3(.13, .003, .006), smoothstep(sang.w + .9, sang.w + .5, length(w.xy - sang.xy))); }
    if (hit) col *= luz;
    col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14);
    col = pow(clamp(col, 0., 1.), vec3(1. / 2.2)); col *= 1. - .45 * mascara * smoothstep(.55, 1., r2);
    cor = vec4(mix(vec3(.0078, .0392, .0941), col, borda), 1.);
  }`;
  const VM = `#version 300 es
  ${CAM}
  in vec3 p, n; in float k; out vec3 q, m; flat out float c; out float cs;
  void main(){ vec3 w = p * PASSO; q = w; m = n; c = k; cs = k; vec3 d = w - ro; vec3 e = vec3(dot(d, cr), dot(d, cu), dot(d, cf));
    gl_Position = vec4(e.x * dcam / campo / asp.x, e.y * dcam / campo / asp.y, (e.z - dcam) / 30. * e.z, e.z); }`.replace('PASSO', '.001');
  const FM = `#version 300 es
  precision highp float; ${CAM}
  in vec3 q, m; flat in float c; in float cs; out vec4 cor; uniform float vidro; uniform vec3 pal[5];
  void main(){ vec3 n = normalize(m), v = normalize(ro - q); float nv = abs(dot(n, v));
    if (vidro > .5) { float f = pow(1. - nv, 2.2); cor = vec4(mix(vec3(.10, .36, .56), vec3(.70, .90, 1.), f) * (.10 + .85 * f), 1.) * .62; return; }
    if (dot(n, v) < 0.) n = -n; vec3 L = normalize(v + cr * .5 + cu * .6); vec3 b = pal[int(c + .5)];
    vec3 k = b * (.16 + .9 * max(dot(n, L), 0.)) + vec3(1.) * pow(max(dot(n, normalize(L + v)), 0.), 42.) * .35 + b * pow(1. - nv, 3.) * .5; cor = vec4(pow(k, vec3(1. / 2.2)), 1.); }`;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, f] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(t); gl.shaderSource(s, f); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  let P1, P2, vaoTela, malhas = {}, tx = {}, poeira;

  // ---------- carga ----------
  async function carregar() {
    const r = await fetch(jogo.dataset.dente); if (!r.ok) throw new Error('dados ' + r.status);
    const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const n = new Uint32Array(b, 0, 1)[0]; D = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    const tipos = { u1: Uint8Array, i1: Int8Array, i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
    const pega = (k) => { const [o, q, t] = D.partes[k]; return new tipos[t](b, 4 + n + o, q); };
    N = D.n; mat = pega('mat'); const ba = pega('sdb'), al = pega('sda'), ac = new Int32Array(ba.length), PX = N[0], PY = N[0] * N[1];
    for (let i = 0; i < ac.length; i++) { const k = ba[i] | al[i] << 8; ac[i] = k & 1 ? -(k + 1) / 2 : k / 2; }
    for (let i = 0; i < ac.length; i++) if (i % PX) ac[i] += ac[i - 1];
    for (let i = 0; i < ac.length; i++) if (i % PY >= PX) ac[i] += ac[i - PX];
    for (let i = PY; i < ac.length; i++) ac[i] += ac[i - PY];
    sd0 = Float32Array.from(ac, (k) => k * D.passo); sd = sd0.slice(); NM = D.nm; H = D.h; LO = D.lo; HM = H * 2;
    P1 = prog(VS, FS); P2 = prog(VM, FM);
    vaoTela = gl.createVertexArray(); gl.bindVertexArray(vaoTela); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const la = gl.getAttribLocation(P1.p, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const t3 = (u, f, f2, d, a, ty = gl.UNSIGNED_BYTE) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_3D, t); gl.texImage3D(gl.TEXTURE_3D, 0, f, ...d, 0, f2, ty, a);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE); return t; };
    tx.s = t3(0, gl.R16F, gl.RED, N, sd, gl.FLOAT); tx.m = t3(1, gl.RGB8, gl.RGB, NM, mat);
    poeira = new Uint8Array(N[0] * N[1]); tx.p = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tx.p); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N[0], N[1], 0, gl.RED, gl.UNSIGNED_BYTE, poeira);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of ['c', 'r']) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const t = pega(k + 't');
      const poe = (nome, a, tam, tipo, norm) => { const l = gl.getAttribLocation(P2.p, nome); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, tipo, norm, 0, 0); };
      poe('p', pega(k + 'v'), 3, gl.SHORT, false); poe('n', pega(k + 'n'), 3, gl.BYTE, true); if (k === 'c') poe('k', pega('cor'), 1, gl.UNSIGNED_BYTE, false);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW);
      malhas[k] = { vao, n: t.length, tipo: t.BYTES_PER_ELEMENT === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT };
    }
    gl.bindVertexArray(null);
  }

  // ---------- volume no processador ----------
  const idx = (x, y, z) => x + N[0] * (y + N[1] * z);
  function valor(p) {
    const f = [0, 1, 2].map((i) => (p[i] - LO[i]) / H - .5), i = f.map(Math.floor);
    if (i[0] < 0 || i[1] < 0 || i[2] < 0 || i[0] >= N[0] - 1 || i[1] >= N[1] - 1 || i[2] >= N[2] - 1) return .3;
    const [a, b, c] = [f[0] - i[0], f[1] - i[1], f[2] - i[2]], o = idx(...i), X = 1, Y = N[0], Z = N[0] * N[1];
    const q = (k) => (sd[k] * (1 - a) + sd[k + X] * a) * (1 - b) + (sd[k + Y] * (1 - a) + sd[k + Y + X] * a) * b;
    return q(o) * (1 - c) + q(o + Z) * c;
  }
  const tecido = (p) => { const i = [0, 1, 2].map((k) => lim(Math.floor((p[k] - LO[k]) / HM), 0, NM[k] - 1)), o = 3 * (i[0] + NM[0] * (i[1] + NM[1] * i[2])); return { esm: mat[o] / 255, polpa: mat[o + 1] / 255 * 2.5, parede: mat[o + 2] / 255 * 3 }; };
  function normal(p) { const k = .1; return uni([0, 1, 2].map((i) => { const a = p.slice(), b = p.slice(); a[i] += k; b[i] -= k; return valor(a) - valor(b); })); }
  function raio(x, y) {                                            // pixel do palco -> ponto na superfície
    const w = tela.clientWidth, h = tela.clientHeight, m = Math.min(w, h), sx = (2 * x - w) / m, sy = (h - 2 * y) / m;
    const rd = uni(soma(soma(cam.f.map((k) => k * cam.d), cam.r, sx * cam.campo), cam.u, sy * cam.campo));
    let t = cam.d - 12; for (let i = 0; i < 160; i++) { const p = soma(cam.o, rd, t), d = valor(p); if (d < .006) { const n = normal(p); return { p: soma(p, n, -d), rd, n }; } t += Math.max(d * .92, .012); if (t > cam.d + 9) break; }
    return null;
  }
  function gastar(c, eixo, r, comp, cone, passo) {                               // retira uma cápsula do volume; devolve mm³ e a menor parede tocada
    const f = soma(c, eixo, comp), a = [], b = [], rm = r + cone * comp;
    for (let i = 0; i < 3; i++) { a[i] = lim(Math.floor((Math.min(c[i], f[i]) - rm - .2 - LO[i]) / H), 0, N[i] - 1); b[i] = lim(Math.ceil((Math.max(c[i], f[i]) + rm + .2 - LO[i]) / H), 0, N[i] - 1); }
    let tirou = 0, parede = 9, mudou = false;
    for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0], o = idx(a[0], y, z); x <= b[0]; x++, o++) {
      const p = [LO[0] + (x + .5) * H, LO[1] + (y + .5) * H, LO[2] + (z + .5) * H], q = soma(p, c, -1), t = lim(esc(q, eixo), 0, comp);
      const v = r + cone * t - Math.hypot(q[0] - eixo[0] * t, q[1] - eixo[1] * t, q[2] - eixo[2] * t), velho = sd[o];
      if (v > velho) { const n = Math.min(v, .6, velho + passo); sd[o] = n; mudou = true; const oc = (k) => lim(.5 - k / H, 0, 1); tirou += oc(velho) - oc(n); if (velho < 0 && n >= 0 && p[2] < 1.2) parede = Math.min(parede, tecido(p).parede); }
    }
    if (mudou) {
      const w = b[0] - a[0] + 1, h = b[1] - a[1] + 1, d = b[2] - a[2] + 1;
      gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, N[0]); gl.pixelStorei(gl.UNPACK_IMAGE_HEIGHT, N[1]);
      gl.texSubImage3D(gl.TEXTURE_3D, 0, ...a, w, h, d, gl.RED, gl.FLOAT, sd, idx(...a));
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_IMAGE_HEIGHT, 0); sujo = true;
    }
    return { mm3: tirou * H ** 3, parede };
  }
  function preparar() {                                            // dente novo; no nível calcificado, tampa a entrada do MV2
    sd.set(sd0);
    if (e.nivel === 'calcificado') for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) {
      const p = [LO[0] + (x + .5) * H, LO[1] + (y + .5) * H, LO[2] + (z + .5) * H]; if (p[0] < .3 || p[2] > .3 || p[2] < -1.5 || p[1] < -.3 || p[1] > 1.95) continue;
      if (tecido(p).polpa > .1) continue;
      const k = Math.max(Math.abs(p[0] - 1.4) - 1.05, Math.abs(p[1] - .85) - 1.05, Math.abs(p[2] + .6) - .85), o = idx(x, y, z); sd[o] = Math.min(sd[o], lim(k, -.6, .6));
    }
    gl.activeTexture(gl.TEXTURE0); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, ...N, gl.RED, gl.FLOAT, sd);
    poeira.fill(0); mandaPoeira(); Object.assign(e, { tempo: 0, tirado: 0, calor: 0, trava: 0, hipo: 3, erros: 0, quente: 0, pistas: 0, molhado: .35, limpa: 0, liquido: 0, aberto: 0, avisos: {}, pedal: false, incl: [0, 0], zoom: 0, temPonta: false, como: '', feito: new Set(), achados: new Set(), corante: 2, brilho: 0, fimBrilho: 0, linhas: false });
    e.abre0 = 1; e.abre0 = Math.max(1, bloqueio()); bolhas.length = 0;
  }
  function mandaPoeira() { gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N[0], N[1], gl.RED, gl.UNSIGNED_BYTE, poeira); sujo = true; }
  const alvo = () => D.canais.MV2[1];
  const DIRS = [[0, 0, 1]]; for (const g of [5, 9]) for (let k = 0; k < 12; k++) { const a = g * Math.PI / 180, b = k * Math.PI / 6; DIRS.push([Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]); }
  function bloqueio() {                                            // quanta dentina ainda separa a visão da entrada do MV2
    const c = alvo(); let m = 1e9;
    for (const d of DIRS) { let n = 0; for (let s = .15; s < 5.5; s += .08) if (valor(soma(c, d, s)) < .03) n++; m = Math.min(m, n); }
    return m;
  }

  // ---------- câmera e desenho ----------
  function camera() {
    let f, u, c, campo, d = 46;
    if (e.fase === 'jogo') {
      const [a, b] = e.incl; f = uni([Math.sin(a), Math.sin(b), -Math.cos(a) * Math.cos(b)]); u = [0, 1, 0]; campo = vis().campo; c = vis().c; d = 120;
    } else {
      const s = Math.sin(e.alt), k = Math.cos(e.alt); f = [-Math.sin(e.giro) * k, -Math.cos(e.giro) * k * -1, -s]; u = [0, 0, 1];
      const raso = tela.clientWidth < tela.clientHeight;
      if (e.fase === 'capa') { c = [0, 0, 1.6]; campo = raso ? 10 : 7.4; } else { c = [0, -1, -2.4]; campo = raso ? 11.5 : 10.8; }
    }
    const r = uni(vet(f, u)), up = vet(r, f), w = tela.clientWidth, h = tela.clientHeight;
    if (e.fase === 'capa' && w > h * 1.15) c = soma(c, r, -campo * (w / h) * .36);
    if (e.fase === 'fim' && w > h * 1.15) c = soma(c, r, campo * (w / h) * (h < 520 ? .46 : .3)); else if (e.fase === 'fim') { const livre = Math.max(140, $('.resultado').offsetTop - 20), s = Math.min(Math.min(w, h) / 2 / campo, livre / 20.5); campo = Math.min(w, h) / 2 / s; c = soma(c, up, -(h / 2 - livre / 2 - 14) / s); }   // o dente cabe acima do texto
    if (e.fase === 'capa' && w <= h * 1.15) c = soma(c, up, -campo * (h / w) * .46);
    cam = { o: soma(c, f, -d), r, u: up, f, campo, d };
  }
  function projeta(p) { const q = soma(p, cam.o, -1), z = esc(q, cam.f), m = Math.min(tela.clientWidth, tela.clientHeight) / 2; return [tela.clientWidth / 2 + esc(q, cam.r) * cam.d / z / cam.campo * m, tela.clientHeight / 2 - esc(q, cam.u) * cam.d / z / cam.campo * m]; }
  function comuns(u) { const w = tela.width, h = tela.height, m = Math.min(w, h); gl.uniform3fv(u.ro, cam.o); gl.uniform3fv(u.cr, cam.r); gl.uniform3fv(u.cu, cam.u); gl.uniform3fv(u.cf, cam.f); gl.uniform1f(u.campo, cam.campo); gl.uniform1f(u.dcam, cam.d); gl.uniform2f(u.asp, w / m, h / m); }
  const PAL = [.62, .74, .86, .97, .72, .16, .93, .09, .10, .16, .66, .52, .10, .50, .86];
  function desenhar(t) {
    camera(); gl.viewport(0, 0, tela.width, tela.height);
    if (e.fase === 'fim') {
      gl.clearColor(.018, .065, .15, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P2.p); comuns(P2.u); gl.uniform3fv(P2.u.pal, PAL);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.uniform1f(P2.u.vidro, 0); const m = malhas.c; gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, m.tipo, 0);
      if ($('.verdente').checked) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniform1f(P2.u.vidro, 1); gl.bindVertexArray(malhas.r.vao); gl.drawElements(gl.TRIANGLES, malhas.r.n, malhas.r.tipo, 0); gl.depthMask(true); gl.disable(gl.BLEND); }
      gl.disable(gl.DEPTH_TEST); rotulos(); return;
    }
    const u = P1.u, f = FERR[e.ferr]; gl.useProgram(P1.p); comuns(u); gl.disable(gl.DEPTH_TEST);
    gl.uniform1i(u.S, 0); gl.uniform1i(u.M, 1); gl.uniform1i(u.Po, 2); gl.uniform3fv(u.lo, LO); gl.uniform3f(u.ext, N[0] * H, N[1] * H, N[2] * H); gl.uniform3f(u.extm, NM[0] * HM, NM[1] * HM, NM[2] * HM);
    const tr = e.pedal && gastando ? .018 : 0; const T = soma(e.ponta, [Math.random() - .5, Math.random() - .5, Math.random() - .5], tr);
    gl.uniform3fv(u.T, T); gl.uniform3fv(u.A, e.eixo); gl.uniform3fv(u.B, uni(soma(soma(cam.r.map((k) => -k), cam.u, -.8), cam.f, -.3))); gl.uniform4f(u.fa, f.raio, f.raio2, f.dia, f.corte ? 1 : 0); gl.uniform3f(u.fb, f.colo, f.curva, f.haste);
    const vs = e.fase === 'jogo' ? vis() : { luz: 1, eixo: 1, campo: 9 }; gl.uniform1f(u.motor, e.ferr === 'alta' ? 1 : 0); gl.uniform4fv(u.sang, e.sangue || [0, 0, 0, 0]); gl.uniform1f(u.luz, vs.luz); gl.uniform1f(u.coax, vs.eixo); gl.uniform1f(u.brilho, e.fase === 'jogo' ? e.brilho : 0);
    gl.uniform1f(u.liga, e.fase === 'jogo' && e.temPonta ? 1 : 0); gl.uniform1f(u.tempo, t / 1000 % 600); gl.uniform1f(u.molha, e.fase === 'jogo' ? e.molhado : .5); gl.uniform1f(u.mascara, lim((6 - vs.campo) / 1.4, 0, 1));
    gl.uniform1f(u.calc, e.fase === 'jogo' && e.nivel === 'calcificado' ? 1 : 0); gl.uniform1f(u.liquido, e.liquido); gl.uniform1f(u.fino, escala > .45 ? 1 : 0);
    gl.bindVertexArray(vaoTela); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const PONTOS = { MV1: () => D.canais.MV1[0], MV2: () => D.canais.MV2[4], DV: () => D.canais.DV[15], P: () => D.canais.P[9] };
  function rotulos() {                                             // nomes fora do dente, ligados ao canal por uma linha
    const m = Math.min(tela.clientWidth, tela.clientHeight) / 2 / cam.campo, [meio] = projeta([-.2, -1, -2]), folga = Math.min(6.3 * m, tela.clientWidth / 2 - 74);
    for (const el of $$('.rotulo')) { const [x, y] = projeta(PONTOS[el.dataset.c]()), esq = el.dataset.c === 'MV1' || el.dataset.c === 'MV2' ? x < meio - 1.2 * m : x < meio, lx = meio + (esq ? -folga : folga); el.classList.toggle('esq', esq); el.style.transform = `translate(${lx}px, ${y}px)`; el.style.setProperty('--fio', `${Math.max(0, Math.abs(lx - x) - 6)}px`); }
  }
  // ---------- bolhas do hipoclorito ----------
  const bolhas = [];
  function soltarBolhas(dt) {
    if (e.liquido < .3) return;
    for (const [k, q] of [['MV1', 14], ['P', 14], ['DV', 12], ['MV2', e.aberto > .97 ? 26 : 16]]) if (Math.random() < q * dt) {
      let p = D.canais[k][0].slice();
      if (k === 'MV2') p = [1.12, 1.35, -1]; else p = { MV1: [1.35, 2.5, -.6], P: [-.75, -2.7, -.8], DV: [-1.5, 1.4, -.8] }[k];
      bolhas.push({ p: soma(p, [Math.random() - .5, Math.random() - .5, 0], k === 'MV2' ? .22 : .4), r: .018 + Math.random() ** 2 * .06, v: .9 + Math.random() * .9, v2: k === 'MV2' });
    }
  }
  function desenharBolhas(dt) {
    const w = tela.clientWidth, h = tela.clientHeight, z = bolhasTela.width / w; b2.setTransform(1, 0, 0, 1, 0, 0); if (!bolhas.length && !e.linhas && !e.marca) { if (bolhasTela.vivo) b2.clearRect(0, 0, bolhasTela.width, bolhasTela.height); bolhasTela.vivo = false; return; }
    bolhasTela.vivo = true; b2.clearRect(0, 0, bolhasTela.width, bolhasTela.height); b2.scale(z, z); const px = Math.min(w, h) / 2 / cam.campo; if (e.linhas) guias(); if (e.marca) marcar(px);
    for (let i = bolhas.length - 1; i >= 0; i--) {
      const b = bolhas[i]; b.p[2] += b.v * dt; b.p[0] += (Math.random() - .5) * .4 * dt; b.p[1] += (Math.random() - .5) * .4 * dt; if (b.p[2] > 1.35) { b.p[2] = 1.35; b.fim = (b.fim || 0) + dt * .45; b.a ??= Math.random() * 7; b.p[0] += Math.cos(b.a) * dt * .32; b.p[1] += Math.sin(b.a) * dt * .32; } if (b.fim > .5 || e.liquido < .05) { bolhas.splice(i, 1); continue; }
      const [x, y] = projeta(b.p), r = b.r * px; b2.globalAlpha = b.fim ? 1 - b.fim * 2 : .9; b2.beginPath(); b2.arc(x, y, r, 0, 7); b2.fillStyle = 'rgba(226,240,214,.16)'; b2.fill(); b2.lineWidth = Math.max(1, r * .22); b2.strokeStyle = 'rgba(244,255,240,.6)'; b2.stroke();
      b2.beginPath(); b2.arc(x - r * .3, y - r * .35, r * .24, 0, 7); b2.fillStyle = '#fff'; b2.fill();
    }
    b2.globalAlpha = 1;
  }

  function marcar(px) { const [x, y] = projeta(e.marca.p), r = e.marca.r * px; b2.beginPath(); b2.arc(x, y, r, 0, 7); b2.lineWidth = 3; b2.strokeStyle = e.marca.cor; b2.shadowColor = '#020a18'; b2.shadowBlur = 8; b2.stroke(); b2.font = "640 19px 'Archivo Variable', sans-serif"; b2.fillStyle = '#fff'; b2.fillText(e.marca.t, x + r + 9, y + 7); b2.shadowBlur = 0; }
  function guias() {                                               // MV1-DV-P, linha MV1-palatino e a faixa de 1 a 3 mm, do lado mesial
    const a = [1.15, 2.35, -.1], d = [-1.15, 1.15, -.1], p = [-.4, -2.5, -.1], [A, B, C] = [a, d, p].map(projeta), base = Math.atan2(p[1] - a[1], p[0] - a[0]);
    const arco = (r, k) => projeta([a[0] + r * Math.cos(base + k), a[1] + r * Math.sin(base + k), -.1]);
    b2.beginPath(); for (let i = 0; i <= 12; i++) b2.lineTo(...arco(1, -.06 + i * .055)); for (let i = 12; i >= 0; i--) b2.lineTo(...arco(3, -.06 + i * .055)); b2.closePath(); b2.fillStyle = 'rgba(127,214,238,.2)'; b2.fill(); b2.strokeStyle = 'rgba(190,238,250,.95)'; b2.lineWidth = 1.5; b2.stroke();
    b2.strokeStyle = 'rgba(255,255,255,.8)'; b2.beginPath(); b2.moveTo(...A); b2.lineTo(...B); b2.lineTo(...C); b2.stroke(); b2.setLineDash([7, 6]); b2.lineWidth = 2; b2.beginPath(); b2.moveTo(...A); b2.lineTo(...C); b2.stroke(); b2.setLineDash([]);
    b2.font = "620 15px 'Archivo Variable', sans-serif"; b2.fillStyle = '#fff'; b2.shadowColor = '#020a18'; b2.shadowBlur = 6; for (const [t, k, x, y] of [['MV1', A, 8, -8], ['DV', B, -32, -8], ['P', C, 8, 18]]) b2.fillText(t, k[0] + x, k[1] + y); b2.shadowBlur = 0;
  }

  // ---------- som ----------
  let som = null, comSom = false;
  function ligarSom() {
    const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(); g.gain.value = 0; g.connect(c.destination);
    const o = [5150, 5190, 2590].map((f, i) => { const k = c.createOscillator(), v = c.createGain(); k.type = i === 2 ? 'triangle' : 'sine'; k.frequency.value = f; v.gain.value = [.35, .25, .3][i]; k.connect(v).connect(g); k.start(); return k; });
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = b; n.loop = true; f.type = 'bandpass'; f.frequency.value = 6800; f.Q.value = .8; n.connect(f).connect(g); n.start(); som = { c, g, o };
  }
  function somAtivo(toca) { if (!som) return; som.g.gain.setTargetAtTime(comSom && e.pedal && e.ferr !== 'sonda' && e.fase === 'jogo' ? (toca ? .05 : .025) : 0, som.c.currentTime, .03); som.o[0].frequency.setTargetAtTime(toca ? 4700 : 5150, som.c.currentTime, .05); }

  // ---------- regras ----------
  const fala = $('.fala-jogo');
  function dizer(t, tipo = '') { if (fala.textContent !== t) fala.textContent = t; fala.dataset.tipo = tipo; e.msg = performance.now(); }
  const uma = (k, t, tipo) => { if (!e.avisos[k]) { e.avisos[k] = 1; dizer(t, tipo); } };
  let gastando = false, alvoTela = null, ultimoTeste = 0, mexeu = false;
  function passo1(k) { if (e.feito.has(k)) return; e.feito.add(k); for (const li of $$(`[data-passo=${k}]`)) li.classList.add('feito'); }
  function posicionar() {
    if (!alvoTela) return; const q = raio(...alvoTela); if (!q) { e.temPonta = false; return null; }
    const f = FERR[e.ferr]; e.temPonta = true; e.eixo = e.ferr === 'alta' ? cam.f.map((k) => -k) : uni(soma(soma(cam.f.map((k) => -k), cam.r, f.corte ? -.30 : -.13), cam.u, f.corte ? -.24 : -.10)); e.ponta = soma(q.p, q.n, f.raio * .9); return q;
  }
  function desgastar(q, dt) {
    if (e.filme) dt *= e.forca;
    const f = FERR[e.ferr], m = tecido(soma(q.p, q.n, -.1)), duro = m.esm > .5 ? .25 : 1, c = soma(q.p, q.n, f.raio - f.corte * duro * dt), g = gastar(c, q.rd.map((k) => -k), f.raio, Math.min(3, f.dia * .7), (f.raio2 - f.raio) / f.dia, 1.2 * f.corte * duro * dt);   // a dentina recua aos poucos em toda a área de contato
    e.ponta = soma(q.p, q.n, f.raio * .8); e.tirado += g.mm3; mexeu = true; e.molhado = Math.max(.1, e.molhado - dt * .3);
    const cx = Math.floor((q.p[0] - LO[0]) / H), cy = Math.floor((q.p[1] - LO[1]) / H); for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const i = cx + x, j = cy + y; if (i < 0 || j < 0 || i >= N[0] || j >= N[1]) continue; const o = i + N[0] * j; poeira[o] = Math.min(190, poeira[o] + Math.max(0, 1 - Math.hypot(x, y) / 9) * dt * 150 + Math.random() * .6); } mandaPoeira();
    if (e.filme) return g;
    if (q.p[0] > .5 && q.p[1] > .2 && q.p[1] < 2 && q.p[2] < .7) passo1('ultrassom');
    if (g.parede < .16) return acabar('perfurou', q.p);
    if (g.parede < .75) uma('parede' + Math.round(e.tempo / 6), 'Parede fina. Mude de direção antes de perfurar.', 'perigo');
    else if (m.esm > .5) uma('esmalte', 'Isto é esmalte. O MV2 está no assoalho, na parede mesial.');
    else if (dist([q.p[0], q.p[1], 0], [1.1, 1.3, 0]) < .7 && q.p[2] < .3 && m.polpa < .5) uma('cor', 'A dentina escureceu: é a cor do assoalho. Siga essa cor com toques curtos.', 'bom');
    else if (q.p[0] < .1 && q.p[2] < 0 && q.p[1] > -1.5) uma('furca', 'Cuidado: por baixo do assoalho está a furca. Trabalhe na parede mesial.', 'perigo');
  }
  function sondar(q) {
    const seg = (k, r) => D.canais[k].slice(0, 6).some((c) => dist(c, q.p) < r), m = tecido(q.p), xy = (a, b) => Math.hypot(q.p[0] - a, q.p[1] - b);
    if (e.aberto >= 1 && (seg('MV2', .55) || (xy(1.15, 1.3) < .55 && q.p[2] < -.35))) return acabar('achou');
    if (e.aberto < 1 && seg('MV2', .4)) return dizer('A sonda entra, mas torta. Desgaste a dentina mesial até o acesso ficar reto.', 'bom');
    if (q.p[2] < .35 && m.polpa < .5) {
      const orificio = (k, t) => { e.achados.add(k); if (e.achados.size === 3) passo1('mapa'); dizer(e.achados.size === 3 ? t + ' Os três estão nos ângulos entre o assoalho e a parede.' : t, 'bom'); };
      if (xy(1.1, 2.4) < .55) return orificio('MV1', 'A sonda entrou no MV1.');
      if (xy(-1.2, 1.2) < .65) return orificio('DV', 'Este é o canal DV.');
      if (q.p[1] < -1.9) return orificio('P', 'Este é o canal palatino.');
      if (xy(1.1, 1.3) < .75) return dizer(e.aberto > .5 ? 'A sonda prende aqui. Falta pouca dentina.' : 'A sonda prende de leve. Há algo sob esta dentina.', 'bom');
    }
    e.erros++; dizer(q.p[2] > .9 ? 'Parede do acesso. Sonde o assoalho.' : 'Dentina firme. A sonda não prende.');
  }
  function irrigar() { if (e.fase !== 'jogo') return; if (e.fimBrilho) e.fimBrilho = 1; e.limpa = 1; e.molhado = 1; e.calor = Math.max(0, e.calor - .6); e.liquido = Math.min(e.liquido, .99); e.fimLiq = 0; dizer('Campo lavado e aspirado.'); sujo = true; }
  function hipoclorito() { if (e.fase !== 'jogo' || !e.hipo || e.liquido > .1) return; e.hipo--; passo1('bolhas'); e.fimLiq = performance.now() + 6500; e.subindo = true; e.limpa = 1; dizer('Veja de onde sobem as bolhas: onde há tecido, há canal.', 'bom'); painel(); }
  function corar() { if (e.fase !== 'jogo' || !e.corante || e.brilho > .1) return; e.corante--; passo1('corante'); e.limpa = 1; e.fimLiq = 0; e.fimBrilho = performance.now() + 9000; dizer('Fluoresceína sob luz azul: o tecido dos canais brilha em verde.', 'bom'); painel(); }
  function tracar() { if (e.fase !== 'jogo') return; e.linhas = !e.linhas; $('[data-faz=linhas]').setAttribute('aria-pressed', e.linhas); if (e.linhas) { passo1('linhas'); dizer('Procure na faixa azul: de 1 a 3 mm do MV1, rumo ao palatino e para mesial.', 'bom'); } desenharBolhas(0); sujo = true; }
  const NIVEIS = [[850, 'Olho de microscópio'], [650, 'Mão firme'], [400, 'Caminho certo'], [0, 'Vale repetir']];
  function pontos() { const t = e.tempo, d = Math.max(0, e.tirado - (e.nivel === 'real' ? 1.8 : 2.5)); return Math.round(lim(650 - lim((t - 120) * .8, 0, 200) - lim(d * 40, 0, 300) - e.quente * 50 - e.erros * 15, 50, 650) + e.feito.size * 50); }   // técnica até 650, princípios até 350
  const br = (n, c = 1) => n.toFixed(c).replace('.', ','), relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function acabar(como, onde) {
    if (e.como) return;
    e.pedal = false; somAtivo(false); const r = $('.resultado'); e.como = como;
    if (como === 'achou') {
      passo1('sonda');
      const p = pontos(), chave = 'mv2-' + e.nivel; let m = 0; try { m = +localStorage.getItem(chave) || 0; if (p > m) localStorage.setItem(chave, p); } catch { /* sem armazenamento */ }
      r.querySelector('h2').textContent = 'Você achou o MV2'; r.querySelector('.nota-final').textContent = `${p} pontos. ${NIVEIS.find((k) => p >= k[0])[1]}.${m ? ` Seu recorde era ${m}.` : ''}`;
      r.querySelector('.conta').textContent = `Tempo ${relogio(e.tempo)}, ${br(e.tirado)} mm³ de dente removidos, ${e.feito.size} de 7 princípios usados.`; e.placar = p;
      const falta = $$('.resultado .roteiro li:not(.feito)').map((li) => li.textContent.toLowerCase()), fr = r.querySelector('.faltou'); fr.hidden = !falta.length; fr.textContent = `Faltou usar: ${falta.join(', ')}.`;
    } else if (como === 'perfurou') {
      const furca = onde && onde[0] < 1.2; r.querySelector('h2').textContent = 'A raiz perfurou'; r.querySelector('.nota-final').textContent = furca ? 'O desgaste saiu para a furca, onde a parede é mais fina.' : 'O desgaste atravessou a parede externa da raiz.'; r.querySelector('.conta').textContent = 'O MV2 estava em vermelho, na parede mesial, entre o MV1 e o palatino.';
    } else { r.querySelector('h2').textContent = 'Os quatro canais'; r.querySelector('.nota-final').textContent = 'O MV2 está em vermelho, entre o MV1 e o palatino.'; r.querySelector('.conta').textContent = ''; }
    if (como !== 'achou') r.querySelector('.faltou').hidden = true;
    $('.compartilhar').hidden = como !== 'achou'; bolhas.length = 0; e.linhas = false; desenharBolhas(0);
    jogo.classList.add('troca'); setTimeout(() => { e.fase = 'fim'; jogo.dataset.estado = 'fim'; medir(); e.giro = .75; e.alt = .22; jogo.classList.remove('troca'); sujo = true; r.querySelector('h2').focus({ preventScroll: true }); }, calmo ? 0 : 450);
  }
  function comecar(nivel) {
    if (!D) return; sairFilme(); e.nivel = nivel || e.nivel; preparar(); jogo.classList.add('troca');
    setTimeout(() => { e.fase = 'jogo'; jogo.dataset.estado = 'jogo'; jogo.classList.remove('troca'); jogo.scrollIntoView({ block: 'start', behavior: 'auto' }); alvoTela = [tela.clientWidth / 2, tela.clientHeight * .55]; pegar('e6d'); for (const li of $$('[data-passo]')) li.classList.remove('feito'); $('[data-faz=linhas]').setAttribute('aria-pressed', false); medir(); painel(); dizer('A olho nu, quase tudo se perde. Comece pela magnificação: aproxime até o microscópio.'); tela.focus({ preventScroll: true }); sujo = true; }, calmo ? 0 : 350);
  }
  function pegar(f) { e.ferr = f; for (const b of $$('[data-ferr]')) b.setAttribute('aria-pressed', b.dataset.ferr === f); sujo = true; const F = { e6d: 'E6D, em pera: desgasta mais. Boa para a prateleira de dentina.', e2d: 'E2D, cônica: corta de lado e na ponta. Boa para abrir o sulco.', e15: 'The Finder: haste longa e fina, 0,7 mm. Boa para localizar em profundidade.', sonda: 'Toque com a sonda em cada entrada que você reconhecer.' }; if (e.tempo > 1 || f !== 'e6d') dizer(F[f]); }
  function zoom(k) { const a = e.zoom; e.zoom = lim(e.zoom + k, 0, VISAO.length - 1); if (e.zoom === a) return; medir(); painel(); if (e.zoom === 1) dizer('Lupa: melhora, mas a luz ainda não chega ao fundo da câmara.'); if (e.zoom >= 2) { passo1('magnificacao'); uma('micro', 'A luz do microscópio entra reta. O assoalho é mais escuro que as paredes: siga essa cor.', 'bom'); } }
  function inclinar(x, y) { e.incl = [lim(e.incl[0] + x, -.5, .5), lim(e.incl[1] + y, -.5, .5)]; sujo = true; }
  const el = { calor: $('.calor i'), tempo: $('.tempo'), tirado: $('.tirado'), hipo: $('.resta'), cor: $('.resta-cor') };
  function painel() { el.calor.style.transform = `scaleX(${lim(e.calor, 0, 1)})`; el.calor.parentNode.parentNode.classList.toggle('quente', e.calor > .7 || e.trava > 0); el.tempo.textContent = relogio(e.tempo); el.tirado.textContent = br(e.tirado) + ' mm³'; el.hipo.textContent = e.hipo; $('[data-faz=hipo]').disabled = !e.hipo; el.cor.textContent = e.corante; $('[data-faz=corante]').disabled = !e.corante; $('.visao').textContent = VISAO[e.zoom].nome; $('[data-faz=mais]').disabled = e.zoom === VISAO.length - 1; $('[data-faz=mais]').classList.toggle('chama', e.zoom < 2); $('[data-faz=menos]').disabled = e.zoom === 0; }
  const DICAS = [[30, 'Os canais se abrem na junção do assoalho com a parede, nos ângulos. Confira os três com a sonda.'], [65, 'Ligue as linhas-guia. O MV2 fica entre o MV1 e o palatino, para mesial.'], [100, 'A borda clara de dentina na parede mesial esconde a entrada. Desgaste essa borda.'], [140, 'Faça o teste do hipoclorito ou da fluoresceína para ver onde há tecido.'], [190, 'Desgaste até 2 mm em profundidade, cerca de 1 mm a palatino do MV1.']];
  // ---------- animação dos erros ----------
  const rampa = (s, a, b) => { const k = lim((s - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const MESIAL = [1.1, 1.35, 0], CENTRO = [-.1, .1, 0];
  function olhar(campo, c, x) { const det = e.vista?.det; e.vista = { campo, c, det: 0, luz: 1, eixo: 1, ...x }; if (det !== e.vista.det) medir(); }
  function limpar() { sd.set(sd0); gl.activeTexture(gl.TEXTURE0); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, ...N, gl.RED, gl.FLOAT, sd); poeira.fill(0); mandaPoeira(); Object.assign(e, { sangue: null, marca: null, linhas: false, brilho: 0, fimBrilho: 0, limpa: 0, liquido: 0, fimLiq: 0, molhado: .35, temPonta: false, pedal: false }); }
  function mover(f, p, dt, o = {}) {                               // leva o instrumento a um ponto; sobe e lado em mm; corta = força do desgaste
    e.ferr = f; camera(); alvoTela = projeta(p); const q = posicionar(); let g = null; e.pedal = !!(o.corta && q);
    if (e.pedal) { gastando = true; e.forca = o.corta; g = desgastar(q, dt); }
    const l = o.lado || 0; e.ponta = soma(soma(soma(e.ponta, e.eixo, o.sobe || 0), cam.r, -l), cam.u, -.8 * l); return { q, g };
  }
  const tremor = (s, k = .16) => [k * Math.sin(s * 5), k * 1.5 * Math.sin(s * 2.7), 0];
  const CENAS = [
    { nome: 'Cinco erros que escondem o MV2', dur: 3.4, falas: [[0, 'O mesmo dente, visto de cima.']], ini: limpar, anda: (s) => olhar(5.6 - .9 * rampa(s, 0, 3.4), [0, -.4, .2]) },
    { nome: 'Alta rotação', dur: 14, ini: limpar, falas: [[0, 'A caneta entra, e a cabeça tampa o assoalho.'], [3.6, 'A partir daqui, você corta sem ver.'], [6.6, 'Quando ela sai, o estrago já está feito.'], [10, 'Com a ponta ultrassônica, você vê enquanto desgasta.', 1]],
      anda: (s, dt) => {
        olhar(9.4 - 4.9 * rampa(s, 2, 5.2), [0, -.4, .3]);
        if (s < 9.6) { const sai = rampa(s, 6.4, 7.6), longe = 1 - rampa(s, 0, 1.8) + sai; if (longe < 1.98) mover('alta', CENTRO, dt, { sobe: 5 * longe, lado: 13 * longe, corta: s > 2.6 && s < 6 ? 2.6 : 0 }); if (sai >= 1) e.temPonta = false; if (s > 5.2) e.sangue = [-.1, .1, -3, 1.35 * rampa(s, 5.2, 7)]; if (s > 7.7) e.marca = { p: [-.1, .1, -.3], r: 1.15, t: 'Perfuração', cor: '#ff9a8f' }; }
        else { if (e.sangue) limpar(); const entra = 1 - rampa(s, 9.6, 10.6); olhar(4.5, [0, -.4, .3]); mover('e15', soma(MESIAL, tremor(s)), dt, { sobe: 4 * entra, lado: 4 * entra, corta: s > 10.7 ? .8 : 0 }); }
      } },
    { nome: 'Sem magnificação', dur: 9.5, ini: limpar, falas: [[0, 'A olho nu, a sonda procura no escuro. O MV2 foi achado em 17,2% dos primeiros molares.'], [5, 'Com o microscópio, em 71,1%.', 1]],
      anda: (s, dt) => { const k = rampa(s, 4.4, 6.4); if (s < 4.4) olhar(11, [-.2, -.3, 1], { det: .085, luz: .62, eixo: 0 }); else olhar(11 - 7.4 * k, mistura([-.2, -.3, 1], [.35, .55, 0], k), { luz: .62 + .38 * k, eixo: k });
        const P = [[0, .4, 0], [-.5, -.9, 0], [.5, -.4, 0], [1.05, 1.5, 0]], i = Math.min(3, Math.floor(s / 1.45)), j = Math.max(0, i - 1), u = rampa(s - i * 1.45, 0, .5); mover('sonda', mistura(P[j], P[i], u), dt, { sobe: 1.4 * Math.abs(Math.sin(Math.min(s, 5.8) * Math.PI / 1.45)) ** 2 }); if (s > 7) e.marca = { p: [1.05, 1.45, -.2], r: .5, t: 'MV2', cor: '#a9e6f7' }; } },
    { nome: 'Desgastar para a furca', dur: 11, ini: limpar, falas: [[0, 'O centro do assoalho parece um bom lugar para procurar.'], [3.2, 'Embaixo dele está a furca.'], [6.6, 'O MV2 fica para mesial, entre o MV1 e o palatino.', 1]],
      anda: (s, dt) => { if (s < 6.4) { olhar(4.4 - 1.1 * rampa(s, .5, 4), [0, -.15, 0]); const sai = rampa(s, 4.8, 5.6); mover('e6d', soma(CENTRO, tremor(s, .1)), dt, { sobe: 5 * (1 - rampa(s, 0, .9) + sai), lado: 5 * (1 - rampa(s, 0, .9) + sai), corta: s > 1 && s < 4.6 ? 3.4 : 0 }); if (s > 3.8) e.sangue = [-.1, .1, -3, 1.1 * rampa(s, 3.8, 5)]; if (sai >= 1) e.temPonta = false; }
        else { if (e.sangue) { limpar(); e.linhas = true; } olhar(4.4, [0, -.4, .2]); const entra = 1 - rampa(s, 7.4, 8.4); if (s > 7.4) mover('e2d', soma(MESIAL, tremor(s)), dt, { sobe: 4 * entra, lado: 4 * entra, corta: s > 8.5 ? .7 : 0 }); } } },
    { nome: 'Desgastar a seco', dur: 11, ini: limpar, falas: [[0, 'Sem água, o pó cobre o assoalho e o dente esquenta.'], [5.6, 'Pare, irrigue e olhe de novo.', 1]],
      anda: (s, dt) => { olhar(3.6, [.3, .45, 0]); const sai = rampa(s, 5.2, 5.9), volta = rampa(s, 8.2, 9), fora = 1 - rampa(s, 0, .7) + sai - volta; e.calor = lim(s < 5.2 ? s / 5 : 1 - (s - 5.6) / 1.4, 0, 1);
        if (s > 5.8 && s < 6 && !e.limpa) { e.limpa = 1; e.molhado = 1; } mover('e6d', soma([.75, .7, 0], [.55 * Math.sin(s * 2.1), .95 * Math.sin(s * 1.3), 0]), dt, { sobe: 5 * fora, lado: 5 * fora, corta: s > .8 && s < 5 ? .55 : s > 9.1 ? .3 : 0 });
        if (s < 5.2) for (let i = 0; i < 900; i++) { const o = Math.floor(Math.random() * poeira.length); poeira[o] = Math.min(175, poeira[o] + 26); } } },
    { nome: 'Parar no terceiro canal', dur: 13.5, ini: limpar, falas: [[0, 'MV1, DV e palatino. Três canais: acabou?'], [4.8, 'Em tomografias, 73,8% desses dentes tinham um quarto.'], [8.6, 'Desgaste a borda mesial e confira com a fluoresceína.', 1]],
      anda: (s, dt) => { olhar(4.4 - 1.3 * rampa(s, 5, 8), mistura([0, -.4, .2], [.4, .6, -.2], rampa(s, 5, 8)));
        if (s < 4.8) { const P = [[1.05, 2.35, 0], [-1.1, 1.1, 0], [-.35, -2.5, 0]], i = Math.min(2, Math.floor(s / 1.5)), j = Math.max(0, i - 1); mover('sonda', mistura(P[j], P[i], rampa(s - i * 1.5, 0, .5)), dt, { sobe: 1.6 * (1 - rampa(s - i * 1.5, .3, .7)) }); e.marca = { p: P[i], r: .55, t: ['MV1', 'DV', 'Palatino'][i], cor: '#fff' }; }
        else if (s < 9.4) { e.marca = null; const fora = 1 - rampa(s, 4.9, 5.7) + rampa(s, 8.7, 9.3); mover('e15', soma([1.32, 1.26, 0], [.12 * Math.sin(s * 5), .2 * Math.sin(s * 2.3), 0]), dt, { sobe: 5 * fora, lado: 5 * fora, corta: s > 5.6 && s < 8.6 ? 4.5 : 0 }); }
        else { e.temPonta = false; e.pedal = false; if (!e.brilho) { e.limpa = 1; } e.brilho = Math.max(.02, rampa(s, 9.4, 10.2)); if (s > 10.4) e.marca = { p: [1.3, 1.46, -1.4], r: .48, t: 'MV2', cor: '#fff' }; } } },
  ];
  const painelFilme = $('.aula');
  function entrarCena(i) { const F = e.filme, C = CENAS[i]; Object.assign(F, { i, s: 0, fala: -1 }); C.ini(); painelFilme.querySelector('h2').textContent = i ? `${i}. ${C.nome}` : C.nome; painelFilme.classList.toggle('mostra-calor', i === 4); for (const [k, b] of [...painelFilme.querySelectorAll('.trilho i')].entries()) b.style.setProperty('--k', k < i - 1 ? 1 : 0); }
  function filmar(dt) {
    const F = e.filme, C = CENAS[F.i]; F.s += dt; C.anda(F.s, dt); let k = 0; C.falas.forEach((f, i) => { if (F.s >= f[0]) k = i; });
    if (k !== F.fala) { F.fala = k; const p = painelFilme.querySelector('.aula-fala'); p.textContent = C.falas[k][1]; p.classList.toggle('certo', !!C.falas[k][2]); }
    if (F.i) painelFilme.querySelectorAll('.trilho i')[F.i - 1].style.setProperty('--k', lim(F.s / C.dur, 0, 1)); if (F.i === 4) painelFilme.querySelector('.calor i').style.transform = `scaleX(${e.calor})`;
    if (F.s >= C.dur) proxima();
  }
  function proxima() {
    const F = e.filme; if (!F || F.fim) return; F.pausa = false; $('[data-faz=pausa]').textContent = 'Pausar'; e.pedal = false;
    if (F.i + 1 < CENAS.length) { entrarCena(F.i + 1); return; }
    F.fim = true; somAtivo(false); painelFilme.classList.add('acabou'); for (const b of painelFilme.querySelectorAll('.trilho i')) b.style.setProperty('--k', 1); painelFilme.querySelector('h2').textContent = 'Agora é a sua vez'; const p = painelFilme.querySelector('.aula-fala'); p.textContent = 'Ache o MV2 sem cair em nenhum dos cinco.'; p.classList.add('certo'); painelFilme.querySelector('.botao').focus({ preventScroll: true });
  }
  function abrirFilme() {
    if (!D) return; const nivel = e.filme ? e.filme.nivel : e.nivel; painelFilme.classList.remove('acabou'); $('[data-faz=pausa]').textContent = 'Pausar'; e.nivel = 'real'; preparar(); e.fase = 'jogo'; e.filme = { nivel }; jogo.dataset.estado = 'filme'; e.vista = null; olhar(5.6, [0, -.4, .2]); medir(); entrarCena(0); jogo.scrollIntoView({ block: 'start', behavior: 'auto' }); sujo = true;
  }
  function sairFilme() { if (!e.filme) return; e.nivel = e.filme.nivel; Object.assign(e, { filme: null, vista: null, sangue: null, marca: null, pedal: false }); somAtivo(false); }
  // ---------- laço ----------
  let antes = 0, painelT = 0, visivel = true, lentos = 0, rapidos = 0;
  function quadro(t) {
    requestAnimationFrame(quadro); const cru = (t - antes) / 1000, dt = Math.min(.05, cru); antes = t; if (!D || !visivel || document.hidden || jogo.dataset.estado === 'falha') return;
    let anima = false; gastando = false;
    if (e.fase === 'jogo') {
      if (e.filme) { if (!e.filme.pausa && !e.filme.fim) filmar(dt); anima = !e.filme.pausa; somAtivo(gastando); } else {
      camera(); e.tempo += dt; if (teclas.size) moverTeclas(dt);
      const q = posicionar(); e.trava = Math.max(0, e.trava - dt);
      if (e.pedal && q && e.ferr !== 'sonda' && !e.trava) { gastando = true; desgastar(q, dt); if (e.fase !== 'jogo') return; e.calor += dt * .2; if (e.calor >= 1) { e.trava = 2.5; e.quente++; dizer('Aqueceu demais. Pare e irrigue. Use toques curtos.', 'perigo'); } } else e.calor = Math.max(0, e.calor - dt * .28);
      somAtivo(gastando); anima = e.pedal; }
      if (e.limpa > 0) { e.limpa = Math.max(0, e.limpa - dt * 1.6); for (let i = 0; i < poeira.length; i++) poeira[i] *= .86; if (!e.limpa) poeira.fill(0); mandaPoeira(); }
      if (e.fimLiq) { e.liquido = t < e.fimLiq ? Math.min(1, e.liquido + dt * 2) : e.liquido - dt * 1.4; if (e.liquido <= 0) { e.liquido = 0; e.fimLiq = 0; } } else if (e.liquido > 0) e.liquido = Math.max(0, e.liquido - dt * 2);
      if (e.liquido > 0) { soltarBolhas(dt); anima = true; } if (bolhas.length || bolhasTela.vivo || e.linhas || e.marca) desenharBolhas(dt);
      if (e.fimBrilho) { e.brilho = t < e.fimBrilho ? Math.min(1, e.brilho + dt * 2.2) : e.brilho - dt * 1.6; if (e.brilho <= 0) { e.brilho = 0; e.fimBrilho = 0; } anima = true; }
      if (!e.filme) {
      if (mexeu && t - ultimoTeste > 220) { ultimoTeste = t; mexeu = false; e.aberto = 1 - bloqueio() / e.abre0; if (e.aberto >= 1) uma('aberto', 'Apareceu uma entrada. Pegue a sonda e toque nela.', 'bom'); else if (e.aberto > .55) uma('quase', e.ferr === 'e15' ? 'Você está perto. Siga com toques curtos.' : 'Você está perto. Passe para a The Finder.', 'bom'); }
      for (const [s, d] of DICAS) if (e.tempo > s && e.aberto < 1 && t - e.msg > 6000) uma('d' + s, d);
      if (t - painelT > 120) { painelT = t; painel(); } }
    } else if (!arrasta && !calmo) { e.giro += dt * (e.fase === 'capa' ? .16 : .22); anima = true; }
    if (anima || sujo) {
      sujo = false; desenhar(t);
      if (anima && cru < .3) { if (cru > 1 / 24) { rapidos = 0; if (++lentos > 8 && escala > .3) { escala *= .82; lentos = 0; medir(); } } else { lentos = Math.max(0, lentos - 1); if (cru < 1 / 50 && ++rapidos > 240 && escala < 1) { escala = Math.min(1, escala * 1.12); rapidos = 0; medir(); } } }
    }
  }
  function medir() { const z = Math.min(devicePixelRatio || 1, 1.75), w = tela.clientWidth, h = tela.clientHeight, v = e.fase === 'jogo' ? vis() : null, k = Math.min(1, Math.sqrt(1.5e6 / (w * h * z * z)), v && v.det ? 2 * v.campo / v.det / (Math.min(w, h) * z) : 1) * escala; tela.width = Math.max(2, Math.round(w * z * k)); tela.height = Math.max(2, Math.round(h * z * k)); tela.style.filter = v && v.det ? `blur(${(v.det * Math.min(w, h) / v.campo / 4).toFixed(1)}px)` : ''; bolhasTela.width = w * z; bolhasTela.height = h * z; if (e.linhas) { camera(); desenharBolhas(0); } sujo = true; }

  // ---------- comandos ----------
  let arrasta = null, espera = 0; const teclas = new Set(), dedos = new Map();
  const local = (ev, sobe = 0) => { const r = tela.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top - sobe]; };
  tela.addEventListener('pointerdown', (ev) => {
    if (e.fase === 'fim' || (e.fase === 'jogo' && ev.button === 2)) { arrasta = [ev.clientX, ev.clientY]; tela.setPointerCapture(ev.pointerId); return; }
    if (e.fase !== 'jogo') return; ev.preventDefault(); tela.focus({ preventScroll: true }); tela.setPointerCapture(ev.pointerId); const dedo = ev.pointerType === 'touch'; dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (dedos.size === 2) { clearTimeout(espera); e.pedal = false; return; }
    alvoTela = local(ev, dedo ? 62 : 0); sujo = true; if (e.ferr === 'sonda') { if (!dedo) { const q = posicionar(); if (q) sondar(q); } return; }
    if (dedo) espera = setTimeout(() => { e.pedal = true; }, 260); else e.pedal = true;
  });
  tela.addEventListener('pointermove', (ev) => {
    if (arrasta) { const dx = ev.clientX - arrasta[0], dy = ev.clientY - arrasta[1]; arrasta = [ev.clientX, ev.clientY]; if (e.fase === 'jogo') inclinar(-dx * .004, dy * .004); else { e.giro += dx * .008; e.alt = lim(e.alt + dy * .006, -.5, 1.4); } sujo = true; return; }
    if (e.fase !== 'jogo') return;
    if (dedos.size === 2 && dedos.has(ev.pointerId)) { const a = dedos.get(ev.pointerId); inclinar(-(ev.clientX - a[0]) * .003, (ev.clientY - a[1]) * .003); dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); return; }
    alvoTela = local(ev, ev.pointerType === 'touch' ? 62 : 0); sujo = true;
  });
  const solta = (ev) => { clearTimeout(espera); if (e.fase === 'jogo' && ev.type === 'pointerup' && ev.pointerType === 'touch' && e.ferr === 'sonda' && dedos.size === 1) { const q = posicionar(); if (q) sondar(q); } dedos.delete(ev.pointerId); arrasta = null; e.pedal = false; sujo = true; };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta); tela.addEventListener('contextmenu', (ev) => ev.preventDefault());
  tela.addEventListener('wheel', (ev) => { if (e.fase !== 'jogo' || !ev.ctrlKey) return; ev.preventDefault(); zoom(ev.deltaY < 0 ? 1 : -1); }, { passive: false });
  function moverTeclas(dt) { const v = 190 * dt, a = alvoTela || [tela.clientWidth / 2, tela.clientHeight / 2], k = (n) => teclas.has(n) ? 1 : 0; alvoTela = [lim(a[0] + v * (k('ArrowRight') - k('ArrowLeft')), 0, tela.clientWidth), lim(a[1] + v * (k('ArrowDown') - k('ArrowUp')), 0, tela.clientHeight)]; const i = .8 * dt; inclinar(i * (k('d') - k('a')), i * (k('w') - k('s'))); sujo = true; }
  tela.addEventListener('keydown', (ev) => {
    if (e.filme || e.fase !== 'jogo' || ev.ctrlKey || ev.metaKey || ev.altKey) return; const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    if (/^Arrow|^[wasd]$/.test(k)) teclas.add(k); else if (k === ' ') { if (e.ferr === 'sonda') { if (!ev.repeat) { const q = posicionar(); if (q) sondar(q); } } else e.pedal = true; }
    else if (k === '1') pegar('e6d'); else if (k === '2') pegar('e2d'); else if (k === '3') pegar('e15'); else if (k === '4') pegar('sonda'); else if (k === 'f') corar(); else if (k === 'l') tracar(); else if (k === 'i') irrigar(); else if (k === 'h') hipoclorito(); else if (k === '+' || k === '=') zoom(1); else if (k === '-') zoom(-1); else return; ev.preventDefault();
  });
  tela.addEventListener('keyup', (ev) => { teclas.delete(ev.key.length === 1 ? ev.key.toLowerCase() : ev.key); if (ev.key === ' ') e.pedal = false; });
  const larga = () => { teclas.clear(); e.pedal = false; somAtivo(false); }; tela.addEventListener('blur', larga); addEventListener('blur', larga); document.addEventListener('visibilitychange', larga);
  const faz = {
    erros: abrirFilme, pausa: () => { const F = e.filme; F.pausa = !F.pausa; e.pedal = false; somAtivo(false); $('[data-faz=pausa]').textContent = F.pausa ? 'Continuar' : 'Pausar'; }, pular: () => proxima(),
    comecar: () => comecar($('[name=nivel]:checked').value), denovo: () => comecar(), ver: () => acabar('viu'), irrigar, hipo: hipoclorito, corante: corar, linhas: tracar, mais: () => zoom(1), menos: () => zoom(-1),
    cima: () => inclinar(0, .12), baixo: () => inclinar(0, -.12), esq: () => inclinar(-.12, 0), dir: () => inclinar(.12, 0), centro: () => { e.incl = [0, 0]; sujo = true; },
    som: (b) => { comSom = !comSom; if (comSom && !som) ligarSom(); som.c.resume(); b.setAttribute('aria-pressed', comSom); },
    tela: () => { if (document.fullscreenElement) document.exitFullscreen(); else jogo.requestFullscreen?.().catch(() => {}); },
    capa: () => { sairFilme(); e.fase = 'capa'; jogo.dataset.estado = 'capa'; medir(); e.alt = .95; sujo = true; preparar(); },
    mandar: async (b) => { const t = `Achei o MV2 de um dente 16 em ${relogio(e.tempo)}: ${e.placar} pontos.`, u = location.href.split('#')[0]; try { if (navigator.share) await navigator.share({ title: 'Ache o MV2', text: t, url: u }); else { await navigator.clipboard.writeText(`${t} ${u}`); b.textContent = 'Resultado copiado'; setTimeout(() => { b.textContent = 'Compartilhar'; }, 2500); } } catch { /* cancelado */ } },
  };
  jogo.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.ferr) pegar(b.dataset.ferr); else faz[b.dataset.faz]?.(b); if (e.fase === 'jogo' && ev.detail) tela.focus({ preventScroll: true }); });
  $('.verdente').addEventListener('change', () => { sujo = true; });
  tela.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); falha('O 3D parou de responder neste aparelho. Recarregue a página para jogar de novo.'); });
  new ResizeObserver(medir).observe(tela); new IntersectionObserver(([k]) => { visivel = k.isIntersecting; sujo = true; }).observe(tela);
  if (!document.fullscreenEnabled) $('[data-faz=tela]').hidden = true;

  carregar().then(() => { medir(); preparar(); jogo.dataset.estado = 'capa'; $('[data-faz=comecar]').disabled = false; $('[data-faz=comecar]').textContent = 'Começar'; requestAnimationFrame(quadro); if (location.hash === '#erros') abrirFilme(); })
    .catch((x) => { console.error(x); falha('O dente não carregou. Verifique a conexão e recarregue a página.'); });
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__mv2 = { e, CENAS, entrarCena, acabar, bloqueio, valor, raio, gastar, projeta, tecido, get D() { return D; }, desenhar, camera, medir, pontos, preparar, set escala(v) { escala = v; medir(); }, get escala() { return escala; } };
})();
