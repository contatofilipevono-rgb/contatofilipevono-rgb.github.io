# Converte a malha dos canais (GLB) em volume, para o dente_mv2.py.
# Origem: "D1 Tooth 16.stl.glb", Casper Jonker, Universidade de Pretoria, CC BY 4.0, https://ndownloader.figshare.com/files/46642384
# Uso: python -I dente_voxel.py "D1 Tooth 16.stl.glb" vox_D1_16.npz
import json, struct, sys
import numpy as np
from scipy import ndimage as nd
h, pad = .05, 4
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
a = j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']]; bv = j['bufferViews'][a['bufferView']]
v = np.frombuffer(B, '<f4', a['count'] * 3, bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, 3).copy()
t = v.reshape(-1, 3, 3); lo = v.min(0) - pad * h; forma = np.ceil((v.max(0) + pad * h - lo) / h).astype(int) + 1
e, f = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]; area = np.linalg.norm(np.cross(e, f), axis=1) / 2
k = np.maximum(3, np.ceil(area / (h * h) * 6)).astype(int); T = np.repeat(np.arange(len(t)), k)
u = np.random.default_rng(1).random((len(T), 2)); m = u.sum(1) > 1; u[m] = 1 - u[m]
P = np.concatenate([v, t[T, 0] + u[:, :1] * e[T] + u[:, 1:] * f[T]])
S = np.zeros(forma, bool); S[tuple(np.round((P - lo) / h).astype(int).T)] = 1
fora, _ = nd.label(~S); V = fora != fora[0, 0, 0]
np.savez_compressed(sys.argv[2], V=V, I=V & ~S, lo=lo, h=h)
