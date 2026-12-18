#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 direction;
layout(location=2) in float ridge;
uniform mat3 rotation;
uniform float scale;
out float groove;
out vec3 normal;
out vec3 point;

void main(){
  point = rotation * position;
  normal = rotation * direction;
  groove = ridge;
  gl_Position = vec4(point.xy * scale, -point.z, 1.);
}
