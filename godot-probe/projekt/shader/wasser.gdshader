// Wasserspiegel: das gezeichnete Wasserbild wie im eigenen Motor, dazu Glanz der Sonne und leichte Wellen (Godot rechnet die Spiegelung des Himmels).
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D S : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
varying vec3 wp;
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment(){
	vec2 q = wp.xz;
	ALBEDO = texture(S, q / 14.0 + vec2(TIME * .004, TIME * .002)).rgb * COLOR.rgb;
	float w1 = sin(q.x * .7 + TIME * 1.3) * sin(q.y * .5 - TIME * 1.1), w2 = sin(q.x * .23 - q.y * .31 + TIME * .7);
	NORMAL_MAP = normalize(vec3(.5 + .06 * w1, .5 + .06 * w2, 1.0));
	ROUGHNESS = 0.18; SPECULAR = 0.55; METALLIC = 0.0;
}
