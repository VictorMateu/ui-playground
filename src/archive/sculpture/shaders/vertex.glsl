#version 300 es
uniform vec3 angle;
uniform int shape;
out vec3 normal;
out vec3 point;

mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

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
  float r = shape == 0 ? .247 : .284;
  r += .016*sin(3.*v+7.*t) + .008*cos(4.*v-5.*t);
  if (shape == 1) r += .018*cos(36.*t+2.*v);
  if (shape == 2) r += .03*sin(5.*v+9.*t);
  vec3 p = curve(t)+r*(side*cos(v)+up*sin(v));
  p.xy = rotate(angle.z)*p.xy;
  p.yz = rotate(angle.x)*p.yz;
  p.xz = rotate(angle.y)*p.xz;
  return p;
}

void main(){
  int i = gl_VertexID;
  float t = float(i / 162 + i % 2)*6.2831853/400.;
  float v = float((i % 162)/2)*6.2831853/80.;
  point = surface(t,v);
  normal = normalize(cross(surface(t+.001,v)-surface(t-.001,v),
                           surface(t,v+.001)-surface(t,v-.001)));
  gl_Position = vec4(point.xy,-point.z,1.);
}
