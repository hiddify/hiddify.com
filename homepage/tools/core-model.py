"""Hiddify 3D core model (reference: assets-src/2.png) -> src/model/core.glb

Run:  ~/.local/opt/blender-4.5.16-linux-x64/blender -b -P tools/core-model.py

Blender is Z-up; the glTF exporter converts to Y-up. Every layer is an Empty (G_*) whose origin is the
bottom centre of the layer, placed at its ASSEMBLED height; Three.js moves the empties to explode the stack.

  G_pedestal  pedestal                         dark concrete cube, top face at z = 0
  G_base      base                             thick brushed-metal platform
  G_core      core_frame core_plate core_cyl core_collar   frame + glowing plate + luminous puck
  G_net       net_frame net_plate net_glyph    frame + glass plate + network glyph
  G_top       top_plate                        brushed-metal plate
  G_logo      logo                             official Hiddify mark, extruded from the real SVG paths
"""
import math
import os
import re
import tempfile

import bmesh
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "../src/model/core.glb"))
LOGO_SVG = os.path.expanduser("~/hiddify.com/docs/assets/logos/hiddify-mark-white.svg")

SIZE = 2.0          # width of the plates
RAD = 0.36          # corner radius of the plates
SEG = 8             # segments per rounded corner


def rrect(w, r, n=SEG, d=None):
    """Rounded rectangle outline (CCW), w x d, corner radius r."""
    d = w if d is None else d
    pts = []
    hx, hy = w / 2 - r, d / 2 - r
    for cx, cy, a0 in ((hx, hy, 0), (-hx, hy, 90), (-hx, -hy, 180), (hx, -hy, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def circle(r, n=48):
    return [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def new_obj(name, bm, parent=None, bevel=0.0, bevel_seg=3, smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # box-projected UVs (world units), so procedural textures tile evenly on every face
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            co = l.vert.co
            l[uv].uv = {0: (co.y, co.z), 1: (co.x, co.z), 2: (co.x, co.y)}[ax]
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if bevel:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = bevel_seg
        m.limit_method = "ANGLE"
        m.angle_limit = math.radians(40)
        m.harden_normals = True
    w = ob.modifiers.new("wn", "WEIGHTED_NORMAL")
    w.keep_sharp = True
    if parent:
        ob.parent = parent
    return ob


def prism(profile, z0, z1):
    """Solid prism from a convex outline."""
    bm = bmesh.new()
    lo = [bm.verts.new((x, y, z0)) for x, y in profile]
    hi = [bm.verts.new((x, y, z1)) for x, y in profile]
    n = len(profile)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bm.faces.new(hi)
    bm.faces.new(list(reversed(lo)))
    return bm


def ring(outer, inner, z0, z1):
    """Frame: outline minus a hole (both outlines with the same vertex count)."""
    bm = bmesh.new()
    n = len(outer)
    ol = [bm.verts.new((x, y, z0)) for x, y in outer]
    oh = [bm.verts.new((x, y, z1)) for x, y in outer]
    il = [bm.verts.new((x, y, z0)) for x, y in inner]
    ih = [bm.verts.new((x, y, z1)) for x, y in inner]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ol[i], ol[j], oh[j], oh[i]))      # outer wall
        bm.faces.new((il[j], il[i], ih[i], ih[j]))      # inner wall
        bm.faces.new((oh[i], oh[j], ih[j], ih[i]))      # top
        bm.faces.new((ol[j], ol[i], il[i], il[j]))      # bottom
    return bm


def empty(name, z):
    e = bpy.data.objects.new(name, None)
    e.location = (0, 0, z)
    bpy.context.collection.objects.link(e)
    return e


def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = name
    objs[0].data.name = name
    return objs[0]


def build_logo(parent, width, height):
    """Extrude the real mark. The 4th path of the SVG is a hairline artefact and is dropped."""
    src = open(LOGO_SVG).read()
    paths = re.findall(r"<path[^>]*/>", src)[:3]
    tmp = os.path.join(tempfile.mkdtemp(), "mark.svg")
    with open(tmp, "w") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 890 890" width="890" height="890">' + "".join(paths) + "</svg>")
    import addon_utils
    addon_utils.enable("io_curve_svg")
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=tmp)
    curves = [o for o in bpy.data.objects if o not in before]
    for o in curves:
        for c in o.users_collection:
            c.objects.unlink(o)
        bpy.context.collection.objects.link(o)
        o.data.dimensions = "2D"
        o.data.fill_mode = "BOTH"
        o.data.resolution_u = 5
        o.data.extrude = 1.0            # scaled below
    bpy.ops.object.select_all(action="DESELECT")
    for o in curves:
        o.select_set(True)
    bpy.context.view_layer.objects.active = curves[0]
    bpy.ops.object.convert(target="MESH")
    ob = join(curves, "logo")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # normalise: centre on XY, width -> `width`, thickness -> `height`, bottom at z = 0
    me = ob.data
    xs = [v.co.x for v in me.vertices]
    ys = [v.co.y for v in me.vertices]
    zs = [v.co.z for v in me.vertices]
    s = width / (max(xs) - min(xs))
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    z0, zr = min(zs), (max(zs) - min(zs)) or 1
    for v in me.vertices:
        v.co.x = (v.co.x - cx) * s
        v.co.y = (v.co.y - cy) * s
        v.co.z = (v.co.z - z0) / zr * height
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops:
            l[uv].uv = (l.vert.co.x, l.vert.co.y)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width = 0.006
    m.segments = 2
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(50)
    m.harden_normals = True
    ob.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = True
    ob.parent = parent
    return ob


def build_glyph(parent, z0, z1):
    """Network glyph: a hub, six nodes and their links (flat, raised)."""
    bm = bmesh.new()

    def disc(cx, cy, r, n=20):
        lo = [bm.verts.new((cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n), z0)) for i in range(n)]
        hi = [bm.verts.new((v.co.x, v.co.y, z1)) for v in lo]
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        bm.faces.new(hi)
        bm.faces.new(list(reversed(lo)))

    def bar(a, b, w):
        dx, dy = b[0] - a[0], b[1] - a[1]
        ln = math.hypot(dx, dy)
        nx, ny = -dy / ln * w / 2, dx / ln * w / 2
        zt = z1 - (z1 - z0) * 0.25
        q = [(a[0] + nx, a[1] + ny), (a[0] - nx, a[1] - ny), (b[0] - nx, b[1] - ny), (b[0] + nx, b[1] + ny)]
        lo = [bm.verts.new((x, y, z0)) for x, y in q]
        hi = [bm.verts.new((x, y, zt)) for x, y in q]
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((lo[j], lo[i], hi[i], hi[j]))
        bm.faces.new(list(reversed(hi)))
        bm.faces.new(lo)

    R = 0.33
    nodes = [(R * math.cos(math.radians(90 + 60 * i)), R * math.sin(math.radians(90 + 60 * i))) for i in range(6)]
    disc(0, 0, 0.085)
    for i, p in enumerate(nodes):
        disc(p[0], p[1], 0.05 if i % 2 == 0 else 0.038)
        bar((0, 0), p, 0.018)
    for i in (0, 2, 4):
        bar(nodes[i], nodes[(i + 1) % 6], 0.014)
    return new_obj("net_glyph", bm, parent, smooth=False)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # heights of the assembled stack (Blender z)
    BASE_H = 0.30
    FR_H = 0.20
    z_base, z_core = 0.0, BASE_H
    z_net = z_core + FR_H
    z_top = z_net + FR_H + 0.085
    TOP_H = 0.15
    z_logo = z_top + TOP_H

    g = empty("G_pedestal", 0)
    P = 2.9
    new_obj("pedestal", prism(rrect(P, 0.02, 2), -P, 0), g, bevel=0.012, bevel_seg=2, smooth=False)

    g = empty("G_base", z_base)
    new_obj("base", prism(rrect(SIZE + 0.06, RAD + 0.03), 0, BASE_H), g, bevel=0.045, bevel_seg=4)

    wall = 0.15
    inner = rrect(SIZE - 2 * wall, RAD - wall * 0.75)

    g = empty("G_core", z_core)
    new_obj("core_frame", ring(rrect(SIZE, RAD), inner, 0, FR_H), g, bevel=0.022)
    new_obj("core_plate", prism(rrect(SIZE - 2 * wall + 0.01, RAD - wall * 0.75), 0.03, 0.085), g)
    new_obj("core_collar", ring(circle(0.56), circle(0.50), 0.085, 0.11), g, bevel=0.006, bevel_seg=2)
    new_obj("core_cyl", prism(circle(0.50, 48), 0.085, 0.285), g, bevel=0.022)

    g = empty("G_net", z_net)
    new_obj("net_frame", ring(rrect(SIZE, RAD), inner, 0, FR_H), g, bevel=0.022)
    new_obj("net_floor", prism(rrect(SIZE - 2 * wall + 0.01, RAD - wall * 0.75), 0.105, 0.14), g)
    new_obj("net_plate", prism(rrect(1.22, 0.2), 0.14, 0.255), g, bevel=0.016)
    build_glyph(g, 0.255, 0.272)

    g = empty("G_top", z_top)
    new_obj("top_plate", prism(rrect(SIZE, RAD), 0, TOP_H), g, bevel=0.03, bevel_seg=4)

    g = empty("G_logo", z_logo)
    build_logo(g, 0.78, 0.045)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUT, export_format="GLB", export_apply=True, export_yup=True,
        export_materials="NONE", export_normals=True, export_texcoords=True,
        export_animations=False, export_cameras=False, export_lights=False,
    )
    tris = 0
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:
        if o.type == "MESH":
            me = o.evaluated_get(dg).to_mesh()
            me.calc_loop_triangles()
            tris += len(me.loop_triangles)
    print("CORE_GLB", OUT, os.path.getsize(OUT), "bytes", tris, "tris")


main()
