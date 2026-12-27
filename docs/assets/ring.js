// The Nullion object: a zero, wrapped in the texture software uses for "nothing here", sliced along its slash.
// One raymarched shader, shared by the site and the film. No dependencies.

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uShift, uTile;
uniform float uZoom, uSplit, uSlide, uWire, uAA, uShade, uSpin, uSeed;
uniform mat3 uRot;
uniform vec3 uBg, uCut, uLite, uDark, uInk;

const float R = 1.0, r0 = 0.37, A = 0.96;
const float PI = 3.14159265;

float smax(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h*h*k*.25; }
float torus(vec3 p){ return length(vec2(length(p.xy) - R, p.z)) - r0; }

// x: distance, y: 1 on the cut face, z: which half
vec3 map(vec3 p){
  vec2 d = vec2(cos(A), sin(A)), n = vec2(-d.y, d.x);
  vec2 off = n*uSplit + d*uSlide;
  vec3 q = p - vec3(off, 0.), w = p + vec3(off, 0.);
  float ta = torus(q), pa = -dot(q.xy, n);
  float tb = torus(w), pb = dot(w.xy, n);
  float a = smax(ta, pa, .035), b = smax(tb, pb, .035);
  return a < b ? vec3(a, step(ta, pa), 1.) : vec3(b, step(tb, pb), -1.);
}
vec3 normal(vec3 p){
  vec2 e = vec2(1., -1.)*.0007;
  return normalize(e.xyy*map(p+e.xyy).x + e.yyx*map(p+e.yyx).x + e.yxy*map(p+e.yxy).x + e.xxx*map(p+e.xxx).x);
}
float march(vec3 ro, vec3 rd, float t, float tmax, int n){
  for(int i=0;i<n;i++){ float h = map(ro+rd*t).x; if(h < .0006*t) return t; t += h*.93; if(t > tmax) break; }
  return -1.;
}
float shadow(vec3 ro, vec3 rd, float k){
  float s = 1., t = .02;
  for(int i=0;i<34;i++){ float h = map(ro+rd*t).x; s = min(s, .5+.5*h*k/t); if(s < 0. || t > 5.) break; t += clamp(h, .015, .22); }
  s = clamp(s, 0., 1.); return s*s*(3.-2.*s);
}
float ao(vec3 p, vec3 n){
  float a = 0., s = 1.;
  for(int i=1;i<6;i++){ float h = .07*float(i); a += (h - map(p+n*h).x)*s; s *= .72; }
  return clamp(1. - 1.15*a, 0., 1.);
}
float box(vec2 p, vec2 c, vec2 s, float e){ vec2 q = abs(p-c)-s; float d = length(max(q,0.))+min(max(q.x,q.y),0.); return smoothstep(e, -e, d); }
// a photographic studio: one large overhead softbox, a tall strip at the left, a low card at the right
vec3 studio(vec3 d){
  vec3 c = mix(uBg*.62, vec3(.93,.95,1.), smoothstep(-.35, .75, d.y))*.62;
  if(d.y > .02) c += vec3(3.4)*box(d.xz/d.y, vec2(.1,.35), vec2(1.15,.62), .12);
  if(d.x < -.02) c += vec3(2.3,2.4,2.6)*box(d.yz/-d.x, vec2(.1,.55), vec2(1.1,.2), .07);
  if(d.x > .02) c += vec3(.75)*box(d.yz/d.x, vec2(-.25,.5), vec2(.5,.32), .2);
  return c;
}
float tri(float x){ return abs(fract(x*.5)-.5)*2.; }
float checker(vec2 uv, vec2 w){
  vec2 i = 2.*(vec2(tri(uv.x+.5*w.x), tri(uv.y+.5*w.y)) - vec2(tri(uv.x-.5*w.x), tri(uv.y-.5*w.y)))/w;
  return .5 - .125*i.x*i.y*.5*2.;
}
vec3 tone(vec3 c){ c = max(c, 0.); return c/(1.+max(c-.8, 0.)*.7); }
vec3 render(vec2 frag){
  vec2 uv = (frag - .5*uRes)/uRes.y; uv = (uv - uShift)/uZoom;
  vec3 ro0 = vec3(0,0,6.2), rd0 = normalize(vec3(uv*2.05, -6.2));
  vec3 ro = uRot*ro0, rd = uRot*rd0;
  vec3 key0 = normalize(vec3(-.45, .95, .75)), key = uRot*key0;
  float px = 2.05/(uRes.y*uZoom)/6.2;

  vec3 bg = uBg;
  // bounding sphere
  float rad = R + r0 + abs(uSplit) + abs(uSlide) + .05;
  float b = dot(ro, rd), c = dot(ro, ro) - rad*rad, disc = b*b - c;
  float t = -1.;
  if(disc > 0.){ float s = sqrt(disc); t = march(ro, rd, max(-b-s, .01), -b+s, 110); }
  if(t < 0.){
    if(uShade > 0.){
      // a wall behind the object catches its shadow
      float tw = (-2.3 - ro0.z)/rd0.z; vec3 w0 = ro0 + rd0*tw;
      if(length(w0.xy - vec2(.3,-1.)) < 4.2){
        float s = shadow(uRot*w0, key, 2.2);
        float fade = smoothstep(4.2, 1.6, length(w0.xy - vec2(.3,-1.)));
        bg *= mix(vec3(1.), mix(vec3(1.), uBg*.72+.06, .8), (1.-s)*fade*uShade);
      }
    }
    return bg;
  }
  vec3 p = ro + rd*t, n = normal(p), m = map(p);
  vec2 dd = vec2(cos(A), sin(A)), nn = vec2(-dd.y, dd.x);
  vec3 q = p - vec3((nn*uSplit + dd*uSlide)*m.z, 0.);
  float ndv = max(dot(n, -rd), 0.);
  vec2 ang = vec2(atan(q.y, q.x) - A, atan(q.z, length(q.xy)-R) + uSpin);
  vec2 tuv = ang/(2.*PI)*uTile;
  vec2 fw = px*t*uTile/(2.*PI)/vec2(length(q.xy), r0)/max(ndv,.18)*1.4;
  float ck = checker(tuv, max(fw, vec2(1e-4)));
  vec3 alb = mix(uDark, uLite, ck);
  float face = m.y;
  alb = mix(alb, uCut, face);

  vec3 n0 = n*uRot, r = reflect(rd, n), rr0 = r*uRot;   // back to view space
  float occ = ao(p, n);
  float sh = shadow(p + n*.01, key, 7.);
  float dif = max(dot(n, key), 0.)*sh;
  vec3 amb = mix(uBg*.55+.12, vec3(.98,.99,1.02), .5+.5*n0.y);
  vec3 col = alb*(amb*.62*occ + vec3(1.02,1.,.98)*dif*.78);
  // one real bounce so the halves see each other
  vec3 env = studio(rr0);
  float tr = march(p + n*.02, r, .02, 3., 40);
  if(tr > 0.){ vec3 hp = p + n*.02 + r*tr; vec3 hm = map(hp); env = mix(vec3(.55), uCut, hm.y)*.62; }
  float fr = .07 + .93*pow(1.-ndv, 5.);
  float gloss = mix(1., .22, face);
  col = mix(col, env, fr*gloss*mix(.55,1.,occ));
  col += uCut*.10*face;
  // plain English: no light, no gloss, just the construction lines
  if(uWire > 0.){
    vec2 g = abs(fract(tuv)-.5); vec2 e = smoothstep(vec2(.5)-fw*1.1, vec2(.5)-fw*.35, g);
    float line = max(e.x, e.y)*(1.-face);
    float rim = smoothstep(.34, .12, ndv);
    vec3 wire = mix(uBg, uInk, clamp(line*.85 + rim*.0, 0., 1.));
    wire = mix(wire, uCut, face);
    col = mix(tone(col), wire, uWire);
    return col;
  }
  return tone(col);
}
void main(){
  vec3 c = vec3(0.); int n = int(uAA);
  for(int y=0;y<n;y++) for(int x=0;x<n;x++) c += render(gl_FragCoord.xy + (vec2(x,y)+.5)/float(n) - .5);
  c /= float(n*n);
  float d = fract(sin(dot(gl_FragCoord.xy + uSeed, vec2(12.9898,78.233)))*43758.5453);
  o = vec4(pow(c, vec3(1./2.2)) + (d-.5)/255., 1.);
}`;

export const COLORS = { paper: '#F2F4F7', ink: '#0B0D12', signal: '#FF4D00', lite: '#FFFFFF', dark: '#BFC6D1' };

const lin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));

// yaw, pitch, roll in radians, as a column-major view-to-object matrix
function rotation(yaw, pitch, roll) {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  const mul = (a, b) => a.map((_, i) => [0, 1, 2].reduce((s, k) => s + a[Math.floor(i / 3) * 3 + k] * b[k * 3 + (i % 3)], 0));
  const Y = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], X = [1, 0, 0, 0, cp, -sp, 0, sp, cp], Z = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
  const m = mul(Z, mul(X, Y)); // object to view, row-major
  return new Float32Array(m);  // read as column-major this is its transpose: view to object
}

export function createRing(canvas, { preserve = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: preserve, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const cache = {}; const u = (n) => (cache[n] ??= gl.getUniformLocation(prog, n));
  return {
    gl,
    draw(s) {
      const v = { zoom: 0.72, x: 0, y: 0, split: 0.05, slide: 0.12, yaw: 0, pitch: 0, roll: 0, spin: 0, wire: 0, aa: 1, shade: 1, tile: [48, 16], seed: 0,
        bg: COLORS.paper, cut: COLORS.signal, lite: COLORS.lite, dark: COLORS.dark, ink: COLORS.ink, ...s };
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u('uRes'), canvas.width, canvas.height);
      gl.uniform2f(u('uShift'), v.x, v.y); gl.uniform2f(u('uTile'), v.tile[0], v.tile[1]);
      for (const [n, k] of [['uZoom', 'zoom'], ['uSplit', 'split'], ['uSlide', 'slide'], ['uWire', 'wire'], ['uAA', 'aa'], ['uShade', 'shade'], ['uSpin', 'spin'], ['uSeed', 'seed']]) gl.uniform1f(u(n), v[k]);
      gl.uniformMatrix3fv(u('uRot'), false, rotation(v.yaw, v.pitch, v.roll));
      for (const [n, k] of [['uBg', 'bg'], ['uCut', 'cut'], ['uLite', 'lite'], ['uDark', 'dark'], ['uInk', 'ink']]) gl.uniform3fv(u(n), lin(v[k]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
