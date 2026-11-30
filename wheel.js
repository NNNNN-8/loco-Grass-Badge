function normalAngle(degrees) {
  return ((degrees % 360) + 360) % 360;
}

function spinAngle(previous, count, index, variation) {
  const sector = 360 / count;
  const target = (index + 0.5 + variation) * sector;
  return previous + 360 * 5 + normalAngle(-target - previous);
}

function pointerIndex(rotation, count) {
  return Math.floor(normalAngle(-rotation) / (360 / count));
}

const wedgeColors = ["#c5e2fa", "#ffe7a9", "#daeafa", "#fff1c7", "#b8d8f5", "#ffe9b9"];

function drawWheel(canvas, labels, mark = -1) {
  const size = canvas.parentElement.getBoundingClientRect().width;
  if (!size) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * scale);
  canvas.height = canvas.width;
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / size, canvas.width / size);
  ctx.translate(size / 2, size / 2);

  const r = size / 2;
  const face = r - Math.max(5, r * 0.042);
  const sector = Math.PI * 2 / labels.length;
  const start = -Math.PI / 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  labels.forEach((label, i) => {
    const a = start + sector * i;
    const middle = a + sector / 2;
    const color = i === labels.length - 1 && i % wedgeColors.length === 0
      ? "#fff1c7"
      : wedgeColors[i % wedgeColors.length];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, face, a, a + sector);
    ctx.closePath();
    ctx.fillStyle = i === mark ? "#96c7f4" : color;
    ctx.fill();
    ctx.strokeStyle = "#fffdf7";
    ctx.lineWidth = Math.max(1, r * 0.006);
    ctx.stroke();

    ctx.save();
    const textRadius = face * 0.67;
    ctx.translate(Math.cos(middle) * textRadius, Math.sin(middle) * textRadius);
    ctx.rotate(middle + (Math.cos(middle) < 0 ? Math.PI : 0));
    ctx.font = `700 ${Math.min(22, Math.max(10, face * (labels.length >= 20 ? 0.082 : 0.10)))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#263c59";
    ctx.fillText(label, 0, 0, face * 0.54);
    ctx.restore();
  });
}
