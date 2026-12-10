# THE BLOCK – Godot-Probe: baut die Papierpuppe (gleiche Teile und Gelenke wie im eigenen Motor) als Szene mit AnimationPlayer.
# Die Gangarten aus dem Motor (GANG, puppeS/puppeV) werden als Schlüsselbilder abgelegt: 12 Bilder je Sekunde, ohne Überblenden (Stop-Motion).
# Im Godot-Editor lassen sich die Schlüsselbilder danach von Hand ändern (Szene figur.tscn, unten „Animation“).
# Aufruf: godot --headless --path <projekt> --script res://werkzeuge/figur_bauen.gd
extends SceneTree

const GANG := {"steht": {"A": 0.0, "B": 0.0, "C": 0.0, "E": .06, "L": -.02, "K": 0.0},
	"geht": {"A": .42, "B": .95, "C": .3, "E": .22, "L": -.06, "K": .025},
	"rennt": {"A": .74, "B": 1.55, "C": .6, "E": 1.25, "L": -.2, "K": .03}}
var R := {}
var wurzel: Node3D

func v2(a) -> Vector2: return Vector2(a[0], a[1])
func rot2(v: Vector2, a: float) -> Vector2: return v.rotated(a)

func teil(ansicht: String, name: String, eltern: Node, flip := false, ton := 1.0, z := 0.0) -> MeshInstance3D:
	var t = R[ansicht].teile[name]
	var r: Array = t.recht; var u: Array = t.uv
	if flip: r = [-r[2], r[1], -r[0], r[3]]; u = [u[2], u[1], u[0], u[3]]
	var P := PackedVector3Array([Vector3(r[0], r[3], 0), Vector3(r[2], r[3], 0), Vector3(r[2], r[1], 0), Vector3(r[0], r[1], 0)])
	var U := PackedVector2Array([Vector2(u[0], u[1]), Vector2(u[2], u[1]), Vector2(u[2], u[3]), Vector2(u[0], u[3])])
	var arr := []; arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = PackedVector3Array([P[0], P[1], P[2], P[0], P[2], P[3]])
	arr[Mesh.ARRAY_TEX_UV] = PackedVector2Array([U[0], U[1], U[2], U[0], U[2], U[3]])
	arr[Mesh.ARRAY_NORMAL] = PackedVector3Array([Vector3.BACK, Vector3.BACK, Vector3.BACK, Vector3.BACK, Vector3.BACK, Vector3.BACK])
	var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mat := ShaderMaterial.new(); mat.shader = load("res://shader/figur.gdshader")
	mat.set_shader_parameter("T", load("res://tex/%s.webp" % R[ansicht].tex)); mat.set_shader_parameter("ton", ton)
	m.surface_set_material(0, mat)
	var mi := MeshInstance3D.new(); mi.name = name.capitalize().replace(" ", "") + ("" if ton == 1.0 else "Hinten"); mi.mesh = m; mi.position.z = z
	eltern.add_child(mi); mi.owner = wurzel
	return mi

func knoten(name: String, eltern: Node, pos := Vector2.ZERO, z := 0.0) -> Node3D:
	var n := Node3D.new(); n.name = name; n.position = Vector3(pos.x, pos.y, z); eltern.add_child(n); n.owner = wurzel; return n

