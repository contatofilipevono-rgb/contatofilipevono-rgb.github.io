# Limas Vono Small no Blender (Cycles). Unidade: 1 = 1 mm. O eixo da lima e Z, com a ponta em z = 0.
# Uso: blender -b -P limas_blender.py -- <cena> <pasta> [escala%] [amostras] [quadros]
# Cenas: 15.08 | 15.03 | 20.04 | 25.04 (peca isolada, 24 quadros de giro), mesa, anima e animam (96 quadros, deitada e em pe)
# Quadros: fatia inicio:fim:passo ou lista separada por virgula. Sem ela, so o ultimo, que e a pose parada.
import sys
from math import atan, tau

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

arg = sys.argv[sys.argv.index('--') + 1:]
CENA, SAIDA = arg[0], arg[1]
ESCALA = int(arg[2]) if len(arg) > 2 else 100
AMOSTRAS = int(arg[3]) if len(arg) > 3 else 256
N = {'mesa': 1, 'anima': 96, 'animam': 96}.get(CENA, 24)
FATIA = arg[4] if len(arg) > 4 else str(N - 1)
QUADROS = list(range(N))[slice(*[int(x) if x else None for x in FATIA.split(':')])] if ':' in FATIA else [int(x) for x in FATIA.split(',')]

# A 15.08 e mais curta e nao tem anel nem marcas de profundidade, como na foto real do kit.
LIMAS = {
    '15.08': dict(ponta=.15, con=.08, passo=(3.0, 8.0), corte=13.6, total=18.6, haste=.50, anel=None),
    '15.03': dict(ponta=.15, con=.03, passo=(2.4, 6.6), corte=16, total=25, haste=.42, anel=(.93, .95, .97)),
    '20.04': dict(ponta=.20, con=.04, passo=(2.4, 6.6), corte=16, total=25, haste=.48, anel=(.93, .50, .0)),
    '25.04': dict(ponta=.25, con=.04, passo=(2.4, 6.6), corte=16, total=25, haste=.50, anel=(.62, .008, .015)),
}
F, CABO = 1.175, 13.2


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def material(nome, cor, metal=0., rug=.3, verniz=0., riscos=0., eixo=None):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*cor, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rug
    p.inputs['Coat Weight'].default_value = verniz
    p.inputs['Coat Roughness'].default_value = .08
    if riscos:  # marcas finas de usinagem
        co = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = eixo
        ru = nt.nodes.new('ShaderNodeTexNoise')
        ru.inputs['Scale'].default_value = 1
        ru.inputs['Detail'].default_value = 3
        bu = nt.nodes.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value = riscos
        bu.inputs['Distance'].default_value = .01
        nt.links.new(co.outputs['Object'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], ru.inputs['Vector'])
        nt.links.new(ru.outputs['Fac'], bu.inputs['Height'])
        nt.links.new(bu.outputs['Normal'], p.inputs['Normal'])
    return m


def revolucao(nome, z, raio, mats, na=128, qual=None, quina=None, torce=None):
    """Superficie de revolucao com raio livre raio(z, angulo)."""
    a = np.arange(na) / na * tau
    Z, A = np.meshgrid(z, a, indexing='ij')
    if torce:                                                    # a malha acompanha a helice: aresta lisa no macro
        A = A + torce(Z)
    R = np.maximum(raio(Z, A), 0)
    v = np.stack([R * np.cos(A), R * np.sin(A), Z], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(len(z) - 1), np.arange(na), indexing='ij')
    k = (j + 1) % na
    q = np.stack([i * na + j, i * na + k, (i + 1) * na + k, (i + 1) * na + j], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(nome)
    me.vertices.add(len(v))
    me.vertices.foreach_set('co', v.ravel())
    me.loops.add(q.size)
    me.loops.foreach_set('vertex_index', q.ravel())
    me.polygons.add(len(q))
    me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4))
    for m in mats:
        me.materials.append(m)
    if qual is not None:
        me.polygons.foreach_set('material_index', np.repeat(qual((z[:-1] + z[1:]) / 2), na).astype('i4'))
    me.update(calc_edges=True)
    me.validate()
    me.shade_smooth()
    if quina:
        me.set_sharp_from_angle(angle=quina)
    o = bpy.data.objects.new(nome, me)
    bpy.context.collection.objects.link(o)
    return o


