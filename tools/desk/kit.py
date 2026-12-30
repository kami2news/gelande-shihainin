import bpy, math, sys, os
from mathutils import Vector, Matrix
A=math.radians(20); OUT='/home/claude/work/desk/out/'; os.makedirs(OUT,exist_ok=True)
PX=22.0   # 1cm = 11px(1x) -> 22px(2x)
FB='/root/.fonts/BIZUDGothic-Bold.ttf'
def reset(spp=64,top=False,light=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.max_bounces=6
    s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.80,.88,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42*light
    def area(loc,rot,sx,sy,e,c=(1,1,1)):
        d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=e; d.color=c; o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=rot; s.collection.objects.link(o); return o
    # 蛍光灯 2 本（天井、左手前寄り）と、窓からの光（奥）
    area((-38,-30,95),(math.radians(-18),math.radians(-20),0),12,120,62000*light,(1,.985,.95))
    area((40,10,100),(0,math.radians(14),0),12,120,26000*light,(1,.985,.95))
    area((0,120,60),(math.radians(-62),0,math.radians(180)) if False else (math.radians(65),0,math.radians(180)),160,70,60000*light,(.86,.93,1))
    area((-20,-140,55),(math.radians(72),0,math.radians(-8)),120,60,27000*light,(1,.97,.92))
    return s
def mat(name,col,rough=.5,metal=0,bump=None,var=0,spec=.5,emit=0,coat=0,trans=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; c=(*col,1) if len(col)==3 else col
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    tc=n.nodes.new('ShaderNodeTexCoord')
    if var:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.35; t.inputs['Detail'].default_value=8; n.links.new(tc.outputs['Object'],t.inputs['Vector'])
        r=n.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=1-var; r.inputs[4].default_value=1+var; n.links.new(t.outputs[0],r.inputs[0])
        h=n.nodes.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value=c; n.links.new(r.outputs[0],h.inputs['Value']); n.links.new(h.outputs[0],b.inputs['Base Color'])
    if bump:
        kind,scale,st=bump
        if kind=='cloth':
            w1=n.nodes.new('ShaderNodeTexWave'); w1.bands_direction='X'; w1.inputs['Scale'].default_value=scale; w2=n.nodes.new('ShaderNodeTexWave'); w2.bands_direction='Z'; w2.inputs['Scale'].default_value=scale
            for w in (w1,w2): w.inputs['Distortion'].default_value=1.6; w.inputs['Detail'].default_value=2; n.links.new(tc.outputs['Object'],w.inputs['Vector'])
            a=n.nodes.new('ShaderNodeMath'); a.operation='ADD'; n.links.new(w1.outputs[1],a.inputs[0]); n.links.new(w2.outputs[1],a.inputs[1]); src=a.outputs[0]
        else:
            t=n.nodes.new('ShaderNodeTexNoise' if kind=='noise' else 'ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=scale
            if kind=='noise': t.inputs['Detail'].default_value=4
            else: t.feature='SMOOTH_F1'
            n.links.new(tc.outputs['Object'],t.inputs['Vector']); src=t.outputs[0]
        p=n.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=st; p.inputs['Distance'].default_value=.05; n.links.new(src,p.inputs['Height']); n.links.new(p.outputs[0],b.inputs['Normal'])
    return m
def link(o): bpy.context.scene.collection.objects.link(o); return o
def box(w,h,d,m,at=(0,0,0),r=.15,seg=4,par=None,rot=None):
    """幅 w(x)・高さ h(z)・奥行 d(y)。at は手前面の中心ではなく箱の中心"""
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(scale=True); o.location=at
    if rot: o.rotation_euler=rot
    if r: b=o.modifiers.new('b','BEVEL'); b.width=min(r,w*.49,h*.49,d*.49); b.segments=seg; b.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=True
    o.modifiers.new('n','WEIGHTED_NORMAL'); o.data.materials.append(m)
    if par: o.parent=par
    return o
def cyl(r,d,m,at=(0,0,0),axis='Y',bev=.08,par=None,v=96,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=d,vertices=v)
    o=bpy.context.object; o.location=at
    if axis=='Y': o.rotation_euler=(math.radians(90),0,0)
    if axis=='X': o.rotation_euler=(0,math.radians(90),0)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=math.radians(40)
    for p in o.data.polygons: p.use_smooth=True
    o.modifiers.new('n','WEIGHTED_NORMAL'); o.data.materials.append(m)
    if par: o.parent=par
    return o
def text(t,size,m,at,par=None,font=FB,ext=.01,align='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=size; c.extrude=ext; c.align_x=align; c.align_y='CENTER'
    try: c.font=bpy.data.fonts.load(font,check_existing=True)
    except Exception as e: print(e)
    o=link(bpy.data.objects.new('t',c)); o.location=at; o.rotation_euler=(math.radians(90),0,0); c.materials.append(m)
    if par: o.parent=par
    return o
def empty(tilt=True,at=(0,0,0)):
    e=link(bpy.data.objects.new('e',None)); e.location=at
    if tilt: e.rotation_euler=(-A,0,0)
    return e
def catcher(z=0,size=400):
    bpy.ops.mesh.primitive_plane_add(size=size,location=(0,0,z)); o=bpy.context.object; o.is_shadow_catcher=True; return o
def shoot(name,cx,cy,w,h,pitch=A,scale=PX,center=(0,0,0),spp=None):
    """画面座標（cm）で中心 cx,cy、幅 w・高さ h を撮る。画面の原点は世界の center"""
    s=bpy.context.scene
    if spp: s.cycles.samples=spp
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.clip_end=2000; W=round(w*scale); H=round(h*scale); c.ortho_scale=max(w,h); o=link(bpy.data.objects.new('c',c))
    d=Vector((0,math.cos(pitch),-math.sin(pitch))); u=Vector((0,math.sin(pitch),math.cos(pitch))); r=Vector((1,0,0))
    if pitch>1.5: d=Vector((0,0,-1)); u=Vector((0,1,0))
    p=Vector(center)+r*cx+u*cy-d*300; o.matrix_world=Matrix(((r.x,u.x,-d.x,p.x),(r.y,u.y,-d.y,p.y),(r.z,u.z,-d.z,p.z),(0,0,0,1)))
    s.camera=o; s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=100; s.render.filepath=OUT+name+'.png'; bpy.ops.render.render(write_still=True); print('撮影',name,W,H)
