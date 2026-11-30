// shots59.js: reel 59's shot system, copied from reel 58's shots58.js unchanged. 58's notes (HQ's brief, 29 Nov: "a new shot or a big move every 1-2 s, each adding information;
// transitions motivated: a push through a prop, a whip, a match cut; the key word lands on a still frame").
// A film is a list of shots in time order. Each shot runs from its start to the next shot's start and has two camera
// keys, A (where it starts) and B (where it settles), an easing, and a settle time: the move eases from A to B and is
// still from `settle` on, so a key word can land on a held frame. Between two shots the cut is hard unless the next
// shot asks for a WHIP (both shots swing fast toward each other for a few frames under a directional blur) or a PUSH
// (the outgoing shot's last frames drive forward into a prop that fills the frame, and the next shot starts inside it).
// Pure: camAt(t) depends only on t and the shot list, so any frame renders alone (the seek(t) contract).
//
// A key: { pos: [x,y,z], tgt: [x,y,z], fov, focus (m; 0 = no depth of field), ap (aperture), roll (radians) }
// A shot: { t0, settle?, A, B?, ease?: 'inout' | 'out' | 'in' | 'linear', enter?: 'cut' | 'whip' | 'push', whipDir?: 1|-1,
//           name, light?, state? }

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const EASE = {
  linear: (u) => u,
  inout: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  out: (u) => 1 - Math.pow(1 - u, 3),
  in: (u) => u * u * u,
};
export const WHIP = 0.18, PUSH = 0.35;                 // seconds each side of a whipped cut; seconds of the push-in before a pushed cut

export function makeShots(THREE, list, dur) {
  const shots = list.map((s, i) => ({ ...s, i, t1: i + 1 < list.length ? list[i + 1].t0 : dur }));
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const keyAt = (s, t) => {
    const A = s.A, B = s.B || s.A, end = Math.min(s.settle ?? s.t1, s.t1);
    const u = (EASE[s.ease || 'inout'])(clamp((t - s.t0) / Math.max(1e-3, end - s.t0)));
    return {
      pos: V(A.pos).lerp(V(B.pos), u), tgt: V(A.tgt).lerp(V(B.tgt), u), fov: lerp(A.fov, B.fov ?? A.fov, u),
      focus: lerp(A.focus ?? 0, B.focus ?? A.focus ?? 0, u), ap: lerp(A.ap ?? 0, B.ap ?? A.ap ?? 0, u), roll: lerp(A.roll ?? 0, B.roll ?? A.roll ?? 0, u),
    };
  };
  const at = (t) => { let i = 0; while (i < shots.length - 1 && t >= shots[i + 1].t0) i++; return shots[i]; };
  // the camera at t, with the transitions folded in; whip = blur length in pixels for the stage's last pass
  function camAt(t) {
    const s = at(t), k = keyAt(s, t), nx = shots[s.i + 1];
    let whip = 0, yaw = 0;
    if (nx && nx.enter === 'whip' && t > nx.t0 - WHIP) {                 // swinging out toward the next shot
      const u = (t - (nx.t0 - WHIP)) / WHIP; yaw = (nx.whipDir || 1) * 0.55 * u * u; whip = 260 * u;
    }
    if (s.enter === 'whip' && t < s.t0 + WHIP) {                         // arriving from the swing, settling into the shot
      const u = 1 - (t - s.t0) / WHIP; yaw = -(s.whipDir || 1) * 0.55 * u * u; whip = Math.max(whip, 260 * u);
    }
    if (nx && nx.enter === 'push' && t > nx.t0 - PUSH) {                 // driving into the prop: the last frames rush forward
      const u = EASE.in((t - (nx.t0 - PUSH)) / PUSH), d = k.tgt.clone().sub(k.pos);
      k.pos.addScaledVector(d, 0.85 * u);
    }
    if (yaw) {                                                           // turn the aim about the camera (a pan), keeping its height
      const d = k.tgt.clone().sub(k.pos), c = Math.cos(yaw), sn = Math.sin(yaw);
      k.tgt.set(k.pos.x + d.x * c - d.z * sn, k.tgt.y, k.pos.z + d.x * sn + d.z * c);
    }
    return { ...k, whip, whipDir: yaw >= 0 ? 1 : -1, shot: s };
  }
  // the cut list for the renderer's motion blur (so it never samples across a cut)
  const cuts = shots.slice(1).map((s) => s.t0);
  return { shots, at, camAt, cuts };
}
