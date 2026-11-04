export interface Landmark { x: number; y: number; z?: number }

let _pGesture = 'NONE',
  _pFrames = 0,
  _sGesture = 'NONE',
  _lost = 0;
const _sweepHist = [];

/* ═══════════════════════════════════════════════════════════════
   GESTURE DETECTION
   ═══════════════════════════════════════════════════════════════ */
function d3(a, b) {
  const dx = a.x - b.x,
    dy = a.y - b.y,
    dz = (a.z || 0) - (b.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
function ang3(a, b, c) {
  const ab = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)],
    cb = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)];
  const dot = ab[0] * cb[0] + ab[1] * cb[1] + ab[2] * cb[2];
  return (
    (Math.acos(
      Math.min(
        1,
        Math.max(
          -1,
          dot / Math.max(Math.hypot(...ab) * Math.hypot(...cb), 1e-6),
        ),
      ),
    ) *
      180) /
    Math.PI
  );
}
export function palmSz(lm) {
  return d3(lm[0], lm[9]);
}
export function palmCtr(lm) {
  const p = [lm[0], lm[5], lm[9], lm[13], lm[17]];
  return {
    x: p.reduce((s, v) => s + v.x, 0) / 5,
    y: p.reduce((s, v) => s + v.y, 0) / 5,
  };
}
function fingerExt(lm, mcp, pip, dip, tip) {
  const pA = ang3(lm[mcp], lm[pip], lm[dip]),
    dA = ang3(lm[pip], lm[dip], lm[tip]);
  return (
    pA > 150 &&
    dA > 145 &&
    (d3(lm[tip], lm[0]) > d3(lm[pip], lm[0]) * 1.01 ||
      d3(lm[tip], lm[mcp]) > d3(lm[dip], lm[mcp]) * 1.05)
  );
}
function fingerFold(lm, mcp, pip, dip, tip) {
  const pc = palmCtr(lm),
    psz = palmSz(lm);
  const pA = ang3(lm[mcp], lm[pip], lm[dip]),
    dA = ang3(lm[pip], lm[dip], lm[tip]);
  return (
    (pA < 145 && dA < 150 && d3(lm[tip], lm[0]) < d3(lm[pip], lm[0]) * 1.02) ||
    d3(lm[tip], pc) < psz * 0.8
  );
}
function idxPoint(lm) {
  const mcp = lm[5],
    pip = lm[6],
    dip = lm[7],
    tip = lm[8],
    psz = Math.max(palmSz(lm), 1e-6);
  return (
    ang3(mcp, pip, dip) > 140 &&
    ang3(pip, dip, tip) > 135 &&
    Math.hypot(tip.x - mcp.x, tip.y - mcp.y) > psz * 0.35 &&
    Math.hypot(tip.x - lm[0].x, tip.y - lm[0].y) >
    Math.hypot(pip.x - lm[0].x, pip.y - lm[0].y) * 1.05
  );
}
export function detectGesture(lm) {
  if (
    fingerExt(lm, 1, 2, 3, 4) &&
    fingerExt(lm, 5, 6, 7, 8) &&
    fingerExt(lm, 9, 10, 11, 12) &&
    fingerExt(lm, 13, 14, 15, 16) &&
    fingerExt(lm, 17, 18, 19, 20)
  )
    return 'OPEN_HAND';
  if (
    idxPoint(lm) &&
    (fingerFold(lm, 9, 10, 11, 12) ||
      fingerFold(lm, 13, 14, 15, 16) ||
      fingerFold(lm, 17, 18, 19, 20))
  )
    return 'POINTING';
  return 'NONE';
}
export function detectSweep(pc) {
  _sweepHist.push({ x: pc.x, y: pc.y, t: Date.now() });
  if (_sweepHist.length > 8) _sweepHist.shift();
  if (_sweepHist.length < 4) return false;
  const o = _sweepHist[0],
    c = _sweepHist[_sweepHist.length - 1],
    dt = (c.t - o.t) / 1000;
  return dt > 0.01 && Math.hypot(c.x - o.x, c.y - o.y) / dt > 0.28;
}
export function smoothGesture(raw) {
  if (raw === 'NONE' && _sGesture !== 'NONE' && _lost < 5) {
    _lost++;
    return _sGesture;
  }
  if (raw !== 'NONE') _lost = 0;
  if (raw === _pGesture) _pFrames++;
  else {
    _pGesture = raw;
    _pFrames = 1;
  }
  if (_pFrames >= 3) _sGesture = raw;
  return _sGesture;
}


export function resetGestureTracking() {
  _pGesture = 'NONE';
  _pFrames = 0;
  _sGesture = 'NONE';
  _lost = 0;
  _sweepHist.length = 0;
}
