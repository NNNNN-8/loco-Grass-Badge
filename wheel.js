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

const wedgeColors = [
  ["#406847", "#31533b"], ["#9e8044", "#785930"],
  ["#426c58", "#30523f"], ["#526c3e", "#3d5732"],
  ["#367263", "#285146"], ["#937a47", "#675439"],
];

function drawWheel(canvas, labels, mark = -1) {
  const size = canvas.getBoundingClientRect().width;
  if (!size) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * scale);
  canvas.height = canvas.width;
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / size, canvas.width / size);
  ctx.translate(size / 2, size / 2);

  const r = size / 2;
  const face = r * 0.91;
  const sector = Math.PI * 2 / labels.length;
  const start = -Math.PI / 2;
  const rim = ctx.createLinearGradient(-r, -r, r, r);
  rim.addColorStop(0, "#b88745");
  rim.addColorStop(0.32, "#f3d68e");
  rim.addColorStop(0.68, "#9e733a");
  rim.addColorStop(1, "#dfbf74");
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
  ctx.fillStyle = rim;
  ctx.fill();

  labels.forEach((label, i) => {
    const a = start + sector * i;
    const middle = a + sector / 2;
    const [inner, outer] = i === mark ? ["#ad8541", "#a0793d"] : wedgeColors[i % wedgeColors.length];
    const field = ctx.createRadialGradient(0, 0, face * 0.16, 0, 0, face);
    field.addColorStop(0, inner);
    field.addColorStop(1, outer);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, face, a, a + sector);
    ctx.closePath();
    ctx.fillStyle = field;
    ctx.fill();
    ctx.strokeStyle = "#e5ce8b85";
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.save();
    const textRadius = face * 0.67;
    ctx.translate(Math.cos(middle) * textRadius, Math.sin(middle) * textRadius);
    ctx.rotate(middle + (Math.cos(middle) < 0 ? Math.PI : 0));
    ctx.font = `700 ${Math.min(22, Math.max(10, face * (labels.length >= 20 ? 0.082 : 0.10)))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff4d7";
    ctx.fillText(label, 0, 0, face * 0.51);
    ctx.restore();
  });

  ctx.strokeStyle = "#4e452e";
  ctx.lineWidth = Math.max(1, r * 0.014);
  ctx.beginPath();
  ctx.arc(0, 0, face, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 72; i++) {
    const angle = start + i * Math.PI / 36;
    const length = i % 4 === 0 ? 0.035 : 0.022;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * r * (0.973 - length), Math.sin(angle) * r * (0.973 - length));
    ctx.lineTo(Math.cos(angle) * r * 0.973, Math.sin(angle) * r * 0.973);
    ctx.strokeStyle = i % 4 === 0 ? "#674b2a" : "#8d683f";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}
