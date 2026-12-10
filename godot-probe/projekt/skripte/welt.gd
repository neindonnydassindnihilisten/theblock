# THE BLOCK – Godot-Probe: die Welt. Lädt die Stadt (aus dem Fundament übernommen), setzt Licht, Himmel, Uhr, Laternen,
# Figur, zwei Autos und ein paar Kisten. Tasten wie in der Tastentabelle des Fundaments (daten/tasten.json).
extends Node3D

const SPIELER := preload("res://skripte/spieler.gd")
const AUTO := preload("res://skripte/auto.gd")
var meta: Dictionary
var licht: Dictionary
var HZ: PackedFloat32Array          # Höhe je 3-m-Feld (Feldmitte), wie GZ im Motor
var FELD: Image                     # Bodenart je 3-m-Feld (4 = Wasser)
var uhr := 11.0 * 3600.0            # Sekunden des Tages; 1 Spielminute = 2 s (Gesamtplan: Tag 48 min)
var sonne: DirectionalLight3D
var env: Environment
var himmel: ShaderMaterial
var kamera: Camera3D
var spieler
var autos := []
var lat_pos := PackedVector3Array()
var lat_lichter := []
var hud: Label
var hilfe: Label
var pause_tafel: Control
var karte: Control
var karte_punkt: ColorRect
var lat_mm: MultiMeshInstance3D
var nacht_jetzt := 0.0

func hoehe(x: float, z: float) -> float:
	var u := clampf((x - 1.5) / 3.0, 0.0, 766.999); var v := clampf((z - 1.5) / 3.0, 0.0, 766.999)
	var i := int(u); var j := int(v); var a := u - i; var b := v - j; var k := j * 768 + i
	var h00 := HZ[k]; var h10 := HZ[k + 1]; var h01 := HZ[k + 768]; var h11 := HZ[k + 769]
	return h00 + a * (h10 - h00) + b * (h11 - h10) if a >= b else h00 + b * (h01 - h00) + a * (h11 - h01)

