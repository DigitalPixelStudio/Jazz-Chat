const { writeFileSync } = require('fs');
const { createCanvas, registerFont } = require('canvas');

function generateIcon(size, path) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  const r = size * 0.17;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = '#1a1a2e';
  ctx.fill();

  ctx.fillStyle = '#e94560';
  ctx.font = `${size * 0.42}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎷', size / 2, size * 0.48);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${size * 0.16}px sans-serif`;
  ctx.fillText('Jazz', size / 2, size * 0.78);

  const buf = canvas.toBuffer('image/png');
  writeFileSync(path, buf);
  console.log(`Created ${path}`);
}

generateIcon(192, 'public/icons/icon-192.png');
generateIcon(512, 'public/icons/icon-512.png');
