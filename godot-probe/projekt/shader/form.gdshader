// Boden als Formen (Flächen aus ihren Vielecken), umgesetzt aus P_FORM des eigenen Motors; Art der Fläche in uv.x.
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D S0 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S1 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S2 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S3 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S4 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S5 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S6 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S7 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D S8 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
varying vec3 wp;
void vertex(){ VERTEX.y += 0.015; wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
vec3 farbe(float t){return(t==30.?vec3(226,196,160):t==31.?vec3(222,205,170):t==32.?vec3(218,192,168):t==33.?vec3(205,214,168):t==34.?vec3(214,210,190):t==35.?vec3(200,200,206):t==36.?vec3(200,190,205):t==37.?vec3(190,196,205):t==38.?vec3(210,180,150):t==39.?vec3(230,160,150):(t==1.||t==20.)?vec3(136,134,130):t==2.?vec3(205,198,184):t==3.?vec3(166,178,138):t==4.?vec3(140,166,180):(t==5.||t==8.)?vec3(214,205,176):t==9.?vec3(182,174,160):t==14.?vec3(220,206,160):t==21.?vec3(205,198,184):vec3(239,233,220))/255.;}
void fragment(){
	float t = floor(UV.x + .5); vec2 q = wp.xz;
	vec3 c = t > 99. ? (t==101.?texture(S7,q/6.0).rgb*vec3(0.84,0.88,0.74):t==102.?texture(S8,q/6.0).rgb*vec3(0.95,0.95,0.9):t==103.?texture(S3,q/2.8).rgb*vec3(1,1,1):t==104.?texture(S5,q/4.7).rgb*vec3(1,1,1):t==105.?texture(S4,q/1.5).rgb*vec3(0.92,0.9,0.9):t==106.?texture(S1,q/1.0).rgb*vec3(0.95,0.95,0.95):t==107.?texture(S6,q/2.4).rgb*vec3(1,1,1):t==108.?texture(S0,q/8.0).rgb*vec3(1,1,1):t==109.?texture(S2,q/5.0).rgb*vec3(0.92,0.92,0.92):t==110.?texture(S7,q/6.0).rgb*vec3(0.84,0.88,0.74):vec3(1,0,1)) : farbe(t);
	if (t == 101. || t == 102. || t == 110.) c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .6);
	if (t == 110.) { vec2 g = abs(fract(q / 14.) - .5) * 14.; c = mix(c, texture(S6, q / 1.).rgb * .95, step(min(g.x, g.y), .8)); }
	ALBEDO = c * COLOR.rgb;
	ROUGHNESS = 0.95; SPECULAR = 0.2;
}