func feld(x: float, z: float) -> int:
	var i := int(x / 3.0); var j := int(z / 3.0)
	if i < 0 or j < 0 or i >= 768 or j >= 768: return 0
	return int(round(FELD.get_pixel(i, j).r * 255.0))

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS          # Esc und Pause müssen auch in der Pause gehen; Figur und Autos halten an
	meta = JSON.parse_string(FileAccess.get_file_as_string("res://daten/meta.json"))
	licht = JSON.parse_string(FileAccess.get_file_as_string("res://daten/licht.json"))
	var hf := FileAccess.open("res://daten/hoehe.f32", FileAccess.READ); HZ = hf.get_buffer(hf.get_length()).to_float32_array()
	FELD = load("res://daten/felder.png").get_image()
	add_child(load("res://szenen/stadt.tscn").instantiate())
	# Himmel, Umgebung, Sonne
	himmel = ShaderMaterial.new(); himmel.shader = load("res://shader/himmel.gdshader")
	for p in [["T0", "tag"], ["T1", "abend"], ["T2", "nacht"]]: himmel.set_shader_parameter(p[0], load("res://tex/himmel_%s.webp" % p[1]))
	var sky := Sky.new(); sky.sky_material = himmel; sky.process_mode = Sky.PROCESS_MODE_REALTIME; sky.radiance_size = Sky.RADIANCE_SIZE_64
	env = Environment.new(); env.background_mode = Environment.BG_SKY; env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	env.ssao_enabled = not ('--ohne_env' in OS.get_cmdline_user_args()); env.ssao_radius = 1.2; env.ssao_intensity = 1.6
	env.fog_enabled = not ('--ohne_env' in OS.get_cmdline_user_args()); env.fog_mode = Environment.FOG_MODE_DEPTH; env.fog_depth_begin = 250.0; env.fog_depth_end = 1700.0; env.fog_sky_affect = 0.0
	env.glow_enabled = true; env.glow_intensity = 0.6; env.glow_hdr_threshold = 1.2
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	sonne = DirectionalLight3D.new(); sonne.shadow_enabled = true; sonne.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sonne.directional_shadow_max_distance = 260.0; sonne.shadow_blur = 1.2; add_child(sonne)
	kamera = Camera3D.new(); kamera.far = 7000.0; kamera.near = 0.08; add_child(kamera); kamera.current = true
	_laternen()
	# Spieler am Startpunkt des Fundaments (Bahnhofsvorplatz)
	var st: Array = meta.start
	spieler = SPIELER.new(); spieler.welt = self; spieler.kamera = kamera; spieler.process_mode = Node.PROCESS_MODE_PAUSABLE; add_child(spieler)
	spieler.setzen(Vector3(st[0], hoehe(st[0], st[1]) + 0.2, st[1]), st[2])
	# Zwei Autos (Platzhalter-Formen) und ein Stapel Kisten vor dem Start
	var fwd := Vector3(sin(st[2]), 0, -cos(st[2])); var re := Vector3(cos(st[2]), 0, sin(st[2]))
	var farben := [Color(0.55, 0.66, 0.72), Color(0.82, 0.76, 0.6)]
	for i in 2:
		var a: VehicleBody3D = AUTO.new(); a.farbe = farben[i]; a.process_mode = Node.PROCESS_MODE_PAUSABLE; add_child(a)
		var p := Vector3(st[0], 0, st[1]) + fwd * (9.0 + i * 7.0) + re * 4.0
		a.global_position = Vector3(p.x, hoehe(p.x, p.z) + 1.0, p.z); a.rotation.y = PI - st[2]
		autos.append(a)
	var holz := StandardMaterial3D.new(); holz.albedo_texture = load("res://tex/k_g_platten.webp"); holz.albedo_color = Color(0.85, 0.62, 0.4); holz.uv1_scale = Vector3(1, 1, 1)
	for i in 14:
		var k := RigidBody3D.new(); k.mass = 12.0
		var cs := CollisionShape3D.new(); var bs := BoxShape3D.new(); bs.size = Vector3(0.8, 0.8, 0.8); cs.shape = bs; k.add_child(cs)
		var mi := MeshInstance3D.new(); var bm := BoxMesh.new(); bm.size = bs.size; bm.material = holz; mi.mesh = bm; k.add_child(mi)
		var lage: Vector3 = [Vector3(0, 0, 0), Vector3(0.85, 0, 0), Vector3(1.7, 0, 0), Vector3(2.55, 0, 0), Vector3(0.42, 0.82, 0), Vector3(1.27, 0.82, 0), Vector3(2.12, 0.82, 0), Vector3(0.85, 1.64, 0), Vector3(1.7, 1.64, 0), Vector3(1.27, 2.46, 0), Vector3(0, 0, 1.2), Vector3(0.85, 0, 1.2), Vector3(0.42, 0.82, 1.2), Vector3(3.6, 0, 0.6)][i]
		var p: Vector3 = Vector3(st[0], 0, st[1]) + fwd * 7.0 - re * 5.0 + re * lage.x + fwd * lage.z
		add_child(k); k.global_position = Vector3(p.x, hoehe(p.x, p.z) + 0.42 + lage.y, p.z); k.rotation.y = -st[2]
	_hud()
	_licht_setzen()
	_test_lesen()

# ---------- Prüflauf ohne Bildschirm: godot ... -- --bild=<pfad.png> [--uhr=22] [--sicht=0..3] [--auto] [--warte=90] [--x= --z= --blick=] [--flughoehe=] [--lauf=W]
var test := {}
var test_n := 0
func _test_lesen() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.trim_prefix("--").split("=", true, 1); test[kv[0]] = kv[1] if kv.size() > 1 else "1"
	if test.is_empty(): return
	if test.has("leicht"):            # Prüflauf ohne Grafikkarte: kleinere Schattenkarte, weniger Aufteilungen
		sonne.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; get_viewport().msaa_3d = Viewport.MSAA_DISABLED
	if test.has("uhr"): uhr = float(test.uhr) * 3600.0
	if test.has("x"): spieler.setzen(Vector3(float(test.x), hoehe(float(test.x), float(test.z)) + 0.2, float(test.z)), float(test.get("blick", "0")))
	if test.has("blick"): spieler.gier = float(test.blick); spieler.blick = float(test.blick)
	if test.has("neig"): spieler.neig = float(test.neig)
	if test.has("sicht"): spieler.sicht = int(test.sicht)
	if test.has("flughoehe"): spieler.flug = spieler.global_position + Vector3(0, float(test.flughoehe), 0)
	if test.has("auto"):
		spieler.global_position = autos[0].global_position - autos[0].global_basis.x * 1.9; spieler._auto_wechseln()
	start_pos = spieler.ort()

