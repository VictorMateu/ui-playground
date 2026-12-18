#version 300 es
precision highp float;
in vec3 normal;
in vec3 point;
out vec4 color;

float panel(vec3 r, vec3 light, float width, float height, float blur) {
  vec3 l = normalize(light);
  vec3 x = normalize(cross(l,vec3(0,1,0)));
  vec2 d = abs(vec2(dot(x,r),dot(cross(x,l),r)));
  return (1.-smoothstep(.0,blur,max(d.x-width,d.y-height)))*smoothstep(.0,.3,dot(l,r));
}

void main(){
  vec3 n = normalize(normal);
  if(n.z<0.) n=-n;
  vec3 r = reflect(normalize(vec3(.25*point.xy,-1.)),n);
  float light = .5+.5*dot(n,normalize(vec3(-.5,.9,.45)));
  float edge = pow(1.-n.z,3.);
  vec3 blue = mix(vec3(.012,.036,.41),vec3(.055,.20,1.),smoothstep(.17,.86,light));
  blue += vec3(.02,.045,.29)*(.5+.5*r.y);
  blue *= .86+.24*point.z;
  blue += vec3(.12,.25,.68)*panel(r,vec3(-.6,.9,-.35),.52,.17,.4);
  blue += vec3(.9,.95,1.)*panel(r,vec3(-.55,.85,-.35),.45,.055,.095);
  blue += vec3(.57,.74,1.)*panel(r,vec3(.95,.36,-.52),.08,.46,.12);
  blue += vec3(.26,.39,.86)*panel(r,vec3(.15,-.9,-.52),.68,.085,.23);
  blue += vec3(.13,.21,.45)*panel(r,vec3(-.5,.6,.7),.26,.04,.17);
  color = vec4(mix(blue,vec3(.72,.83,1.),edge*.85),1.);
}
