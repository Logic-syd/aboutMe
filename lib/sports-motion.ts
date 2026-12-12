export const sportsSamplePeople = [
  { name: "Student 01", color: "#c2d7ba", score: 94 },
  { name: "Student 02", color: "#dcc0cd", score: 91 },
  { name: "Student 03", color: "#e9c5a4", score: 96 },
];

type Point = [number, number];
export function paintSportsMotion(canvas: HTMLCanvasElement, time: number, participants: number, overlay: boolean, reduced: boolean, showCaption = true, t: (text: string) => string = text => text) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 1120, 570);
  const background = ctx.createRadialGradient(560, 210, 20, 560, 300, 670);
  background.addColorStop(0, "#3f544b"); background.addColorStop(1, "#243930");
  ctx.fillStyle = background; ctx.fillRect(0, 0, 1120, 570);
  ctx.strokeStyle = "#c4d7c019"; ctx.lineWidth = 1;
  for (let y = 370; y <= 570; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1120, y); ctx.stroke(); }
  for (let x = -500; x < 1800; x += 160) { ctx.beginPath(); ctx.moveTo(560 + (x - 560) * .4, 370); ctx.lineTo(x, 570); ctx.stroke(); }
  if (showCaption) { ctx.fillStyle = "#d6e0cf48"; ctx.font = "12px monospace"; ctx.fillText(t("MOVEMENT STUDIO / JUMPING JACKS"), 38, 38);
  ctx.textAlign = "right"; ctx.fillText(t("SYNTHETIC MOTION"), 1082, 38); ctx.textAlign = "left"; }
  for (let i = 0; i < participants; i++) {
    const x = participants === 1 ? 560 : 260 + i * 300;
    const p = reduced ? (showCaption ? .3 : .75) : (1 - Math.cos(Math.max(0, time - i * .22) * Math.PI * 2 / 1.8)) / 2;
    const lift = p * 12;
    const head: Point = [x, 160 - lift];
    const shoulders: Point[] = [[x - 34, 222 - lift], [x + 34, 222 - lift]];
    const hips: Point[] = [[x - 23, 337 - lift], [x + 23, 337 - lift]];
    const elbows: Point[] = [[x - 66 - p * 42, 280 - p * 116 - lift], [x + 66 + p * 42, 280 - p * 116 - lift]];
    const hands: Point[] = [[x - 83 + p * 18, 320 - p * 213 - lift], [x + 83 - p * 18, 320 - p * 213 - lift]];
    const knees: Point[] = [[x - 27 - p * 25, 408 - lift / 2], [x + 27 + p * 25, 408 - lift / 2]];
    const feet: Point[] = [[x - 29 - p * 46, 478], [x + 29 + p * 46, 478]];
    ctx.fillStyle = "#14271f55"; ctx.beginPath(); ctx.ellipse(x, 486, 96 + p * 15, 17, 0, 0, Math.PI * 2); ctx.fill();
    if (overlay) {
      ctx.strokeStyle = sportsSamplePeople[i].color + "88"; ctx.lineWidth = 1; ctx.setLineDash([6, 7]); ctx.strokeRect(x - 126, 91, 252, 417); ctx.setLineDash([]);
      ctx.fillStyle = sportsSamplePeople[i].color; ctx.font = `${showCaption ? 13 : 20}px monospace`; ctx.fillText(`ID 0${i + 1} · ${t("TRACKED")}`, x - 124, 78);
      if (showCaption) { ctx.fillStyle = "#253a31"; ctx.fillRect(x - 80, 101, 160, 23); }
    }
    const line = (points: Point[], color: string, width: number) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); points.forEach(([a, b], index) => index ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
    };
    for (let side = 0; side < 2; side++) {
      line([hips[side], knees[side], feet[side]], "#91a89b", 24);
      line([shoulders[side], elbows[side], hands[side]], sportsSamplePeople[i].color, 22);
      line([feet[side], [feet[side][0] + (side ? 13 : -13), 478]], "#f2ead8", 13);
    }
    line([[x, 211 - lift], [x, 321 - lift]], sportsSamplePeople[i].color, 72);
    ctx.fillStyle = "#b5c5ae"; ctx.beginPath(); ctx.arc(...head, 29, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#21372e"; ctx.beginPath(); ctx.arc(x, 153 - lift, 29, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#30483b"; ctx.font = "bold 26px monospace"; ctx.textAlign = "center"; ctx.fillText(`0${i + 1}`, x, 280 - lift); ctx.textAlign = "left";
    if (overlay) {
      const skeleton = "#fff8e199";
      line([shoulders[0], shoulders[1]], skeleton, 2);
      line([[x, 200 - lift], [x, 330 - lift]], skeleton, 2);
      for (let side = 0; side < 2; side++) {
        line([hands[side], elbows[side], shoulders[side], hips[side], knees[side], feet[side]], skeleton, 2);
      }
      for (const [a, b] of [...shoulders, ...elbows, ...hands, ...hips, ...knees, ...feet]) {
        ctx.beginPath(); ctx.arc(a, b, 4, 0, Math.PI * 2); ctx.fillStyle = "#fff5d8"; ctx.fill();
      }
      ctx.strokeStyle = "#f4e2ba"; ctx.lineWidth = 1; ctx.strokeRect(x - 22, 140 - lift, 44, 42);
    }
    ctx.font = `${showCaption ? 13 : 24}px monospace`; ctx.textAlign = "center"; ctx.fillStyle = sportsSamplePeople[i].color; ctx.fillText(showCaption ? t(sportsSamplePeople[i].name).toUpperCase() : `0${i + 1} / ${sportsSamplePeople[i].score} PTS`, x, 540); ctx.textAlign = "left";
  }
}

