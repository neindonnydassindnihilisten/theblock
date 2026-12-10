// Figur aus gezeichneten Teilen (Papierpuppe wie im eigenen Motor): Bild mit Ausschnitt, Licht als eine Farbe (wie lFlach im Motor), wirft Schatten.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_opaque;
uniform sampler2D T : source_color, filter_linear_mipmap, repeat_disable;
uniform float ton = 1.0;
global uniform vec3 figurlicht;
void fragment(){
	vec4 t = texture(T, UV);
	ALBEDO = t.rgb * ton * figurlicht;
	ALPHA = t.a;
	ALPHA_SCISSOR_THRESHOLD = 0.42;
}
