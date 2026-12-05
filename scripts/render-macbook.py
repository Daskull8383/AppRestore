# Рендер MacBook с экраном AppRestore для первого экрана сайта (Blender 4+/5, Cycles CPU).
#
#   cp public/assets/screens/overview.jpg /tmp/shot.jpg   # путь без кириллицы
#   MACBOOK_USDZ=/path/to/macbook_air_15_space_gray.usdz \
#   Blender -b --factory-startup --python scripts/render-macbook.py -- \
#     /tmp/shot.jpg /tmp/macbook.png nn 128 2400 1.0 1.9 0.6 0.55 "" -0.02 1600,900
#   → /tmp/macbook-1600.webp, /tmp/macbook-900.webp → public/assets/macbook/macbook-overview-*.webp
#
# Аргументы: скриншот, выход.png, отражение UV (nn), сэмплы, ширина рендера, яркость экрана,
# камера: дистанция / сдвиг вбок / высота (в долях размера модели), скрытые объекты, смещение
# точки взгляда, ширины WebP. Модель (USDZ) в репозиторий не входит.
import bpy, sys, os, mathutils
from mathutils import Vector
argv=sys.argv[sys.argv.index("--")+1:]
SHOT, OUT, MODE = argv[0], argv[1], argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.usd_import(filepath=os.environ["MACBOOK_USDZ"])
sc=bpy.context.scene
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
meshes=[o for o in sc.objects if o.type=='MESH']
pts=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
mn=Vector((min(p.x for p in pts),min(p.y for p in pts),min(p.z for p in pts)))
mx=Vector((max(p.x for p in pts),max(p.y for p in pts),max(p.z for p in pts)))
print("BBOX",mn,mx)
scr=sc.objects["SadnAkehSlxIwKv"]
uv=scr.data.uv_layers.active.data
us=[d.uv[0] for d in uv]; vs=[d.uv[1] for d in uv]
u0,u1,v0,v1=min(us),max(us),min(vs),max(vs); print("UVB",u0,u1,v0,v1)
for d in uv:
    x=(d.uv[0]-u0)/(u1-u0); y=(d.uv[1]-v0)/(v1-v0)
    d.uv=((1-x) if MODE[0]=='f' else x,(1-y) if MODE[1]=='f' else y)
src=bpy.data.images.load(SHOT)
import numpy as np
W,H=src.size; print('SRC',W,H); NH=int(round(W/1.545))
buf=np.empty(W*H*4,dtype=np.float32); src.pixels.foreach_get(buf); px=buf.reshape(H,W,4); print('MEAN',px.mean())
canvas=np.zeros((NH,W,4),dtype=np.float32); canvas[...,3]=1
canvas[...,0:3]=(0.03,0.016,0.024)
canvas[0:H]=px  # pixels are bottom-up: band ends up on top
img=bpy.data.images.new("shot",W,NH); img.pixels.foreach_set(canvas.ravel()); img.update(); img.pack()
img.colorspace_settings.name='sRGB'

m=bpy.data.materials.new("Screen"); m.use_nodes=True
nt=m.node_tree; nt.nodes.clear()
out=nt.nodes.new("ShaderNodeOutputMaterial")
em=nt.nodes.new("ShaderNodeEmission"); em.inputs[1].default_value=float(argv[5]) if len(argv)>5 else 1.0
tx=nt.nodes.new("ShaderNodeTexImage"); tx.image=img; tx.extension='EXTEND'; tx.interpolation='Cubic'
(em.inputs[0].__setattr__('default_value',(1,0,0,1)) if 'r' in MODE else nt.links.new(tx.outputs[0],em.inputs[0])); nt.links.new(em.outputs[0],out.inputs[0])
scr.data.materials.clear(); scr.data.materials.append(m)
n=Vector((0,-1,0))
g=bpy.data.objects["biHEvGDNnTqamRb"].data.materials[0]
gp=next(x for x in g.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
for hn in (argv[9].split(",") if len(argv)>9 and argv[9] else []): bpy.data.objects[hn].hide_render=True
gp.inputs['Alpha'].default_value=0.14; gp.inputs['Roughness'].default_value=0.04
# camera: front 3/4, slightly above
center=(mn+mx)/2
up=Vector((0,0,1))
side=n.cross(up).normalized()
size=(mx-mn).length
cam_pos=center + n*size*float(argv[6]) + side*size*float(argv[7]) + up*size*float(argv[8])
cd=bpy.data.cameras.new("C"); cd.lens=70
cam=bpy.data.objects.new("C",cd); sc.collection.objects.link(cam); sc.camera=cam
cam.location=cam_pos
look=center+up*size*float(argv[10] if len(argv)>10 else 0.0)
cam.rotation_euler=(look-cam_pos).to_track_quat('-Z','Y').to_euler()
# lights
w=bpy.data.worlds.new("W"); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes.get("Background") or next(x for x in w.node_tree.nodes if x.type=='BACKGROUND')
bg.inputs[0].default_value=(0.10,0.06,0.08,1); bg.inputs[1].default_value=0.6
def area(loc,energy,color,s=0.6):
    ld=bpy.data.lights.new("L",'AREA'); ld.energy=energy; ld.size=s; ld.color=color
    lo=bpy.data.objects.new("L",ld); sc.collection.objects.link(lo); lo.location=loc
    lo.rotation_euler=(center-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area(center+n*0.6+side*0.5+up*0.7,60,(1,0.93,0.85))
area(center+n*0.3-side*0.8+up*0.3,25,(1,0.55,0.75))
area(center-n*0.6+up*0.6,40,(1,0.85,0.6))
sc.render.engine='CYCLES'
sc.cycles.device='CPU'
sc.cycles.samples=int(argv[3]) if len(argv)>3 else 48
sc.cycles.use_denoising=True
sc.render.film_transparent=True
sc.render.resolution_x=int(argv[4]) if len(argv)>4 else 900
sc.render.resolution_y=int(sc.render.resolution_x*0.78)
sc.view_settings.view_transform='Standard' if 'AgX' in [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
# trim transparent margins, export WebP at two widths
import numpy as np
r=bpy.data.images.load(OUT); W,H=r.size
a=np.empty(W*H*4,dtype=np.float32); r.pixels.foreach_get(a); a=a.reshape(H,W,4)
ys,xs=np.where(a[...,3]>0.01); pad=int(W*0.015)
y0,y1=max(0,ys.min()-pad),min(H,ys.max()+pad+1); x0,x1=max(0,xs.min()-pad),min(W,xs.max()+pad+1)
crop=a[y0:y1,x0:x1].copy(); ch,cw=crop.shape[:2]; print("CROP",cw,ch)
for tw in [int(x) for x in argv[11].split(",")] if len(argv)>11 else []:
    im=bpy.data.images.new("o",cw,ch,alpha=True); im.pixels.foreach_set(crop.ravel())
    im.scale(tw,int(round(ch*tw/cw)))
    im.filepath_raw=OUT.replace(".png",f"-{tw}.webp"); im.file_format='WEBP'
    sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.quality=86; sc.render.image_settings.color_mode='RGBA'
    im.save_render(im.filepath_raw, scene=sc)
    print("WROTE",im.filepath_raw,tw,int(round(ch*tw/cw)))
