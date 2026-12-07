# Renders the hero's iPhone body (iPhone 18 Pro Max proportions, Burgundy) with Cycles, turned towards the panel,
# on a transparent background, and writes where the display's four corners land in the picture, so the live
# HTML screen can be laid on it with a matrix3d.
#   ~/.local/opt/blender-4.5.16-linux-x64/blender -b -P tools/phone-render.py -- <out.png> <out.json> [yaw] [samples]
import bpy, bmesh, math, json, sys
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, META = argv[0], argv[1]
YAW = float(argv[2]) if len(argv) > 2 else -46.0
SAMPLES = int(argv[3]) if len(argv) > 3 else 220

# ---- dimensions, mm (body 78.0 x 163.4 x 8.75; display 440 x 956 pt at 0.1657 mm / pt)
W, H, T = 78.0, 163.4, 8.75
R = 12.9            # corner radius of the body
B = 2.3             # radius of the rounded edge between the faces and the side
PT = 0.1657
DW, DH, DR = 440 * PT, 956 * PT, 63 * PT

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def rounded_rect(hw, hh, r, seg=20):
    """Outline of a rounded rectangle (counter-clockwise), with the outward normal of every point."""
    pts = []
    for cx, cy, a0 in ((hw - r, hh - r, 0), (-(hw - r), hh - r, 90), (-(hw - r), -(hh - r), 180), (hw - r, -(hh - r), 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append(((cx + r * math.cos(a), cy + r * math.sin(a)), (math.cos(a), math.sin(a))))
    return pts


def to_bl(x, y, z):
    """phone space (x right, y up, z towards the viewer) -> Blender (x, -z, y)"""
    return (x, -z, y)


def slab(name, hw, hh, r, t, b, z0=0.0, seg=20, eseg=10):
    """A slab with rounded corners (r) and rounded edges (b), centred on z0."""
    ring = rounded_rect(hw - b, hh - b, max(r - b, 0.05), seg)
    prof = []                                             # (outward offset, z) from the front face to the back face
    for i in range(eseg + 1):
        a = math.radians(90 * i / eseg)
        prof.append((b * math.sin(a), t / 2 - b + b * math.cos(a)))
    for i in range(eseg + 1):
        a = math.radians(90 * i / eseg)
        prof.append((b * math.cos(a), -(t / 2 - b) - b * math.sin(a)))
    verts, faces = [], []
    n, m = len(ring), len(prof)
    for (off, z) in prof:
        for (p, nrm) in ring:
            verts.append(to_bl(p[0] + nrm[0] * off, p[1] + nrm[1] * off, z0 + z))
    for j in range(m - 1):
        for i in range(n):
            a, b2 = j * n + i, j * n + (i + 1) % n
            faces.append((a, b2, b2 + n, a + n))
    faces.append(tuple(range(n)))                         # front cap
    faces.append(tuple(reversed(range((m - 1) * n, m * n))))   # back cap
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new(); bm.from_mesh(mesh); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(mesh); bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(ob)
    return ob


def material(name, color, metallic, rough, coat=0.0, emission=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = rough
    if 'Coat Weight' in bsdf.inputs:
        bsdf.inputs['Coat Weight'].default_value = coat
        bsdf.inputs['Coat Roughness'].default_value = 0.05
    return m


# anodised aluminium, Burgundy (sRGB about #6d2b3c), satin
ALU = material('alu', (0.080, 0.016, 0.028), 1.0, 0.46)
ALU_BTN = material('alu_btn', (0.095, 0.020, 0.034), 1.0, 0.40)
BAND = material('band', (0.110, 0.034, 0.048), 0.3, 0.6)
GLASS = material('glass', (0.002, 0.002, 0.003), 0.0, 0.25, coat=0.0)
GLASS.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.08
CAM = material('cam', (0.030, 0.006, 0.010), 0.0, 0.10, coat=1.0)

root = bpy.data.objects.new('phone', None)
scene.collection.objects.link(root)

body = slab('body', W / 2, H / 2, R, T, B)
body.data.materials.append(ALU)
# the front glass: one black sheet almost to the edge, a hair proud of the frame
glass = slab('glass', W / 2 - B + 0.05, H / 2 - B + 0.05, R - B + 0.05, 0.5, 0.22, z0=T / 2 - 0.25 + 0.06, eseg=4)
glass.data.materials.append(GLASS)
parts = [body, glass]

# the right side: side button, Camera Control; antenna lines
y_of = lambda px: H / 2 - px * PT
btn = slab('side_button', 1.45, 108 * PT / 2, 1.3, 2.5, 0.5, eseg=5, seg=10)
btn.rotation_euler = (0, 0, 0)
btn.data.materials.append(ALU_BTN)
cam = slab('camera_control', 1.5, 64 * PT / 2, 1.35, 2.5, 0.25, eseg=3, seg=10)
cam.data.materials.append(CAM)
for ob, px, out in ((btn, 316, 0.5), (cam, 626, 0.03)):
    # the slab was built in the phone's XY plane: turn it so its thickness lies across the side
    ob.matrix_world = Matrix.Translation(Vector(to_bl(W / 2 + out - 0.4, y_of(px), 0))) @ Matrix.Rotation(math.radians(90), 4, 'Z') @ Matrix.Identity(4)
    parts.append(ob)
for px in (104, 986 - 104):
    band = slab('band', 0.3, 0.3, 0.1, T - 2 * B + 1.2, 0.12, eseg=2, seg=4)
    band.data.materials.append(BAND)
    band.matrix_world = Matrix.Translation(Vector(to_bl(W / 2 - 0.27, y_of(px), 0)))
    parts.append(band)
for ob in parts:
    ob.parent = root

# turned towards the panel on its left (the display faces left), leaning a little
root.rotation_euler = (0.0, 0.0, math.radians(YAW))      # upright: turned about its own vertical axis only

# ---- camera: a long lens, straight on
cam_data = bpy.data.cameras.new('cam')
cam_data.lens = 110
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 24
camera = bpy.data.objects.new('cam', cam_data)
scene.collection.objects.link(camera)
DIST = 900.0
camera.location = (0, -DIST, 0)
camera.rotation_euler = (math.radians(90), 0, 0)
cam_data.clip_start, cam_data.clip_end = 10, 5000
scene.camera = camera

# ---- light: a soft studio. A big key from the front left, a strip that runs down the visible side, a fill.
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (1, 1, 1, 1); bg.inputs['Strength'].default_value = 0.4


def area(name, loc, size, energy, target=(0, 0, 0), size_y=None):
    d = bpy.data.lights.new(name, 'AREA')
    d.energy = energy; d.size = size
    if size_y:
        d.shape = 'RECTANGLE'; d.size_y = size_y
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


area('key', (-420, -520, 260), 520, 7.0e6)
area('side', (520, -260, 40), 120, 6.5e6, size_y=620)
area('top', (60, -200, 520), 420, 3.0e6)
area('fill', (-200, -600, -300), 500, 2.0e6)

# ---- render settings
scene.render.engine = 'CYCLES'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.device = 'CPU'
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 1100, 2000
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.render.filepath = OUT

bpy.context.view_layer.update()
# where the display's corners land (top-left, top-right, bottom-right, bottom-left), in pixels
z = T / 2 + 0.33
corners = []
for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1)):
    wpt = root.matrix_world @ Vector(to_bl(sx * DW / 2, sy * DH / 2, z))
    v = world_to_camera_view(scene, camera, wpt)
    corners.append([v.x * scene.render.resolution_x, (1 - v.y) * scene.render.resolution_y])
json.dump({'size': [scene.render.resolution_x, scene.render.resolution_y], 'corners': corners, 'yaw': YAW,
           'display_pt': [440, 956]}, open(META, 'w'))
bpy.ops.render.render(write_still=True)
print('rendered', OUT, corners)
