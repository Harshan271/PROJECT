"use strict";

function metric(label, value, note) {
  return `<article class="panel metric"><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`;
}

function historyPanel(topic, title) {
  var rows = "";
  for (var i = 0; i < topic.history.length; i++) {
    var day = topic.history[i];
    rows += `<tr><td>${formatDay(day.date)}</td><td>${formatNumber(day.volume)}</td><td>${formatNumber(day.engagement)}</td><td>${formatNumber(day.views)}</td></tr>`;
  }
  return `<section class="panel report-card" aria-labelledby="history-title">
    <div class="chart-title-row"><div><h2 id="history-title">${title}</h2><p>Daily activity across the sample period</p></div>
      <label class="field"><span class="visually-hidden">Chart metric</span><select id="history-metric"><option value="volume">Discussions</option><option value="engagement">Interactions</option><option value="views">Views</option></select></label>
    </div>
    <div class="chart-frame"><canvas id="history-chart" role="img" aria-label="Discussions by day for ${safe(topic.name)}"></canvas></div>
    <details class="chart-values"><summary>View daily values</summary>
      <div class="table-wrap"><table class="stats-table">
        <thead><tr><th scope="col">Date</th><th scope="col">Discussions</th><th scope="col">Interactions</th><th scope="col">Views</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </details>
  </section>`;
}

function reportHeading(topic, insights, origin) {
  var fromTrending = new URLSearchParams(origin).get("section") === "trending";
  var backTarget = dashboardLink(origin);
  var backLabel = fromTrending ? "Back to Trending topics" : "Back to Dashboard";
  var analysis = topicLink("topic", topic, origin);
  var detail = topicLink("insights", topic, origin);
  var downloadIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  var backNav = insights ? "" : `<nav class="back-row" aria-label="Report navigation"><a href="${safe(backTarget)}">${backLabel}</a></nav>`;
  return `<section class="topic-heading">
    ${backNav}
    <div class="detail-title-row"><div>
      <p class="eyebrow"><span class="signal"></span> ${insights ? "Digital insights" : "Topic analysis"}</p>
      <h1>${safe(topic.name)}</h1>
      <p class="muted">${safe(topic.description)}</p>
      <div class="detail-meta"><span class="tag tag-${topic.color || "slate"}">${safe(topic.category)}</span><span>${formatRange(sociqData.firstDate, sociqData.lastDate)}</span><span>· Sample data</span></div>
    </div><div class="heading-actions">
      <button type="button" class="btn ${insights ? "btn-primary" : "btn-outline"} btn-icon" id="download-report">${downloadIcon}Download report</button>
      <a class="btn ${insights ? "btn-outline" : "btn-primary"}" href="${safe(insights ? analysis : detail)}">${insights ? "Back to Topic Analysis" : "View Digital Insights"}</a>
    </div></div>
  </section>`;
}

function captureChartImage(canvasId) {
  var canvas = document.getElementById(canvasId);
  if (!canvas || canvas.hidden || typeof canvas.toDataURL !== "function") return "";
  try {
    return canvas.toDataURL("image/png");
  } catch (err) {
    return "";
  }
}

