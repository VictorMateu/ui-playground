#version 300 es

uniform int shape;
uniform float thickness;
uniform float relief;
out float groove;
out vec3 normal;
out vec3 point;

vec3 curve(float t) {
  if (shape == 0) {
    return vec3(sin(t)+2.*sin(2.*t), cos(t)-2.*cos(2.*t), -1.12*sin(3.*t)) * .233;
  }
  if (shape == 1) return vec3(.61*cos(t), .61*sin(t), .28*sin(4.*t));
  return vec3(.66*cos(t), .48*sin(2.*t), .31*sin(t));
}

vec3 surface(float t, float v) {
  vec3 axis = normalize(curve(t+.003)-curve(t-.003));
  vec3 side = normalize(cross(axis,vec3(0,0,1)));
  vec3 up = cross(axis,side);
  float r = .14 + thickness*.12 + (shape == 0 ? 0. : .026);
  float phase = t*72.+2.*v;
  r += .019*relief*cos(phase);
  r += .016*sin(3.*v+7.*t) + .008*cos(4.*v-5.*t);

  if (shape == 2) r += .03*sin(5.*v+9.*t);
  return curve(t)+r*(side*cos(v)+up*sin(v));
}

void main(){
  float t = float(gl_VertexID / 80)*6.2831853/1152.;
  float v = float(gl_VertexID % 80)*6.2831853/80.;
  groove = .5+.5*cos(t*72.+2.*v);
  point = surface(t,v);
  normal = normalize(cross(surface(t,v+.001)-surface(t,v-.001),
                           surface(t+.001,v)-surface(t-.001,v)));
  gl_Position = vec4(point,1.);
}
