# Monta o dente 16 do jogo do MV2.
# Canais: micro-CT real (D1 Tooth 16, Universidade de Pretoria, CC BY 4.0, doi 10.25403/UPresearchdata.25922332).
# Coroa, esmalte e superficie externa das raizes: modelados em volta dos canais.
# O volume de entrada sai do dente_voxel.py.
# Uso: python dente_mv2.py <vox_D1_16.npz> <pasta de saida>
# Eixos do jogo (mm): X mesial, Y vestibular, Z oclusal; Z = 0 no assoalho da camara.
import json, sys
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as curva
from skimage import measure

z = np.load(sys.argv[1]); S = sys.argv[2]
V, I, h0 = z['V'], z['I'], float(z['h'])
edt = nd.distance_transform_edt

# ---- distancia aos canais reais, em sub-voxel (media entre a casca de fora e a de dentro)
def sd(m): return ((edt(~m) - edt(m)) * h0).astype('f4')
PAD = 60
V, I = np.pad(V, PAD), np.pad(I, PAD)
pul = (sd(V) + sd(I)) / 2
pul = nd.gaussian_filter(pul, .7)
def amostra(vol, X, Y, Z):                                       # eixos do jogo -> grade do micro-CT
    c = [(4.0 - Y) / h0 + PAD, (2.5 - Z) / h0 + PAD, (X + 4.6) / h0 + PAD]
    return nd.map_coordinates(vol, c, order=1, mode='nearest')

H = .08
LO, HI = np.array([-5.7, -6.7, -4.9]), np.array([5.5, 6.1, 7.5])
N = np.round((HI - LO) / H).astype(int)
ax = [LO[i] + (np.arange(N[i]) + .5) * H for i in range(3)]
X, Y, Z = (a.astype('f4') for a in np.meshgrid(*ax, indexing='ij'))
P = amostra(pul, X, Y, Z).astype('f4')

# ---- superficie externa modelada
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): t = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * t - k * t * (1 - t)
def externa(X, Y, Z, P, passo):
    esp = np.interp(Z, [-11, -8, -5, 0, 3], [.8, 1.1, 1.45, 2.2, 2.0]).astype('f4')
    raiz = nd.gaussian_filter(P, .24 / passo) - esp
    raiz = np.maximum(raiz, Z - 2.0)
    cx, cy = -.25, -.25
    u, v = X - cx, Y - cy
    u2 = u + .10 * v                                                  # contorno romboidal do 16
    zz = [-1.5, 0, 1.2, 3.0, 4.8, 6.2, 7.4]
    rx = curva(zz, [3.7, 3.95, 4.55, 4.95, 4.75, 4.2, 3.4])(np.clip(Z, -1.5, 7.4)).astype('f4')
    ry = curva(zz, [4.7, 4.95, 5.35, 5.6, 5.15, 4.4, 3.4])(np.clip(Z, -1.5, 7.4)).astype('f4')
    q = ((np.abs(u2) / rx) ** 2.7 + (np.abs(v) / ry) ** 2.7) ** (1 / 2.7)
    lado = (q - 1) * np.minimum(rx, ry) * .92
    cusp = [(2.5, 2.9, 6.75, 1.55), (-2.0, 2.8, 6.45, 1.5), (1.9, -2.6, 6.95, 1.75), (-2.5, -2.9, 6.0, 1.35)]   # MV, DV, MP, DP
    topo = np.full(u.shape[:2], 4.55, 'f4')
    xx, yy = u[:, :, 0], v[:, :, 0]
    for a, b, alt, larg in cusp:
        d = np.hypot(xx - a, yy - b)
        topo = -smin(-topo, -(alt - .62 * np.sqrt(d * d + .25) + .31).astype('f4'), .35)
    t = np.clip(((xx + 2.0) * 3.9 + (yy - 2.8) * -5.4) / (3.9 ** 2 + 5.4 ** 2), 0, 1)     # ponte de esmalte DV-MP
    d = np.hypot(xx - (-2.0 + 3.9 * t), yy - (2.8 - 5.4 * t))
    topo = -smin(-topo, -(5.55 - .75 * d).astype('f4'), .3)
    sulco = np.minimum(np.abs(yy - .15 - .22 * np.sin(1.5 * xx)) + .5 * np.maximum(0, xx * -1 + .2), np.abs(xx - .35 - .2 * np.sin(1.3 * yy)) + .5 * np.maximum(0, -yy + .2))
    topo -= .22 * np.exp(-(sulco / .2) ** 2)
    tampa = (Z - topo[:, :, None]) * .8
    coroa = np.maximum(lado, -(Z + .9))
    coroa = -smin(-coroa, -tampa, .7)
    carab = np.sqrt((u - 2.6) ** 2 + (v + 4.55) ** 2 + ((Z - 3.6) * .8) ** 2) - 1.0
    coroa = smin(coroa, carab.astype('f4'), .5)
    fora = smin(raiz, coroa, .9)
    return fora, u2, v
