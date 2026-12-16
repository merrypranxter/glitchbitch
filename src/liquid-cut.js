// Liquid Cut turns the existing scalar field into a polished relief.
// FX presets change the cut alone. No engine, seed, palette or brush edits.
export const cuts = [
  { name: "Blown sugar", note: "Round pillows with a narrow travelling reflection.", knobs: [83, 31, 64, 36, 74, 34, 44] },
  { name: "Knife pleats", note: "Hard bevels flip from dark to bright as the light swings past.", knobs: [79, 55, 78, 52, 59, 12, 57] },
  { name: "Mercury wells", note: "Deep, mirrored hollows with bright liquid rims.", knobs: [89, 26, 91, 48, 85, 60, 32] },
  { name: "Abalone", note: "Thin iridescent layers slip through broad pearly bands.", knobs: [84, 23, 53, 86, 65, 78, 39] },
];
export const cutModes = cuts.map(c => c.name);
export const cutControls = ["cutAmount","cutDensity","cutDepth","cutDispersion","cutPolish","cutAngle","cutDrift"];

export function applyCut(s, name) {
  const cut = cuts.find(c => c.name === name);
  if (!cut) return s;
  return {...s, cutMode:name, ...Object.fromEntries(cutControls.map((k,i) => [k,cut.knobs[i]]))};
}
export const cutDefaults = {...applyCut({},cutModes[0]), cutAmount:0};

export function shuffleCut(s, random=Math.random) {
  const options = s.cutAmount > 0 ? cutModes.filter(name => name !== s.cutMode) : cutModes;
  const next = applyCut(s, options[Math.min(options.length-1, Math.floor(random()*options.length))]);
  for (const key of cutControls)
    next[key] = Math.min(100,Math.max(0,next[key]+(random()-.5)*32));
  next.cutAngle = random()*100;
  return next;
}

export const cutGLSL = `
uniform int cutMode;
uniform float cutAmount,cutDensity,cutDepth,cutDispersion,cutPolish,cutAngle,cutDrift;
vec3 liquidCut(vec3 base,float value,vec2 uv,float touchSource){
  float clockAngle=time*cutDrift*.56;
  float theta=cutAngle*TAU+clockAngle;
  vec2 lamp=vec2(cos(theta),sin(theta));
  float u=value*TAU*(.62+cutDensity*3.6)+.58*sin(clockAngle);
  float wave=cos(u);
  float height=.5+.5*wave;
  float slope=-.5*sin(u);
  float pearl=0.;
  // Height and its derivative with respect to u for each cross-section.
  if(cutMode==1){
    height=1.-abs(fract(u/TAU+.5)*2.-1.);
    slope=-sign(sin(u))/PI;
  }else if(cutMode==2){
    height=1.-exp(3.3*(wave-1.));
    slope=3.3*sin(u)*(1.-height);
  }else if(cutMode==3){
    float layer=5.*u+.9*sin(u)-clockAngle;
    height+=.065*cos(layer);
    slope-=.065*sin(layer)*(5.+.9*wave);
    pearl=.5+.5*sin(layer+wave*2.);
  }
  // Screen derivatives follow painted and animated geometry. Convert pixels
  // to canvas-height units for consistent relief at export resolution.
  #ifdef CHROMATIC_DERIVATIVES
    vec2 grad=vec2(dFdx(u),dFdy(u))*res.y;
  #else
    // Old WebGL1 devices retain the height profile and a rotating light.
    vec2 grad=vec2(cos(u),sin(u))*32.;
  #endif
  vec2 tilt=grad*inversesqrt(400.+dot(grad,grad))*slope*cutDepth*4.;
  vec3 normal=normalize(vec3(-tilt,1.));
  float facing=dot(normal.xy,lamp);
  float rim=1.-normal.z;
  float reflected=dot(normal,vec3(lamp*.68,.7332));
  float glint=pow(clamp(reflected,0.,1.),mix(7.,72.,cutPolish));
  float stripe=exp(-abs(facing+.34)*mix(9.,44.,cutPolish));
  float shift=.25*facing+.18*rim+.24*pearl+.11*(height-.5);
  vec3 film=palette(phaseOf(value,uv,touchSource)+cutDispersion*shift);
  vec3 glass=mix(base,film,.68*cutDispersion);
  glass*=.78+.34*height+.39*facing-.17*rim;
  glass+=(.36+.74*cutPolish)*(glint+.32*stripe+.28*rim*rim)
    *mix(vec3(1.),film,.32*cutDispersion);
  glass+=pearl*.16*(vec3(1.)-glass);
  return mix(base,glass,cutAmount);
}
`;
