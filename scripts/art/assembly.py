"""Render the portfolio's exploded, orthographic OF module in Blender 4.5.
Run in background with --python assembly.py -- OUTPUT_DIRECTORY [preview|parts] [resolution].
The layers share an orthographic camera, lighting and shadows. Only camera visibility changes.
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector, Quaternion

args = sys.argv[sys.argv.index('--') + 1:]
out = Path(args[0])
out.mkdir(parents=True, exist_ok=True)
mode = args[1] if len(args)>1 else 'preview'
size = int(args[2]) if len(args)>2 else 920
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    if any(d.type=='OPTIX' for d in prefs.devices):
        for d in prefs.devices:
            d.use=(d.type=='OPTIX')
        scene.cycles.device='GPU'
except (ValueError,RuntimeError,AttributeError):
    pass
scene.cycles.samples = 72 if mode=='parts' else 16
scene.cycles.max_bounces = 8
scene.cycles.transmission_bounces=6
scene.cycles.use_denoising=True
scene.cycles.sample_clamp_indirect=7
scene.render.resolution_x=scene.render.resolution_y=size
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('Studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.075,.085,.135,1)
random.seed(39)
pi=math.pi
cos=math.cos
sin=math.sin
def material(label,color,metal=.0,rough=.28,glow=None,transmission=0.,coat=.14,grain=0.):
    m=bpy.data.materials.new(label)
    m.use_nodes=True
    nt=m.node_tree
    bs=nt.nodes.get("Principled BSDF")
    bs.inputs['Base Color'].default_value=(*color,1.)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Transmission Weight'].default_value=transmission
    bs.inputs['Coat Weight'].default_value=coat
    bs.inputs['Coat Roughness'].default_value=.135
    if glow:
        bs.inputs['Emission Color'].default_value=(*glow[0],1.)
        bs.inputs['Emission Strength'].default_value=glow[1]
    if grain:
        texture=nt.nodes.new('ShaderNodeTexNoise')
        texture.inputs['Scale'].default_value=380.
        texture.inputs['Detail'].default_value=2.
        bump=nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=grain
        bump.inputs['Distance'].default_value=.012
        nt.links.new(texture.outputs['Fac'],bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m
lid=material('Vapour graphite',(.034,.04,.069),.84,.25,grain=.17)
metal=material('Brushed titanium',(.37,.395,.46),.93,.22,grain=.16)
bright=material('Polished edges',(.69,.73,.9),.97,.125)
black=material('Anodised aluminium',(.019,.023,.045),.87,.285,grain=.14)
rubber=material('Ceramic gasket',(.008,.009,.015),.1,.42)
ink=material('Inscription',(.62,.685,.84),.65,.3)
inlay=material('White ceramic',(.81,.85,1),.5,.2,((.74,.82,1),.62))
purple=material('Optical crystal',(.13,.025,.74),.12,.095,((.14,.01,1),.62),.72,.44)
blue=material('Dichroic film',(.07,.045,.38),.72,.13,((.07,.01,.8),.27))
pcb=material('Midnight PCB',(.018,.015,.047),.63,.235,grain=.08)
trace=material('Violet tracks',(.32,.23,.64),.83,.14)
glow=material('Ultraviolet',(.38,.12,1),.15,.14,((.235,.012,1),5.4))
power=material('Indium light',(.66,.59,1),.15,.11,((.45,.29,1),8))
spot=material('Cobalt ceramic',(.195,.062,1),.34,.13,((.215,.018,1),1.38))
pin=material('Pin',(.65,.5,.32),.96,.17)
groups={'foundation':[],'data':[],'logic':[],'interface':[]}
layer='interface'
def obj(data,m):
    o=bpy.data.objects.new(data.name,data)
    scene.collection.objects.link(o)
    data.materials.append(m)
    groups[layer].append(o)
    return o
def bevel(o,r,n=3):
    if r>0:
        mod=o.modifiers.new('Milled bevel','BEVEL')
        mod.width=r
        mod.segments=n
        mod.limit_method='ANGLE'
        mod.angle_limit=.52
        mod.harden_normals=True
        normal=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
        normal.keep_sharp=True
    return o
def rect(w,d,r,n=12):
    if r==0: return [(w/2,d/2),(-w/2,d/2),(-w/2,-d/2),(w/2,-d/2)]
    return [(x*(w/2-r)+r*cos((k+t/n)*pi*.5),y*(d/2-r)+r*sin((k+t/n)*pi*.5))
            for k,(x,y) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for t in range(n+1)]
def circle(r,n=48):
    return [(cos(2*pi*t/n)*r,sin(2*pi*t/n)*r) for t in range(n)]
def extrude(p,z,h,m,b=0,x=0,y=0,inner=None):
    n=len(p)
    v=[(a,c,dz) for dz in [-h*.5,h*.5] for a,c in p]
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    if inner is not None:
        v.extend([(a,c,dz) for dz in [-h*.5,h*.5] for a,c in inner])
        for i in range(n):
            j=(i+1)%n
            f.extend([(2*n+j,2*n+i,3*n+i,3*n+j),(n+i,n+j,3*n+j,3*n+i),(j,i,2*n+i,2*n+j)])
    else:
        f.extend([tuple(reversed(range(n))),tuple(range(n,n*2))])
    mesh=bpy.data.meshes.new(m.name)
    mesh.from_pydata(v,[],f)
    mesh.update()
    o=obj(mesh,m)
    o.location=(x,y,z)
    return bevel(o,b,4 if b>.014 else 2)
def box(w,d,h,z,m,r=0,b=0,x=0,y=0):
    return extrude(rect(w,d,r),z,h,m,b,x,y)
def rim(w,r,th,h,z,m,b=0,x=0,y=0):
    return extrude(rect(w,w,r),z,h,m,b,x,y,rect(w-2*th,w-2*th,r-th))
def bolt(x,y,z,r=.098,h=.06):
    extrude(circle(r*1.24),z-.008,.015,rubber,.004,x,y)
    extrude(circle(r),z+h/2,h,metal,.009,x,y)
    extrude(circle(r*.55,6),z+h+.001,.006,black,.002,x,y)
    extrude(circle(r*.39,6),z+h+.004,.003,rubber,0,x,y)
def line(points,m,t=.008,cyclic=False):
    c=bpy.data.curves.new(m.name,'CURVE')
    c.dimensions='3D'
    c.bevel_depth=t
    c.bevel_resolution=2
    s=c.splines.new('POLY')
    s.points.add(len(points)-1)
    for pt,xyz in zip(s.points,points):
        pt.co=(*xyz,1.)
    s.use_cyclic_u=cyclic
    return obj(c,m)
def text(body,x,y,z,h,m,align='LEFT'):
    c=bpy.data.curves.new('Silk screen','FONT')
    c.body=body
    c.align_x=align
    c.size=h
    c.space_character=1.22
    c.offset=.0006
    o=obj(c,m)
    o.location=(x,y,z)
    return o

def lamp(name,p,color,energy,sx,sy,target=(0,0,0)):
    light=bpy.data.lights.new(name,'AREA')
    light.energy=energy
    light.color=color
    light.shape='RECTANGLE'
    light.size=sx
    light.size_y=sy
    o=bpy.data.objects.new(name,light)
    scene.collection.objects.link(o)
    o.location=p
    o.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()

if __name__=='__main__':
    # Top plate and the raised custom OF. insignia.
    box(4.02,4.02,.105,1.39,black,.37,.04)
    box(4.06,4.06,.043,1.46,glow,.38,.018)
    box(4.13,4.13,.25,1.595,metal,.405,.064)
    box(4.145,4.145,.03,1.635,black,.408,.009)
    box(4.035,4.035,.05,1.722,rubber,.38,.022)
    box(4.,4.,.146,1.777,lid,.37,.055)
    rim(3.967,.356,.023,.019,1.831,bright,.006)
    rim(3.76,.294,.014,.008,1.85,metal,.002)
    for u in [-1,1]:
        for v in [-1,1]:
            bolt(1.68*u,1.68*v,1.851,.071,.014)
            extrude(circle(.027),1.405,.68,metal,.005,u*1.69,v*1.69)
    for i in range(26):
        box(.012 if i%4 else .028,.104 if i%3 else .066,.002,1.851,ink,x=-1.32+i*.025,y=-1.60)
    text('OF    /    SYSTEMS',-.54,-1.645,1.852,.104,ink)
    text('REV.  01',1.36,1.55,1.852,.102,ink,'RIGHT')
    for j in range(5):
        box(.12,.024,.002,1.852,spot if j<2 else metal,x=-1.33+j*.163,y=1.62)
    for j in range(17):
        box(.013,.055 if j%4 else .092,.001,1.852,ink,x=.65+j*.045,y=-1.619)
    for i in range(3):
        box(.149,.038,.027,1.56,glow,.013,.005,-1.43+.205*i,-2.064)
    # Round O and flat F are geometric solids, not font outlines.
    for z,b,m in [(1.855,.008,rubber),(1.885,.012,inlay)]:
        extrude(circle(.682,96),z,.044,m,b,-.645,.09,circle(.405,96))
        F=[(.093,-.573),(.388,-.573),(.388,-.045),(.98,-.045),(.98,.212),(.388,.212),(.388,.498),(1.12,.498),(1.12,.758),(.093,.758)]
        extrude(F,z,.044,m,b)
    extrude(circle(.162),1.892,.069,spot,.018,1.089,-.417)
    # Floating optical slice with a bright edge and etched radial paths.
    layer='logic'
    box(3.67,3.67,.095,.524,blue,.314,.037)
    box(3.79,3.79,.215,.422,purple,.342,.051)
    box(3.67,3.67,.04,.304,glow,.324,.018)
    box(3.64,3.64,.069,.26,bright,.314,.023)
    rim(3.755,.318,.023,.022,.51,power,.007)
    rim(3.59,.258,.024,.018,.573,glow,.005)
    box(2.34,2.34,.089,.591,bright,.163,.023)
    box(2.26,2.26,.053,.644,black,.13,.017)
    box(1.88,1.88,.044,.686,blue,.085,.012)
    for a in range(4):
        def turn(x,y,z): return (x*cos(a*pi/2)-y*sin(a*pi/2),x*sin(a*pi/2)+y*cos(a*pi/2),z)
        for i in range(-15,16):
            xx=i*.072
            line([turn(xx,1.174,.579),turn(xx,1.287,.579),turn(xx*1.24,1.542,.579),turn(xx*1.24,1.725,.579)],power if i%7==0 else trace,.0065)
        for i in range(-8,9):
            b=turn(i*.182,1.89,.425)
            o=box(.07,.014,.043,b[2],power if i%4==0 else metal,.005,.002,b[0],b[1])
            o.rotation_euler.z=a*pi/2
    for x in [-1.56,1.56]:
        for y in [-1.56,1.56]:
            bolt(x,y,.579,.068,.032)
            extrude(circle(.058,20),.082,.25,bright,.005,x,y)

    # A PCB, surface-mount components, traces, edge pins and contact points.
    layer='data'
    box(4.07,4.07,.093,-.608,rubber,.33,.036)
    box(4.1,4.1,.055,-.546,metal,.34,.015)
    box(4.06,4.06,.102,-.487,pcb,.33,.025)
    rim(4.,.299,.036,.017,-.432,bright,.004)
    for u in [-1,1]:
        for v in [-1,1]:
            bolt(u*1.703,v*1.703,-.429,.086,.04)
            extrude(circle(.052),-.722,.32,metal,.011,u*1.703,v*1.703)
    for a in range(4):
        def turn(x,y,z): return (x*cos(a*pi/2)-y*sin(a*pi/2),x*sin(a*pi/2)+y*cos(a*pi/2),z)
        def tile(x,y,z,w,d,h,m,b=.004):
            X,Y,_=turn(x,y,z)
            o=box(w,d,h,z,m,0,b,X,Y)
            o.rotation_euler.z=a*pi/2
            return o
        for i in range(-15,16):
            v=i*.09
            line([turn(.78*v,.71,-.429),turn(.78*v,.91,-.429),turn(v,1.18,-.429),turn(v,1.91,-.429)],glow if i%8==0 else trace,.006)
            tile(v,1.87,-.42,.044,.133,.009,bright)
            tile(v,2.03,-.48,.029,.021,.072,pin)
        for i in range(-2,3):
            x=i*.551
            if i==0:
                for j in range(-3,4):
                    tile(j*.069,1.59,-.364,.034,.205,.112,metal)
                    tile(j*.069,1.59,-.308,.035,.09,.01,rubber)
            else:
                tile(x,1.44,-.342,.434,.596,.171,black,.024)
                tile(x,1.44,-.248,.39,.543,.024,lid)
                for j in range(-3,4):
                    tile(x+j*.053,1.753,-.39,.025,.07,.052,bright)
                for j in range(3):
                    tile(x,1.27+j*.044,-.235,.254,.013,.005,metal)
        tile(.0,1.018,-.315,.69,.061,.153,glow)
    box(1.77,1.77,.16,-.35,bright,.1,.04)
    box(1.69,1.69,.17,-.285,black,.1,.04)
    box(1.42,1.42,.08,-.17,power,.09,.028)

    # Finned chassis, internal light bar and lower mounting frame.
    layer='foundation'
    box(3.936,3.936,.15,-1.863,black,.346,.064)
    box(4.035,4.035,.065,-1.77,bright,.363,.027)
    box(4.12,4.12,.169,-1.684,black,.387,.041)
    box(4.,4.,.05,-1.592,metal,.333,.017)
    box(3.76,3.76,.26,-1.445,black,.219,.036)
    box(3.84,3.84,.026,-1.392,glow,.246,.007)
    for i in range(-20,21):
        y=i*.087
        w=4.08-max(abs(y)-1.57,0)*.66
        box(w,.04,.264,-1.442,metal if i%6==0 else lid,.014,.009,0,y)
        for j in [-1,1]:
            box(.039,.218,.255,-1.442,lid,.011,.009,y,1.905*j)
    box(4.112,4.112,.103,-1.268,metal,.38,.032)
    box(4.06,4.06,.075,-1.197,lid,.348,.023)
    rim(3.77,.288,.023,.021,-1.156,spot,.006)
    for u in [-1,1]:
        for v in [-1,1]:
            bolt(1.655*u,1.655*v,-1.16,.089,.106)
    for i in range(-11,12):
        for j in [-1,1]:
            extrude(circle(.024,10),-1.103,.092,pin,.005,i*.128,1.47*j)
    for i in range(3):
        box(.099,.035,.032,-1.682,power,.01,.005,1.1+i*.162,-2.057)
    for i in range(12):
        box(.042,.038,.069,-1.69,rubber,.008,.005,-1.45+i*.068,-2.056)
    # Camera and photographic strip lights.
    cam=bpy.data.cameras.new('Axonometric')
    camera=bpy.data.objects.new('Axonometric',cam)
    scene.collection.objects.link(camera)
    camera.location=(6.85,-10.05,8.04)
    camera.rotation_euler=((-camera.location).to_track_quat('-Z','Y') @ Quaternion((0,0,1),math.radians(13))).to_euler()
    cam.type='ORTHO'
    cam.ortho_scale=7.32
    scene.camera=camera
    lamp('Key',(-4.,-3.,7.),(.93,.95,1),620,6.,2.)
    lamp('Overhead',(-5.8,5.6,4.7),(.67,.72,1),388,1.22,6.0,(0,0,1.5))
    lamp('North',(0,4.,1.),(.235,.113,1.),545,6.,.45)
    lamp('Soft box',(5.,.7,5.),(.92,.89,1.),415,3.,1.)
    lamp('Strip L',(-5.,-.4,1.2),(.26,.41,1),270,2.,4.)
    lamp('Strip R',(4.75,1.,-.4),(.56,.31,1),412,1.,5.)
    lamp('Front',(-3.,-5.,.0),(.55,.67,1),135,1.,4.)
    lamp('Bounce',(1.5,1.6,-4.),(.15,.095,1),220,3.,3.)
    lamp('Core',(0,-.42,.04),(.161,.023,1),28,3.2,2.5,(0,-.5,-1.))
    lamp('Fill core',(0,0,.88),(.115,.021,1),42,2.,2.,(0,0,1.2))
    lamp('Fill lower',(0,0,-.86),(.19,.084,1),13,2.,2.,(0,0,-1.2))
    targets=groups.keys() if mode=='parts' else ['preview']
    for target in targets:
        for k,items in groups.items():
            for o in items:
                o.visible_camera=(target=='preview' or k==target)
        scene.render.filepath=str(out/(target+'.png'))
        bpy.ops.render.render(write_still=True)