var start_pos := Vector3.ZERO
var ticks := 0
func _physics_process(_dt: float) -> void:
	# Prüflauf ohne Bild: --taste=W[,SHIFT] --sekunden=3 hält Tasten gedrückt und meldet den Weg (gemessen in Physikschritten, 60 je Sekunde)
	if test.is_empty() or not test.has("taste"): return
	ticks += 1
	if ticks == 30:
		for t in test.taste.split(","):
			var e := InputEventKey.new(); e.physical_keycode = OS.find_keycode_from_string(t); e.pressed = true; Input.parse_input_event(e)
	if ticks == 30 + int(float(test.get("sekunden", "3")) * 60.0):
		var p: Vector3 = spieler.ort(); var d := Vector2(p.x - start_pos.x, p.z - start_pos.z).length()
		print("PRUEF weg=%.2f m in %s s, hoehe %.2f -> %.2f, tempo_ende=%.2f" % [d, test.get("sekunden", "3"), start_pos.y, p.y, (spieler.auto.linear_velocity.length() if spieler.auto else Vector2(spieler.velocity.x, spieler.velocity.z).length())])
		get_tree().quit()

func _test_schritt() -> void:
	if test.is_empty(): return
	test_n += 1
	if test_n % 5 == 0: print("Bild ", test_n, " nach ", Time.get_ticks_msec() / 1000.0, " s")
	if test.has("lauf"): Input.action_press("ui_up") # nur Platzhalter, Laufen prüft der Prüfer über Positionen
	if test.has("taste"): return
	if test_n == int(test.get("warte", "90")):
		var p: Vector3 = spieler.ort()
		print("PRUEF sonne z=", sonne.global_basis.z, " schatten=", sonne.shadow_enabled, " energie=", sonne.light_energy, " max=", sonne.directional_shadow_max_distance)
		print("PRUEF ort=%.2f,%.2f,%.2f fps=%d dreiecke=%d aufrufe=%d boden=%s" % [p.x, p.y, p.z, Engine.get_frames_per_second(),
			RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), str(spieler.is_on_floor())])
		if test.has("bild"): get_viewport().get_texture().get_image().save_png(test.bild)
		get_tree().quit()

func _laternen() -> void:
	# Laternen aus dem Fundament (2 317 Stück, gleiche Lage); Mast und Leuchte als ein MultiMesh. Bei Nacht leuchten die 40 nächsten als echte Lichtquellen.
	var mast := CylinderMesh.new(); mast.top_radius = 0.06; mast.bottom_radius = 0.09; mast.height = 5.6
	var kopf := BoxMesh.new(); kopf.size = Vector3(0.5, 0.16, 0.28)
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var m := ArrayMesh.new()
	var mm := StandardMaterial3D.new(); mm.albedo_color = Color(0.22, 0.23, 0.24); mm.roughness = 0.6; mm.metallic = 0.3
	var km := ShaderMaterial.new(); km.shader = Shader.new()
	km.shader.code = "shader_type spatial;\nglobal uniform float nacht;\nvoid fragment(){ ALBEDO = vec3(.3,.3,.28); EMISSION = vec3(1.0,.8,.55) * 5.0 * nacht; }"
	var a1 := mast.get_mesh_arrays(); for i in a1[Mesh.ARRAY_VERTEX].size(): a1[Mesh.ARRAY_VERTEX][i].y += 2.8
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a1); m.surface_set_material(0, mm)
	var a2 := kopf.get_mesh_arrays(); for i in a2[Mesh.ARRAY_VERTEX].size(): a2[Mesh.ARRAY_VERTEX][i] += Vector3(0.18, 5.6, 0)
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a2); m.surface_set_material(1, km)
	var mmesh := MultiMesh.new(); mmesh.transform_format = MultiMesh.TRANSFORM_3D; mmesh.mesh = m
	var L: Array = licht.laternen; mmesh.instance_count = L.size()
	for i in L.size():
		var p := Vector3(L[i][0], hoehe(L[i][0], L[i][1]), L[i][1]); lat_pos.append(p)
		mmesh.set_instance_transform(i, Transform3D(Basis(Vector3.UP, float(i % 4) * PI / 2), p))
	lat_mm = MultiMeshInstance3D.new(); lat_mm.multimesh = mmesh; add_child(lat_mm)
	for i in (0 if '--ohne_lat' in OS.get_cmdline_user_args() else 40):
		var o := OmniLight3D.new(); o.light_color = Color(1.0, 0.78, 0.5); o.omni_range = 16.0; o.light_energy = 0.0; o.shadow_enabled = false; o.omni_attenuation = 1.4; o.visible = false
		add_child(o); lat_lichter.append(o)