def lima(nome, m):
    L = LIMAS[nome]
    corte, total, haste = L['corte'], L['total'], L['haste']

    def giro(z):                                                 # helice direita, como na foto: corta girando no sentido horario
        p0, p1 = L['passo']
        k = (p1 - p0) / corte
        return tau / k * np.log((p0 + k * np.minimum(z, corte)) / p0)

    def corpo(z, a):
        env = np.minimum((L['ponta'] + L['con'] * np.minimum(z, corte)) / 2, .56)
        T = tau / 3
        t = np.mod(a - giro(z), T)
        s = env * (.20 + .80 * .5 / np.cos(t - T / 2))          # secao triangular
        s = np.minimum(s, env * .985)                            # guia radial estreita na aresta
        fim = suave(corte - 1.8, corte + .5, z)
        return (s * (1 - fim) + haste * fim) * np.sqrt(np.clip(z / (env * 1.7), 0, 1))

    marcas = (18, 19, 20, 22) if L['anel'] else ()
    partes = [revolucao('corpo', np.linspace(0, total, 3000), corpo, [m['niti'], m['marca']], 96,
                        lambda z: np.any([np.abs(z - q) < .15 for q in marcas], axis=0) if marcas else np.zeros_like(z), torce=giro)]

    def cabo(z, a):
        u = z - total
        r = np.full_like(u, F)
        r = np.where(u < 0, haste + (F - haste) * suave(-.5, 0, u), r)
        for q in (.0, 6.7, 7.6, 10.5, 11.3):                     # chanfros
            r = r - .045 * np.exp(-((u - q) / .05) ** 2)
        r = np.where((u > 6.72) & (u < 7.58), F * .94, r)
        r = np.where((u > 10.55) & (u < 11.25), F * .74, r)
        r = np.where(u > 12.6, r * np.sqrt(np.clip(1 - ((u - 12.6) / .6) ** 2 * .6, 0, 1)), r)
        k = np.cos(a - .7)
        r = np.where((u > 9.3) & (k * r > .66), .66 / np.maximum(k, .2), r)  # face plana do encaixe
        return np.where(u >= CABO - 1e-4, 0, r)

    partes.append(revolucao('cabo', np.linspace(total - .5, total + CABO, 1400), cabo, [m['aco']], 160, quina=.7))
    if L['anel']:
        mat = material('anel ' + nome, L['anel'], 0, .28, .6)
        zz = np.linspace(total + 6.76, total + 7.54, 40)
        partes.append(revolucao('anel', zz, lambda z, a: F * (.95 + .07 * np.sqrt(np.clip(1 - ((z - total - 7.15) / .39) ** 2, 0, 1))), [mat], 160))

    s0, s1, RS, b = total - 1.75, total - .15, 1.92, .24
    def cursor(z, a):
        d = np.minimum(z - s0, s1 - z)
        r = np.where(d < b, RS - b + np.sqrt(np.clip(b * b - (b - d) ** 2, 0, None)), RS)
        return np.where(d <= 1e-6, .4, r)
    partes.append(revolucao('cursor', np.linspace(s0, s1, 160), cursor, [m['silicone']], 160, quina=.7))

    pai = bpy.data.objects.new(nome, None)
    bpy.context.collection.objects.link(pai)
    for p in partes:
        p.parent = pai
    return pai


def luz(cor, potencia, larg, alt, pos, alvo=(0, 0, 0), so=None):
    d = bpy.data.lights.new('luz', 'AREA')
    d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', larg, alt, potencia, cor
    o = bpy.data.objects.new('luz', d)
    o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    if so:                                                       # ilumina so os objetos desta colecao
        o.light_linking.receiver_collection = so
    bpy.context.collection.objects.link(o)


def camera(pos, alvo, lente=None, orto=None, foco=None, f=None):
    d = bpy.data.cameras.new('cam')
    o = bpy.data.objects.new('cam', d)
    bpy.context.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    d.clip_start, d.clip_end = .1, 1000
    if orto:
        d.type, d.ortho_scale = 'ORTHO', orto
    if lente:
        d.lens = lente
    if foco:
        d.dof.use_dof = True
        d.dof.focus_distance = (Vector(foco) - Vector(pos)).dot((Vector(alvo) - Vector(pos)).normalized())
        d.dof.aperture_fstop = f
    bpy.context.scene.camera = o
    return o


bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
r = cena.render
r.engine = 'CYCLES'
cena.cycles.device = 'CPU'
cena.cycles.samples = AMOSTRAS
cena.cycles.use_adaptive_sampling = True
cena.cycles.adaptive_threshold = .01
cena.cycles.use_denoising = True
cena.cycles.denoiser = 'OPENIMAGEDENOISE'
cena.cycles.sample_clamp_indirect = 8
cena.view_settings.view_transform = 'Khronos PBR Neutral'
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGBA'
r.resolution_percentage = ESCALA
r.film_transparent = True
r.use_persistent_data = True