function buildFinalReportHtml(topic) {
  var rate = (topic.totals.engagement / topic.totals.views * 100).toFixed(1);
  var movement = (topic.change >= 0 ? "+" : "−") + Math.abs(topic.change) + "%";
  var leader = topic.breakdown[0];
  var engager = leader;
  var supportive = leader;
  var critical = leader;
  var peak = topic.history[0];
  var dailyRows = "";
  var platformRows = "";
  var opinionItems = "";

  for (var i = 0; i < topic.history.length; i++) {
    var day = topic.history[i];
    if (day.volume > peak.volume) peak = day;
    dailyRows += `<tr><td>${formatDay(day.date)}</td><td>${formatNumber(day.volume)}</td><td>${formatNumber(day.engagement)}</td><td>${formatNumber(day.views)}</td></tr>`;
  }

  for (var j = 0; j < topic.breakdown.length; j++) {
    var platform = topic.breakdown[j];
    if (platform.volume > leader.volume) leader = platform;
    if (platform.engagement > engager.engagement) engager = platform;
    if (platform.sentiment[0] > supportive.sentiment[0]) supportive = platform;
    if (platform.sentiment[2] > critical.sentiment[2]) critical = platform;
    platformRows += `<tr><th><span class="platform-inline">${platformIcon(platform.id)}<span>${safe(platform.name)}</span></span></th><td>${formatNumber(platform.volume)} (${platform.share}%)</td><td>${formatNumber(platform.engagement)}</td><td>${platform.sentiment[0]}%</td><td>${platform.sentiment[1]}%</td><td>${platform.sentiment[2]}%</td></tr>`;
    opinionItems += `<li><span class="platform-inline">${platformIcon(platform.id)}<strong>${safe(platform.name)}:</strong></span> ${safe(platform.note)}</li>`;
  }

  var chartDefs = [
    { id: "history-chart", title: "Discussion Activity" },
    { id: "sentiment-chart", title: "Sentiment Distribution" },
    { id: "platform-chart", title: "Platform Comparison" },
    { id: "platform-sentiment-chart", title: "Sentiment by Platform" }
  ];
  var chartBlocks = "";
  for (var c = 0; c < chartDefs.length; c++) {
    var img = captureChartImage(chartDefs[c].id);
    if (img) {
      chartBlocks += `<div class="chart-card"><h3>${chartDefs[c].title}</h3><img src="${img}" alt="${safe(chartDefs[c].title)} chart"></div>`;
    }
  }

  var author = typeof user !== "undefined" && user && user.name ? user.name : "Sociq User";
  var generated = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  var chartTheme = typeof sociqTheme !== "undefined" ? sociqTheme.tokens() : { surface: "#1E293B", text: "#F8FAFC" };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${safe(topic.name)} — Final Report · Sociq</title>
  <style>
    body { font-family: "Segoe UI", Arial, sans-serif; color: #0F172A; background: #F8FAFC; margin: 0; padding: 28px; line-height: 1.5; }
    .report { max-width: 960px; margin: auto; background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 10px; padding: 28px; }
    .top { display: flex; justify-content: space-between; align-items: start; gap: 16px; border-bottom: 2px solid #E2E8F0; padding-bottom: 16px; margin-bottom: 20px; }
    .eyebrow { font-size: 13px; color: #4F46E5; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; margin: 0 0 4px; }
    h1 { margin: 0 0 6px; font-size: 28px; }
    h2 { margin: 22px 0 10px; font-size: 19px; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; }
    h3 { margin: 0 0 8px; font-size: 15px; }
    .meta { color: #475569; font-size: 14px; margin: 0; }
    .print-btn { background: #4F46E5; color: #FFFFFF; border: 0; border-radius: 6px; padding: 9px 16px; font-size: 14px; font-weight: 600; cursor: pointer; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
    .kpi { border: 1px solid #CBD5E1; border-radius: 8px; padding: 12px; background: #F8FAFC; }
    .kpi span { display: block; font-size: 13px; color: #475569; }
    .kpi strong { display: block; font-size: 20px; margin: 2px 0; }
    .kpi small { display: block; font-size: 12px; color: #64748B; }
    .charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
    .chart-card { border: 1px solid #CBD5E1; border-radius: 8px; padding: 12px; background: ${chartTheme.surface}; color: ${chartTheme.text}; }
    .chart-card img { width: 100%; height: auto; display: block; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
    th, td { border-bottom: 1px solid #E2E8F0; padding: 8px; text-align: right; }
    th:first-child, td:first-child { text-align: left; }
    thead th { background: #F1F5F9; color: #334155; }
    ul { margin: 8px 0 0; padding-left: 20px; }
    li + li { margin-top: 6px; }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; background: #EEF2FF; color: #4338CA; font-weight: 600; font-size: 13px; }
    .platform-inline { display: inline-flex; align-items: center; gap: 6px; vertical-align: middle; }
    .platform-badge { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 5px; color: #FFFFFF; flex-shrink: 0; }
    .platform-badge-x { background: #18181B; }
    .platform-badge-instagram { background: linear-gradient(135deg, #F58529, #DD2A7B 55%, #8134AF); }
    .platform-badge-telegram { background: #229ED9; }
    .platform-badge-reddit { background: #FF4500; }
    .platform-badge-youtube { background: #FF0000; }
    @media print { body { background: #FFFFFF; padding: 0; } .report { border: 0; padding: 0; } .print-btn { display: none; } }
    @media (max-width: 720px) { .kpis, .charts { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 500px) { .kpis, .charts { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <main class="report">
    <header class="top">
      <div>
        <p class="eyebrow">Sociq · Final Analytics Report</p>
        <h1>${safe(topic.name)}</h1>
        <p>${safe(topic.description)}</p>
        <p class="meta"><span class="pill">${safe(topic.category)}</span> &nbsp;Period: ${formatRange(sociqData.firstDate, sociqData.lastDate)} · Prepared for ${safe(author)} · Generated ${safe(generated)}</p>
      </div>
      <button type="button" class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </header>

    <h2>Executive Summary</h2>
    <div class="kpis">
      <div class="kpi"><span>Total views</span><strong>${formatNumber(topic.totals.views)}</strong><small>Across the sample period</small></div>
      <div class="kpi"><span>Interactions</span><strong>${formatNumber(topic.totals.engagement)}</strong><small>Reactions, replies &amp; shares</small></div>
      <div class="kpi"><span>Engagement rate</span><strong>${rate}%</strong><small>Interactions divided by views</small></div>
      <div class="kpi"><span>Discussions</span><strong>${formatNumber(topic.totals.volume)}</strong><small>${movement} on the latest day</small></div>
    </div>
    <div class="kpis">
      <div class="kpi"><span>Most active platform</span><strong>${safe(leader.name)}</strong><small>${formatNumber(leader.volume)} discussions (${leader.share}%)</small></div>
      <div class="kpi"><span>Most interactions</span><strong>${safe(engager.name)}</strong><small>${formatNumber(engager.engagement)} interactions</small></div>
      <div class="kpi"><span>Most positive audience</span><strong>${safe(supportive.name)}</strong><small>${supportive.sentiment[0]}% positive</small></div>
      <div class="kpi"><span>Peak discussion day</span><strong>${formatDay(peak.date)}</strong><small>${formatNumber(peak.volume)} discussions</small></div>
    </div>

    <h2>Sentiment &amp; Discussion Findings</h2>
    <p><strong>Overall Sentiment:</strong> Positive ${topic.sentiment[0]}% · Neutral ${topic.sentiment[1]}% · Negative ${topic.sentiment[2]}%</p>
    <p>${safe(topic.summary)}</p>
    <ul>
      <li><strong>Positive:</strong> ${safe(topic.opinions.positive)} ${safe(supportive.name)} recorded the highest positive share at ${supportive.sentiment[0]}%.</li>
      <li><strong>Neutral:</strong> ${safe(topic.opinions.neutral)}</li>
      <li><strong>Negative:</strong> ${safe(topic.opinions.negative)} ${safe(critical.name)} recorded the highest negative share at ${critical.sentiment[2]}%.</li>
    </ul>
    <p><strong>Historical Overview:</strong> ${safe(topic.historyNote)} Latest day recorded <strong>${formatNumber(topic.recent.volume)}</strong> discussions (${movement} from previous day).</p>

    ${chartBlocks ? `<h2>Visual Charts</h2><div class="charts">${chartBlocks}</div>` : ""}

    <h2>Platform Breakdown</h2>
    <table>
      <thead><tr><th>Platform</th><th>Discussions</th><th>Interactions</th><th>Positive</th><th>Neutral</th><th>Negative</th></tr></thead>
      <tbody>${platformRows}</tbody>
    </table>
    <ul>${opinionItems}</ul>

    <h2>Daily Activity (${formatRange(sociqData.firstDate, sociqData.lastDate)})</h2>
    <table>
      <thead><tr><th>Date</th><th>Discussions</th><th>Interactions</th><th>Views</th></tr></thead>
      <tbody>${dailyRows}</tbody>
    </table>
  </main>
</body>
</html>`;
}

function downloadFinalReport(topic, sourcePage) {
  if (typeof sociqPdfReports !== "undefined") {
    return sociqPdfReports.downloadAndSave(topic, sourcePage || "topic");
  }
  var html = buildFinalReportHtml(topic);
  var blob = new Blob([html], { type: "text/html;charset=utf-8" });
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");
  link.href = url;
  link.download = "sociq-final-report-" + topic.id + ".html";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  return null;
}

function bindDownloadButton(topic, sourcePage) {
  var downloadBtn = document.getElementById("download-report");
  if (!downloadBtn) return;
  var defaultMarkup = downloadBtn.innerHTML;
  downloadBtn.onclick = function () {
    downloadFinalReport(topic, sourcePage);
    downloadBtn.textContent = "Saved as PDF";
    setTimeout(function () {
      if (document.body.contains(downloadBtn)) {
        downloadBtn.innerHTML = defaultMarkup;
      }
    }, 1800);
  };
}

function showTopic(topic, origin, root) {
  var rate = (topic.totals.engagement / topic.totals.views * 100).toFixed(1);
  var movement = (topic.change >= 0 ? "+" : "−") + Math.abs(topic.change) + "%";
  root.innerHTML = `${reportHeading(topic, false, origin)}
    <section class="metrics-grid" aria-label="Engagement statistics">
      ${metric("Total views", formatNumber(topic.totals.views), "Across the sample period")}
      ${metric("Interactions", formatNumber(topic.totals.engagement), "Reactions, replies, and shares")}
      ${metric("Engagement rate", rate + "%", "Interactions divided by views")}
      ${metric("Discussions", formatNumber(topic.totals.volume), movement + " on the latest day")}
    </section>
    <div class="report-grid">
      ${historyPanel(topic, "Discussion activity")}
      <section class="panel report-card" aria-labelledby="sentiment-title">
        <h2 id="sentiment-title">Sentiment distribution</h2><p>Share of discussions by sentiment</p>
        <div class="chart-frame compact"><canvas id="sentiment-chart" role="img" aria-label="Sentiment distribution for ${safe(topic.name)}"></canvas></div>
        <ul class="sentiment-list">
          <li><i class="key-dot positive" aria-hidden="true"></i> Positive <strong>${topic.sentiment[0]}%</strong></li>
          <li><i class="key-dot neutral" aria-hidden="true"></i> Neutral <strong>${topic.sentiment[1]}%</strong></li>
          <li><i class="key-dot negative" aria-hidden="true"></i> Negative <strong>${topic.sentiment[2]}%</strong></li>
        </ul>
      </section>
    </div>
    <div class="report-grid">
      <section class="panel report-card"><h2>Discussion summary</h2><p>${safe(topic.summary)}</p><ul>
        <li><strong>Positive.</strong> ${safe(topic.opinions.positive)}</li>
        <li><strong>Neutral.</strong> ${safe(topic.opinions.neutral)}</li>
        <li><strong>Negative.</strong> ${safe(topic.opinions.negative)}</li>
      </ul></section>
      <section class="panel report-card"><h2>Historical overview</h2><p>${safe(topic.historyNote)}</p><p>The latest day recorded <strong>${formatNumber(topic.recent.volume)}</strong> discussions, a <strong>${Math.abs(topic.change)}%</strong> ${topic.change >= 0 ? "increase" : "decrease"} from the previous day.</p></section>
    </div>`;
  var metricPref = typeof user !== "undefined" && user && user.preferences && user.preferences.chartMetric ? user.preferences.chartMetric : "volume";
  var historySelect = document.getElementById("history-metric");
  if (historySelect) historySelect.value = metricPref;
  sociqCharts.history("history-chart", topic, "history-metric");
  sociqCharts.sentiment("sentiment-chart", topic);
  bindDownloadButton(topic, "topic");
}

function showInsights(topic, origin, root) {
  var leader = topic.breakdown[0];
  var engager = leader;
  var supportive = leader;
  var critical = leader;
  var peak = topic.history[0];
  var rows = "";
  var opinions = "";
  for (var i = 0; i < topic.breakdown.length; i++) {
    var platform = topic.breakdown[i];
    if (platform.volume > leader.volume) leader = platform;
    if (platform.engagement > engager.engagement) engager = platform;
    if (platform.sentiment[0] > supportive.sentiment[0]) supportive = platform;
    if (platform.sentiment[2] > critical.sentiment[2]) critical = platform;
    rows += `<tr><th scope="row"><span class="platform-inline">${platformIcon(platform.id)}<span>${safe(platform.name)}</span></span></th>
      <td>${formatNumber(platform.volume)}</td><td>${formatNumber(platform.engagement)}</td>
      <td>${platform.sentiment[0]}%</td><td>${platform.sentiment[1]}%</td><td>${platform.sentiment[2]}%</td></tr>`;
    opinions += `<div><dt><span class="platform-inline">${platformIcon(platform.id)}<span>${safe(platform.name)}</span></span></dt><dd>${safe(platform.note)}</dd></div>`;
  }
  for (var i = 0; i < topic.history.length; i++) {
    if (topic.history[i].volume > peak.volume) peak = topic.history[i];
  }
  root.innerHTML = `${reportHeading(topic, true, origin)}
    <section class="metrics-grid" aria-label="Platform highlights">
      ${metric("Most active platform", `<span class="platform-inline">${platformIcon(leader.id)}<span>${safe(leader.name)}</span></span>`, formatNumber(leader.volume) + " discussions · " + leader.share + "% share")}
      ${metric("Most interactions", `<span class="platform-inline">${platformIcon(engager.id)}<span>${safe(engager.name)}</span></span>`, formatNumber(engager.engagement) + " interactions")}
      ${metric("Most positive audience", `<span class="platform-inline">${platformIcon(supportive.id)}<span>${safe(supportive.name)}</span></span>`, supportive.sentiment[0] + "% positive")}
      ${metric("Peak discussion day", formatDay(peak.date), formatNumber(peak.volume) + " discussions")}
    </section>
    <div class="report-grid even">
      <section class="panel report-card" aria-labelledby="comparison-title">
        <div class="chart-title-row"><div><h2 id="comparison-title">Platform comparison</h2><p>Volume and interactions on each platform</p></div>
          <label class="field"><span class="visually-hidden">Platform comparison metric</span><select id="platform-metric"><option value="volume">Discussions</option><option value="engagement">Interactions</option></select></label>
        </div>
        <div class="chart-frame"><canvas id="platform-chart" role="img" aria-label="Discussions by platform for ${safe(topic.name)}"></canvas></div>
      </section>
      <section class="panel report-card" aria-labelledby="platform-sentiment-title">
        <h2 id="platform-sentiment-title">Sentiment by platform</h2><p>Positive, neutral, and negative shares per platform</p>
        <div class="chart-frame"><canvas id="platform-sentiment-chart" role="img" aria-label="Sentiment by platform for ${safe(topic.name)}"></canvas></div>
      </section>
    </div>
    <section class="panel report-card">
      <h2>Platform references</h2><p>Activity and engagement across the platforms represented for this topic.</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Platform statistics table">
        <table class="stats-table">
          <thead><tr><th scope="col">Platform</th><th scope="col">Discussions</th><th scope="col">Interactions</th><th scope="col">Positive</th><th scope="col">Neutral</th><th scope="col">Negative</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
    <section class="panel report-card"><h2>Analytical findings</h2>
      <p>${safe(leader.name)} carried the largest share of discussion. ${safe(critical.name)} had the highest negative share at ${critical.sentiment[2]}%.</p>
      <p>${safe(topic.historyNote)}</p>
      <dl class="platform-opinions">${opinions}</dl>
    </section>
    <section class="panel report-card">
      <h2>Detailed sentiment insights</h2><ul>
        <li><strong>Positive.</strong> ${safe(topic.opinions.positive)} ${safe(supportive.name)} had the highest positive share at ${supportive.sentiment[0]}%.</li>
        <li><strong>Neutral.</strong> ${safe(topic.opinions.neutral)}</li>
        <li><strong>Negative.</strong> ${safe(topic.opinions.negative)} ${safe(critical.note)}</li>
      </ul>
    </section>`;
  var metricPref = typeof user !== "undefined" && user && user.preferences && user.preferences.chartMetric ? user.preferences.chartMetric : "volume";
  var platformSelect = document.getElementById("platform-metric");
  if (platformSelect) platformSelect.value = metricPref === "engagement" ? "engagement" : "volume";
  sociqCharts.platforms("platform-chart", topic, "platform-metric");
  sociqCharts.platformSentiment("platform-sentiment-chart", topic);
  bindDownloadButton(topic, "insights");
}
