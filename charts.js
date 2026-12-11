"use strict";

// Chart.js draws these charts. The numbers still come from data.js.
var sociqCharts = {
  instances: [],

  tokens: function () {
    if (typeof sociqTheme !== "undefined") return sociqTheme.tokens();
    return {
      surface: "#1E293B", text: "#F8FAFC", muted: "#CBD5E1",
      accent: "#818CF8", positive: "#34D399", neutral: "#94A3B8", negative: "#F87171",
      chartGrid: "#334155", chartFill: "rgba(129, 140, 248, 0.16)"
    };
  },

  draw: function (id, type, labels, datasets, options, kind) {
    var canvas = document.getElementById(id);
    if (typeof Chart !== "function") {
      canvas.hidden = true;
      var note = document.createElement("p");
      note.className = "chart-unavailable";
      note.textContent = "The chart is unavailable. Values are listed in the report.";
      canvas.parentElement.appendChild(note);
      return;
    }
    var t = this.tokens();
    Chart.defaults.color = t.muted;
    Chart.defaults.font.family = '"Segoe UI", system-ui, sans-serif';
    options.responsive = true;
    options.maintainAspectRatio = false;
    options.animation = false;
    options.plugins.tooltip = {
      backgroundColor: t.surface,
      titleColor: t.text,
      bodyColor: t.muted,
      borderColor: t.accent,
      borderWidth: 1
    };
    var chart = new Chart(canvas, {
      type: type,
      data: { labels: labels, datasets: datasets },
      options: options
    });
    this.instances.push({ chart: chart, kind: kind });
    return chart;
  },

  axes: function () {
    var t = this.tokens();
    return {
      x: { grid: { display: false }, ticks: { maxRotation: 0 } },
      y: { beginAtZero: true, grid: { color: t.chartGrid } }
    };
  },

  refreshTheme: function () {
    var t = this.tokens();
    Chart.defaults.color = t.muted;
    for (var i = 0; i < this.instances.length; i++) {
      var item = this.instances[i];
      var chart = item.chart;
      chart.options.plugins.tooltip.backgroundColor = t.surface;
      chart.options.plugins.tooltip.titleColor = t.text;
      chart.options.plugins.tooltip.bodyColor = t.muted;
      chart.options.plugins.tooltip.borderColor = t.accent;
      if (chart.options.scales) {
        if (chart.options.scales.x && chart.options.scales.x.ticks) chart.options.scales.x.ticks.color = t.muted;
        if (chart.options.scales.y) {
          if (chart.options.scales.y.ticks) chart.options.scales.y.ticks.color = t.muted;
          if (chart.options.scales.y.grid) chart.options.scales.y.grid.color = t.chartGrid;
        }
      }
      if (chart.options.plugins.legend && chart.options.plugins.legend.labels) {
        chart.options.plugins.legend.labels.color = t.muted;
      }
      if (item.kind === "history") {
        chart.data.datasets[0].borderColor = t.accent;
        chart.data.datasets[0].backgroundColor = t.chartFill;
      } else if (item.kind === "sentiment") {
        chart.data.datasets[0].backgroundColor = [t.positive, t.neutral, t.negative];
        chart.data.datasets[0].borderColor = [t.surface, t.surface, t.surface];
      } else if (item.kind === "platforms") {
        chart.data.datasets[0].backgroundColor = t.accent;
      } else if (item.kind === "platformSentiment") {
        chart.data.datasets[0].backgroundColor = t.positive;
        chart.data.datasets[1].backgroundColor = t.neutral;
        chart.data.datasets[2].backgroundColor = t.negative;
        chart.data.datasets[2].borderColor = t.surface;
      }
      chart.update();
    }
  },

  history: function (id, topic, controlId) {
    var t = this.tokens();
    var labels = [];
    var totals = { volume: [], engagement: [], views: [] };
    var titles = { volume: "Discussions", engagement: "Interactions", views: "Views" };
    for (var i = 0; i < topic.history.length; i++) {
      var day = topic.history[i];
      labels.push(formatDay(day.date));
      totals.volume.push(day.volume);
      totals.engagement.push(day.engagement);
      totals.views.push(day.views);
    }
    var select = controlId ? document.getElementById(controlId) : null;
    var initial = select && totals[select.value] ? select.value : "volume";
    var chart = this.draw(id, "line", labels, [{
      label: titles[initial],
      data: totals[initial],
      borderColor: t.accent,
      backgroundColor: t.chartFill,
      borderWidth: 2,
      pointRadius: 3,
      tension: 0.26,
      fill: true
    }], { scales: this.axes(), plugins: { legend: { display: false } } }, "history");
    if (chart && select) {
      chart.canvas.setAttribute("aria-label", titles[initial] + " by day for " + topic.name);
      select.onchange = function () {
        chart.data.datasets[0].label = titles[this.value];
        chart.data.datasets[0].data = totals[this.value];
        chart.canvas.setAttribute("aria-label", titles[this.value] + " by day for " + topic.name);
        chart.update();
      };
    }
  },

  sentiment: function (id, topic) {
    var t = this.tokens();
    this.draw(id, "doughnut", ["Positive", "Neutral", "Negative"], [{
      data: topic.sentiment,
      backgroundColor: [t.positive, t.neutral, t.negative],
      borderColor: [t.surface, t.surface, t.surface], borderWidth: 2, hoverOffset: 7
    }], { cutout: "70%", plugins: { legend: { display: false } } }, "sentiment");
  },

  platformNames: function (topic) {
    var names = [];
    for (var i = 0; i < topic.breakdown.length; i++) {
      var platform = topic.breakdown[i];
      names.push(platform.id === "x" ? "X" : platform.name);
    }
    return names;
  },

  platforms: function (id, topic, controlId) {
    var t = this.tokens();
    var volumes = [];
    var interactions = [];
    for (var i = 0; i < topic.breakdown.length; i++) {
      volumes.push(topic.breakdown[i].volume);
      interactions.push(topic.breakdown[i].engagement);
    }
    var select = controlId ? document.getElementById(controlId) : null;
    var initialDiscussion = !select || select.value !== "engagement";
    var initialLabel = initialDiscussion ? "Discussions" : "Interactions";
    var chart = this.draw(id, "bar", this.platformNames(topic), [{
      label: initialLabel, data: initialDiscussion ? volumes : interactions,
      backgroundColor: t.accent,
      maxBarThickness: 48, borderRadius: 5
    }], { scales: this.axes(), plugins: { legend: { display: false } } }, "platforms");
    if (chart && select) {
      chart.canvas.setAttribute("aria-label", initialLabel + " by platform for " + topic.name);
      select.onchange = function () {
        var discussion = this.value === "volume";
        var label = discussion ? "Discussions" : "Interactions";
        chart.data.datasets[0].label = label;
        chart.data.datasets[0].data = discussion ? volumes : interactions;
        chart.canvas.setAttribute("aria-label", label + " by platform for " + topic.name);
        chart.update();
      };
    }
  },

  platformSentiment: function (id, topic) {
    var t = this.tokens();
    var positive = [];
    var neutral = [];
    var negative = [];
    for (var i = 0; i < topic.breakdown.length; i++) {
      positive.push(topic.breakdown[i].sentiment[0]);
      neutral.push(topic.breakdown[i].sentiment[1]);
      negative.push(topic.breakdown[i].sentiment[2]);
    }
    var axes = this.axes();
    axes.x.stacked = true;
    axes.y.stacked = true;
    axes.y.max = 100;
    this.draw(id, "bar", this.platformNames(topic), [
      { label: "Positive %", data: positive, backgroundColor: t.positive, maxBarThickness: 43 },
      { label: "Neutral %", data: neutral, backgroundColor: t.neutral, maxBarThickness: 43 },
      { label: "Negative %", data: negative, backgroundColor: t.negative, borderColor: t.surface, borderWidth: 1, maxBarThickness: 43 }
    ], { scales: axes, plugins: { legend: { position: "bottom" } } }, "platformSentiment");
  }
};

if (typeof sociqTheme !== "undefined") {
  sociqTheme.onChange(function () {
    sociqCharts.refreshTheme();
  });
}
