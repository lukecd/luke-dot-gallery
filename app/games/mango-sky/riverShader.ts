// Positions use the game's 1024 × 510 painting. The bank, valley and
// raft have separate depths, as in the River Crossing camera.
export const riverFragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform sampler2D valley, houses, tree, trail, reed, boat, leap;
uniform float aspect, travel, seconds;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 cell=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(cell), hash(cell+vec2(1,0)), f.x),
             mix(hash(cell+vec2(0,1)),hash(cell+1.), f.x), f.y);
}
vec3 over(vec3 ground, vec4 layer) {
  return ground*(1.-layer.a)+layer.rgb;
}
vec4 card(sampler2D sheet, vec2 coords) {
  if (any(lessThan(coords,vec2(0))) || any(greaterThan(coords,vec2(1)))) return vec4(0);
  return textureLod(sheet,coords,0.);
}

vec2 current(vec2 p) {
  float t = seconds;
  vec2 q = p*vec2(.044,.58);
  float tide = noise(q*.32+vec2(.21*t,.46*t));
  float chop = noise(q+vec2(.35*t,-.72*t)+tide*2.);
  float fleck = noise(q*vec2(2.4,2.8)+vec2(-.5*t,.9*t));
  return vec2(tide*.58+chop*.42-.5, chop*.64+fleck*.36-.5);
}

vec3 paintWater(vec3 base, vec2 p, vec2 wave, float tilt) {
  // Break the reflected skyline into long, irregular bands of pigment.
  float depth = p.y-219.;
  vec2 mirror = vec2(p.x,219.-depth) + wave*vec2(14.,30.);
  vec3 sky = texture(valley,(mirror+vec2(0,176))/vec2(1024,686)).rgb;
  float column = exp(-pow(abs(mirror.x-416.)/82.,2.));
  vec3 jade = vec3(.034,.161,.19);
  float warmth = smoothstep(.38,.94,sky.r)*(.52+.48*column);
  vec3 reflection = mix(jade,sky*vec3(1.,.92,.75),.28+warmth*.69);
  float disk = 1.-smoothstep(33.,38.,length(mirror-vec2(416,102)));
  reflection = mix(reflection,vec3(1.,.72,.32),disk*.77);
  float edge = smoothstep(0.,28.,depth)*(1.-smoothstep(165.,276.,depth));
  vec3 water = mix(base,reflection,mix(.93,.22,tilt)*edge);
  float shine = smoothstep(.26,.425,wave.y+.14*wave.x);
  water += vec3(1.,.88,.57)*shine*(.035+column*.64)*edge;
  return water;
}

vec4 crew(vec2 q, float frame) {
  if (any(lessThan(q,vec2(0))) || any(greaterThan(q,vec2(1)))) return vec4(0);
  vec2 tile=vec2(mod(frame,6.),floor(frame/6.));
  return textureLod(boat,(tile+q)/vec2(6,8),0.);
}

// The first 48 poses ride with the boatman. The next 64 run from
// takeoff to recovery. The final 32 loop while he studies the tracks.
vec4 calf(vec2 q, float pose) {
  if (any(lessThan(q,vec2(0))) || any(greaterThan(q,vec2(1)))) return vec4(0);
  return textureLod(leap,(vec2(mod(pose,12.),floor(pose/12.))+q)/12.,0.);
}

