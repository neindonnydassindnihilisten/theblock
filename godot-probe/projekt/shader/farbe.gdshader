// Flächen nur mit Farbe je Ecke (Markierungen, Grundstücksgrenzen), wie P_FARBE im eigenen Motor.
shader_type spatial;
render_mode cull_disabled;
void fragment(){ ALBEDO = COLOR.rgb; ROUGHNESS = 0.9; SPECULAR = 0.2; }
