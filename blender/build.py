"""Export the first-person rig, mug and companion models in background Blender."""
import bpy
import sys
import math
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from pathlib import Path

if not bpy.app.background:
    raise RuntimeError("Run as a background job in a separate Blender process")

root = Path(__file__).resolve().parents[1]
out = root / 'public' / 'models'
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'

def xyz(x,y,z):
    return Vector((x,-z,y))

def joint(name, parent=None, pos=(0,0,0)):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.empty_display_size = .035
    obj.parent = parent
    obj.location = xyz(*pos)
    return obj

palette = dict(ink='24243d', hair='432643', ivory='fff0cc', red='ed4733')

def mat(key):
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m=bpy.data.materials.new(key)
    if not m.use_nodes: m.use_nodes=True
    node=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    rgb=tuple((int(palette[key][i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
    m.diffuse_color=rgb
    node.inputs['Base Color'].default_value=rgb
    node.inputs['Roughness'].default_value=.73
    return m

def finish(parent,name,pos,col):
    obj=bpy.context.object
    obj.name=name
    obj.parent=parent
    obj.location=xyz(*pos)
    obj.data.materials.append(mat(col))
    for f in obj.data.polygons: f.use_smooth=True
    return obj

def oval(parent,name,p,r,c,angle=0,detail=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24*detail,ring_count=14*detail,radius=1)
    o=finish(parent,name,p,c)
    o.scale=(r[0],r[2],r[1])
    o.rotation_euler.y=-angle
    return o

def box(parent,name,p,d,c,r=.012):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj=finish(parent,name,p,c)
    obj.scale=(d[0],d[2],d[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=obj.modifiers.new('Corner fillets','BEVEL')
    b.width=min(r,min(d)*.48)
    b.segments=4
    obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return obj

def tube(parent,name,a,b,r,c,top=None):
    v=xyz(*b)-xyz(*a)
    bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r,radius2=r if top is None else top,depth=v.length)
    obj=finish(parent,name,[(x+y)*.5 for x,y in zip(a,b)],c)
    obj.rotation_mode='QUATERNION'
    obj.rotation_quaternion=v.to_track_quat('Z','Y')
    mod=obj.modifiers.new('Soft ends','BEVEL')
    mod.width=min(.012,r*.22,v.length*.22)
    mod.segments=3
    obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return obj

def ring(parent,name,p,r,width,c,vertical=True):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=width,major_segments=40,minor_segments=10)
    obj=finish(parent,name,p,c)
    if vertical: obj.rotation_euler.x=math.pi/2
    return obj

def line(parent,name,points,r,c):
    curve=bpy.data.curves.new(name,'CURVE')
    curve.dimensions='3D'
    curve.bevel_depth=r
    curve.bevel_resolution=2
    path=curve.splines.new('BEZIER')
    path.bezier_points.add(len(points)-1)
    for pt,p in zip(path.bezier_points,points):
        pt.co=xyz(*p)
        pt.handle_left_type=pt.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,curve)
    scene.collection.objects.link(o)
    o.parent=parent
    o.data.materials.append(mat(c))
    return o

def export(obj,filename):
    bpy.ops.object.select_all(action='DESELECT')
    for o in [obj,*obj.children_recursive]:
        o.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.export_scene.gltf(filepath=str(out/filename),use_selection=True,
        export_format='GLB',export_apply=True,export_yup=True,export_animations=False)

# First-person prop and sleeve.
palette.update(shell='d4d4d6',bezel='343236',dial='18161c',panel='c01429',
               glass='7dff36',lamp='258a28',sleeve='f8f9ff',skin='eedfd5',shirt='a3f6f0')
rig=joint('ViewRig')
wrist=joint('Wrist',rig)
arm=joint('ForearmPivot',wrist,(.063,-.050,.082))
tube(arm,'CoatSleeve',(.236,-.295,.606),(0,0,0),.102,'sleeve',.061)
tube(wrist,'Cuff',(.072,-.056,.092),(.046,-.030,.060),.043,'shirt',.039)
grip=joint('Grip',wrist)
tube(grip,'Stem',(0,-.084,-.023),(0,.081,-.023),.030,'shell',.034)
oval(grip,'Foot',(0,-.083,-.023),(.030,.029,.030),'shell')

def surface(parent,name,pos,verts,faces,col):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata([xyz(*v) for v in verts],[],faces)
    geo.update()
    obj=bpy.data.objects.new(name,geo)
    scene.collection.objects.link(obj)
    obj.parent=parent
    obj.location=xyz(*pos)
    obj.data.materials.append(mat(col))
    for poly in geo.polygons: poly.use_smooth=True
    return obj

# Sweep continuous rounded fingers around the handle, from palm to fingertip.
def sweep(name, path, color='skin', sides=16):
    verts,faces=[],[]
    for j,(x,y,z,radius) in enumerate(path):
        start=path[max(0,j-1)]
        end=path[min(len(path)-1,j+1)]
        direction=Vector((end[0]-start[0],end[1]-start[1],end[2]-start[2])).normalized()
        across=direction.cross(Vector((0,1,0))).normalized()
        up=direction.cross(across)
        for k in range(sides):
            a=math.tau*k/sides
            off=radius*(math.cos(a)*across+math.sin(a)*up)
            verts.append((x+off.x,y+off.y,z+off.z))
            if j:
                u=(j-1)*sides+k
                v=(j-1)*sides+(k+1)%sides
                faces.append((u,v,v+sides,u+sides))
    faces.extend([tuple(reversed(range(sides))),tuple(range(len(verts)-sides,len(verts)))])
    part=surface(wrist,name,(0,0,0),verts,faces,color)
    if color!='skin': return part
    smooth=part.modifiers.new('Round joints','SUBSURF')
    smooth.levels=2
    smooth.render_levels=2
    return part

# The first-person camera looks along the thumb side of the hand.
# Form the back, heel and wrist as one arc into the cuff. The handle is
# visible in the space between the thumb pad and the curled fingertips.
stem_z=-.023
def wrap(angle, y, reach):
    return (reach*math.cos(angle), y, stem_z-reach*math.sin(angle))

palm=oval(wrist,'Palm',(.030,.003,-.003),(.031,.054,.056),'skin')
hand=[
    palm,
    oval(wrist,'Heel',(.023,-.005,.037),(.043,.051,.041),'skin'),
    oval(wrist,'Thenar',(-.006,.012,.030),(.037,.045,.036),'skin'),
    tube(wrist,'Wrist skin',(.061,-.045,.076),(.022,.002,.030),.034,'skin',.044),
]
# Vary the arc length down the hand. The upper digit sits directly
# beneath the shell and the three lower ends peek around its left edge.
for i,(y,r,end) in enumerate([
    (.042,.013,1.65),(.015,.015,3.56),(-.011,.0146,3.46),(-.035,.013,3.29)
]):
    bend=.005-.002*i
    path=[]
    for a,reach,radius in [
        (-.96,.049,.017),(-.56,.052,.017),(-.09,.049,r+.001),
        (.43,.048,r+.001),(.90,.047,r),(min(1.54,end-.60),.046,r),
        (end-.45,.045,r),(end-.23,.044,r),(end-.08,.043,r*.87),
        (end,.042,r*.48),(end+.05,.041,.001)
    ]:
        path.append((*wrap(a,y+bend*math.sin(a),reach),radius))
    hand.append(sweep('Finger',path))

# A relaxed thumb runs across the top of the fist and curves down.
# Its tip overlaps the upper fingertip in the gameplay projection.
hand.append(sweep('Thumb',[
    (.033,-.006,.052,.031),(.016,.014,.045,.033),
    (-.004,.031,.033,.027),(-.025,.040,.023,.022),
    (-.044,.042,.008,.019),(-.050,.041,-.005,.017),
    (-.052,.035,-.015,.016),(-.052,.025,-.022,.014),
    (-.051,.020,-.025,.008),(-.050,.017,-.027,.001)
]))

# Fuse the overlapping sculpt volumes in wrist space. A single smooth mesh
# avoids outlines and shading seams at the bases of the fingers.
bpy.ops.object.select_all(action='DESELECT')
for part in hand:
    part.select_set(True)
bpy.context.view_layer.objects.active=palm
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
palm=bpy.context.object
palm.name='Palm'
palm.data.remesh_voxel_size=.00135
bpy.ops.object.voxel_remesh()
for poly in palm.data.polygons: poly.use_smooth=True
smooth=palm.modifiers.new('Blend the hand','SMOOTH')
smooth.factor=.8
smooth.iterations=20
reduce=palm.modifiers.new('Retain creases','DECIMATE')
reduce.ratio=.10
polish=palm.modifiers.new('Soften wrist contours','SMOOTH')
polish.factor=.42
polish.iterations=3

# Follow the surface from the knuckles to the fingertips. Short, tapered
# strokes separate the curled fingers without outlining the whole palm.
bpy.context.view_layer.update()
skin=BVHTree.FromObject(palm,bpy.context.evaluated_depsgraph_get())
for seam,(level,tilt) in enumerate([(.0285,.004),(.002,.002),(-.023,0)]):
    path=[]
    for j in range(65):
        t=j/64
        a=-.51+t*((2.01 if seam==0 else 3.98)-.065*seam)
        radial=xyz(math.cos(a),0,-math.sin(a))
        center=xyz(0,level+tilt*math.sin(a),stem_z)
        hit,_,_,_=skin.ray_cast(center+.1*radial,-radial)
        if hit is None: raise ValueError('Missing hand surface')
        x,z,y=hit+.0005*radial
        radius=.00094*min(1,.08+7*t,.08+7*(1-t))
        path.append((x,y,-z,radius))
    sweep('Crease',path,'ink',8)

# Mark the fold where the thumb overlaps the first visible fingertip.
fold=[]
for j in range(25):
    t=j/24
    a=2.95+.65*t
    radial=xyz(math.cos(a),0,-math.sin(a))
    center=xyz(0,.022+.006*t-.003*math.sin(math.pi*t),stem_z)
    hit,_,_,_=skin.ray_cast(center+.1*radial,-radial)
    x,z,y=hit+.00045*radial
    fold.append((x,y,-z,.0008*math.sin(math.pi*t)))
sweep('Crease',fold,'ink',8)

# The side profile has a semicircular heel and an uninterrupted top
# plane. Extrude that section across the full width of the body.
profile=[(.055,-.214),(.105,-.214)]
for i in range(25):
    angle=math.pi*i/24
    profile.append((.080+.025*math.cos(angle),.019+.025*math.sin(angle)))
n=len(profile)
verts=[(x,y,z) for x in [-.084,.084] for y,z in profile]
faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
faces += [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
shell=surface(grip,'Housing',(0,0,0),verts,faces,'shell')
bevel=shell.modifiers.new('Painted edges','BEVEL')
bevel.width=.0028
bevel.segments=4
shell.modifiers.new('Weighted normals','WEIGHTED_NORMAL')

# Flat black panel and three equally spaced green windows.
box(grip,'Front panel',(0,.080,-.214),(.160,.043,.0018),'bezel',.0008)
for x in [-.051,0,.051]:
    tube(grip,'Socket',(x,.080,-.214),(x,.080,-.217),.0175,'dial')
    oval(grip,'Emitter',(x,.080,-.216),(.0138,.0138,.0038),'lamp')

# The smooth selector sits against the round heel, below the top display.
tube(grip,'Selector seat',(0,.087,.038),(0,.091,.048),.018,'dial')
tube(grip,'Selector',(0,.091,.047),(0,.095,.056),.020,'bezel')
panel=joint('Readout',grip,(0,.105,-.022))
box(panel,'Rim',(0,0,0),(.103,.0016,.044),'bezel',.0006)
box(panel,'Screen',(0,.0009,0),(.099,.001,.040),'panel',.0004)

# Long green capsule with a round shoulder, a gently curved crown and one
# off-white collar. Its local Y origin is the base of the visible glass.
z=-.116
tube(grip,'Collar ring',(0,.103,z),(0,.119,z),.041,'shell')
r=.035
profile=[(r,0),(r,.087)]
for i in range(1,13):
    a=i*math.pi/24
    profile.append((.010+.025*math.cos(a),.087+.025*math.sin(a)))
slices=48
verts=[(radius*math.cos(a*math.tau/slices),height,radius*math.sin(a*math.tau/slices))
       for radius,height in profile for a in range(slices)]
faces=[]
for j in range(len(profile)-1):
    for i in range(slices):
        k=j*slices+i
        m=j*slices+(i+1)%slices
        faces.append((k,k+slices,m+slices,m))
tip=len(verts)
verts.append((0,.113,0))
for i in range(slices):
    faces.append((tip-slices+i,tip,tip-slices+(i+1)%slices))
surface(grip,'Reservoir',(0,.118,z),verts,faces,'glass')
# Tilt the hand, cuff and stem together under the housing.
bpy.context.view_layer.update()
pivot=Matrix.Translation(xyz(-.012,.079,.058))
rake=pivot @ Matrix.Rotation(-.245,4,'X') @ pivot.inverted()
for part in [*wrist.children,*grip.children]:
    if (part.parent==wrist and part!=grip) or part.name in ('Stem','Foot'):
        part.matrix_basis=rake @ part.matrix_basis
export(rig,'portal-gun.glb')

mug=joint('Mug')
tube(mug,'Ceramic',(0,.003,0),(0,.137,0),.056,'red',.069)
ring(mug,'Rim',(0,.137,0),.065,.005,'ivory',False)
tube(mug,'Coffee',(0,.136,0),(0,.138,0),.06,'hair')
ring(mug,'Handle',(.072,.074,0),.038,.011,'red')
oval(mug,'Badge',(0,.07,.063),(.032,.032,.005),'ivory')
export(mug,'mug.glb')

sys.path.insert(0,str(root/'blender'))
sys.dont_write_bytecode=True
from morty import build as build_morty
morty=build_morty(joint,surface,oval,line,palette)
export(morty,'morty.glb')