void main() {
  float tilt=smoothstep(.04,1.36,travel);
  float approach=smoothstep(1.67,3.03,travel);
  float portrait=1.-smoothstep(.53,1.66,aspect);
  float high=min(792.,1024./aspect);
  float height=mix(min(241.,650./aspect),high,tilt);
  height=mix(height,min(477.,high*.88),approach);
  float drift=smoothstep(3.23,4.87,travel);
  float settle=smoothstep(4.45,5.32,travel);
  height=mix(height,min(545.,high),settle);
  float width=height*aspect;
  float cx=mix(mix(423.,468.,smoothstep(.5,1.45,aspect)),mix(512.,446.,portrait),tilt)-approach*49.;
  float cy=mix(360.,min(265.,239.+high*.035),tilt)+approach*6.;
  cx=mix(cx,mix(512.,483.,portrait),drift);
  cy=mix(cy,318.,settle);
  vec2 point=vec2(clamp(cx,width*.5,1024.-width*.5),cy)+(uv-.5)*vec2(width,height);

  // The facets and houses above the waterline stay sharp.
  vec2 wave=vec2(0.);
  vec2 sampleAt=point;
  if(point.y>219.) {
    wave=current(point);
    sampleAt+=wave*vec2(1.4,2.2)*smoothstep(240.,305.,point.y);
  }
  // Extend the painted dark water past the bottom of the landscape
  // frame during the taller portrait pullback.
  sampleAt.y=510.-abs(sampleAt.y-510.);
  vec3 color=texture(valley,(sampleAt+vec2(0,176))/vec2(1024,686)).rgb;
  color=mix(color,vec3(.032,.133,.154)+.094*wave.y,smoothstep(459.,655.,point.y));
  if(point.y>219.) color=paintWater(color,point,wave,tilt);

  vec2 farUV=(point-vec2(0.,150.))/vec2(1024.+52.*approach,150);
  color=over(color,card(houses,farUV)*smoothstep(.14,.82,tilt));
  // The near tree and the shoal move past the lens faster than the houses.
  vec2 bank=vec2(214.+103.*portrait-118.*approach-210.*drift,323.+16.*approach);
  float size=mix(.44,.97,approach);
  vec2 offset=point-bank;
  vec2 anchor=vec2(213.,315.);
  vec2 treeSize=vec2(530,350);
  vec2 ripple=wave*vec2(12.,22.);
  float banks=smoothstep(.35,.96,tilt);
  if(offset.y>0.) {
    vec2 reflected=vec2(offset.x,-offset.y*1.23)+ripple;
    color=over(color,card(tree,(reflected/size+anchor)/treeSize)*.29*banks);
  }
  color=over(color,card(tree,(offset/size+anchor)/treeSize)*banks);
  vec2 tip=vec2(896.-214.*approach-65.*portrait,365.);
  tip.x=mix(tip.x,mix(309.,358.,portrait),drift);
  float sand=mix(1.,.62,portrait);
  vec2 shore=((point-tip)/sand+vec2(62.,365.))/vec2(1024.,432.);
  color=over(color,card(trail,shore)*banks);

  // In the distance the guide enters on the left. The camera tracks
  // alongside the bamboo as he works his pole through a continuous stroke.
  float entry=smoothstep(.49,1.49,travel);
  float frame=mod(floor(seconds*18.),48.);
  float roll=sin(seconds*2.1);
  float x=mix(-90.+260.*portrait,373.+26.*portrait,entry)-approach*(68.-55.*portrait);
  float y=351.+approach*12.;
  x=mix(x,mix(126.,248.,portrait),drift)-272.*settle;
  vec2 origin=vec2(x+sin(seconds*.49)*4.,y+roll*1.3);
  vec2 local=point-origin;
  float zoom=mix(.235,mix(.64,min(.406,aspect*.8),portrait),approach);
  vec2 hull=vec2(576,264)*zoom/1.1;
  vec2 pivot=vec2(.5,211./264.);
  local.y+=.004*local.x*sin(seconds*1.8);
  // Both endpoints move in camera space. Pin the soles to the deck
  // through the crouch and to the sand from the first impact pose.
  float jump=clamp((travel-3.65)/1.12,0.,1.);
  float flight=clamp((jump*63.-7.)/47.,0.,1.);
  vec2 feet=mix(origin+vec2(89.,-21.)*zoom,tip+vec2(139.*sand,0.),flight);
  feet.y-=4.*flight*(1.-flight)*mix(144.,112.,portrait);
  float scale=mix(zoom,mix(.78,.50,portrait),flight);
  vec2 body=vec2(336,300)*scale/1.5;
  vec2 sole=vec2(.5,222./300.);
  float pose=48.+floor(jump*63.);
  float idle=112.+mod(floor(seconds*15.),32.);
  float ready=smoothstep(3.54,3.65,travel);
  float landed=smoothstep(4.77,4.89,travel);
  if(local.y>0.) {
    vec2 mirrored=vec2(local.x,-local.y*1.14)+ripple*.78;
    vec4 ghost=crew(mirrored/hull+pivot,frame);
    vec4 reflection=calf((mirrored+origin-feet)/body+sole,travel<3.65?frame:pose);
    ghost+=reflection*(1.-ghost.a);
    color=over(color,ghost*.38*(1.-smoothstep(0.,hull.y*.55,local.y)));
  }
  color=over(color,crew(local/hull+pivot,frame));

  vec2 shade=(point-feet)/vec2(74.*scale,10.*scale);
  color*=1.-.46*(1.-smoothstep(.24,1.,length(shade)))*smoothstep(.94,1.,flight);
  vec2 q=(point-feet)/body+sole;
  vec4 elephant=mix(calf(q,frame),calf(q,pose),ready);
  color=over(color,mix(elephant,calf(q,idle),landed));

  vec2 grass=point-vec2(635.-170.*approach-61.*portrait-460.*drift,462.+50.*approach);
  color=over(color,card(reed,grass/(vec2(555,160)*(.28+.31*approach))+vec2(.5,.7))*banks);
  vec2 edge=uv*(1.-uv);
  color*=.83+.17*smoothstep(0.,.046,edge.x*edge.y);
  pixel=vec4(color,1.);
}`;
