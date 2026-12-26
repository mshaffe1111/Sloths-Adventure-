/** oneFly: ONE FIREFLY, large enough to be somebody (8-5; ENG-W5F): a small dark body, two quick wings, a lit tail and its glow. `lit` 0..1: how much of its light is on */
export function drawOneFly(g: CanvasRenderingContext2D, x: number, y: number, lit: number, t: number, vx = 0): void {
  const was = g.globalAlpha, s = vx < -20 ? -1 : 1, beat = Math.sin(t * 46), pulse = 0.86 + 0.14 * Math.sin(t * 5.3);
  if (lit > 0.01) { const R = 74, h = g.createRadialGradient(x - 6 * s, y + 5, 2, x - 6 * s, y + 5, R); h.addColorStop(0, `rgba(255,246,176,${0.85 * lit * pulse})`); h.addColorStop(0.22, `rgba(250,228,120,${0.36 * lit * pulse})`); h.addColorStop(1, 'rgba(240,214,110,0)'); g.fillStyle = h; g.fillRect(x - 6 * s - R, y + 5 - R, 2 * R, 2 * R); }
  g.save(); g.translate(x, y); g.scale(s, 1); g.rotate(-0.25); g.globalAlpha = was * Math.min(1, 0.25 + lit);
  g.fillStyle = 'rgba(214,232,255,.72)'; g.strokeStyle = '#1a2036'; g.lineWidth = 1.4; for (const k of [-0.5, 0.35]) { g.save(); g.translate(1, -5); g.rotate(k + 0.5 * beat); g.beginPath(); g.ellipse(-1, -9, 5, 10.5, -0.25, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = lit > 0.25 ? '#fff3a6' : '#7c7446'; g.beginPath(); g.ellipse(-8, 2.5, 8, 6.4, 0.2, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#54402f'; g.beginPath(); g.ellipse(2.5, -0.5, 7, 5.6, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#6b4f37'; g.beginPath(); g.arc(9.5, -1.5, 5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(11, -2.6, 2.2, 0, 7); g.fill(); g.fillStyle = '#12182b'; g.beginPath(); g.arc(11.7, -2.6, 1.1, 0, 7); g.fill();
  g.beginPath(); g.moveTo(11, -6); g.quadraticCurveTo(14, -11, 17, -10.5); g.stroke();
  g.restore(); g.globalAlpha = was;
}
