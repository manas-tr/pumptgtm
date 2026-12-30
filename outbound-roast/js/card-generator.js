/*
 * Renders the result as a 1200x630 PNG, sized for an X card, in the same
 * dark palette as the page itself.
 */
(function () {
  const COLORS = {
    bg: "#080a0f",
    border: "#1f2630",
    textMuted: "#8b93a3",
    text: "#e9edf3",
    good: "#34d399",
    bad: "#f87171",
  };

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(" ");
    let line = "";
    let currentY = y;
    let lines = 0;

    for (let i = 0; i < words.length; i += 1) {
      const testLine = line + words[i] + " ";
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line.trim(), x, currentY);
        line = words[i] + " ";
        currentY += lineHeight;
        lines += 1;
        if (lines >= maxLines) return;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, currentY);
  }

  function drawCard(result) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = "600 28px -apple-system, Segoe UI, Inter, sans-serif";
    ctx.fillText("pumpgtm / roast", 64, 76);

    const accent = result.score >= 60 ? COLORS.good : COLORS.bad;
    ctx.fillStyle = accent;
    ctx.font = "700 180px -apple-system, Segoe UI, Inter, sans-serif";
    ctx.fillText(String(result.score), 64, 300);

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = "400 40px -apple-system, Segoe UI, Inter, sans-serif";
    const scoreWidth = ctx.measureText(String(result.score)).width;
    ctx.font = "700 180px -apple-system, Segoe UI, Inter, sans-serif";
    const bigScoreWidth = ctx.measureText(String(result.score)).width;
    ctx.font = "400 40px -apple-system, Segoe UI, Inter, sans-serif";
    ctx.fillText("/100", 64 + bigScoreWidth + 12, 300);

    ctx.fillStyle = COLORS.text;
    ctx.font = "600 44px -apple-system, Segoe UI, Inter, sans-serif";
    ctx.fillText(result.verdict, 64, 368);

    const topBad = result.flags.find(function (f) { return f.type === "bad"; });
    const topFlag = topBad || result.flags[0];
    if (topFlag) {
      ctx.fillStyle = COLORS.textMuted;
      ctx.font = "400 26px -apple-system, Segoe UI, Inter, sans-serif";
      wrapText(ctx, topFlag.title + ": " + topFlag.detail, 64, 440, 1072, 36, 3);
    }

    return canvas;
  }

  function download(result) {
    const canvas = drawCard(result);
    const link = document.createElement("a");
    link.download = "outbound-roast.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  window.PumpGTMRoastCard = { drawCard: drawCard, download: download };
})();
