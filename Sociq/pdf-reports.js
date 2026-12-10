"use strict";

var sociqPdfReports = (function () {
  var storageKey = "sociq.pdfReports.v1";
  var maxReportsPerUser = 20;
  var listeners = [];

  function currentAccountKey() {
    try {
      if (typeof sociqAccounts !== "undefined" && typeof sociqAccounts.current === "function") {
        var acc = sociqAccounts.current();
        if (acc && acc.id) return acc.id;
      }
    } catch (err) {}
    return "guest";
  }

  function readStore() {
    try {
      var raw = localStorage.getItem(storageKey);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function writeStore(store, accountKey) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(store));
      return true;
    } catch (err) {
      var items = Array.isArray(store[accountKey]) ? store[accountKey] : [];
      while (items.length > 1) {
        items.pop();
        try {
          localStorage.setItem(storageKey, JSON.stringify(store));
          return true;
        } catch (innerErr) {}
      }
      return false;
    }
  }

  function notify() {
    var items = list();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](items);
      } catch (err) {}
    }
  }

  function list() {
    var key = currentAccountKey();
    var store = readStore();
    var items = store[key];
    return Array.isArray(items) ? items.slice() : [];
  }

  function get(id) {
    var items = list();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function remove(id) {
    var key = currentAccountKey();
    var store = readStore();
    var items = Array.isArray(store[key]) ? store[key] : [];
    var next = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id !== id) next.push(items[i]);
    }
    store[key] = next;
    writeStore(store, key);
    notify();
    return next;
  }

  function clear() {
    var key = currentAccountKey();
    var store = readStore();
    store[key] = [];
    writeStore(store, key);
    notify();
    return [];
  }

  function onChange(fn) {
    if (typeof fn === "function") listeners.push(fn);
  }

  function formatBytes(bytes) {
    var num = Number(bytes) || 0;
    if (num < 1024) return num + " B";
    if (num < 1024 * 1024) return Math.max(1, Math.round(num / 1024)) + " KB";
    return (num / (1024 * 1024)).toFixed(1) + " MB";
  }

  function base64ToUint8Array(base64) {
    var bin = atob(base64);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function uint8ArrayToBase64(bytes) {
    var chunks = [];
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      var slice = bytes.subarray(i, i + step);
      chunks.push(String.fromCharCode.apply(null, slice));
    }
    return btoa(chunks.join(""));
  }

  function hexToRgbUnit(hex) {
    var clean = String(hex || "").replace("#", "");
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0.12, 0.16, 0.23];
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255
    ];
  }

  function numStr(n) {
    return Number(n).toFixed(2).replace(/\.00$/, "");
  }

  function toWinAnsiBytes(str) {
    var input = String(str || "")
      .replace(/\u2212/g, "-")
      .replace(/\u2013/g, "-")
      .replace(/\u2014/g, "--")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2026/g, "...")
      .replace(/\s+/g, " ");
    var out = [];
    for (var i = 0; i < input.length; i++) {
      var code = input.charCodeAt(i);
      if (code === 0x00B7) {
        out.push(0xB7);
      } else if (code >= 0x20 && code <= 0xFF) {
        if (code === 0x28 || code === 0x29 || code === 0x5C) {
          out.push(0x5C);
        }
        out.push(code);
      } else {
        out.push(0x3F);
      }
    }
    return out;
  }

  function encodeAscii(str) {
    var bytes = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) {
      bytes[i] = str.charCodeAt(i) & 0xFF;
    }
    return bytes;
  }

  function pdfTextOp(fontName, size, x, y, text, rgb) {
    var bytes = toWinAnsiBytes(text);
    var prefix = "";
    if (rgb) {
      prefix += numStr(rgb[0]) + " " + numStr(rgb[1]) + " " + numStr(rgb[2]) + " rg\n";
    }
    prefix += "BT /" + fontName + " " + numStr(size) + " Tf " + numStr(x) + " " + numStr(y) + " Td (";
    var suffix = ") Tj ET\n";
    var pBytes = encodeAscii(prefix);
    var sBytes = encodeAscii(suffix);
    var combined = new Uint8Array(pBytes.length + bytes.length + sBytes.length);
    combined.set(pBytes, 0);
    combined.set(bytes, pBytes.length);
    combined.set(sBytes, pBytes.length + bytes.length);
    return combined;
  }

  function estimateWidth(text, size, bold) {
    var s = String(text || "");
    var factor = bold ? 1.07 : 1.0;
    var units = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if ("iljtfrI!|.,:; '".indexOf(ch) !== -1) units += 0.30;
      else if ("mwMWQGOD@#%&".indexOf(ch) !== -1) units += 0.78;
      else if (ch >= "A" && ch <= "Z") units += 0.65;
      else if (ch >= "0" && ch <= "9") units += 0.56;
      else units += 0.52;
    }
    return units * size * factor;
  }

  function wrapLines(text, maxWidth, size, bold) {
    var words = String(text || "").replace(/\s+/g, " ").trim().split(" ");
    if (!words.length || (words.length === 1 && !words[0])) return [];
    var lines = [];
    var current = words[0];
    for (var i = 1; i < words.length; i++) {
      var candidate = current + " " + words[i];
      if (estimateWidth(candidate, size, bold) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function captureChartJpeg(canvasId, bgHex) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || canvas.hidden || !canvas.width || !canvas.height || typeof canvas.toDataURL !== "function") {
      return null;
    }
    try {
      var offscreen = document.createElement("canvas");
      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
      var ctx = offscreen.getContext("2d");
      ctx.fillStyle = bgHex || "#1E293B";
      ctx.fillRect(0, 0, offscreen.width, offscreen.height);
      ctx.drawImage(canvas, 0, 0);
      var dataUrl = offscreen.toDataURL("image/jpeg", 0.9);
      var parts = dataUrl.split(",");
      if (parts.length < 2) return null;
      var jpegBytes = base64ToUint8Array(parts[1]);
      if (jpegBytes.length < 4 || jpegBytes[0] !== 0xFF || jpegBytes[1] !== 0xD8) return null;
      return {
        bytes: jpegBytes,
        width: offscreen.width,
        height: offscreen.height
      };
    } catch (err) {
      return null;
    }
  }

  function buildPdfBytes(topic, sourcePage) {
    var pageW = 595;
    var pageH = 842;
    var marginL = 40;
    var marginR = 40;
    var contentW = pageW - marginL - marginR;
    var bottomMargin = 46;

    var colors = {
      indigo: [0.31, 0.27, 0.90],
      indigoLight: [0.93, 0.95, 1.0],
      ink: [0.06, 0.09, 0.16],
      slate: [0.28, 0.33, 0.41],
      muted: [0.39, 0.45, 0.55],
      border: [0.80, 0.84, 0.90],
      cardBg: [0.97, 0.98, 0.99],
      tableHead: [0.95, 0.96, 0.98],
      rowAlt: [0.985, 0.99, 0.995],
      white: [1, 1, 1],
      positive: [0.06, 0.72, 0.51],
      neutral: [0.58, 0.64, 0.72],
      negative: [0.94, 0.27, 0.27]
    };

    var pages = [];
    var currentChunks = [];
    var cursorY = pageH - 40;
    var images = [];

    function pushAscii(cmd) {
      currentChunks.push(encodeAscii(cmd));
    }

    function pushBytes(arr) {
      currentChunks.push(arr);
    }

    function newPage() {
      if (currentChunks.length) {
        pages.push(currentChunks);
      }
      currentChunks = [];
      cursorY = pageH - 44;
    }

    function ensureSpace(heightNeeded) {
      if (cursorY - heightNeeded < bottomMargin) {
        newPage();
        return true;
      }
      return false;
    }

    function drawRect(x, y, w, h, fillRgb, strokeRgb, lineW) {
      var cmd = "";
      if (fillRgb) cmd += numStr(fillRgb[0]) + " " + numStr(fillRgb[1]) + " " + numStr(fillRgb[2]) + " rg\n";
      if (strokeRgb) {
        cmd += numStr(lineW || 0.75) + " w\n";
        cmd += numStr(strokeRgb[0]) + " " + numStr(strokeRgb[1]) + " " + numStr(strokeRgb[2]) + " RG\n";
      }
      cmd += numStr(x) + " " + numStr(y) + " " + numStr(w) + " " + numStr(h) + " re ";
      if (fillRgb && strokeRgb) cmd += "B\n";
      else if (fillRgb) cmd += "f\n";
      else cmd += "S\n";
      pushAscii(cmd);
    }

    function drawLine(x1, y1, x2, y2, strokeRgb, lineW) {
      var cmd = numStr(lineW || 0.75) + " w " +
        numStr(strokeRgb[0]) + " " + numStr(strokeRgb[1]) + " " + numStr(strokeRgb[2]) + " RG\n" +
        numStr(x1) + " " + numStr(y1) + " m " + numStr(x2) + " " + numStr(y2) + " l S\n";
      pushAscii(cmd);
    }

    function drawText(font, size, x, y, text, rgb) {
      pushBytes(pdfTextOp(font, size, x, y, text, rgb || colors.ink));
    }

    function drawRightText(font, size, rightX, y, text, rgb) {
      var w = estimateWidth(text, size, font === "F2");
      drawText(font, size, rightX - w, y, text, rgb);
    }

    function drawSectionHeading(title) {
      ensureSpace(34);
      cursorY -= 8;
      drawText("F2", 13, marginL, cursorY, title, colors.ink);
      cursorY -= 5;
      drawLine(marginL, cursorY, marginL + contentW, cursorY, colors.border, 1);
      cursorY -= 14;
    }

    function drawParagraph(text, size, rgb, font, indent) {
      var left = marginL + (indent || 0);
      var maxW = contentW - (indent || 0);
      var lines = wrapLines(text, maxW, size, font === "F2");
      var lineH = size * 1.42;
      for (var i = 0; i < lines.length; i++) {
        ensureSpace(lineH + 4);
        drawText(font || "F1", size, left, cursorY, lines[i], rgb || colors.ink);
        cursorY -= lineH;
      }
      cursorY -= 4;
    }

    var rate = (topic.totals.engagement / topic.totals.views * 100).toFixed(1);
    var movement = (topic.change >= 0 ? "+" : "-") + Math.abs(topic.change) + "%";
    var leader = topic.breakdown[0];
    var engager = leader;
    var supportive = leader;
    var critical = leader;
    var peak = topic.history[0];

    for (var i = 0; i < topic.history.length; i++) {
      if (topic.history[i].volume > peak.volume) peak = topic.history[i];
    }
    for (var j = 0; j < topic.breakdown.length; j++) {
      var p = topic.breakdown[j];
      if (p.volume > leader.volume) leader = p;
      if (p.engagement > engager.engagement) engager = p;
      if (p.sentiment[0] > supportive.sentiment[0]) supportive = p;
      if (p.sentiment[2] > critical.sentiment[2]) critical = p;
    }

    var author = "Sociq User";
    try {
      if (typeof user !== "undefined" && user && user.name) author = user.name;
      else if (typeof sociqAccounts !== "undefined" && sociqAccounts.current()) author = sociqAccounts.current().name;
    } catch (err) {}
    var generated = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    var periodStr = typeof formatRange === "function" ? formatRange(sociqData.firstDate, sociqData.lastDate) : (sociqData.firstDate + " - " + sociqData.lastDate);
    var reportLabel = sourcePage === "insights" ? "Digital Insights Report" : "Topic Analysis Report";

    // Top banner
    drawRect(marginL, cursorY - 26, contentW, 28, colors.indigo, null);
    drawText("F2", 10, marginL + 12, cursorY - 15, "SOCIQ  |  FINAL ANALYTICS REPORT", colors.white);
    drawRightText("F1", 9, marginL + contentW - 12, cursorY - 15, reportLabel, colors.white);
    cursorY -= 46;

    // Title & metadata
    var titleLines = wrapLines(topic.name, contentW, 20, true);
    for (var tl = 0; tl < titleLines.length; tl++) {
      drawText("F2", 20, marginL, cursorY, titleLines[tl], colors.ink);
      cursorY -= 24;
    }
    drawParagraph(topic.description, 10, colors.slate, "F1", 0);
    drawText("F2", 9, marginL, cursorY, "Category: " + topic.category + "   |   Period: " + periodStr, colors.indigo);
    cursorY -= 13;
    drawText("F1", 9, marginL, cursorY, "Prepared for: " + author + "   |   Generated: " + generated, colors.muted);
    cursorY -= 14;

    // Executive summary KPIs (2 rows x 4 cols)
    drawSectionHeading("Executive Summary");
    var kpis = [
      { label: "Total Views", value: formatNumber(topic.totals.views), note: "Sample period" },
      { label: "Interactions", value: formatNumber(topic.totals.engagement), note: "Reactions & shares" },
      { label: "Engagement Rate", value: rate + "%", note: "Interactions / views" },
      { label: "Discussions", value: formatNumber(topic.totals.volume), note: movement + " latest day" },
      { label: "Top Platform", value: leader.name, note: leader.share + "% share" },
      { label: "Top Engager", value: engager.name, note: formatNumber(engager.engagement) + " actions" },
      { label: "Most Positive", value: supportive.name, note: supportive.sentiment[0] + "% positive" },
      { label: "Peak Day", value: formatDay(peak.date), note: formatNumber(peak.volume) + " posts" }
    ];
    var gap = 8;
    var cardW = (contentW - gap * 3) / 4;
    var cardH = 48;
    for (var row = 0; row < 2; row++) {
      ensureSpace(cardH + 10);
      for (var col = 0; col < 4; col++) {
        var kpi = kpis[row * 4 + col];
        var kx = marginL + col * (cardW + gap);
        var ky = cursorY - cardH;
        drawRect(kx, ky, cardW, cardH, colors.cardBg, colors.border, 0.75);
        drawText("F1", 8, kx + 8, ky + 34, kpi.label, colors.muted);
        var valSize = estimateWidth(kpi.value, 12, true) > cardW - 16 ? 10 : 12;
        drawText("F2", valSize, kx + 8, ky + 19, kpi.value, colors.ink);
        drawText("F1", 7.5, kx + 8, ky + 7, kpi.note, colors.slate);
      }
      cursorY -= (cardH + 8);
    }

    // Sentiment & Findings
    drawSectionHeading("Sentiment & Discussion Findings");
    ensureSpace(34);
    drawText("F2", 9.5, marginL, cursorY,
      "Overall Sentiment:  Positive " + topic.sentiment[0] + "%   |   Neutral " + topic.sentiment[1] + "%   |   Negative " + topic.sentiment[2] + "%",
      colors.ink);
    cursorY -= 12;
    var barH = 8;
    var posW = contentW * (topic.sentiment[0] / 100);
    var neuW = contentW * (topic.sentiment[1] / 100);
    var negW = Math.max(0, contentW - posW - neuW);
    drawRect(marginL, cursorY - barH, posW, barH, colors.positive, null);
    drawRect(marginL + posW, cursorY - barH, neuW, barH, colors.neutral, null);
    drawRect(marginL + posW + neuW, cursorY - barH, negW, barH, colors.negative, null);
    cursorY -= (barH + 12);

    drawParagraph(topic.summary, 9.5, colors.ink, "F1", 0);
    drawParagraph("- Positive: " + topic.opinions.positive + " " + supportive.name + " led with " + supportive.sentiment[0] + "% positive.", 9.5, colors.slate, "F1", 6);
    drawParagraph("- Neutral: " + topic.opinions.neutral, 9.5, colors.slate, "F1", 6);
    drawParagraph("- Negative: " + topic.opinions.negative + " " + critical.name + " recorded " + critical.sentiment[2] + "% negative.", 9.5, colors.slate, "F1", 6);
    drawParagraph("Historical Overview: " + topic.historyNote + " Latest day recorded " + formatNumber(topic.recent.volume) + " discussions (" + movement + " from previous day).", 9.5, colors.ink, "F1", 0);

    // Visual charts from active page canvases
    var chartTheme = typeof sociqTheme !== "undefined" ? sociqTheme.tokens() : { surface: "#1E293B", text: "#F8FAFC" };
    var chartBgRgb = hexToRgbUnit(chartTheme.surface);
    var chartTextRgb = hexToRgbUnit(chartTheme.text);
    var chartDefs = [
      { id: "history-chart", title: "Discussion Activity" },
      { id: "sentiment-chart", title: "Sentiment Distribution" },
      { id: "platform-chart", title: "Platform Comparison" },
      { id: "platform-sentiment-chart", title: "Sentiment by Platform" }
    ];
    var capturedCharts = [];
    for (var c = 0; c < chartDefs.length; c++) {
      var img = captureChartJpeg(chartDefs[c].id, chartTheme.surface);
      if (img) {
        images.push(img);
        capturedCharts.push({
          title: chartDefs[c].title,
          name: "Im" + images.length,
          width: img.width,
          height: img.height
        });
      }
    }

    if (capturedCharts.length) {
      drawSectionHeading("Visual Charts");
      var chartGap = 12;
      var boxW = (contentW - chartGap) / 2;
      for (var ci = 0; ci < capturedCharts.length; ci += 2) {
        var leftChart = capturedCharts[ci];
        var rightChart = capturedCharts[ci + 1] || null;
        var imgMaxW = boxW - 16;
        var leftH = Math.min(130, imgMaxW * (leftChart.height / leftChart.width));
        var rightH = rightChart ? Math.min(130, imgMaxW * (rightChart.height / rightChart.width)) : 0;
        var rowImgH = Math.max(leftH, rightH);
        var boxH = rowImgH + 30;
        ensureSpace(boxH + 10);

        var pair = [leftChart];
        if (rightChart) pair.push(rightChart);
        for (var pi = 0; pi < pair.length; pi++) {
          var ch = pair[pi];
          var bx = marginL + pi * (boxW + chartGap);
          var by = cursorY - boxH;
          drawRect(bx, by, boxW, boxH, chartBgRgb, colors.border, 0.8);
          drawText("F2", 9.5, bx + 8, by + boxH - 15, ch.title, chartTextRgb);
          var drawH = Math.min(rowImgH, imgMaxW * (ch.height / ch.width));
          var drawW = drawH * (ch.width / ch.height);
          var imgX = bx + (boxW - drawW) / 2;
          var imgY = by + 8 + (rowImgH - drawH) / 2;
          pushAscii("q " + numStr(drawW) + " 0 0 " + numStr(drawH) + " " + numStr(imgX) + " " + numStr(imgY) + " cm /" + ch.name + " Do Q\n");
        }
        cursorY -= (boxH + 10);
      }
    }

    // Platform Breakdown Table
    drawSectionHeading("Platform Breakdown");
    var pCols = [
      { label: "Platform", width: 135, align: "left" },
      { label: "Discussions", width: 105, align: "right" },
      { label: "Interactions", width: 95, align: "right" },
      { label: "Positive", width: 60, align: "right" },
      { label: "Neutral", width: 60, align: "right" },
      { label: "Negative", width: 60, align: "right" }
    ];

    function drawTableHeader(cols) {
      ensureSpace(24);
      drawRect(marginL, cursorY - 18, contentW, 18, colors.tableHead, colors.border, 0.6);
      var x = marginL;
      for (var k = 0; k < cols.length; k++) {
        if (cols[k].align === "left") {
          drawText("F2", 8.5, x + 6, cursorY - 12, cols[k].label, colors.slate);
        } else {
          drawRightText("F2", 8.5, x + cols[k].width - 6, cursorY - 12, cols[k].label, colors.slate);
        }
        x += cols[k].width;
      }
      cursorY -= 18;
    }

    function drawTableRow(cols, values, idx) {
      if (ensureSpace(18)) {
        drawTableHeader(cols);
      }
      if (idx % 2 === 1) {
        drawRect(marginL, cursorY - 17, contentW, 17, colors.rowAlt, null);
      }
      drawLine(marginL, cursorY - 17, marginL + contentW, cursorY - 17, colors.border, 0.4);
      var x = marginL;
      for (var k = 0; k < cols.length; k++) {
        var font = k === 0 ? "F2" : "F1";
        if (cols[k].align === "left") {
          drawText(font, 8.5, x + 6, cursorY - 12, values[k], colors.ink);
        } else {
          drawRightText(font, 8.5, x + cols[k].width - 6, cursorY - 12, values[k], colors.ink);
        }
        x += cols[k].width;
      }
      cursorY -= 17;
    }

    drawTableHeader(pCols);
    for (var b = 0; b < topic.breakdown.length; b++) {
      var plat = topic.breakdown[b];
      drawTableRow(pCols, [
        plat.name,
        formatNumber(plat.volume) + " (" + plat.share + "%)",
        formatNumber(plat.engagement),
        plat.sentiment[0] + "%",
        plat.sentiment[1] + "%",
        plat.sentiment[2] + "%"
      ], b);
    }
    cursorY -= 10;

    for (var bn = 0; bn < topic.breakdown.length; bn++) {
      var bp = topic.breakdown[bn];
      drawParagraph("- " + bp.name + ": " + bp.note, 9, colors.slate, "F1", 4);
    }

    // Daily Activity Table
    drawSectionHeading("Daily Activity (" + periodStr + ")");
    var dCols = [
      { label: "Date", width: 175, align: "left" },
      { label: "Discussions", width: 115, align: "right" },
      { label: "Interactions", width: 115, align: "right" },
      { label: "Views", width: 110, align: "right" }
    ];
    drawTableHeader(dCols);
    for (var d = 0; d < topic.history.length; d++) {
      var day = topic.history[d];
      drawTableRow(dCols, [
        formatDay(day.date),
        formatNumber(day.volume),
        formatNumber(day.engagement),
        formatNumber(day.views)
      ], d);
    }

    if (currentChunks.length) {
      pages.push(currentChunks);
    }

    // Add page footers to every page
    var totalPages = pages.length;
    for (var pg = 0; pg < totalPages; pg++) {
      currentChunks = pages[pg];
      drawLine(marginL, 34, marginL + contentW, 34, colors.border, 0.5);
      drawText("F1", 8, marginL, 22, "Sociq Social Intelligence Workspace  |  " + topic.name, colors.muted);
      drawRightText("F1", 8, marginL + contentW, 22, "Page " + (pg + 1) + " of " + totalPages, colors.muted);
    }

    // Assemble PDF 1.4 objects
    // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold,
    // 5..(5 + images.length - 1): Image XObjects,
    // then Page + Content pairs.
    var objects = [];
    var fontF1Id = 3;
    var fontF2Id = 4;
    var firstImageId = 5;
    var pageObjStartId = firstImageId + images.length;

    var pageIds = [];
    for (var pIdx = 0; pIdx < pages.length; pIdx++) {
      pageIds.push(pageObjStartId + pIdx * 2);
    }

    objects.push({ id: 1, parts: [encodeAscii("<< /Type /Catalog /Pages 2 0 R >>")] });
    objects.push({
      id: 2,
      parts: [encodeAscii("<< /Type /Pages /Kids [" + pageIds.map(function (id) { return id + " 0 R"; }).join(" ") + "] /Count " + pageIds.length + " >>")]
    });
    objects.push({ id: fontF1Id, parts: [encodeAscii("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")] });
    objects.push({ id: fontF2Id, parts: [encodeAscii("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")] });

    var xObjectDictEntries = [];
    for (var im = 0; im < images.length; im++) {
      var imgObjId = firstImageId + im;
      var imgObj = images[im];
      xObjectDictEntries.push("/Im" + (im + 1) + " " + imgObjId + " 0 R");
      objects.push({
        id: imgObjId,
        parts: [
          encodeAscii("<< /Type /XObject /Subtype /Image /Width " + imgObj.width + " /Height " + imgObj.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + imgObj.bytes.length + " >>\nstream\n"),
          imgObj.bytes,
          encodeAscii("\nendstream")
        ]
      });
    }

    var xObjStr = xObjectDictEntries.length ? " /XObject << " + xObjectDictEntries.join(" ") + " >>" : "";
    for (var pIdx2 = 0; pIdx2 < pages.length; pIdx2++) {
      var pageId = pageObjStartId + pIdx2 * 2;
      var contentId = pageId + 1;
      var streamChunks = pages[pIdx2];
      var streamLen = 0;
      for (var sc = 0; sc < streamChunks.length; sc++) streamLen += streamChunks[sc].length;

      objects.push({
        id: pageId,
        parts: [encodeAscii("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageW + " " + pageH + "] /Resources << /Font << /F1 " + fontF1Id + " 0 R /F2 " + fontF2Id + " 0 R >>" + xObjStr + " >> /Contents " + contentId + " 0 R >>")]
      });

      var contentParts = [encodeAscii("<< /Length " + streamLen + " >>\nstream\n")];
      for (var sc2 = 0; sc2 < streamChunks.length; sc2++) contentParts.push(streamChunks[sc2]);
      contentParts.push(encodeAscii("\nendstream"));
      objects.push({ id: contentId, parts: contentParts });
    }

    // Write final binary buffer with exact xref byte offsets
    var fileParts = [encodeAscii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")];
    var offset = fileParts[0].length;
    var offsets = new Array(objects.length + 1);

    for (var oi = 0; oi < objects.length; oi++) {
      var obj = objects[oi];
      offsets[obj.id] = offset;
      var head = encodeAscii(obj.id + " 0 obj\n");
      var tail = encodeAscii("\nendobj\n");
      fileParts.push(head);
      offset += head.length;
      for (var pi2 = 0; pi2 < obj.parts.length; pi2++) {
        fileParts.push(obj.parts[pi2]);
        offset += obj.parts[pi2].length;
      }
      fileParts.push(tail);
      offset += tail.length;
    }

    var xrefOffset = offset;
    var xrefLines = ["xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n"];
    for (var xi = 1; xi <= objects.length; xi++) {
      var offStr = String(offsets[xi]);
      while (offStr.length < 10) offStr = "0" + offStr;
      xrefLines.push(offStr + " 00000 n \n");
    }
    xrefLines.push("trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF\n");
    var xrefBytes = encodeAscii(xrefLines.join(""));
    fileParts.push(xrefBytes);
    offset += xrefBytes.length;

    var finalBytes = new Uint8Array(offset);
    var pos = 0;
    for (var fp = 0; fp < fileParts.length; fp++) {
      finalBytes.set(fileParts[fp], pos);
      pos += fileParts[fp].length;
    }
    return finalBytes;
  }

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function saveRecord(topic, sourcePage, filename, bytes) {
    var key = currentAccountKey();
    var store = readStore();
    var items = Array.isArray(store[key]) ? store[key] : [];
    var id = "pdf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
    var record = {
      id: id,
      topicId: topic.id,
      topicName: topic.name,
      category: topic.category,
      sourcePage: sourcePage || "topic",
      filename: filename,
      downloadedAt: new Date().toISOString(),
      sizeBytes: bytes.length,
      pdfBase64: uint8ArrayToBase64(bytes)
    };
    items.unshift(record);
    store[key] = items.slice(0, maxReportsPerUser);
    var saved = writeStore(store, key);
    notify();
    return saved ? record : null;
  }

  function downloadAndSave(topic, sourcePage) {
    var bytes = buildPdfBytes(topic, sourcePage);
    var filename = "sociq-final-report-" + topic.id + ".pdf";
    var blob = new Blob([bytes], { type: "application/pdf" });
    triggerBlobDownload(blob, filename);
    var record = saveRecord(topic, sourcePage, filename, bytes);
    return { record: record, filename: filename, sizeBytes: bytes.length };
  }

  function openPdf(id) {
    var record = get(id);
    if (!record || !record.pdfBase64) return false;
    var bytes = base64ToUint8Array(record.pdfBase64);
    var blob = new Blob([bytes], { type: "application/pdf" });
    var url = URL.createObjectURL(blob);
    var win = window.open(url, "_blank");
    if (!win) {
      triggerBlobDownload(blob, record.filename);
    } else {
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    }
    return true;
  }

  function downloadStored(id) {
    var record = get(id);
    if (!record || !record.pdfBase64) return false;
    var bytes = base64ToUint8Array(record.pdfBase64);
    var blob = new Blob([bytes], { type: "application/pdf" });
    triggerBlobDownload(blob, record.filename);
    return true;
  }

  return {
    list: list,
    get: get,
    remove: remove,
    clear: clear,
    onChange: onChange,
    formatBytes: formatBytes,
    buildPdfBytes: buildPdfBytes,
    downloadAndSave: downloadAndSave,
    openPdf: openPdf,
    downloadStored: downloadStored
  };
})();
