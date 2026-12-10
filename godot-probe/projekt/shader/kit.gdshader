// Gezeichnete Flächen des Welt-Kits, umgesetzt aus P_KIT des eigenen Motors (welt_motor / grund_motor).
// modus 1 = Fassade (uv.x in Bildbreiten, uv.y in Geschossen: unten Erdgeschoss, darüber das Obergeschoss gestapelt), modus 0 = Fläche in Metern / skala
shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;
uniform sampler2D T : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float modus = 0.0;
uniform float skala = 6.0;
global uniform float nacht;
varying vec3 wp;
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment(){
	vec4 t4; float glas = 0.0; vec3 id;
	if (modus > 0.5) {
		float g = UV.y;
		float v = g < 0.0 ? .99 - fract(-g * .3) * .09 : (g < 1.0 ? 1.0 - clamp(g, .004, .996) * .5 : .5 - clamp(fract(g), .006, .994) * .5);
		vec2 q = UV * vec2(1.0, .5);
		t4 = g < 0.0 ? textureLod(T, vec2(UV.x, .96), 5.5) * vec4(vec3(.82), 1.0) : textureGrad(T, vec2(UV.x, v), dFdx(q), dFdy(q));
		glas = (g >= 0.0 && t4.a * 255.0 < 235.0) ? 1.0 : 0.0;
		id = vec3(floor(UV.x * 3.0), floor(g), floor(COLOR.r * 64.0));
	} else {
		t4 = texture(T, UV / skala);
		glas = t4.a < .9 ? 1.0 : 0.0;
		id = floor(wp / vec3(2.6, 3.0, 2.6));
	}
	ALBEDO = t4.rgb * COLOR.rgb * 1.1;
	ROUGHNESS = mix(0.95, 0.25, glas);
	SPECULAR = mix(0.15, 0.6, glas);
	// Fenster bei Nacht: etwa jedes dritte Fenster hat Licht (warm, selten kühl wie ein Fernseher)
	if (glas > 0.5 && nacht > 0.0 && h3(id) < 0.34) {
		vec3 fc = mix(vec3(1.0, .74, .42), vec3(.64, .74, 1.0), step(.87, h3(id + 7.3)));
		EMISSION = fc * 1.6 * nacht * t4.rgb;
	}
}
