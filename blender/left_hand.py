"""Build the idle animation's left hand with Blender --background --python left_hand.py."""
from pathlib import Path
import bpy
import sys

if not bpy.app.background:
    raise RuntimeError("Run in a separate background Blender process")
bpy.ops.wm.read_factory_settings(use_empty=True)

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from hand_geometry import ball, finger, fuse, point

# Millimetres in the selector's face plane, +Z out towards the player.
# The finger pads straddle its 40 mm diameter, with the last three fingers
# rolling away from the viewer into the palm.
ball(-100, 4, 55, 47, 42, 28)
ball(-89, -13, 53, 38, 31, 29)
finger((-146,-29,78,32), (-115,-6,60,37))
finger((-96,-11,52,30), (-67,-24,44,23), (-40,-33,31,18),
       (-17,-35,16,16), (-3,-33,7,15))
finger((-83,21,63,19), (-58,34,57,16), (-32,42,42,14),
       (-11,40,25,13), (0,32,6,13))
finger((-96,30,44,16), (-65,44,30,14), (-48,34,14,13), (-55,12,10,12), (-67,5,16,11))
finger((-111,26,32,15), (-88,36,13,14), (-78,22,4,13), (-81,3,7,12), (-92,-3,19,10))
finger((-125,14,33,13), (-112,22,12,12), (-105,10,4,11), (-107,-6,9,10), (-111,-10,20,9))

hand = fuse('LeftHand')
# Ease the pads apart and uncurl the index during reach and release.
hand.shape_key_add(name='Pinch')
opened = hand.shape_key_add(name='Open')
for v in opened.data:
    x, depth, y = v.co
    amount = max(0, (x+77)/77) ** 1.6
    if y > 0:
        amount *= max(0, min(1, (-depth + x + 47)/24))
        v.co += point(6, 19, 13) * amount
    else:
        v.co += point(-6, -15, 9) * amount
output = Path(__file__).resolve().parents[1] / 'public/models/left-hand.glb'
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_animations=False)
