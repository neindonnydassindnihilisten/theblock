# THE BLOCK – Godot-Probe: die Figur zu Fuß, die Sichten und das Ein- und Aussteigen.
# Werte wie im Motor des Fundaments: gehen 2,3 m/s, rennen 5,6 m/s, Sprung 3,6 m/s, Schwerkraft 11 m/s²; Sichten oben (48 m), Schulter, Brust.
extends CharacterBody3D

var welt
var kamera: Camera3D
var figur: Node3D
var anim: AnimationPlayer
var liegend: MeshInstance3D          # Figur von oben (Bild fig_o), wie lieger() im Motor
var sicht := 1                       # 0 oben, 1 Schulter, 2 Brust, 3 Flug
var vorher := 1
var gier := 0.0
var neig := -0.08
var blick := 0.0
var auto = null
var flug := Vector3.ZERO
var GRAV := 11.0
const NAMEN := ["oben", "Schulter", "Brust", "Flug"]

func sicht_name() -> String: return NAMEN[sicht] + (" (im Auto)" if auto else "")
func ort() -> Vector3: return auto.global_position if auto else global_position

func _ready() -> void:
	var cs := CollisionShape3D.new(); cs.name = "CollisionShape3D"; var cap := CapsuleShape3D.new(); cap.radius = 0.38; cap.height = 1.77; cs.shape = cap; cs.position.y = 0.885; add_child(cs)
	floor_snap_length = 0.45; floor_max_angle = deg_to_rad(50); safe_margin = 0.02
	figur = load("res://szenen/figur.tscn").instantiate(); add_child(figur)
	anim = figur.get_node("Animation")
	for n in figur.find_children("*", "MeshInstance3D"): (n as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	liegend = MeshInstance3D.new(); var q := QuadMesh.new(); var o: Array = welt.meta.oben
	q.size = Vector2(o[1] * 1.25, o[2] * 1.25); q.orientation = PlaneMesh.FACE_Y
	var m := StandardMaterial3D.new(); m.albedo_texture = load("res://tex/fig_o.webp"); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.cull_mode = BaseMaterial3D.CULL_DISABLED
	q.material = m; liegend.mesh = q; liegend.position.y = 1.2; add_child(liegend)

func setzen(p: Vector3, b: float) -> void:
	global_position = p; blick = b; gier = b; velocity = Vector3.ZERO

func taste(k: Key) -> bool: return Input.is_physical_key_pressed(k)

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	if e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED and sicht != 0:
		gier += e.relative.x * 0.0035; neig = clampf(neig - e.relative.y * 0.0035, -1.1, 0.75)
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_V: if sicht != 3: sicht = (sicht + 1) % 3
			KEY_K:
				if sicht == 3: sicht = vorher
				else: vorher = sicht; sicht = 3; flug = kamera.global_position
			KEY_F: _auto_wechseln()

func _auto_wechseln() -> void:
	if auto:
		var a = auto; a.fahrer = false; auto = null
		var aus: Vector3 = a.global_position - a.global_basis.x * 1.9
		global_position = Vector3(aus.x, welt.hoehe(aus.x, aus.z) + 0.3, aus.z)
		visible = true; $CollisionShape3D.disabled = false; velocity = Vector3.ZERO
		return
	var best = null; var bd := 4.0
	for a in welt.autos:
		var d: float = (a.global_position - global_position).length()
		if d < bd: bd = d; best = a
	if best:
		auto = best; best.fahrer = true; visible = false; $CollisionShape3D.disabled = true

func _physics_process(dt: float) -> void:
	if sicht != 0:
		gier += ((1.0 if taste(KEY_RIGHT) else 0.0) - (1.0 if taste(KEY_LEFT) else 0.0)) * dt * 2.2
		neig = clampf(neig + ((1.0 if taste(KEY_UP) else 0.0) - (1.0 if taste(KEY_DOWN) else 0.0)) * dt * 1.2, -1.1, 0.75)
	if sicht == 3: _flug(dt); return
	if auto: global_position = auto.global_position; return
	var vor := (1.0 if taste(KEY_W) else 0.0) - (1.0 if taste(KEY_S) else 0.0)
	var quer := (1.0 if taste(KEY_D) else 0.0) - (1.0 if taste(KEY_A) else 0.0)
	var r := Vector3.ZERO
	if sicht == 0: r = Vector3(quer, 0, -vor)
	else: r = Vector3(sin(gier) * vor + cos(gier) * quer, 0, -cos(gier) * vor + sin(gier) * quer)
	var rennt := taste(KEY_SHIFT) and r.length() > 0
	var tempo := 32.0 if taste(KEY_X) else (5.6 if rennt else 2.3)
	if r.length() > 0:
		r = r.normalized()
		blick += wrapf(atan2(r.x, -r.z) - blick, -PI, PI) * minf(1.0, dt * 12.0)
	var hv := r * tempo
	# Wasser trägt nicht (wie im Motor): nur über eine Brücke oder einen Steg
	var nx := global_position + hv * dt * 4.0
	if welt.feld(nx.x, nx.z) == 4 and global_position.y < welt.hoehe(nx.x, nx.z) + 1.0 + 0.5: hv = Vector3.ZERO
	if welt.feld(nx.x, nx.z) == 4:
		var q := PhysicsRayQueryParameters3D.create(nx + Vector3.UP * 1.5, nx + Vector3.DOWN * 4.0); q.exclude = [get_rid()]
		var hit := get_world_3d().direct_space_state.intersect_ray(q)
		if hit.is_empty() or hit.collider.name == "Gelaende": hv = Vector3.ZERO
	velocity.x = hv.x; velocity.z = hv.z
	if is_on_floor():
		if taste(KEY_SPACE): velocity.y = 3.6
	else:
		velocity.y -= GRAV * dt
	move_and_slide()
	if global_position.y < -20: global_position.y = welt.hoehe(global_position.x, global_position.z) + 1.0

func _flug(dt: float) -> void:
	var f := Vector3(sin(gier) * cos(neig), sin(neig), -cos(gier) * cos(neig)); var re := Vector3(cos(gier), 0, sin(gier))
	var v := 30.0 * (4.0 if taste(KEY_SHIFT) else 1.0)
	flug += (f * ((1.0 if taste(KEY_W) else 0.0) - (1.0 if taste(KEY_S) else 0.0)) + re * ((1.0 if taste(KEY_D) else 0.0) - (1.0 if taste(KEY_A) else 0.0))
		+ Vector3.UP * ((1.0 if taste(KEY_SPACE) else 0.0) - (1.0 if taste(KEY_CTRL) else 0.0))) * v * dt

func _process(dt: float) -> void:
	var p := ort(); var r := Vector3(sin(gier) * cos(neig), sin(neig), -cos(gier) * cos(neig)); var rechts := Vector3(cos(gier), 0, sin(gier))
	var fov := 64.2
	match sicht:
		0:
			var hoch := 48.0 if not auto else 70.0
			kamera.global_position = p + Vector3(0, hoch, 0.01); kamera.look_at(p, Vector3.FORWARD); fov = 51.6
		1:
			var abst := 2.4; var tp := p + rechts * 0.55 + Vector3.UP * 1.6
			if auto: abst = 7.0; tp = p + Vector3.UP * 2.0
			var q := PhysicsRayQueryParameters3D.create(tp, tp - r * abst); q.exclude = [get_rid()] + ([auto.get_rid()] if auto else [])
			var hit := get_world_3d().direct_space_state.intersect_ray(q)
			var eye := tp - r * abst
			if not hit.is_empty(): eye = hit.position + r * 0.25
			kamera.global_position = eye; kamera.look_at(eye + r, Vector3.UP)
		2:
			var eye: Vector3 = p + Vector3.UP * (float(welt.meta.ego_hoehe) if not auto else 1.15)
			if auto: eye += auto.global_basis * Vector3(0.35, 0, -0.1)
			kamera.global_position = eye; kamera.look_at(eye + r, Vector3.UP); fov = 71.6
		3:
			kamera.global_position = flug; kamera.look_at(flug + r, Vector3.UP); fov = 63.0
	kamera.fov = fov
	if auto and sicht != 3 and auto.linear_velocity.length() > 2.0:          # Kamera zieht hinter dem Auto her
		var f: Vector3 = auto.global_basis.z; gier = lerp_angle(gier, atan2(f.x, -f.z), minf(1.0, dt * 2.0))
	# Figur: Papierpuppe dreht sich zur Kamera; Ansicht von der Seite, von vorn oder von hinten je nach Blickrichtung (figur() im Motor)
	liegend.visible = sicht == 0 and not auto; figur.visible = sicht != 0 and sicht != 2 and not auto
	liegend.rotation.y = -blick
	var c := kamera.global_position; var zu := atan2(global_position.x - c.x, -(global_position.z - c.z)); var rel := wrapf(blick - zu, -PI, PI); var a := absf(rel)
	var kz := "h" if a < PI / 4 else ("v" if a > 3 * PI / 4 else "s")
	figur.get_node("Seite").visible = kz == "s"; figur.get_node("Vorn").visible = kz == "v"; figur.get_node("Hinten").visible = kz == "h"
	figur.get_node("Seite").scale.x = -1.0 if rel < 0 else 1.0
	figur.global_rotation = Vector3(0, atan2(c.x - global_position.x, c.z - global_position.z), 0)
	var st := "steht"
	if not is_on_floor() and absf(velocity.y) > 0.5: st = "springt" if velocity.y > 0 else "faellt"
	elif Vector2(velocity.x, velocity.z).length() > 0.1: st = "rennt" if Vector2(velocity.x, velocity.z).length() > 3.0 else "geht"
	if anim.current_animation != st: anim.play(st)
