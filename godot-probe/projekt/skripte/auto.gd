# THE BLOCK – Godot-Probe: ein Auto mit Godots eingebauter Fahrzeugphysik (VehicleBody3D, Jolt). Form und Farbe sind Platzhalter.
# Tasten wie in der Tastentabelle: W Gas, S Bremse, A/D lenken, Leertaste Handbremse, R Rückwärtsgang.
extends VehicleBody3D

var farbe := Color(0.6, 0.7, 0.75)
var fahrer := false
var rueck := false
var r_vorher := false

func _ready() -> void:
	mass = 650.0
	var cs := CollisionShape3D.new(); var bs := BoxShape3D.new(); bs.size = Vector3(1.55, 0.9, 3.55); cs.shape = bs; cs.position.y = 0.75; add_child(cs)
	var m := StandardMaterial3D.new(); m.albedo_color = farbe; m.roughness = 0.45; m.metallic = 0.1
	var glas := StandardMaterial3D.new(); glas.albedo_color = Color(0.18, 0.22, 0.25); glas.roughness = 0.1; glas.metallic = 0.5
	var unten := MeshInstance3D.new(); var b1 := BoxMesh.new(); b1.size = Vector3(1.55, 0.62, 3.55); b1.material = m; unten.mesh = b1; unten.position.y = 0.62; add_child(unten)
	var oben := MeshInstance3D.new(); var b2 := BoxMesh.new(); b2.size = Vector3(1.4, 0.55, 1.8); b2.material = glas; oben.mesh = b2; oben.position = Vector3(0, 1.2, -0.15); add_child(oben)
	var dach := MeshInstance3D.new(); var b3 := BoxMesh.new(); b3.size = Vector3(1.42, 0.06, 1.75); b3.material = m; dach.mesh = b3; dach.position = Vector3(0, 1.49, -0.15); add_child(dach)
	var gummi := StandardMaterial3D.new(); gummi.albedo_color = Color(0.08, 0.08, 0.08); gummi.roughness = 0.9
	for p in [Vector3(-0.72, 0.42, -1.15), Vector3(0.72, 0.42, -1.15), Vector3(-0.72, 0.42, 1.2), Vector3(0.72, 0.42, 1.2)]:
		var w := VehicleWheel3D.new(); w.position = p; w.wheel_radius = 0.3; w.suspension_travel = 0.18; w.suspension_stiffness = 40.0; w.wheel_friction_slip = 2.4
		w.damping_compression = 0.9; w.damping_relaxation = 1.2; w.wheel_roll_influence = 0.15
		w.use_as_steering = p.z > 0; w.use_as_traction = p.z > 0      # Frontantrieb (vorn ist +Z, wie bei VehicleBody3D üblich)
		var r := MeshInstance3D.new(); var cy := CylinderMesh.new(); cy.top_radius = 0.3; cy.bottom_radius = 0.3; cy.height = 0.18; cy.material = gummi; r.mesh = cy; r.rotation.z = PI / 2; w.add_child(r)
		add_child(w)

func _physics_process(dt: float) -> void:
	if not fahrer:
		engine_force = 0.0; brake = 2.0; steering = move_toward(steering, 0.0, dt * 2.0); return
	var k := func(x): return Input.is_physical_key_pressed(x)
	var r_jetzt: bool = k.call(KEY_R)
	if r_jetzt and not r_vorher: rueck = not rueck
	r_vorher = r_jetzt
	var tempo := linear_velocity.length()
	var gas := 1.0 if k.call(KEY_W) else 0.0
	engine_force = gas * (-1300.0 if rueck else 2200.0) * (1.0 if tempo < 25.0 else 0.0)
	brake = 18.0 if k.call(KEY_S) else (40.0 if k.call(KEY_SPACE) else 0.0)
	var lenk := ((1.0 if k.call(KEY_A) else 0.0) - (1.0 if k.call(KEY_D) else 0.0)) * lerpf(0.55, 0.18, clampf(tempo / 25.0, 0.0, 1.0))
	steering = move_toward(steering, lenk, dt * 2.5)
