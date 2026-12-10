// Gelände, umgesetzt aus P_GRUND des eigenen Motors: Bodenart je Bildpunkt aus der Bodenkarte F, Bordstein entlang der Fahrbahnkante.
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D F : filter_linear, repeat_disable;
uniform sampler2D A : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D G : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D W : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D H : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D N : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float fs = 1536.0;
uniform float fk = 16.0;
varying vec3 wp;
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
float bodenart(vec2 uv, out float rb, out float gb){
	vec3 f = texture(F, uv).rgb * 255.0; rb = (f.r - 128.0) / fk; gb = (f.g - 128.0) / fk;
	float a = floor(texelFetch(F, ivec2(clamp(uv * fs, vec2(0.0), vec2(fs - 1.0))), 0).b * 255.0 + .5);
	if (a == 4.0) return a; if (rb > 0.0) return 1.0; if (gb > 0.0) return 2.0; return a;
}
float bordstein(float rb, float t, out float fuge){
	float px = fwidth(rb) + 1e-4, e = -rb;
	fuge = t == 2.0 ? 1.0 - smoothstep(0.0, px * 1.2 + .015, abs(e)) : 0.0;
	return t == 2.0 ? 1.0 - smoothstep(.21 - px, .21 + px, e) : 0.0;
}
void fragment(){
	float rb, gb; float t = bodenart(UV, rb, gb); vec2 q = wp.xz;
	vec3 a = texture(A, q / 9.0).rgb, g = texture(G, q / 1.7).rgb, w = texture(W, q / 7.0).rgb, h = texture(H, q / 7.0).rgb, n = texture(N, q / 7.0).rgb;
	vec3 c = (t == 1.0 || t == 20.0) ? a : (t == 2.0 || t == 9.0) ? g : t == 4.0 ? n : (t == 5.0 || t == 8.0 || t >= 30.0) ? h : t == 14.0 ? n : w;
	float d = length(wp - CAMERA_POSITION_WORLD);
	if (d < 260.0) { float fu, k = bordstein(rb, t, fu); c = mix(c, vec3(.74, .73, .7) * (.9 + .2 * g.r), k * .9); c *= 1.0 - .45 * fu; if (t == 1.0 && rb < .3) c *= .88 + .12 * smoothstep(0.0, .3, rb); }
	ALBEDO = c * COLOR.rgb;
	ROUGHNESS = 0.95; SPECULAR = 0.2;
}
