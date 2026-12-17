"""Sculpt fused first-person hands from millimetre measurements in Three.js axes."""
import bpy
from mathutils import Vector

def point(x, y, z):
    return Vector((x, -z, y))

def ball(x, y, z, rx, ry, rz):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=point(x,y,z))
    bpy.context.object.scale = rx, rz, ry

def finger(*joints):
    for i, (x, y, z, r) in enumerate(joints):
        if i:
            a, b = point(*joints[i-1][:3]), point(x,y,z)
            bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=joints[i-1][3],
                radius2=r, depth=(b-a).length, location=(a+b)/2)
            bpy.context.object.rotation_euler = (b-a).to_track_quat('Z','Y').to_euler()
        ball(x,y,z,r,r,r)

def fuse(name):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.join()
    hand = bpy.context.object
    hand.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    hand.data.remesh_voxel_size = 1.3
    bpy.ops.object.voxel_remesh()
    for kind, settings in [('SMOOTH', dict(factor=.86, iterations=22)),
                           ('DECIMATE', dict(ratio=.08)), ('SMOOTH', dict(factor=.45, iterations=3))]:
        mod = hand.modifiers.new(kind, kind)
        for k, v in settings.items():
            setattr(mod, k, v)
        bpy.ops.object.modifier_apply(modifier=mod.name)
    hand.data.validate()
    hand.data.update()
    for face in hand.data.polygons:
        face.use_smooth = True
    hand.scale = (.001,)*3
    return hand
