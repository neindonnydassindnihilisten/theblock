# THE BLOCK – Godot-Probe: baut die Stadt-Szene aus der Geometrie, die der eigene Motor im Fundament rechnet.
# Aufruf (ohne Fenster): godot --headless --path <projekt> --script res://werkzeuge/stadt_bauen.gd
# Ergebnis: res://daten/meshes/*.res (je Kachel 256 m ein Netz mit einer Fläche je Bild), res://szenen/stadt.tscn mit Kollision.
extends SceneTree

const KIT_SHADER := preload("res://shader/kit.gdshader")
var mats := {}

func mat(gruppe: String, meta: Dictionary) -> Material:
	if mats.has(gruppe): return mats[gruppe]
	var m := ShaderMaterial.new()
	if gruppe == "boden":
		m.shader = load("res://shader/boden.gdshader")
		m.set_shader_parameter("F", load("res://tex/boden_F.png"))
		for p in [["A", "b_asphalt"], ["G", "b_gehweg"], ["W", "b_wiese"], ["H", "b_hof"], ["N", "b_sand"]]:
			m.set_shader_parameter(p[0], load("res://tex/k_%s.webp" % p[1]))
	elif gruppe == "formB":
		m.shader = load("res://shader/form.gdshader")
		var S := ["g_asphalt", "g_granit", "g_hafen", "g_hof", "g_klinker", "g_kopf", "g_platten", "g_rasen", "g_rasen_arm"]
		for i in S.size(): m.set_shader_parameter("S%d" % i, load("res://tex/k_%s.webp" % S[i]))
	elif gruppe == "spiegelB":
		m.shader = load("res://shader/wasser.gdshader")
		m.set_shader_parameter("S", load("res://tex/k_b_wasser.webp"))
	elif gruppe == "markB" or gruppe == "koerper":
		m.shader = load("res://shader/farbe.gdshader")
	else:
		var key := gruppe.substr(4)
		m.shader = KIT_SHADER
		var pf := "res://tex/k_%s.webp" % key
		if not ResourceLoader.exists(pf): pf = "res://tex/k_%s.png" % key
		m.set_shader_parameter("T", load(pf))
		m.set_shader_parameter("modus", 1.0 if key.begins_with("f") else 0.0)
		m.set_shader_parameter("skala", float(meta.kskala.get(key, 6.0)))
	ResourceSaver.save(m, "res://daten/mat/%s.tres" % gruppe)
	m = load("res://daten/mat/%s.tres" % gruppe)
	mats[gruppe] = m
	return m

func lies(pfad: String) -> Array:
	var f := FileAccess.open(pfad, FileAccess.READ)
	var a := f.get_buffer(f.get_length()).to_float32_array()
	var n := a.size() / 11
	var P := PackedVector3Array(); P.resize(n)
	var N := PackedVector3Array(); N.resize(n)
	var U := PackedVector2Array(); U.resize(n)
	var C := PackedColorArray(); C.resize(n)
	for i in n:
		var o := i * 11
		P[i] = Vector3(a[o], a[o + 1], a[o + 2]); N[i] = Vector3(a[o + 3], a[o + 4], a[o + 5])
		U[i] = Vector2(a[o + 6], a[o + 7]); C[i] = Color(a[o + 8], a[o + 9], a[o + 10])
	var arr := []; arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = P; arr[Mesh.ARRAY_NORMAL] = N; arr[Mesh.ARRAY_TEX_UV] = U; arr[Mesh.ARRAY_COLOR] = C
	return arr

func _init() -> void:
	var t0 := Time.get_ticks_msec()
	var meta: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://daten/meta.json"))
	DirAccess.make_dir_recursive_absolute("res://daten/meshes"); DirAccess.make_dir_recursive_absolute("res://daten/mat"); DirAccess.make_dir_recursive_absolute("res://daten/form")
	# Kacheln sammeln: Kachel -> [Gruppe, Datei]
	var kacheln := {}
	for g in meta.gruppen:
		for e in meta.gruppen[g]:
			var k: String = e[0].trim_suffix(".f32")
			if not kacheln.has(k): kacheln[k] = []
			kacheln[k].append(g)
	var wurzel := Node3D.new(); wurzel.name = "Stadt"
	var dreiecke := 0
	for k in kacheln:
		var sicht := ArrayMesh.new()        # was man sieht
		var fest := ArrayMesh.new()         # woran man stößt: Häuser, Mauern, Brücken (Gelände kommt als Höhenfeld)
		for g in kacheln[k]:
			var arr := lies("res://daten/geo/%s/%s.f32" % [g, k])
			sicht.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
			sicht.surface_set_material(sicht.get_surface_count() - 1, mat(g, meta))
			dreiecke += arr[Mesh.ARRAY_VERTEX].size() / 3
			if g.begins_with("kit_") or g == "koerper":
				var f2 := []; f2.resize(Mesh.ARRAY_MAX); f2[Mesh.ARRAY_VERTEX] = arr[Mesh.ARRAY_VERTEX]
				fest.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, f2)
		ResourceSaver.save(sicht, "res://daten/meshes/%s.res" % k, ResourceSaver.FLAG_COMPRESS)
		var mi := MeshInstance3D.new(); mi.name = "Kachel_" + k; mi.mesh = load("res://daten/meshes/%s.res" % k)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		wurzel.add_child(mi); mi.owner = wurzel
		if fest.get_surface_count() > 0:
			var shape := fest.create_trimesh_shape()
			shape.backface_collision = true
			ResourceSaver.save(shape, "res://daten/form/%s.res" % k, ResourceSaver.FLAG_COMPRESS)
			var sb := StaticBody3D.new(); sb.name = "Fest_" + k
			var cs := CollisionShape3D.new(); cs.name = "Form"; cs.shape = load("res://daten/form/%s.res" % k)
			wurzel.add_child(sb); sb.owner = wurzel; sb.add_child(cs); cs.owner = wurzel
		print("Kachel ", k, " fertig, ", (Time.get_ticks_msec() - t0) / 1000.0, " s")
	# Gelände als Höhenfeld (768 × 768 Felder zu 3 m, Höhe je Feldmitte wie im Motor)
	var hf := FileAccess.open("res://daten/hoehe.f32", FileAccess.READ)
	var hz := hf.get_buffer(hf.get_length()).to_float32_array()
	for i in hz.size(): hz[i] = hz[i] / 3.0           # gleichmäßig skaliert (Faktor 3), damit Jolt das Feld ohne Verzerrung nimmt
	var hm := HeightMapShape3D.new(); hm.map_width = 768; hm.map_depth = 768; hm.map_data = hz
	ResourceSaver.save(hm, "res://daten/form/gelaende.res", ResourceSaver.FLAG_COMPRESS)
	var gb := StaticBody3D.new(); gb.name = "Gelaende"; gb.position = Vector3(1152, 0, 1152); gb.scale = Vector3(3, 3, 3)
	var gcs := CollisionShape3D.new(); gcs.name = "Form"; gcs.shape = load("res://daten/form/gelaende.res")
	wurzel.add_child(gb); gb.owner = wurzel; gb.add_child(gcs); gcs.owner = wurzel
	var ps := PackedScene.new(); ps.pack(wurzel)
	ResourceSaver.save(ps, "res://szenen/stadt.tscn")
	print("Stadt gebaut: ", kacheln.size(), " Kacheln, ", dreiecke, " Dreiecke, ", (Time.get_ticks_msec() - t0) / 1000.0, " s")
	quit()
