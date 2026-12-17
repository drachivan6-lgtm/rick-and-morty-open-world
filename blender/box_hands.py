"""Build the box poses with Blender --background --python box_hands.py."""
from pathlib import Path
import bpy
from math import hypot, pi, sin
import sys

if not bpy.app.background:
    raise RuntimeError("Run in a separate background Blender process")
bpy.ops.wm.read_factory_settings(use_empty=True)

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from hand_geometry import ball, finger, fuse, point

# Keep the centre of the palm at y = 0 for contact with the button.
ball(2, 20, 0, 55, 20, 46)
ball(17, 21, 21, 38, 21, 27)
finger((75,28,21,32), (46,24,11,26), (14,21,1,21))

# Stagger the knuckles in an arc. Give each extended finger a slight
# bend at the middle joint and taper from there to the pad.
finger((-14,21,28,16), (-49,21,33,13), (-79,17,36,11),
       (-101,12,39,9.5), (-118,10,39,9))
finger((-18,21,10,17), (-53,22,10,14), (-86,17,11,11),
       (-110,12,12,9.5), (-127,10,12,9))
finger((-16,21,-10,16), (-49,20,-13,13), (-80,16,-14,10.5),
       (-102,11,-14,9), (-117,10,-13,8.5))
finger((-12,20,-27,15), (-41,18,-34,12), (-67,15,-38,9),
       (-86,11,-39,8), (-98,10,-38,7.5))
finger((34,24,27,21), (16,20,43,17), (-4,16,56,13),
       (-22,14,66,12), (-40,12,68,10.5))
press = fuse('BoxPress')

# Project tapered pencil strokes onto the finished skin. One mesh keeps
# the strokes attached to the palm through the full press and inspection.
vertices, faces = [], []
def stroke(a, b, c, width=.7):
    for i in range(25):
        t = i / 24
        s = 1 - t
        x, z = (s*s*p + 2*s*t*q + t*t*r for p,q,r in zip(a,b,c))
        dx, dz = (s*(q-p) + t*(r-q) for p,q,r in zip(a,b,c))
        radius = width * sin(pi*t)**.55 / hypot(dx, dz)
        j = len(vertices)
        for side in (-radius, radius):
            origin = point(x - side*dz, 80, z + side*dx)
            hit, pos, normal, _ = press.ray_cast(origin, point(0,-1,0))
            if not hit:
                raise ValueError('Stroke outside the hand')
            vertices.append(pos + .32*normal)
        if i:
            faces.append((j-2, j-1, j+1, j))

# Thumb fold, nail edges and short creases at the first finger joints.
stroke((-17,51), (2,47), (10,34), .86)
stroke((-45,69), (-30,64), (-32,76))
stroke((-121,39), (-108,35), (-110,46), .62)
stroke((-80,37), (-76,40), (-78,44))
stroke((-87,12), (-83,15), (-85,19), .64)
stroke((-81,-13), (-78,-10), (-80,-7), .58)
stroke((-48,33), (-42,37), (-44,42), .62)
stroke((-53,10), (-48,13), (-49,18), .6)
lines = bpy.data.meshes.new('PalmLines')
lines.from_pydata(vertices, [], faces)
lines.update()
detail = bpy.data.objects.new('PalmLines', lines)
bpy.context.scene.collection.objects.link(detail)
detail.parent = press

output = Path(__file__).resolve().parents[1] / 'public/models/box-hands.glb'
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_animations=False)
