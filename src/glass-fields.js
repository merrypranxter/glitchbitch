// IDs are serialized in recipes. Append new fields here, never reorder them.
// Each body evaluates one scalar, upstream of palette, lighting and signal FX.
// Only the one or two selected bodies are sent to the shader compiler.
export const firstGlassEngine = 20;
export const glassFields = [
  {
    name: "Double Helix", family: "Bipolar",
    description: "Two glass throats trade spirals. Warp winds the shells tighter.",
    body: `
      vec2 z=rotate(.18*sin(t)+origin)*p;
      vec2 focus=vec2(.68+.17*cos(t*.8),0.);
      vec2 a=z-focus,b=z+focus;
      // Log of a complex ratio. The small cores soften both poles and
      // integral angular harmonics meet across the atan branch cut.
      float u=.5*log((dot(a,a)+.009)/(dot(b,b)+.009));
      vec2 ab=vec2(dot(a,b),a.y*b.x-a.x*b.y);
      float v=atan(ab.y,ab.x+.00001);
      float n=2.+floor(5.*complexity);
      float thread=n*v+u*(3.+warp*9.)-t;
      float shell=cos(u*(4.+3.*complexity)+t*.74+.65*sin(thread));
      float core=smoothstep(.0,.14,length(ab));
      f=.18*shell+.16*cos(thread)*core+.05*sin(2.*thread+shell)*core+.09*u;
    `,
  },
  {
    name: "Candy Siphon", family: "Truchet",
    description: "Seeded quarter circles join into looping tubes. Complexity shrinks the tiles.",
    body: `
      vec2 z=p*(.95+complexity*1.55);
      z+=warp*.21*sin(z.yx*1.85+vec2(t,-t*.74)+origin);
      vec2 tile=floor(z),q=fract(z)-.5;
      if(hash(tile+7.)<.5)q.x=-q.x;
      // Arc endpoints and their tangents agree on shared tile edges.
      float d=min(length(q-.5),length(q+.5))-.5;
      float pipe=exp(-d*d*27.);
      float pulse=sin(2.6*z.x+1.9*z.y-t*1.7+sin(z.y+t));
      f=pipe*(.34+.072*pulse)+.05*cos(d*39.)*(.7+.3*pulse)+.06*sin(z.x+z.y+t);
    `,
  },
  {
    name: "Bell Static", family: "Resonance",
    description: "Two vibrating plate modes exchange energy. Watch their quiet lines open and reseal.",
    body: `
      vec2 z=rotate(.12*sin(t*.4+origin))*p*1.55;
      z+=warp*.24*sin(z.yx+vec2(t,-t));
      float m=2.+floor(complexity*4.),n=m+1.+floor(warp*2.);
      vec2 a=cos(m*z),b=cos(n*z);
      float chladni=a.x*b.y-b.x*a.y;
      float overtone=sin((n+1.)*z.x)*sin((m-1.)*z.y);
      float beat=.64*chladni*cos(t+origin)+overtone*sin(t+origin);
      f=.21*beat+.16*exp(-14.*beat*beat)+.065*cos(beat*9.+t);
    `,
  },
  {
    name: "Opal Knot", family: "Stereographic",
    description: "A knotted curve on a 3-sphere turns through the picture plane. Warp tips it on its side.",
    body: `
      vec2 z=p*(.86+.16*sin(t*.6));
      // Inverse stereographic projection, then rotations in two 4D planes.
      float r=dot(z,z);
      vec4 h=vec4(2.*z,1.-r,0.)/(1.+r);
      h.xw=rotate(t*.51+origin)*h.xw;
      h.yz=rotate(.28+warp*1.27)*h.yz;
      h.zw=rotate(t*.73)*h.zw;
      vec2 a=h.xy,b=h.zw;
      vec2 a2=vec2(a.x*a.x-a.y*a.y,2.*a.x*a.y);
      vec2 b2=vec2(b.x*b.x-b.y*b.y,2.*b.x*b.y);
      vec2 b3=vec2(dot(b2,vec2(b.x,-b.y)),dot(b2,b.yx));
      float strand=length(a2-b3);
      f=.48*strand+.087*sin(strand*(10.+complexity*14.)-t*1.6)+.11*h.y;
    `,
  },
  {
    name: "Slinky Press", family: "Lenticular",
    description: "Corrugated glass trades two distorted views across the ribs. Rotate to rake them sideways.",
    body: `
      vec2 z=p;
      float sweep=sin(z.x*2.7+t+origin)+.5*sin(z.y*3.-t);
      float rib=(z.y+warp*.22*sweep)*(14.+complexity*27.)+t*1.4;
      float tilt=sin(rib);
      float lens=cos(rib);
      float a=sin(3.2*z.x+1.3*sin(z.y*3.+t)+tilt*warp);
      float b=cos(4.6*length(z+vec2(.4*sin(t),.3))+t+tilt*warp);
      f=.22*mix(a,b,smoothstep(-.38,.38,tilt))+.08*lens+.09*sweep;
    `,
  },
  {
    name: "Pearl Jam", family: "Inversion",
    description: "Nested bubbles bud inside one another. Warp changes how the small pearls pack.",
    body: `
      vec2 z=rotate(origin+t*.1)*p*(.55+.45*complexity);
      float gain=1.,shell=0.,light=0.;
      // Repeated mirror tiling and bounded circle inversion. Weight each
      // generation by inverse magnification so tiny beads stay subordinate.
      for(int i=0;i<5;i++){
        z=mod(z+1.,2.)-1.;
        float r2=dot(z,z);
        float radius=sqrt(r2);
        shell+=gain*exp(-24.*(radius-.57)*(radius-.57));
        light+=gain*(.38*z.x+.55*z.y)*(1.-smoothstep(.4,1.,radius));
        float k=(1.27+.6*warp)/clamp(r2,.23,1.);
        z=rotate(.55+.13*sin(t+float(i)))*z*k+vec2(.35*cos(t),.26*sin(t));
        gain*=.8/k;
      }
      f=.29*shell+.24*light+.046*cos(shell*9.-t);
    `,
  },
];

export const isGlassEngine = id => id >= firstGlassEngine && id < firstGlassEngine + glassFields.length;
export const usesGlassEngine = s => isGlassEngine(s.engine) || (s.blend > 0 && isGlassEngine(s.secondaryEngine));

export function glassBranches(s) {
  return glassFields.map(({body}, i) => {
    const id = firstGlassEngine + i;
    if (s.engine !== id && !(s.blend > 0 && s.secondaryEngine === id)) return "";
    return `else if(kind==${id}){
      float origin=TAU*fract(seed*.000137+seedHigh*.071);
      ${body}
    }`;
  }).join("");
}
