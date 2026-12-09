// Licht (Auftrag 2026-12-09-1348-licht): wird von welt3.py (MH-L) in NEBEL vor dunst() gesetzt; keine Backticks, kein Dollar-Klammer.
in vec3 vw;
uniform float lAn,lEmit,lFlach,lLat,lFen,lNacht,lSMan,lGlasAn,lSchr,lTag,lAch;
uniform vec3 lSDir,lSCol,lHim,lBod,lEye;
uniform mat4 lLVP;uniform vec4 lLMb;
uniform highp sampler2DShadow lSM;uniform sampler2D lLM;
float lGlas=0.;vec2 lUV=vec2(0.);float lFm=0.;vec3 lFid=vec3(0.);
float lH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float lSchatten(vec3 p,vec3 n){vec4 q=lLVP*vec4(p+n*.15,1.);vec3 s=q.xyz*.5+.5;
 if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;
 vec2 t=vec2(1.6/2048.);float z=s.z-.0006;
 float r=texture(lSM,vec3(s.xy,z))*.36+texture(lSM,vec3(s.xy+vec2(t.x,t.y*.4),z))*.16+texture(lSM,vec3(s.xy+vec2(-t.x*.4,t.y),z))*.16+texture(lSM,vec3(s.xy+vec2(-t.x,-t.y*.4),z))*.16+texture(lSM,vec3(s.xy+vec2(t.x*.4,-t.y),z))*.16;
 return mix(r,1.,smoothstep(90.,120.,distance(p.xz,lEye.xz)));}
float lStrich(vec2 q,float k){float a=(q.x+q.y)*5.2+.25*sin(q.x*1.3+q.y*2.1)+.12*sin(q.y*7.3);float w=fwidth(a);float e=.5-abs(fract(a)-.5);float br=.035+.15*k;
 return (1.-smoothstep(br-w,br+w,e))*(1.-smoothstep(.15,.4,w));}
vec3 lLicht(vec3 c,float d){
 vec3 dx=dFdx(vw),dy=dFdy(vw);vec2 du=dFdx(lUV),dv=dFdy(lUV);
 if(lAn<.5||lEmit>.5)return c;
 vec3 v=normalize(lEye-vw),n=normalize(cross(dx,dy));if(dot(n,v)<0.)n=-n;
 if(lFlach>.5)n=normalize(vec3(0.,.7,0.)+v*.5);
 float dif=max(dot(n,lSDir),0.),sh=1.;if(lSMan>.5&&dif>0.)sh=lSchatten(vw,n);
 vec3 L=mix(lBod,lHim,n.y*.5+.5)+lSCol*dif*sh;
 if(lLat>0.){vec2 u=(vw.xz-lLMb.xy)/lLMb.z;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec3 m=texture(lLM,u).rgb;float hf=clamp(1.-(vw.y-lLMb.w)/7.5,0.,1.);L+=m*1.7*hf*(.55+.45*max(n.y,0.));}}
 vec3 o=c*L;
 float voll=dot(lHim+lSCol*max(lSDir.y,.25),vec3(.3,.59,.11)),hier=dot(L,vec3(.3,.59,.11));
 float k=clamp((1.-hier/max(voll,.01))*1.5-.2,0.,1.)*mix(.5,1.,lTag)*lSchr;
 if(k>0.&&d<60.&&lFlach<.5){vec3 an=abs(n);vec2 q=an.y>.7?vw.xz:(an.x>an.z?vw.zy:vw.xy);
  float s=lStrich(q,k);if(k>.7)s=max(s,lStrich(vec2(q.x,-q.y)+.31,k-.55));
  o*=1.-.34*s*clamp(1.-d/60.,0.,1.);}
 if(lGlas>.5&&lGlasAn>0.&&lNacht>0.){float det=du.x*dv.y-du.y*dv.x;vec3 zm=vw;
  if(abs(det)>1e-12){vec3 pu=(dx*dv.y-dy*du.y)/det,pv=(dy*du.x-dx*dv.x)/det;zm=vw+pu*(.5-fract(lUV.x))+pv*(.5-fract(lUV.y));}
  vec3 z2=lFm>.5?lFid:floor(zm*2.)+.5;if(lH(z2)<lGlasAn){vec3 fc=mix(vec3(1.,.74,.42),vec3(.64,.74,1.),step(.87,lH(z2+7.3)));o=mix(o,c*fc*2.2+fc*.14,lNacht*.92);}}
 return o;}