# ---------- Seitenansicht (puppeS) ----------
func pose_seite(st: String, tau: float) -> Dictionary:
	var G = R.s.gelenke; var m: Dictionary = GANG.get(st, GANG.steht)
	var bein = func(t): return {"th": m.A * sin(t), "kb": m.B * pow(max(0.0, cos(t + PI / 4)), 2), "fz": m.A * .35 * max(0.0, sin(t))}
	var arm = func(t): var ua: float = m.L - m.C * sin(t); return {"ua": ua, "fa": ua + m.E + m.C * .5 * max(0.0, -sin(t))}
	var b1 = bein.call(tau); var b2 = bein.call(tau + PI); var a1 = arm.call(tau); var a2 = arm.call(tau + PI)
	var L: float = m.L; var ko: float = m.L * .4 + m.K * sin(2 * tau); var oy := 0.0; var boden := true
	if st == "springt" or st == "faellt":
		var auf := st == "springt"
		b1 = {"th": 1.0, "kb": 1.5, "fz": 0.0} if auf else {"th": .5, "kb": .35, "fz": .2}
		b2 = {"th": .15, "kb": .9, "fz": 0.0} if auf else {"th": -.25, "kb": .5, "fz": 0.0}
		a1 = {"ua": 1.3, "fa": 1.9} if auf else {"ua": 2.2, "fa": 2.5}
		a2 = {"ua": -.5, "fa": .2} if auf else {"ua": 1.7, "fa": 2.1}
		L = -.16; ko = -.05; boden = false
	var hu := v2(G.huefte); var kn := v2(G.knie); var kc := v2(G.knoechel)
	var kin = func(b): var sh: float = b.th - b.kb; var knie := hu + rot2(kn - hu, b.th); return {"th": b.th, "sh": sh, "kn": knie + rot2(kc - kn, sh), "fu": sh * .45 + b.fz}
	var k1 = kin.call(b1); var k2 = kin.call(b2)
	if boden: oy = kc.y - min(k1.kn.y, k2.kn.y)
	var p := {}
	p["Seite/Koerper:position:y"] = oy
	p["Seite/Koerper/Rumpf:rotation:z"] = L
	p["Seite/Koerper/Rumpf/Hals:rotation:z"] = ko - L
	for i in [1, 2]:
		var k = k1 if i == 1 else k2; var a = a1 if i == 1 else a2
		p["Seite/Koerper/Bein%d:rotation:z" % i] = k.th
		p["Seite/Koerper/Bein%d/Knie:rotation:z" % i] = k.sh - k.th
		p["Seite/Koerper/Bein%d/Knie/Knoechel:rotation:z" % i] = k.fu - k.sh
		p["Seite/Koerper/Rumpf/Arm%d:rotation:z" % i] = a.ua - L
		p["Seite/Koerper/Rumpf/Arm%d/Ellbogen:rotation:z" % i] = a.fa - a.ua
	return p

# ---------- Vorder- und Rückansicht (puppeV) ----------
func pose_vorn(ans: String, st: String, tau: float) -> Dictionary:
	var m: Dictionary = GANG.get(st, GANG.steht); var s := sin(tau); var pp: float = max(0.0, s); var nn: float = max(0.0, -s)
	var l1: float = m.A * .22 * pp; var l2: float = m.A * .22 * nn; var s1: float = 1 - m.A * .3 * pp; var s2: float = 1 - m.A * .3 * nn
	var sway: float = m.A * .05 * s; var W: float = m.A * .045 * s; var aL: float = .03 + m.C * .12; var aR := aL
	var kL: float = 1 - m.C * .3 * pp; var kR: float = 1 - m.C * .3 * nn; var oy: float = m.A * .03 * abs(cos(tau))
	if st == "springt" or st == "faellt":
		var auf := st == "springt"; l1 = 0; l2 = 0; s1 = .7 if auf else .92; s2 = .78 if auf else .95; aL = .9 if auf else 2.3; aR = aL; kL = 1; kR = 1; oy = .12 if auf else 0.0; W = 0; sway = 0
	var G = R[ans].gelenke; var n := "Vorn" if ans == "v" else "Hinten"; var p := {}
	p[n + ":position:x"] = sway; p[n + ":position:y"] = oy; p[n + ":rotation:z"] = W
	p[n + "/BeinL:position:y"] = G.bein_l[1] + l1; p[n + "/BeinL:scale:y"] = s1
	p[n + "/BeinR:position:y"] = G.bein_r[1] + l2; p[n + "/BeinR:scale:y"] = s2
	p[n + "/Kopf:rotation:z"] = m.K * s
	p[n + "/ArmL:rotation:z"] = -aL; p[n + "/ArmL:scale:y"] = kL
	p[n + "/ArmR:rotation:z"] = aR; p[n + "/ArmR:scale:y"] = kR
	return p

