#version 300 es
precision highp float;
in vec3 normal;
in vec3 point;
in float groove;
uniform vec3 pigment;
uniform float relief;
out vec4 color;

float softbox(vec3 r, vec3 center, vec2 size, float blur){
  vec3 axis=normalize(center);
  vec3 right=normalize(cross(axis,vec3(0,1,0)));
  vec2 d=abs(vec2(dot(right,r),dot(cross(axis,right),r)))-size;
  return (1.-smoothstep(0.,blur,max(d.x,d.y)))*smoothstep(.0,.35,dot(axis,r));
}

void main(){
  vec3 n=normalize(normal);
  if(n.z<0.) n=-n;
  vec3 r=reflect(normalize(vec3(.29*point.xy,-1.)),n);
  float light=dot(n,normalize(vec3(-.6,.95,.45)));
  float sheen=pow(1.-n.z,3.);
  vec3 base=pigment*(.47+.55*smoothstep(-.8,.72,light));
  base*=.64+.42*smoothstep(-.4,.15,r.y)+.22*smoothstep(.35,.8,-r.y);
  base+=pigment*.29*softbox(r,vec3(-.5,.4,.7),vec2(.51,.28),.3);
  base+=vec3(.94,.97,1.)*softbox(r,vec3(-.55,.88,-.28),vec2(.47,.095),.12);
  base+=vec3(.96,.91,.85)*softbox(r,vec3(.96,.23,-.52),vec2(.075,.52),.105);
  base+=vec3(.47,.41,.38)*softbox(r,vec3(.1,-.94,-.46),vec2(.72,.035),.24);
  base+=vec3(.52,.56,.63)*softbox(r,vec3(-.93,.03,.35),vec2(.075,.31),.16);
  base+=vec3(.32,.33,.36)*softbox(r,vec3(-.32,.48,.9),vec2(.24,.12),.12);
  base=mix(base,vec3(.99,.88,.76),sheen*.66);
  base*=mix(1.,.51+.49*smoothstep(.0,.63,groove),relief);
  base*=.57+.51*smoothstep(-.54,.36,point.z);
  color=vec4(base,1.);
}
