// SuiSweep — HTML5 Canvas Viral Receipt Card generator (client-side only).
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.SuiSweepReceipt = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fmtUsd(n) {
    return "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function buildReceiptText(summary, lang) {
    const n = summary.tokenCount;
    const saved = summary.savedTxs;
    const target = summary.targetSymbol;
    const netOut = Number(summary.totalNetOutAmount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    const gasSaved = Number(summary.savedGasSui || 0).toFixed(4);
    const feePct = (summary.overlayFeeBps / 100).toFixed(2);
    if (lang === "ja") {
      return [
        "SuiSweep PTB利確レシート",
        "Sui報酬トークン " + n + "銘柄 → " + target + " を1回のPTB署名で一括変換（" + saved + "回分のTx削減）",
        "受取見積: " + netOut + " " + target + " (" + fmtUsd(summary.totalNetOutUsd) + ") | ガス節約: ~" + gasSaved + " SUI",
        "Cetus Aggregator V3 | 非カストディアル（秘密鍵入力ゼロ） | 透明手数料 " + feePct + "%",
      ].join("\n");
    }
    return [
      "SuiSweep PTB Receipt",
      "Swept " + n + " Sui yield tokens → " + target + " in 1 PTB (Saved " + saved + " extra txs)",
      "Est. Net Out: " + netOut + " " + target + " (" + fmtUsd(summary.totalNetOutUsd) + ") | Gas Saved: ~" + gasSaved + " SUI",
      "Cetus Aggregator V3 | Zero-Custody (1-Sig PTB) | Transparent Fee " + feePct + "%",
    ].join("\n");
  }

  function buildXShareUrl(summary, lang) {
    const text = buildReceiptText(summary, lang);
    return "https://x.com/intent/tweet?text=" + encodeURIComponent(text);
  }

  function drawReceiptCanvas(canvas, summary, lang) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // Background
    ctx.fillStyle = "#0b0d10";
    ctx.fillRect(0, 0, W, H);

    // Subtle terminal grid border
    ctx.strokeStyle = "#262c36";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // Accent bar
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(20, 20, W - 40, 6);

    // Header
    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("SUISWEEP // PTB BATCH RECEIPT", 48, 72);

    ctx.fillStyle = "#8b949e";
    ctx.font = "500 15px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("CETUS AGGREGATOR V3  |  ZERO-CUSTODY  |  MIT OSS", 48, 100);

    // Headline
    const n = summary.tokenCount;
    const saved = summary.savedTxs;
    const target = summary.targetSymbol;
    const headline = lang === "ja"
      ? "Sui報酬 " + n + "銘柄 → " + target + " を1 PTBで一括利確"
      : "Swept " + n + " Sui yield tokens → " + target + " in 1 PTB";
    const subline = lang === "ja"
      ? "（" + saved + "回分の追加トランザクションを削減）"
      : "(Saved " + saved + " extra txs)";

    ctx.fillStyle = "#f0f4f8";
    ctx.font = "700 32px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(headline, 48, 162);

    ctx.fillStyle = "#4ade80";
    ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(subline, 48, 198);

    // Metric boxes
    const boxes = [
      {
        label: lang === "ja" ? "受取見積 (NET OUT)" : "EST. NET OUTPUT",
        val: Number(summary.totalNetOutAmount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + target,
        sub: fmtUsd(summary.totalNetOutUsd),
      },
      {
        label: lang === "ja" ? "署名回数 (PTB)" : "SIGNATURES",
        val: "1 PTB vs " + summary.separateTxs + " Txs",
        sub: lang === "ja" ? "ガス節約 ~" + Number(summary.savedGasSui || 0).toFixed(4) + " SUI" : "Gas saved ~" + Number(summary.savedGasSui || 0).toFixed(4) + " SUI",
      },
      {
        label: lang === "ja" ? "透明オーバーレイ手数料" : "OVERLAY FEE (V3)",
        val: (summary.overlayFeeBps / 100).toFixed(2) + "% (" + summary.overlayFeeBps + " bps)",
        sub: fmtUsd(summary.totalOverlayFeeUsd),
      },
    ];

    const boxY = 236;
    const boxW = 276;
    const boxH = 122;
    boxes.forEach(function (b, idx) {
      const bx = 48 + idx * (boxW + 18);
      ctx.fillStyle = "#12161c";
      ctx.fillRect(bx, boxY, boxW, boxH);
      ctx.strokeStyle = "#262c36";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, boxY, boxW, boxH);

      ctx.fillStyle = "#8b949e";
      ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(b.label, bx + 16, boxY + 30);

      ctx.fillStyle = "#f0f4f8";
      ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(b.val, bx + 16, boxY + 68);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "500 14px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(b.sub, bx + 16, boxY + 98);
    });

    // Swept tokens line
    const syms = (summary.legs || []).map(function (l) { return l.symbol; }).join(" + ") || "NONE";
    ctx.fillStyle = "#9aa4b2";
    ctx.font = "500 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("TOKENS: " + syms + "  ->  " + target + "  (KEEP GAS: " + summary.keepGasPct + "%)", 48, 412);

    // Divider
    ctx.strokeStyle = "#222730";
    ctx.beginPath();
    ctx.moveTo(48, 444);
    ctx.lineTo(W - 48, 444);
    ctx.stroke();

    // Footer
    ctx.fillStyle = "#6e7781";
    ctx.font = "500 14px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("NON-CUSTODIAL DRY-RUN / UNSIGNED PTB BLUEPRINT — NO PRIVATE KEYS EVER", 48, 480);

    return canvas.toDataURL("image/png");
  }

  return {
    buildReceiptText: buildReceiptText,
    buildXShareUrl: buildXShareUrl,
    drawReceiptCanvas: drawReceiptCanvas,
  };
});
