#version 300 es
precision highp float;
uniform sampler2D surfaceMap;
uniform sampler2D cloudMap;
uniform sampler2D nightMap;
uniform vec2 flight;
uniform vec2 resolution;
uniform vec3 rotation;
uniform int planet;
uniform float zoom;
out vec4 color;

mat2 turn(float a){
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
float hash(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
float bands(float r){
  float fine=.5+.5*sin(r*317.+sin(82.*r)*2.);
  float grain=.5+.5*sin(109.*r+sin(r*83.));
  float value=.63+.1*sin(83.*r)+.08*sin(175.*r)+.12*fine+.09*grain;
  if(r<1.53)value*=.39;
  if(r>1.92&&r<2.005)value*=.07;
  if(r>2.005)value*=.83;
  if(abs(r-2.22)<.009||abs(r-1.48)<.008)value*=.24;
  if(r>2.29)value*=.09;
  if(abs(r-2.35)<.004)value=.65;
  return value*smoothstep(1.23,1.26,r)*(1.-smoothstep(2.35,2.36,r));
}
void main(){
  vec2 p=(gl_FragCoord.xy-resolution*.5-vec2(flight.x,0.))/min(resolution.x,resolution.y)*2./zoom;
  p=turn(-rotation.z)*p;
  float radius=length(p);
  float ca=cos(rotation.y),sa=sin(rotation.y);
  vec3 light=normalize(vec3(turn(-rotation.z)*vec2(-.86,.45),.18));
  vec3 axis=vec3(0.,ca,sa);
  vec3 tint=planet==2?vec3(.18,.56,1.):planet>=6?vec3(.36,.7,.98):vec3(1.,.75,.48);
  float glow=exp(-abs(radius-1.)*16.)*max(0.,dot(vec3(p,0.),light));
  vec4 result=vec4(tint,glow*(planet==2?.83:.28));
  bool ringed=planet==5;
  float depth=-100.;
  if(radius<1.){
    depth=sqrt(max(0.,1.-radius*radius));
    vec3 n=vec3(p,depth);
    vec3 local=n;
    local.yz=turn(-rotation.y)*local.yz;
    vec2 uv=vec2(atan(local.x,local.z)/6.2831853+.5+rotation.x,.5-asin(clamp(local.y,-1.,1.))/3.14159265);
    vec3 base=texture(surfaceMap,uv).rgb;
    if(planet==2)base=mix(base,vec3(1.),texture(cloudMap,uv).r*.86);
    if(ringed){
      base*=vec3(1.03,.96,.85);
      base*=1.+.017*sin(uv.y*930.)+.018*sin(uv.y*312.);
    }
    float diffuse=dot(n,light);
    float lit=pow(max(0.,diffuse),.65);
    float k=-dot(n,axis)/max(.001,dot(light,axis));
    if(ringed&&k>0.)lit*=1.-.86*bands(length(n+k*light));
    vec3 shade=base*(vec3(.043,.058,.086)+lit*1.16);
    shade+=tint*pow(1.-depth,3.)*max(diffuse,0.)*.6;
    shade+=vec3(.32,.44,.67)*pow(1.-depth,6.)*.14;
    if(planet==2){
      vec3 cities=texture(nightMap,uv).rgb;
      shade+=cities*vec3(1.45,1.18,.74)*(1.-smoothstep(-.35,.04,diffuse));
      shade+=vec3(.12,.43,1.)*pow(1.-depth,3.)*smoothstep(-.42,.66,diffuse);
    }
    shade+=tint*pow(1.-depth,8.)*max(0.,diffuse)*.72;
    result=vec4(shade,1.);
  }
  if(ringed){
    float z=-p.y*ca/sa;
    vec3 hit=vec3(p,z);
    float r=length(hit);
    if(z>depth&&r>1.22&&r<2.36){
      float a=bands(r);
      float shadow=dot(hit,light)<0.?smoothstep(.97,1.02,length(cross(hit,light))):1.;
      vec3 dust=mix(vec3(.64,.51,.39),vec3(1.,.91,.76),a);
      dust*=.115+.885*shadow;
      dust*=.79+.18*sin(117.*r)*sin(11.*r)+.055*sin(244.*r);
      float opacity=a+result.a*(1.-a);
      result=vec4((dust*a+result.rgb*result.a*(1.-a))/max(.001,opacity),opacity);
    }
  }
  result.rgb+=(hash(gl_FragCoord.xy)-.5)*.032;
  color=vec4(result.rgb,result.a*flight.y);
}
