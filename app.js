// SuiSweep — Web UI controller (EN/JP, Dry-Run & Unsigned PTB, Receipt Canvas, 10-Chain Public Goods Panel).
(function () {
  "use strict";

  const I18N = {
    en: {
      title: "SuiSweep — Non-Custodial Sui Yield PTB Sweeper & MCP",
      brand_tag: "Non-custodial Sui PTB yield sweeper",
      nav_sweeper: "Sweeper",
      nav_receipt: "Receipt Card",
      nav_support: "Safety Net",
      lang_btn: "日本語",
      badge_nocustody: "ZERO PRIVATE KEYS",
      h1: "Sweep Scattered Sui DeFi Rewards in 1 PTB Signature",
      lead: "Batch-convert farm rewards (CETUS, SCA, NAVX, DEEP, TURBOS) into USDC or SUI in a single Programmable Transaction Block. Powered by Cetus Aggregator V3 with transparent 0.35% overlay fee and unsigned PTB export for autonomous bots.",
      sweeper_h: "1-Signature PTB Yield Sweeper (Dry-Run & Unsigned PTB Builder)",
      target_label: "Target asset",
      keep_gas_label: "Keep gas reserve (%)",
      slippage_label: "Max slippage (bps)",
      col_use: "Use",
      col_token: "Token",
      col_bal: "Balance",
      col_usd: "Est. USD",
      btn_wallet: "Connect Sui Wallet (Standard) / Dry-Run",
      btn_copy_ptb: "Copy Unsigned PTB JSON",
      wallet_dryrun: "Mode: Dry-Run (No private keys ever)",
      wallet_not_found: "No Sui Wallet Standard extension detected — Dry-Run & Unsigned PTB ready",
      wallet_connected: "Wallet ready (local signing only)",
      m_net_out: "Est. Net Output",
      m_saved_tx: "Transactions Saved",
      m_gas_reserve: "Kept for Gas Reserve",
      m_overlay_fee: "Cetus V3 Overlay Fee",
      fee_transparency: "Transparent Cetus Aggregator V3 Overlay Fee (verifiable in config.js & MIT source):",
      ptb_inspect: "Inspect Unsigned PTB Blueprint (for local wallet / MCP bot signing)",
      receipt_h: "Shareable PTB Sweep Receipt",
      receipt_lead: "Generated locally in your browser via HTML5 Canvas. Copy the summary or open an X composer pre-filled with your batch savings.",
      btn_copy_receipt: "Copy Receipt Text",
      btn_dl_png: "Download PNG",
      btn_share_x: "Share Receipt on X",
      copied: "Copied!",
      copy_btn: "Copy",
      pg_heading: "Keep the Safety Net Open",
      pg_toggle_hint: "10-Chain Voluntary MIT Maintenance",
      pg_lead: "Zero-custody, MIT-licensed emergency safety infrastructure for Sui DeFi farmers and autonomous agents. If SuiSweep saved you gas or rescued expiring yield, you can voluntarily support open-source maintenance across 10 chains.",
      qf_banner_text: "QF Matching Active — $1 support gets amplified by the matching pool",
      qf_btn_default: "Open Matching Round",
      pg_disclaimer: "Voluntary, non-refundable donation for MIT open-source maintenance. No equity, no token, no SLA, no warranty, and no obligation of future work.",
      foot_license: "SuiSweep — MIT Licensed Public Goods Infrastructure. Non-custodial: never asks for private keys or seed phrases.",
      foot_nfa: "Not financial advice. Always verify unsigned PTB transactions in your local wallet before signing.",
    },
    ja: {
      title: "SuiSweep — 非カストディアルSui報酬PTB一括利確ツール & MCP",
      brand_tag: "非カストディアルSui PTB報酬一括利確",
      nav_sweeper: "一括利確",
      nav_receipt: "レシート生成",
      nav_support: "公共安全網",
      lang_btn: "EN",
      badge_nocustody: "秘密鍵入力ゼロ",
      h1: "散らばったSui報酬トークンを1回のPTB署名で一括利確",
      lead: "ファーミング報酬（CETUS / SCA / NAVX / DEEP / TURBOS等）を1つのProgrammable Transaction BlockでUSDCまたはSUIへ自動変換。Cetus Aggregator V3採用・透明手数料0.35%・ボット向け未署名PTB出力対応。",
      sweeper_h: "1署名PTB報酬一括利確（Dry-Run見積もり＆未署名PTBビルダー）",
      target_label: "変換先通貨",
      keep_gas_label: "ガス分を残す (%)",
      slippage_label: "許容スリッページ (bps)",
      col_use: "対象",
      col_token: "トークン",
      col_bal: "残高",
      col_usd: "概算USD",
      btn_wallet: "Sui標準ウォレット接続 / Dry-Run",
      btn_copy_ptb: "未署名PTB JSONをコピー",
      wallet_dryrun: "モード: Dry-Run（秘密鍵の入力・保管は一切なし）",
      wallet_not_found: "Sui Wallet Standard未検出 — Dry-Run＆未署名PTB生成モードで稼働中",
      wallet_connected: "ウォレット接続準備完了（ローカル署名のみ）",
      m_net_out: "受取見積 (Net Out)",
      m_saved_tx: "削減トランザクション数",
      m_gas_reserve: "ガス用に残す額",
      m_overlay_fee: "Cetus V3 オーバーレイ手数料",
      fee_transparency: "透明なCetus Aggregator V3オーバーレイ手数料（config.jsおよびMITソースで検証可能）:",
      ptb_inspect: "未署名PTBブループリントを確認（ローカルウォレット／MCPボット署名用）",
      receipt_h: "共有用PTB利確レシートカード",
      receipt_lead: "ブラウザ内HTML5 Canvasでローカル生成。テキストコピー・PNG保存・X共有文面作成に対応（自動投稿はしません）。",
      btn_copy_receipt: "レシート文面をコピー",
      btn_dl_png: "PNGを保存",
      btn_share_x: "Xでレシートを共有",
      copied: "コピー完了",
      copy_btn: "コピー",
      pg_heading: "公共安全網をオープンに保つ",
      pg_toggle_hint: "10チェーン任意・MIT保守支援",
      pg_lead: "資産預かりゼロ・MITライセンスの緊急安全インフラです。SuiSweepでガス代や手間を節約できた場合、10チェーンから任意でオープンソース保守を支援できます。",
      qf_banner_text: "QFマッチング増幅中（$1の応援が財団プールで増幅）",
      qf_btn_default: "マッチングラウンドを開く",
      pg_disclaimer: "MITオープンソース保守のための任意・返金不可の支援です。持分・トークン・SLA・保証および将来の作業義務は一切伴いません。",
      foot_license: "SuiSweep — MITライセンス公共財インフラ。完全非カストディアル（秘密鍵・シードフレーズ一切不要）。",
      foot_nfa: "投資助言ではありません。署名前に必ずご自身のローカルウォレットで未署名PTB内容をご確認ください。",
    },
  };

  let lang = "en";
  try {
    const saved = localStorage.getItem("suisweep_lang");
    if (saved === "en" || saved === "ja") lang = saved;
  } catch (e) {}

  let tokens = DEFAULT_REWARD_TOKENS.map(function (t) { return Object.assign({}, t); });
  let lastSummary = null;

  function $(sel) { return document.querySelector(sel); }

  function copyText(text, btnEl, statusEl) {
    const done = function () {
      if (btnEl) {
        const prev = btnEl.textContent;
        btnEl.textContent = I18N[lang].copied;
        setTimeout(function () { btnEl.textContent = prev; }, 1400);
      }
      if (statusEl) {
        statusEl.textContent = I18N[lang].copied;
        setTimeout(function () { statusEl.textContent = ""; }, 1800);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
    done();
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function renderTokens() {
    const tbody = $("#tokenRows");
    tbody.innerHTML = "";
    tokens.forEach(function (t, idx) {
      const tr = document.createElement("tr");
      const estUsd = (Number(t.balance) * Number(t.usdPrice)).toFixed(2);
      tr.innerHTML =
        '<td><input type="checkbox" data-idx="' + idx + '" ' + (t.selected ? "checked" : "") + '></td>' +
        '<td class="mono"><strong>' + t.symbol + '</strong></td>' +
        '<td><input type="number" min="0" step="any" data-bal-idx="' + idx + '" value="' + t.balance + '"></td>' +
        '<td class="mono" data-usd-idx="' + idx + '">$' + estUsd + '</td>';
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener("change", function () {
        tokens[Number(cb.dataset.idx)].selected = cb.checked;
        recompute();
      });
    });
    tbody.querySelectorAll('input[data-bal-idx]').forEach(function (inp) {
      inp.addEventListener("input", function () {
        const i = Number(inp.dataset.balIdx);
        tokens[i].balance = Math.max(0, Number(inp.value) || 0);
        const usdCell = tbody.querySelector('[data-usd-idx="' + i + '"]');
        if (usdCell) usdCell.textContent = "$" + (tokens[i].balance * tokens[i].usdPrice).toFixed(2);
        recompute();
      });
    });
  }

  function renderSupportChains() {
    const grid = $("#supportChainGrid");
    grid.innerHTML = "";
    SUPPORT_CHAINS.forEach(function (c) {
      const row = document.createElement("div");
      row.className = "chain-row";
      row.dataset.chainId = c.id;
      row.innerHTML =
        '<div class="chain-meta">' +
          '<div class="chain-label">' + c.label + '</div>' +
          '<div class="chain-addr">' + c.address + '</div>' +
        '</div>' +
        '<button type="button" class="btn" data-copy-addr="' + c.address + '">' + I18N[lang].copy_btn + '</button>';
      grid.appendChild(row);
    });
    grid.querySelectorAll("[data-copy-addr]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyText(btn.dataset.copyAddr, btn);
      });
    });
  }

  function renderQfBanner() {
    const banner = $("#qfBanner");
    const btn = $("#qfBannerBtn");
    const url = (typeof window.QF_ROUND_URL_OVERRIDE === "string" ? window.QF_ROUND_URL_OVERRIDE : QF_ROUND_URL).trim();
    const label = (typeof window.QF_ROUND_LABEL_OVERRIDE === "string" ? window.QF_ROUND_LABEL_OVERRIDE : QF_ROUND_LABEL).trim();
    if (url) {
      banner.hidden = false;
      btn.href = url;
      btn.textContent = label || I18N[lang].qf_btn_default;
    } else {
      banner.hidden = true;
      btn.href = "#";
    }
  }

  function recompute() {
    const targetKey = $("#targetSelect").value;
    const target = TARGET_TOKENS[targetKey] || TARGET_TOKENS.USDC;
    const keepGasPct = Math.max(0, Math.min(50, Number($("#keepGasInput").value) || 0));
    const slippageBps = Math.max(1, Math.min(1000, Number($("#slippageInput").value) || 50));

    lastSummary = SuiSweepCore.simulateBatchSweep({
      tokens: tokens,
      target: target,
      keepGasPct: keepGasPct,
      slippageBps: slippageBps,
      overlayFeeBps: OVERLAY_FEE_BPS,
      overlayFeeReceiver: OVERLAY_FEE_RECEIVER,
      version: CETUS_AGGREGATOR_VERSION,
      endpoint: CETUS_AGGREGATOR_ENDPOINT,
    });

    $("#outNetAmount").textContent = lastSummary.totalNetOutAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + " " + lastSummary.targetSymbol;
    $("#outNetUsd").textContent = "$" + lastSummary.totalNetOutUsd.toFixed(2);
    $("#outSavedTxs").textContent = lastSummary.savedTxs + (lang === "ja" ? " 回分のTx削減" : " extra txs");
    $("#outSavedGas").textContent = "~" + lastSummary.savedGasSui.toFixed(4) + (lang === "ja" ? " SUI ガス節約" : " SUI gas saved");
    $("#outGasReserve").textContent = "$" + lastSummary.totalGasReserveUsd.toFixed(2);
    $("#outGrossUsd").textContent = (lang === "ja" ? "合計元本: $" : "Gross: $") + lastSummary.totalGrossUsd.toFixed(2);
    $("#outOverlayFee").textContent = "$" + lastSummary.totalOverlayFeeUsd.toFixed(2);
    $("#outFeeRate").textContent = (lastSummary.overlayFeeBps / 100).toFixed(2) + "% (" + lastSummary.overlayFeeBps + " bps)";

    $("#specFeeRate").textContent = String(lastSummary.overlayFeeRate);
    $("#specFeeReceiver").textContent = lastSummary.overlayFeeReceiver;
    $("#ptbJson").textContent = JSON.stringify(lastSummary.unsignedPtbBlueprint, null, 2);

    const pngUrl = SuiSweepReceipt.drawReceiptCanvas($("#receiptCanvas"), lastSummary, lang);
    if (pngUrl) $("#downloadReceiptBtn").href = pngUrl;
    $("#shareXBtn").href = SuiSweepReceipt.buildXShareUrl(lastSummary, lang);
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.title = I18N[lang].title;
    $("#langToggle").textContent = I18N[lang].lang_btn;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const k = el.getAttribute("data-i18n");
      if (I18N[lang][k] != null) el.textContent = I18N[lang][k];
    });
    renderSupportChains();
    renderQfBanner();
    recompute();
  }

  window.SuiSweepUI = {
    refreshQfBanner: renderQfBanner,
    getSummary: function () { return lastSummary; },
  };

  document.addEventListener("DOMContentLoaded", function () {
    renderTokens();
    applyLang();

    $("#targetSelect").addEventListener("change", recompute);
    $("#keepGasInput").addEventListener("input", recompute);
    $("#slippageInput").addEventListener("input", recompute);

    $("#langToggle").addEventListener("click", function () {
      lang = lang === "en" ? "ja" : "en";
      try { localStorage.setItem("suisweep_lang", lang); } catch (e) {}
      applyLang();
    });

    $("#connectWalletBtn").addEventListener("click", function () {
      const hasWallet = Boolean(window.suiWallet || (window.navigator && window.navigator.wallets));
      $("#walletStatus").textContent = hasWallet ? I18N[lang].wallet_connected : I18N[lang].wallet_not_found;
    });

    $("#copyPtbBtn").addEventListener("click", function () {
      if (lastSummary) copyText(JSON.stringify(lastSummary.unsignedPtbBlueprint, null, 2), $("#copyPtbBtn"));
    });

    $("#copyReceiptBtn").addEventListener("click", function () {
      if (lastSummary) copyText(SuiSweepReceipt.buildReceiptText(lastSummary, lang), $("#copyReceiptBtn"), $("#receiptCopyStatus"));
    });
  });
})();
