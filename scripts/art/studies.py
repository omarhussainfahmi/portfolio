"""Companion artwork, rendered as sculptures on transparent film (Blender 4.5).
Usage: blender -b -t 6 -P scripts/art/studies.py -- OUTPUT_DIRECTORY parts 1250
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from assembly import bpy, scene, out, size, Vector, Quaternion, math, pi, box, lamp, \
    material, metal, purple, blue, black, bright, inlay, lid, power, glow, rim, obj, line

scene.render.resolution_y=int(size * .74)
cam=bpy.data.cameras.new('Product shot')
camera=bpy.data.objects.new('Product shot',cam)
scene.collection.objects.link(camera)
scene.camera=camera
cam.type='ORTHO'
def compose(pos,scale,roll,filename):
    camera.location=pos
    camera.rotation_euler=((-camera.location).to_track_quat('-Z','Y') @ Quaternion((0,0,1),math.radians(roll))).to_euler()
    cam.ortho_scale=scale
    scene.render.filepath=str(out/(filename+'.png'))
    bpy.ops.render.render(write_still=True)
def group(name):
    root=bpy.data.objects.new(name,None)
    scene.collection.objects.link(root)
    return root

# A set of three individually milled code keys.
for k in [-1,0,1]:
    cap=group('Key')
    def add(o):
        o.parent=cap
        return o
    add(box(1.81,1.81,.44,-.21,black,.245,.07))
    add(box(1.795,1.795,.07,-.104,bright,.236,.026))
    add(box(1.82,1.82,.082,-.032,glow,.26,.024))
    add(box(1.87,1.87,.384,.182,purple if k==0 else lid,.28,.095))
    add(rim(1.77,.236,.038,.041,.338,bright,.01))
    add(box(1.637,1.637,.078,.378,blue if k==0 else black,.212,.036))
    if k==0:
        o=add(box(.19,1.17,.059,.43,power,.079,.02))
        o.rotation_euler.z=-.404
    else:
        for j in [-1,1]:
            o=add(box(.74,.175,.054,.427,inlay,.078,.019,0,.20*j))
            o.rotation_euler.z=-k*j*.66
    cap.location=(k*2.13, -.48 if k==0 else .02, .68 if k==0 else -.24+.24*k)
    cap.rotation_euler=(.05*k,.036*k,.05*k)
lamp('Main',(-3,-3,8),(.92,.92,1),420,6.,1.)
lamp('Violet',(1,5,2.),(.39,.1,1.),620,3.8,1.)
lamp('Rim',(-6,2,1),(.26,.44,1.),400,2.,4.)
lamp('Rim right',(5.,-1,-.5),(.76,.47,1),340,1.,3.)
lamp('Violet floor',(0.,0.,-3.),(.24,.05,1),400,3.,2.)
compose((4.,-9.,10.),7.88,-23,'code')
for o in list(scene.objects):
    if o!=camera: bpy.data.objects.remove(o,do_unlink=True)

# Continuous curved sheets. A cloth-bound book with a satin bookmark.
cloth=material('Teal cloth',(.008,.156,.125),.09,.55,grain=.36)
gold=material('Foil',(.85,.493,.167),.75,.26)
paper=material('Vellum',(.86,.765,.579),0,.56,grain=.08)
paperedge=material('Edge',(.662,.489,.278),.09,.45)
silk=material('Satin',(.012,.386,.288),.28,.27)
ink=material('Letterpress',(.115,.078,.047),0,.7)
def grid(name,n,m,point,mat,thick=0):
    mesh=bpy.data.meshes.new(name)
    vertices=[point(i/n,j/m) for i in range(n+1) for j in range(m+1)]
    faces=[(k,k+m+1,k+m+2,k+1) for i in range(n) for j in range(m) for k in [i*(m+1)+j]]
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    for poly in mesh.polygons: poly.use_smooth=True
    item=obj(mesh,mat)
    if thick:
        mod=item.modifiers.new('Paper thickness','SOLIDIFY')
        mod.thickness=thick
        mod.offset=0.
    return item
for side in [-1,1]:
    c=box(2.785,3.77,.162,-.608,cloth,.077,.028,1.396*side,0)
    c.rotation_euler.y=side*.061
    for y in [-1.734,1.734]:
        o=box(2.52,.024,.006,-.518,gold,.006,0,1.39*side,y)
        o.rotation_euler.y=side*.061
    for page in range(32):
        angle=(max(0,page-25)/6)**2*1.05
        def pos(t,v,pg=page,ang=angle,d=side):
            return (d*(.012+t*(2.608-.38*ang*ang)),
                    3.496*(v-.5),
                    -.402+pg*.019-.19*t+.47*math.sin(pi*t)**.87*(pg/34)+ang*(.4*math.sin(t*pi*.82)+t*.84))
        grid('Folio',48,2,pos,paper if page%6 or page>25 else paperedge,.0178)
        if page in [26,29,31]:
            for row in range(13):
                height=.18+row*.05
                width=.69 if row%5 else .435
                points=[(x,y,z+.011) for x,y,z in (pos(.16+t/32*width,height) for t in range(33))]
                line(points,ink,.0065)
            for f in [.83,.855]:
                line([(x,y,z+.014) for x,y,z in (pos(.16+t/32*.42,f) for t in range(33))],gold,.012)
box(.26,3.764,.32,-.47,cloth,.11,.036)
def bookmark(t,v):
    s=t*(1.02-abs(.5-v)*-.08)
    return (.32+v*.217+.24*s, .88-3.42*s, .847+.01*math.sin(v*pi)-.115*math.cos(s*pi)-max(0,s-.745)**1.3*7.3)
grid('Bookmark',80,6,bookmark,silk,.019)
lamp('Main',(-3,-3,7),(.99,.93,.82),525,5.,3.)
lamp('Silver rim',(1,4.6,4.),(1.,.71,.38),484,4.,1.)
lamp('Emerald',(-5,2,.2),(.1,.91,.64),146,2.,4.)
lamp('Spine',(3.,-1,-1.5),(.39,.74,.79),86,1.,3.)
compose((4.5,-9.7,9.6),7.78,-3,'book')
