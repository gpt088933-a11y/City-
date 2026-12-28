"""
Blender Python (bpy) script for Reference-Guided Island Terrain Reconstruction.
Run headless:
  blender --background --python scripts/reconstruct_blender_terrain.py

Loads public/assets/terrain/heightmap_16bit.png (true 16-bit grayscale displacement),
builds a 2800m x 2800m metric terrain mesh, applies displacement scaled to [-26m, +182m],
adds a separate neutral-gray sea-level water plane at Z = 0, and assigns a single
neutral clay material matching the monochrome open-world geometry pipeline.
"""

import os
import bpy

HEIGHTMAP_PATH = os.path.abspath("public/assets/terrain/heightmap_16bit.png")
WORLD_SIZE_M = 2800.0
MIN_ELEV_M = -26.0
MAX_ELEV_M = 182.0
ELEV_SPAN_M = MAX_ELEV_M - MIN_ELEV_M
SEA_LEVEL_MID = (-MIN_ELEV_M) / ELEV_SPAN_M  # exact normalized midlevel at Y=0

bpy.ops.wm.read_factory_settings(use_empty=True)

# 1. Create single neutral gray clay material
mat = bpy.data.materials.new(name="NeutralClay")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (0.72, 0.73, 0.75, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.88

# 2. Build high-resolution displaced island terrain mesh
bpy.ops.mesh.primitive_plane_add(size=WORLD_SIZE_M, location=(0.0, 0.0, 0.0))
terrain = bpy.context.active_object
terrain.name = "Reconstructed_Island_Terrain"
terrain.data.materials.append(mat)

# Subdivide cleanly to 256x256 quads (131k tris)
subsurf = terrain.modifiers.new(name="Subdiv", type="SUBSURF")
subsurf.subdivision_type = "SIMPLE"
subsurf.levels = 6
subsurf.render_levels = 8

# Load true 16-bit heightmap texture
img = bpy.data.images.load(HEIGHTMAP_PATH)
img.colorspace_settings.name = "Non-Color"
tex = bpy.data.textures.new(name="IslandHeightmap16", type="IMAGE")
tex.image = img
tex.extension = "EXTEND"

displace = terrain.modifiers.new(name="HeightmapDisplace", type="DISPLACE")
displace.texture = tex
displace.texture_coords = "UV"
displace.direction = "Z"
displace.strength = ELEV_SPAN_M
displace.mid_level = SEA_LEVEL_MID

# 3. Separate sea-level water plane at Z = 0
bpy.ops.mesh.primitive_plane_add(size=WORLD_SIZE_M * 1.4, location=(0.0, 0.0, 0.0))
water = bpy.context.active_object
water.name = "Sea_Level_Plane"
water_mat = bpy.data.materials.new(name="MonochromeWater")
water_mat.use_nodes = True
wbsdf = water_mat.node_tree.nodes.get("Principled BSDF")
if wbsdf:
    wbsdf.inputs["Base Color"].default_value = (0.35, 0.39, 0.44, 1.0)
    wbsdf.inputs["Roughness"].default_value = 0.16
    wbsdf.inputs["Alpha"].default_value = 0.56
water.data.materials.append(water_mat)

# 4. Save clean .blend file
os.makedirs("blender_out", exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath="blender_out/reconstructed_island_terrain.blend")
print("Saved blender_out/reconstructed_island_terrain.blend")
