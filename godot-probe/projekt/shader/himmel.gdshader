// Himmel aus den drei gezeichneten Rundbildern (Tag, Abend, Nacht), je Uhrzeit überblendet – gleiche Abbildung wie himmel.js im Motor.
shader_type sky;
uniform sampler2D T0 : source_color, filter_linear, repeat_enable;
uniform sampler2D T1 : source_color, filter_linear, repeat_enable;
uniform sampler2D T2 : source_color, filter_linear, repeat_enable;
uniform vec3 gw = vec3(1.0, 0.0, 0.0);
void sky(){
	vec3 d = EYEDIR;
	float az = atan(d.x, -d.z) / 6.2831853 + .5, el = asin(clamp(d.y, -1.0, 1.0));
	vec2 q = vec2(az, clamp(1.0 - el / 1.0, 0.002, 0.998));
	COLOR = texture(T0, q).rgb * gw.x + texture(T1, q).rgb * gw.y + texture(T2, q).rgb * gw.z;
}