fora, u2, v = externa(X, Y, Z, P, H)

def distancia(f, perto=.3):                                       # campo implicito -> distancia em mm, sem degraus na superficie
    g = np.sqrt(sum(d * d for d in np.gradient(f, H))); n = f / np.clip(g, .25, 3); m = f < 0
    r = nd.gaussian_filter((edt(~m) - edt(m)).astype('f4') * H, 1.8); w = np.clip((np.abs(r) - perto / 2) / (perto / 2), 0, 1)
    return (n * (1 - w) + r * w).astype('f4')
fora = nd.gaussian_filter(distancia(fora), .5)
jce = .35 + .45 * np.cos(2 * np.arctan2(v, u2))                    # linha cervical ondulada
esm = np.interp(Z - jce, [-.3, 0, .4, 2.5, 5], [-.6, 0, .4, 1.35, 1.7]).astype('f4')
esmalte = np.clip(.5 + (fora + esm) / .12, 0, 1)                   # 1 = esmalte

# ---- acesso: contorno da camara, sem tocar na prateleira mesial que cobre o MV2
i = int(round((2.5 - .15) / h0)) + PAD                            # so a camara, acima do assoalho
cam = V[:, :i, :].any(1)
cam = nd.binary_closing(cam, iterations=10)
d2 = ((edt(~cam) - edt(cam)) * h0).astype('f4')
d2 = nd.gaussian_filter(d2, 3)
c2 = [(4.0 - Y) / h0 + PAD, (X + 4.6) / h0 + PAD]
ac = nd.map_coordinates(d2, c2, order=1, mode='nearest').astype('f4') - (.10 + .10 * np.clip(Z, 0, 8))
ac = np.maximum(ac, .55 - Z)
solido = np.maximum(fora, -smin(P, ac, .25))
solido = distancia(solido)

