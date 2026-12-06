// Lightweight Canvas quote-card generator (zero shadowBlur for crisp 60fps performance)

export async function shareOrDownloadQuoteCard(params: {
  text: string;
  civTitle: string;
  chapterTitle: string;
  dateRange: string;
}): Promise<'shared' | 'downloaded'> {
  const { text, civTitle, chapterTitle, dateRange } = params;
  const width = 1080;
  const height = 1350;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Rich heritage background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#065F46');
  bg.addColorStop(0.55, '#0F3D5E');
  bg.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric corner accents
  ctx.strokeStyle = 'rgba(200, 157, 60, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, width - 84, height - 84);
  ctx.strokeStyle = 'rgba(245, 208, 118, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, width - 116, height - 116);

  // Inner parchment card
  const cardX = 86;
  const cardY = 170;
  const cardW = width - 172;
  const cardH = height - 350;
  ctx.fillStyle = '#FAF6EE';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.strokeStyle = '#C89D3C';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top Header Title
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5D076';
  ctx.font = 'bold 34px Cairo, Tajawal, sans-serif';
  ctx.fillText('أطلس الحضارات الكبرى', width / 2, 118);

  // Civilization pill
  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 32px Cairo, Tajawal, sans-serif';
  ctx.fillText(civTitle, width / 2, cardY + 86);

  ctx.fillStyle = '#B45309';
  ctx.font = '600 24px Cairo, Tajawal, sans-serif';
  ctx.fillText(`${chapterTitle} • ${dateRange}`, width / 2, cardY + 132);

  // Decorative gold divider
  ctx.strokeStyle = '#C89D3C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, cardY + 162);
  ctx.lineTo(width / 2 + 140, cardY + 162);
  ctx.stroke();

  // Wrap paragraph text nicely in Amiri
  ctx.fillStyle = '#0F172A';
  ctx.font = '400 38px Amiri, Georgia, serif';
  ctx.textAlign = 'right';

  const maxLineWidth = cardW - 120;
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxLineWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  const visibleLines = lines.slice(0, 11);
  if (lines.length > 11) {
    visibleLines[10] = visibleLines[10] + '…';
  }

  const lineHeight = 64;
  const startY = cardY + 245;
  visibleLines.forEach((line, i) => {
    ctx.fillText(line, cardX + cardW - 60, startY + i * lineHeight);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5D076';
  ctx.font = '600 24px Cairo, Tajawal, sans-serif';
  ctx.fillText('Atlas of Ancient Civilizations — موسوعة تاريخية مقروءة ومسموعة', width / 2, height - 92);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not encode PNG');

  const file = new File([blob], 'atlas-civilizations-card.png', { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({
      title: `أطلس الحضارات الكبرى — ${civTitle}`,
      text: `${text.slice(0, 140)}…`,
      files: [file],
    });
    return 'shared';
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atlas-${Date.now()}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