func animation(st: String, dauer: float, schritte: int) -> Animation:
	var an := Animation.new(); an.length = dauer; an.loop_mode = Animation.LOOP_LINEAR if schritte > 1 else Animation.LOOP_NONE
	var spuren := {}
	for i in schritte:
		var tau := float(i) / schritte * TAU; var t := float(i) / schritte * dauer
		var p := pose_seite(st, tau); p.merge(pose_vorn("v", st, tau)); p.merge(pose_vorn("h", st, tau))
		for pfad in p:
			if not spuren.has(pfad):
				var tr := an.add_track(Animation.TYPE_VALUE); an.track_set_path(tr, NodePath(pfad))
				an.value_track_set_update_mode(tr, Animation.UPDATE_DISCRETE)       # Stop-Motion: Bild springt, kein Überblenden
				spuren[pfad] = tr
			an.track_insert_key(spuren[pfad], t, p[pfad])
	return an

func _init() -> void:
	var meta: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://daten/meta.json"))
	for k in ["s", "v", "h"]: R[k] = JSON.parse_string(meta.rig[k]) if meta.rig[k] is String else meta.rig[k]
	wurzel = Node3D.new(); wurzel.name = "Figur"
	# Seitenansicht: Hierarchie Hüfte → Knie → Knöchel, Rumpf → Hals / Schulter → Ellbogen (Gelenke aus rig.s)
	var G = R.s.gelenke; var hu := v2(G.huefte)
	var seite := knoten("Seite", wurzel); var koerper := knoten("Koerper", seite)
	var dz := {2: -0.03, 1: 0.03}
	for i in [2, 1]:
		var ton := 1.0 if i == 1 else .82
		var bein := knoten("Bein%d" % i, koerper, hu, dz[i] * .6); teil("s", "schenkel", bein, false, ton)
		var knie := knoten("Knie", bein, v2(G.knie) - hu, .002); teil("s", "wade", knie, false, ton)
		var kn := knoten("Knoechel", knie, v2(G.knoechel) - v2(G.knie), .002); teil("s", "fuss", kn, false, ton)
	var rumpf := knoten("Rumpf", koerper, hu, 0.0); teil("s", "rumpf", rumpf)
	var hals := knoten("Hals", rumpf, v2(G.hals) - hu, .004); teil("s", "kopf", hals)
	for i in [2, 1]:
		var ton := 1.0 if i == 1 else .8
		var arm := knoten("Arm%d" % i, rumpf, v2(G.schulter) - hu, dz[i]); teil("s", "oberarm", arm, false, ton)
		var ell := knoten("Ellbogen", arm, v2(G.ellbogen) - v2(G.schulter), .002); teil("s", "unterarm", ell, false, ton)
	# Vorder- und Rückansicht
	for ans in ["v", "h"]:
		var g = R[ans].gelenke; var n := knoten("Vorn" if ans == "v" else "Hinten", wurzel)
		var bl := knoten("BeinL", n, v2(g.bein_l), -.01); teil(ans, "bein_l", bl)
		var br := knoten("BeinR", n, v2(g.bein_r), -.008); teil(ans, "bein_r", br)
		var ru := knoten("Rumpf", n, v2(g.rumpf), 0.0); teil(ans, "rumpf", ru)
		var ko := knoten("Kopf", n, v2(g.hals), .004); teil(ans, "kopf", ko)
		var al := knoten("ArmL", n, v2(g.schulter_l), .008); teil(ans, "arm", al, true)
		var ar := knoten("ArmR", n, v2(g.schulter_r), .01); teil(ans, "arm", ar)
	var ap := AnimationPlayer.new(); ap.name = "Animation"; wurzel.add_child(ap); ap.owner = wurzel
	var lib := AnimationLibrary.new()
	lib.add_animation("steht", animation("steht", 1.0, 1))
	lib.add_animation("geht", animation("geht", 0.75, 9))       # wie im Motor: Phase 8/s, 9 Bilder je Doppelschritt = 12 Bilder/s
	lib.add_animation("rennt", animation("rennt", 0.385, 5))    # Phase 13/s: rund 7,5 Bilder je Doppelschritt; hier 5 (gröber, wie „auf Zweien“)
	lib.add_animation("springt", animation("springt", 0.1, 1))
	lib.add_animation("faellt", animation("faellt", 0.1, 1))
	ap.add_animation_library("", lib); ap.autoplay = "steht"
	var ps := PackedScene.new(); ps.pack(wurzel); ResourceSaver.save(ps, "res://szenen/figur.tscn")
	print("Figur gebaut")
	quit()