def u8(a, lo, hi): return np.clip((a - lo) / (hi - lo) * 255, 0, 255).round().astype('u1')
PASSO_SD = .0008                                                   # mm por unidade; guarda so a diferenca prevista em cada eixo (Lorenzo)
A = np.round(np.clip(solido, -.6, .6) / PASSO_SD).astype('i4').transpose(2, 1, 0)   # x varia mais rapido
for k in range(3): A = np.diff(A, axis=k, prepend=0)
A = np.where(A < 0, -2 * A - 1, 2 * A).astype('u2')                # zigue-zague
half = lambda a: a[:N[0] // 2 * 2, :N[1] // 2 * 2, :N[2] // 2 * 2].reshape(N[0] // 2, 2, N[1] // 2, 2, N[2] // 2, 2).mean((1, 3, 5))
M = np.stack([u8(half(esmalte), 0, 1), u8(half(P), 0, 2.5), u8(half(-fora), 0, 3)], -1).transpose(2, 1, 0, 3)
print('grade', N.tolist(), 'solido mm3 %.0f' % ((solido < 0).sum() * H ** 3))

# ---- pontos anatomicos medidos nas fatias
def centro(y, x, zc):                                             # centroide do canal mais proximo
    f = V[PAD:-PAD, PAD + int(round(y / h0)), PAD:-PAD]; l, n = nd.label(f)
    c = [np.argwhere(l == k).mean(0) * h0 for k in range(1, n + 1) if (l == k).sum() > 6]
    return min(c, key=lambda p: np.hypot(p[0] - x, p[1] - zc))
def jogo(y, p): return [round(float(p[1] - 4.6), 3), round(float(4.0 - p[0]), 3), round(2.5 - y, 3)]
def linha(ini, ys):
    p, o = ini, []
    for y in ys: p = centro(y, *p); o.append(jogo(y, p))
    return o
ys = np.arange(4.05, 13.0, .3)
canais = {'MV1': linha((1.65, 5.9), ys[ys < 5.7]), 'MV2': linha((2.72, 5.96), ys[ys < 5.7]),
          'DV': linha((2.6, 3.0), ys), 'P': linha((7.45, 4.05), ys[ys < 11.4])}
a, b, p = (np.array(canais[k][1]) for k in ('MV1', 'MV2', 'P'))
w = (p - a)[:2]; w /= np.linalg.norm(w); r = (b - a)[:2]
med = dict(mv1_mv2=round(float(np.linalg.norm(r)), 2), linha=round(float(abs(w[0] * r[1] - w[1] * r[0])), 2), mv1_p=round(float(np.linalg.norm((p - a)[:2])), 2),
           mv2_abaixo=round(-canais['MV2'][0][2], 2))
print('medidas', med, {k: c[0] for k, c in canais.items()})

# ---- malhas para a revelacao: canais reais e raiz translucida
def malha(vol, passo, sigma, lo=0):
    f = nd.gaussian_filter(vol, sigma)[::passo, ::passo, ::passo]
    v, t, _, _ = measure.marching_cubes(np.pad(f, 1, constant_values=3), lo, spacing=(h0 * passo,) * 3)
    v = v - h0 * passo - PAD * h0
    g = np.stack([v[:, 2] - 4.6, 4.0 - v[:, 0], 2.5 - v[:, 1]], -1)
    n = np.zeros_like(g); c = np.cross(g[t[:, 1]] - g[t[:, 0]], g[t[:, 2]] - g[t[:, 0]])
    for k in range(3): np.add.at(n, t[:, k], c)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    d = nd.map_coordinates(vol, [(4.0 - g[:, 1]) / h0 + PAD + n[:, 1] * -2, (2.5 - g[:, 2]) / h0 + PAD + n[:, 2] * -2, (g[:, 0] + 4.6) / h0 + PAD + n[:, 0] * 2], order=1)
    if d.mean() < lo: n, t = -n, t[:, ::-1]
    return g, n, t
g, n, t = malha(pul, 2, .5)
cor = np.zeros(len(g), 'u1')                                      # 0 camara, 1 MV1, 2 MV2, 3 DV, 4 P
yv, xv, zv = 2.5 - g[:, 2], 4.0 - g[:, 1], g[:, 0] + 4.6
cor[(yv > 2.75) & (xv > 4.9)] = 4
mv = (yv > 2.75) & (xv < 4.9) & (zv > 4.6); cor[(yv > 2.75) & (xv < 4.9) & ~mv] = 3
cor[mv] = np.where(xv[mv] > 2.05 + .0 * yv[mv], 2, 1)
cor[(yv > 11.4) & mv] = 1
hg = .27                                                           # malha externa inteira, coroa e raizes
eixos = [np.arange(*k, hg).astype('f4') for k in ((-6.6, 6), (-10, 6.6), (-12, 7.8))]
xg, yg, zg = np.meshgrid(*eixos, indexing='ij')
eg = nd.gaussian_filter(externa(xg, yg, zg, amostra(pul, xg, yg, zg).astype('f4'), hg)[0], .6)
G, T, _, _ = measure.marching_cubes(np.pad(eg, 1, constant_values=3), 0, spacing=(hg,) * 3)
G = G - hg + np.array([e[0] for e in eixos]); c = np.cross(G[T[:, 1]] - G[T[:, 0]], G[T[:, 2]] - G[T[:, 0]]); NN = np.zeros_like(G)
for k in range(3): np.add.at(NN, T[:, k], c)
NN /= np.maximum(np.linalg.norm(NN, axis=1, keepdims=True), 1e-9)
if (NN[:, 2] * G[:, 2]).mean() < 0: NN, T = -NN, T[:, ::-1]
print('malha canais', len(g), len(t), 'externa', len(G), len(T), G.min(0), G.max(0), 'cores', np.bincount(cor))

partes, info, pos = [], {}, 0
def poe(nome, a):
    global pos
    b = a.tobytes(); b += b'\0' * (-len(b) % 4); info[nome] = [pos, a.size, a.dtype.str[1:]]; partes.append(b); pos += len(b)
poe('sdb', (A & 255).astype('u1')); poe('sda', (A >> 8).astype('u1')); poe('mat', M)
for k, (g_, n_, t_) in {'c': (g, n, t), 'r': (G, NN, T)}.items():
    poe(k + 'v', np.round(g_ * 1000).astype('<i2')); poe(k + 'n', np.round(n_ * 127).astype('i1')); poe(k + 't', t_.astype('<u2' if len(g_) < 65536 else '<u4'))
poe('cor', cor)
cab = json.dumps(dict(n=N.tolist(), h=H, lo=LO.tolist(), nm=[int(k) // 2 for k in N], passo=PASSO_SD, partes=info, canais=canais, med=med)).encode()
cab += b' ' * (-(len(cab) + 4) % 4)
import gzip
bruto = np.uint32(len(cab)).tobytes() + cab + b''.join(partes)
open(S + '/dente16.bin', 'wb').write(gzip.compress(bruto, 9, mtime=0)); print('bruto %.1f MB' % (len(bruto) / 1e6))
import os; print('gz %.0f KB' % (os.path.getsize(S + '/dente16.bin') / 1024))
np.savez_compressed(S + '/_dente.npz', sol=solido, esm=esmalte, P=P, fora=fora) if '--teste' in sys.argv else None
