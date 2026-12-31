// sheets.js: a drawing hung in the room. A shot's people are drawn in picture pixels for the camera as it stood at one moment (ref); the
// sheet hangs at their distance, so when the camera moves, shakes or turns they move the way they should. The room, its light and
// the last pass's black edge don't know the difference.
import * as THREE from 'three';
import { newId } from './actors.js';
export const MX = 260, MY = 620, FW = 1080 + 2 * MX, FH = 1920 + 2 * MY;
const VS = 'out vec2 u; out float d; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); d = -q.z; gl_Position = projectionMatrix * q; }';
const FS = 'precision highp float; in vec2 u; in float d; layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oG; uniform sampler2D uT; uniform float uId, uLn; void main(){ vec4 t = texture(uT, u); if (t.a < .5) discard; oC = vec4(t.rgb, 1.); oG = vec4(uId, d, uLn, 1.); }';
export class Sheet {
  constructor(scene, k) {
    this.k = k; this.c = document.createElement('canvas'); this.c.width = Math.round(FW * k); this.c.height = Math.round(FH * k); this.g = this.c.getContext('2d', { willReadFrequently: true });
    const t = this.t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.premultiplyAlpha = false;
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, uniforms: { uT: { value: t }, uId: { value: newId() }, uLn: { value: 1 } } }));
    this.m.userData.noShadow = true; this.m.userData.sheet = true; this.m.matrixAutoUpdate = false; this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
  }
  // cam: { M: where it stood, fov }; z: how far in front of it
  hang(cam, z, line = 1) { const h = Math.tan(cam.fov * Math.PI / 360) * z / 960; this.m.matrix.copy(cam.M).multiply(new THREE.Matrix4().makeTranslation(0, 0, -z)).multiply(new THREE.Matrix4().makeScale(FW * h, FH * h, 1)); this.m.matrixWorldNeedsUpdate = true; this.m.material.uniforms.uLn.value = line; this.m.visible = true; }
  draw(fn) { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(this.k, 0, 0, this.k, MX * this.k, MY * this.k); g.lineJoin = g.lineCap = 'round'; g.save(); fn(g); g.restore(); this.t.needsUpdate = true; }
}