mundo = bpy.data.worlds.new('mundo')
cena.world = mundo
mundo.use_nodes = True
fundo = mundo.node_tree.nodes['Background']


def estudio(forca, paradas):
    """Estudio em volta da peca: faixas suaves de luz por azimute (0,5 = lado da camera). E o que o metal reflete."""
    nt = mundo.node_tree
    co = nt.nodes.new('ShaderNodeTexCoord')
    se = nt.nodes.new('ShaderNodeSeparateXYZ')
    neg = nt.nodes.new('ShaderNodeMath')
    neg.operation, neg.inputs[1].default_value = 'MULTIPLY', -1
    at = nt.nodes.new('ShaderNodeMath')
    at.operation = 'ARCTAN2'
    fr = nt.nodes.new('ShaderNodeMath')
    fr.operation = 'MULTIPLY_ADD'
    fr.inputs[1].default_value, fr.inputs[2].default_value = 1 / tau, .5
    ra = nt.nodes.new('ShaderNodeValToRGB')
    ra.color_ramp.interpolation = 'EASE'
    e = ra.color_ramp.elements
    while len(e) < len(paradas):
        e.new(.5)
    for q, (x, c) in zip(e, paradas):
        q.position = x
    for q, (x, c) in zip(e, paradas):
        q.color = (*c, 1)
    nt.links.new(co.outputs['Generated'], se.inputs[0])
    nt.links.new(se.outputs['Y'], neg.inputs[0])
    nt.links.new(se.outputs['X'], at.inputs[0])
    nt.links.new(neg.outputs[0], at.inputs[1])
    nt.links.new(at.outputs[0], fr.inputs[0])
    nt.links.new(fr.outputs[0], ra.inputs[0])
    nt.links.new(ra.outputs['Color'], fundo.inputs['Color'])
    fundo.inputs['Strength'].default_value = forca


PRODUTO = [(0, (.10, .16, .24)), (.10, (.03, .05, .09)), (.24, (.55, .60, .66)), (.36, (1, 1, 1)), (.44, (.62, .66, .70)),
           (.52, (.10, .12, .16)), (.62, (.20, .24, .29)), (.72, (.62, .70, .78)), (.80, (.12, .16, .22)), (.86, (.02, .04, .08)),
           (.93, (.10, .42, .62)), (1, (.10, .16, .24))]

m = dict(
    niti=material('niti', (.80, .81, .83), 1, .20, 0, .05, (3, 3, 60)),
    aco=material('aco', (.80, .775, .75), 1, .19, 0, .03, (2, 2, 90)),
    marca=material('marca', (.008, .009, .012), 0, .4),
    silicone=material('silicone', (.86, .89, .92), 0, .38, .15),
)

if CENA in LIMAS:
    # peca em pe, ponta para baixo, todas alinhadas pelo cabo e na mesma escala
    o = lima(CENA, m)
    o.location.z = -LIMAS[CENA]['total']
    def pose(k):                                                 # um terco de volta no sentido horario ate a pose parada
        o.rotation_euler.z = .5 + (N - 1 - k) * tau / 72
    r.resolution_x, r.resolution_y = 300, 2400
    camera((0, -120, -5.9), (0, 0, -5.9), orto=40)
    estudio(1.5, PRODUTO)
    luz((1, 1, 1), 2600, 9, 46, (-17, -15, -4), (0, 0, -6))
    luz((1, 1, 1), 1500, 14, 8, (0, -6, 26), (0, 0, 8))
