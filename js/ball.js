/* Hero golf ball: a raw WebGL fragment shader. Real dimple normals, no libraries. */
(function () {
  window.MGO = window.MGO || {};

  var VERT = 'attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'varying vec2 uv;',
    'uniform mat3 uRot;',
    'uniform float uPx;',
    'uniform vec3 uTint;',
    'vec3 hash3(vec3 p){',
    '  p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));',
    '  return fract(sin(p)*43758.5453);',
    '}',
    'void main(){',
    '  const float R=0.9;',
    '  float r=length(uv);',
    '  if(r>R+uPx*2.){discard;}',
    '  float edge=1.-smoothstep(R-uPx,R+uPx,r);',
    '  vec2 q=uv/R;',
    '  float z=sqrt(max(0.,1.-dot(q,q)));',
    '  vec3 n=vec3(q,z);',
    '  vec3 o=n*uRot;',                            // world -> object (transpose multiply)
    '  vec3 P=o*8.4;',
    '  vec3 base=floor(P);',
    '  float best=0.;vec3 bestV=vec3(0.);',
    '  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){',
    '    vec3 c=base+vec3(float(i),float(j),float(k));',
    '    vec3 f=c+.5+(hash3(c)-.5)*.55;',
    '    vec3 v=P-f;',
    '    float t=1.-dot(v,v)/(0.66*0.66);',
    '    if(t>best){best=t;bestV=v;}',
    '  }',
    '  float h=0.;vec3 g=vec3(0.);',
    '  if(best>0.){h=best*best*(3.-2.*best);g=bestV*(6.*best*(1.-best))*(2./(0.66*0.66));}',
    '  vec3 gt=g-o*dot(g,o);',                     // tangent gradient in object space
    '  vec3 on=normalize(o-gt*0.05);',
    '  vec3 nw=normalize(uRot*on);',               // back to world
    '  vec3 L=normalize(vec3(-.45,.62,.64));',
    '  float d=dot(nw,L);',
    '  float diff=clamp(d*.55+.5,0.,1.);',
    '  vec3 V=vec3(0.,0.,1.);',
    '  vec3 Hh=normalize(L+V);',
    '  float spec=pow(max(dot(nw,Hh),0.),48.)*.55;',
    '  float fres=pow(1.-z,2.4);',
    '  float ao=1.-h*.13;',
    '  vec3 shadow=vec3(.70,.77,.76);',
    '  vec3 lit=vec3(1.,.995,.97);',
    '  vec3 col=mix(shadow,lit,diff)*ao;',
    '  col=mix(col,uTint,fres*.28);',
    '  col+=spec;',
    '  col*=1.-.12*smoothstep(.55,1.,r/R);',
    '  gl_FragColor=vec4(col*edge,edge);',
    '}'
  ].join('\n');

  function mul(a, b) { // 3x3 column-major
    var o = new Array(9);
    for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) {
      o[c * 3 + r] = a[0 * 3 + r] * b[c * 3 + 0] + a[1 * 3 + r] * b[c * 3 + 1] + a[2 * 3 + r] * b[c * 3 + 2];
    }
    return o;
  }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; }

  window.MGO.initBall = function (canvas, opts) {
    var reduce = opts.reduce;
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }) ||
             canvas.getContext('experimental-webgl');
    if (!gl) { canvas.classList.add('no-gl'); return; }

    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { canvas.classList.add('no-gl'); return; }
    var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.classList.add('no-gl'); return; }
    gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRot = gl.getUniformLocation(prog, 'uRot'), uPx = gl.getUniformLocation(prog, 'uPx'), uTint = gl.getUniformLocation(prog, 'uTint');
    gl.uniform3f(uTint, 0.39, 0.68, 0.55);
    gl.clearColor(0, 0, 0, 0);

    var yaw = 0.6, pitch = -0.18, vy = 0, vp = 0, ty = 0.6, tp = -0.18, spin = 0;
    var raf = 0, visible = true, last = 0;
    var host = canvas.closest('.hero') || document.body;

    function resize() {
      var r = canvas.getBoundingClientRect();
      var s = Math.max(120, Math.min(720, Math.round(r.width * Math.min(window.devicePixelRatio || 1, 2))));
      if (canvas.width !== s) { canvas.width = s; canvas.height = s; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uPx, 1.6 / canvas.width * 1.0);
    }

    function render() {
      gl.clear(gl.COLOR_BUFFER_BIT);
      var m = mul(rotX(pitch), rotY(yaw + spin));
      gl.uniformMatrix3fv(uRot, false, new Float32Array(m));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function frame(t) {
      raf = 0; if (!visible || document.hidden) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      spin += dt * 0.22;
      vy += (ty - yaw) * 0.09; vp += (tp - pitch) * 0.09; vy *= 0.8; vp *= 0.8;
      yaw += vy; pitch += vp;
      render(); raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    function aim(e) {
      var r = canvas.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var nx = Math.max(-1.4, Math.min(1.4, (e.clientX - cx) / (window.innerWidth * 0.5)));
      var ny = Math.max(-1.4, Math.min(1.4, (e.clientY - cy) / (window.innerHeight * 0.5)));
      ty = 0.6 + nx * 1.1; tp = -0.18 + ny * 0.7;
    }
    if (!reduce) {
      window.addEventListener('pointermove', aim, { passive: true });
      window.addEventListener('pointerdown', aim, { passive: true });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    }
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(canvas);
    new ResizeObserver(function () { resize(); if (reduce || !raf) render(); }).observe(canvas);
    resize(); render(); start();
  };
})();