func _hud() -> void:
	var cl := CanvasLayer.new(); add_child(cl)
	var tafel := PanelContainer.new(); tafel.position = Vector2(12, 12); cl.add_child(tafel)
	hud = Label.new(); tafel.add_child(hud)
	var t2 := PanelContainer.new(); t2.anchor_top = 1.0; t2.anchor_bottom = 1.0; t2.position = Vector2(12, -80); t2.offset_top = -86; t2.offset_left = 12; cl.add_child(t2)
	hilfe = Label.new(); t2.add_child(hilfe)
	hilfe.text = "W A S D laufen · Shift rennen · Leertaste springen · Maus/Pfeile Kamera (Klick fängt die Maus) · V Sicht · F ins Auto / aussteigen\nIm Auto: W Gas · S Bremse · Leertaste Handbremse · R Rückwärtsgang · M Stadtplan · K Flug · U Uhr +1 h · X halten: schnell · Esc Pause"
	pause_tafel = PanelContainer.new(); pause_tafel.set_anchors_preset(Control.PRESET_CENTER); pause_tafel.visible = false; pause_tafel.process_mode = Node.PROCESS_MODE_ALWAYS
	var pl := Label.new(); pl.text = "  Pause  \n\nEsc: weiter\nQ: beenden"; pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; pause_tafel.add_child(pl); cl.add_child(pause_tafel)
	karte = TextureRect.new(); karte.texture = load("res://tex/karte.png"); karte.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; karte.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	karte.set_anchors_preset(Control.PRESET_FULL_RECT); karte.visible = false; cl.add_child(karte)
	karte_punkt = ColorRect.new(); karte_punkt.color = Color(0.9, 0.1, 0.1); karte_punkt.size = Vector2(10, 10); karte.add_child(karte_punkt)

func _tabelle(h: float) -> Dictionary:
	var T: Array = licht.tab; var f := fposmod(h, 24.0) / 0.25; var i: int = int(f) % T.size(); var j: int = (i + 1) % T.size(); var a: float = f - floor(f)
	var A: Dictionary = T[i]; var B: Dictionary = T[j]
	var mix3 = func(p, q): return Vector3(p[0], p[1], p[2]).lerp(Vector3(q[0], q[1], q[2]), a)
	return {"dir": mix3.call(A.sonne.dir, B.sonne.dir), "tag": A.sonne.tag, "sonne": mix3.call(A.farben.sonne, B.farben.sonne), "himmel": mix3.call(A.farben.himmel, B.farben.himmel),
		"boden": mix3.call(A.farben.boden, B.farben.boden), "laternen": lerpf(A.farben.laternen, B.farben.laternen, a), "fenster": lerpf(A.fenster if A.fenster != null else 0.0, B.fenster if B.fenster != null else 0.0, a)}