else:
    # mesa: as quatro limas deitadas sobre uma placa azul polida
    r.film_transparent = False
    fundo.inputs['Color'].default_value = (.0016, .0062, .0225, 1)
    fundo.inputs['Strength'].default_value = 1
    bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, 0))
    placa = bpy.context.object
    placa.data.materials.append(material('placa', (.0022, .0105, .036), 0, .40, .12))
    incl = atan((1.92 - F) / 11.5)                               # apoiada no cursor e no fim do cabo
    limas = []
    for i, n in enumerate(['15.08', '15.03', '20.04', '25.04']):
        o = lima(n, m)
        t = LIMAS[n]['total']
        base = Matrix.Translation((0, 3 - i * 6.6, 1.92)) @ Euler((0, 0, -.05 + .012 * i)).to_matrix().to_4x4()
        # Z da lima vai para +X; a ponta fica a esquerda e o cursor na origem
        limas.append((o, base @ Matrix.Rotation(tau / 4 + incl, 4, 'Y'), 1.0 + i, Matrix.Translation((0, 0, -(t - .95)))))
    pecas = bpy.data.collections.new('pecas')
    for o in bpy.context.collection.objects:
        if o.type == 'MESH' and o is not placa:
            pecas.objects.link(o)
    # trilho da camera: tempo, posicao, alvo, foco. Aneis, espiras, pontas e o kit inteiro
    FIM = (1, (-31, -66, 44), (-10.5, -6.5, .5), (-6, -10, 1.9))
    TRILHO = {
        'mesa': [FIM, FIM],
        'anima': [(0, (15, -28, 8.8), (6.5, -14, 1.2), (8, -16.8, 2)), (.34, (-4, -28, 8), (-9.5, -15.5, 2), (-9, -16.6, 2.5)),
                  (.62, (-22, -27.5, 8.5), (-20.6, -15.6, 2.5), (-20.6, -16.4, 3.2)), (1, (-27.4, -62, 40.4), (-8.5, -10.5, .3), (-6, -10, 1.9))],
        'animam': [(0, (17, -32, 12), (6.5, -12.5, 1.4), (8, -16.8, 2)), (.34, (-4, -32, 11), (-9.5, -13.5, 2.4), (-9, -16.6, 2.5)),
                   (.62, (-27, -28, 10), (-20.5, -13, 3), (-21, -16.4, 3.2)), (1, (-58.3, -38.9, 45.1), (-10.5, -10, .3), (-10, -9, 2))],
    }[CENA]
    r.resolution_x, r.resolution_y = {'mesa': (2400, 1200), 'anima': (1600, 900), 'animam': (900, 1350)}[CENA]
    cam = camera(*FIM[1:3], lente=47, foco=FIM[3], f=.07)
    tt = np.array([k[0] for k in TRILHO], float)
    vv = np.array([sum(k[1:], ()) for k in TRILHO], float)

    def pose(k):
        t = k / (N - 1) if N > 1 else 1
        if N > 1:                                                # Hermite com parada suave no fim
            d = np.zeros_like(vv)
            d[1:-1] = (vv[2:] - vv[:-2]) / (tt[2:] - tt[:-2])[:, None]
            d[0] = (vv[1] - vv[0]) / (tt[1] - tt[0]) * .6
            i = min(np.searchsorted(tt, t, 'right') - 1, len(tt) - 2)
            h = tt[i + 1] - tt[i]
            u = (t - tt[i]) / h
            v = ((2 * u ** 3 - 3 * u ** 2 + 1) * vv[i] + (u ** 3 - 2 * u ** 2 + u) * h * d[i]
                 + (3 * u ** 2 - 2 * u ** 3) * vv[i + 1] + (u ** 3 - u ** 2) * h * d[i + 1])
        else:
            v = vv[-1]
        p, a, f = Vector(v[:3]), Vector(v[3:6]), Vector(v[6:9])
        cam.location = p
        cam.rotation_euler = (a - p).to_track_quat('-Z', 'Y').to_euler()
        cam.data.dof.focus_distance = (f - p).dot((a - p).normalized())
        for o, antes, fase, depois in limas:
            o.matrix_world = antes @ Matrix.Rotation(fase + (1 - t) * tau * 1.25, 4, 'Z') @ depois
    # o metal deitado reflete um arco do fundo ao teto: painel de fundo, faixa clara e teto suave, so nas pecas
    luz((.62, .84, 1), 17000, 130, 40, (0, 78, 38), (-4, -7, 1), pecas)
    luz((1, 1, 1), 8500, 90, 14, (-6, 30, 50), (-4, -7, 1), pecas)
    luz((.86, .94, 1), 10500, 120, 50, (0, -14, 72), (-4, -7, 1), pecas)
    luz((1, 1, 1), 3500, 60, 12, (-4, -60, 26), (-4, -7, 1), pecas)
    luz((.80, .92, 1), 5000, 12, 50, (-60, -20, 34), (-6, -7, 1), pecas)
    if CENA == 'animam':                                         # vista pela ponta: o cabo reflete o lado oposto
        luz((.86, .94, 1), 9000, 70, 40, (62, 26, 46), (4, -7, 1), pecas)
    luz((.10, .45, .85), 17000, 60, 36, (26, 46, 36), (6, -2, 0))       # clarao azul na placa

for k in QUADROS:
    pose(k)
    r.filepath = f'{SAIDA}/{CENA}-{k:02d}.png'
    bpy.ops.render.render(write_still=True)
    print('pronto', CENA, k, flush=True)