func _licht_setzen() -> void:
	# Tageslicht aus der Licht-Tabelle des Fundaments (K3.Licht3: Sonne, Himmels- und Bodenfarbe je Viertelstunde)
	var h := uhr / 3600.0; var L := _tabelle(h)
	var d: Vector3 = L.dir.normalized(); var sc: Vector3 = L.sonne
	sonne.look_at_from_position(Vector3.ZERO, -d, Vector3.UP if abs(d.y) < 0.99 else Vector3.FORWARD)
	var e := maxf(sc.x, maxf(sc.y, sc.z))
	if e > 0.02: sonne.light_color = Color(sc.x / e, sc.y / e, sc.z / e); sonne.light_energy = e * 1.15      # Motor rechnet Licht im Bildraum (sRGB), Godot im linearen Raum: gleiche Helligkeit braucht mehr Energie
	else: sonne.light_color = Color(0.55, 0.62, 0.85); sonne.light_energy = 0.07      # Mondlicht, damit die Nacht nicht schwarz ist
	var hi: Vector3 = L.himmel; var bo: Vector3 = L.boden
	env.ambient_light_color = Color(hi.x * .75 + bo.x * .25, hi.y * .75 + bo.y * .25, hi.z * .75 + bo.z * .25); env.ambient_light_energy = 1.45
	var nacht: float = L.laternen; nacht_jetzt = nacht
	RenderingServer.global_shader_parameter_set("nacht", nacht)
	var fl := Vector3(hi.x, hi.y, hi.z) * 1.1 + sc * clampf(d.y * 1.4, 0.0, 1.0) * 0.75
	RenderingServer.global_shader_parameter_set("figurlicht", fl.clamp(Vector3(0.12, 0.12, 0.15), Vector3(1.15, 1.15, 1.15)))
	# Himmel: Tag, Abend, Nacht überblenden (Abend um 6–8 und 17–21 Uhr)
	var ab := clampf(1.0 - absf(h - 19.0) / 2.0, 0.0, 1.0) + clampf(1.0 - absf(h - 6.5) / 1.5, 0.0, 1.0) * 0.8
	var na := clampf(nacht - ab * 0.5, 0.0, 1.0); var tg := clampf(1.0 - ab - na, 0.0, 1.0); var su := maxf(tg + ab + na, 0.001)
	himmel.set_shader_parameter("gw", Vector3(tg, ab, na) / su)
	env.fog_light_color = Color(hi.x, hi.y, hi.z) * 1.6

func _process(dt: float) -> void:
	_test_schritt()
	if not get_tree().paused:
		uhr = fmod(uhr + dt * 30.0, 86400.0)
	_licht_setzen()
	# Laternen-Lichter: die nächsten zur Kamera
	var nacht: float = nacht_jetzt
	if Engine.get_process_frames() % 20 == 0 or nacht <= 0.0:
		var c := kamera.global_position; var best := []
		if nacht > 0.0:
			for i in lat_pos.size():
				var dd := (lat_pos[i] - c).length_squared()
				if dd < 160000.0: best.append([dd, i])
			best.sort_custom(func(a, b): return a[0] < b[0])
		for k in lat_lichter.size():
			var o: OmniLight3D = lat_lichter[k]
			if k < best.size(): o.global_position = lat_pos[best[k][1]] + Vector3(0.25, 5.3, 0); o.light_energy = 2.2 * nacht; o.visible = true
			else: o.light_energy = 0.0; o.visible = false     # ausgeschaltete Lichter ganz verstecken (sonst fehlen im Kompatibilitäts-Modus die Sonnenschatten)
	var fps := Engine.get_frames_per_second()
	var tri := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)
	var dc := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)
	var hh := int(uhr / 3600.0); var mm := int(fmod(uhr, 3600.0) / 60.0)
	hud.text = "THE BLOCK · Godot-Probe (Godot %s)\nUhr %02d:%02d · Sicht: %s\n%d Bilder/s · %s Dreiecke · %d Zeichenaufrufe\nStandort %d, %d" % [Engine.get_version_info().string, hh, mm, spieler.sicht_name(), fps, str(tri), dc, int(spieler.ort().x), int(spieler.ort().z)]
	if karte.visible:
		var r := karte.get_rect(); var s := minf(r.size.x, r.size.y); var o := r.position + (r.size - Vector2(s, s)) / 2.0
		karte_punkt.position = o + Vector2(spieler.ort().x, spieler.ort().z) / 2304.0 * s - Vector2(5, 5) - r.position

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_ESCAPE:
				get_tree().paused = not get_tree().paused; pause_tafel.visible = get_tree().paused
				if get_tree().paused: Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
			KEY_Q:
				if get_tree().paused: get_tree().quit()
			KEY_U: uhr = fmod(uhr + 3600.0, 86400.0)
			KEY_M: karte.visible = not karte.visible
