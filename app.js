"use strict";

var page = document.body.getAttribute("data-page");
var user;
var topicsPage = page === "topic" || page === "insights";
var workspace = page === "dashboard" || page === "trending" || topicsPage || page === "settings";
var params = new URLSearchParams(window.location.search);
var reportOrigin = params.get("from") || "";
var brand = '<a class="brand" href="index.html" aria-label="Sociq home"><img class="brand-logo" src="sociq-logo.png" alt=""><span>Sociq</span></a>';

function byId(id) {
  return document.getElementById(id);
}

function formatNumber(number) {
  return number.toLocaleString("en-US");
}

function formatCompact(number) {
  if (number < 1000) return formatNumber(number);
  return (number / 1000).toFixed(1) + "K";
}

function formatDay(date) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function formatRange(start, end) {
  return formatDay(start) + "–" + formatDay(end) + ", " + end.slice(0, 4);
}

function safe(value) {
  var element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function message(id, text, good) {
  var element = byId(id);
  element.textContent = text;
  element.className = good ? "form-feedback good" : "form-feedback";
  element.hidden = !text;
}

function initials(name) {
  var words = name.split(" ");
  var last = words.length > 1 ? words[words.length - 1].charAt(0) : "";
  return (words[0].charAt(0) + last).toUpperCase();
}

function watchPasswords() {
  var buttons = document.querySelectorAll("[data-password]");
  for (var index = 0; index < buttons.length; index++) {
    buttons[index].onclick = function () {
      var input = byId(this.getAttribute("data-password"));
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      this.textContent = show ? "Hide" : "Show";
      this.setAttribute("aria-pressed", show);
      this.setAttribute("aria-label", show ? "Hide password" : "Show password");
    };
  }
}

function showAuth() {
  var form = byId("auth-form");
  var resetForm = byId("reset-form");
  var forgotBtn = byId("forgot-password-btn");
  var backBtn = byId("back-to-login");
  var registerLink = byId("auth-register-link");
  var authHeading = byId("auth-heading");
  var authSummary = byId("auth-summary");
  watchPasswords();
  form.onsubmit = function (event) {
    event.preventDefault();
    var email = byId("email").value;
    var password = byId("password").value;
    var button = this.querySelector("button[type=submit]");
    var signingIn;
    message("auth-feedback", "");
    if (page === "register") {
      if (!byId("name").value.trim()) {
        message("auth-feedback", "Enter your name.");
        return;
      }
      if (password !== byId("confirm").value) {
        message("auth-feedback", "The passwords must match.");
        return;
      }
      signingIn = sociqAccounts.register(byId("name").value, email, password);
    } else {
      signingIn = sociqAccounts.login(email, password);
    }
    button.disabled = true;
    signingIn.then(goToDashboard).catch(function (error) {
      message("auth-feedback", error.message);
      button.disabled = false;
    });
  };
  if (forgotBtn && resetForm) {
    forgotBtn.onclick = function () {
      form.hidden = true;
      if (registerLink) registerLink.hidden = true;
      resetForm.hidden = false;
      if (authHeading) authHeading.textContent = "Reset password";
      if (authSummary) authSummary.textContent = "Enter your email and set a new password.";
      message("auth-feedback", "");
      message("reset-feedback", "");
      byId("reset-email").value = byId("email").value;
      if (byId("reset-email").value.trim()) byId("reset-password").focus();
      else byId("reset-email").focus();
    };
    backBtn.onclick = function () {
      resetForm.hidden = true;
      form.hidden = false;
      if (registerLink) registerLink.hidden = false;
      if (authHeading) authHeading.textContent = "Welcome back";
      if (authSummary) authSummary.textContent = "Sign in to your Sociq workspace.";
      message("reset-feedback", "");
      if (byId("reset-email").value.trim()) byId("email").value = byId("reset-email").value.trim();
      byId("password").focus();
    };
    resetForm.onsubmit = function (event) {
      event.preventDefault();
      var resetEmail = byId("reset-email").value;
      var next = byId("reset-password").value;
      var confirm = byId("reset-confirm").value;
      var submitBtn = resetForm.querySelector("button[type=submit]");
      message("reset-feedback", "");
      if (next !== confirm) {
        message("reset-feedback", "The new passwords must match.");
        return;
      }
      submitBtn.disabled = true;
      sociqAccounts.resetPassword(resetEmail, next).then(function () {
        resetForm.reset();
        resetForm.hidden = true;
        form.hidden = false;
        if (registerLink) registerLink.hidden = false;
        if (authHeading) authHeading.textContent = "Welcome back";
        if (authSummary) authSummary.textContent = "Sign in to your Sociq workspace.";
        byId("email").value = resetEmail.trim();
        byId("password").value = "";
        message("auth-feedback", "Password updated. Log in with your new password.", true);
        submitBtn.disabled = false;
        byId("password").focus();
      }).catch(function (error) {
        message("reset-feedback", error.message);
        submitBtn.disabled = false;
      });
    };
  }
}

function goToDashboard() {
  window.location.href = "dashboard.html";
}

function logout() {
  sociqAccounts.logout();
  window.location.replace("index.html");
}

function dashboardLink(state) {
  var source = new URLSearchParams(state);
  if (source.get("section") === "trending") return "trending.html";
  var filters = new URLSearchParams();
  var names = ["q", "from", "to", "platform"];
  for (var index = 0; index < names.length; index++) {
    var value = source.get(names[index]);
    if (value) filters.set(names[index], value);
  }
  var query = filters.toString() ? "?" + filters.toString() : "";
  return "dashboard.html" + query;
}

function topicLink(destination, topic, state) {
  var query = new URLSearchParams();
  query.set("id", topic.id);
  if (state) query.set("from", state);
  return destination + ".html?" + query.toString();
}

function avatarMarkup(altText) {
  return '<img class="avatar-img" src="jack-sparrow.svg" alt="' + safe(altText || "") + '">';
}

var navIcons = {
  dashboard: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  trending: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  settings: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  theme: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  reports: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  alerts: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
};

var reportsListenerBound = false;

function formatTimestamp(iso) {
  if (!iso) return "";
  var date = new Date(iso);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function renderReportsMenu() {
  var menu = byId("reports-menu");
  if (!menu || typeof sociqPdfReports === "undefined") return;
  var items = sociqPdfReports.list();
  var countEl = byId("reports-menu-count");
  if (countEl) {
    countEl.textContent = items.length ? String(items.length) : "";
    countEl.hidden = items.length === 0;
  }
  var box = byId("reports-menu-box");
  if (!box) return;
  var currentTopic = topicsPage ? sociqData.topic(params.get("id")) : null;
  var currentAction = currentTopic
    ? '<button type="button" class="btn btn-primary full reports-quick-btn" id="quick-download-pdf">Download current report</button>'
    : "";
  var listHtml = "";
  if (items.length) {
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var sourceLabel = item.sourcePage === "insights" ? "Digital Insights" : "Topic Analysis";
      listHtml += '<div class="reports-menu-item">' +
        '<div class="reports-menu-meta"><strong>' + safe(item.topicName) + '</strong>' +
        '<small class="muted">' + safe(sourceLabel) + ' · ' + safe(formatTimestamp(item.downloadedAt)) + ' · ' + safe(sociqPdfReports.formatBytes(item.sizeBytes)) + '</small></div>' +
        '<div class="reports-menu-actions">' +
        '<button type="button" class="btn btn-outline" data-pdf-open="' + safe(item.id) + '">Open</button>' +
        '<button type="button" class="btn btn-outline" data-pdf-download="' + safe(item.id) + '">Save</button>' +
        '<button type="button" class="btn btn-outline" data-pdf-remove="' + safe(item.id) + '" aria-label="Remove ' + safe(item.topicName) + ' PDF">Remove</button>' +
        '</div></div>';
    }
  } else {
    listHtml = '<p class="muted reports-menu-empty">No downloaded reports yet. Download a topic report to store it as a PDF here.</p>';
  }
  box.innerHTML =
    '<div class="reports-box-head"><strong>Download report</strong><a href="settings.html#reports">Settings</a></div>' +
    currentAction +
    '<div class="reports-menu-list">' + listHtml + '</div>';

  var quickBtn = byId("quick-download-pdf");
  if (quickBtn && currentTopic) {
    quickBtn.onclick = function () {
      sociqPdfReports.downloadAndSave(currentTopic, page === "insights" ? "insights" : "topic");
    };
  }
  var openBtns = box.querySelectorAll("[data-pdf-open]");
  for (var o = 0; o < openBtns.length; o++) {
    openBtns[o].onclick = function () {
      sociqPdfReports.openPdf(this.getAttribute("data-pdf-open"));
    };
  }
  var dlBtns = box.querySelectorAll("[data-pdf-download]");
  for (var d = 0; d < dlBtns.length; d++) {
    dlBtns[d].onclick = function () {
      sociqPdfReports.downloadStored(this.getAttribute("data-pdf-download"));
    };
  }
  var rmBtns = box.querySelectorAll("[data-pdf-remove]");
  for (var r = 0; r < rmBtns.length; r++) {
    rmBtns[r].onclick = function () {
      sociqPdfReports.remove(this.getAttribute("data-pdf-remove"));
    };
  }
}

function sideLink(label, icon, href, active, id) {
  return '<a id="' + id + '" class="side-link' + (active ? ' active" aria-current="page' : '') + '" href="' + safe(href) +
    '"><span class="side-icon" aria-hidden="true">' + icon + '</span>' + label + '</a>';
}

function mountWorkspace() {
  var fromTrending = topicsPage && new URLSearchParams(reportOrigin).get("section") === "trending";
  var heading = { dashboard: "Dashboard", trending: "Trending topics", topic: "Topic Analysis", insights: "Digital Insights", settings: "Settings" };
  var dashboard = dashboardLink(topicsPage && !fromTrending ? reportOrigin : "");
  var displayName = safe(user.name);
  var avatar = avatarMarkup("");
  var notices = "";
  if (user.preferences.trendNotices) {
    notices += '<p><a href="trending.html">View trending topics</a> for the latest sample date.</p>';
  }
  if (user.preferences.sampleNotices) notices += "<p>Sample data through " + formatDay(sociqData.lastDate) + ", 2026.</p>";
  if (!notices) notices = "<p>Workspace notifications are off.</p>";
  byId("workspace-nav").innerHTML =
    '<aside class="sidebar" id="sidebar">' + brand + '<p class="sidebar-label">Workspace</p><nav class="side-links" aria-label="Workspace">' +
    sideLink("Dashboard", navIcons.dashboard, dashboard, page === "dashboard" || (topicsPage && !fromTrending), "nav-dashboard") +
    sideLink("Trending topics", navIcons.trending, "trending.html", page === "trending" || fromTrending, "nav-trending") +
    sideLink("Settings", navIcons.settings, "settings.html", page === "settings", "nav-settings") +
    '</nav><div class="side-footer"><p class="sample-label"><span class="signal"></span> Sample data</p>' +
    '<a class="side-account" href="settings.html"><span class="avatar" aria-hidden="true">' + avatar +
    '</span><span class="account-name"><strong>' + displayName + '</strong><small>Profile settings</small></span></a></div></aside>' +
    '<header class="app-bar"><div class="app-bar-inner"><button class="btn btn-outline mobile-menu" id="menu" type="button" aria-expanded="false" aria-controls="sidebar">Menu</button>' +
    brand.replace('class="brand"', 'class="brand mobile-brand"') +
    '<div class="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>' + heading[page] + '</strong></div>' +
    '<div class="app-actions">' +
    '<details id="theme-menu"><summary class="theme-button action-summary" aria-label="Theme"><span class="summary-icon" aria-hidden="true">' + navIcons.theme + '</span>Theme</summary>' +
    '<div class="theme-box"><strong class="theme-box-title">Theme</strong>' +
    (typeof sociqTheme !== "undefined" ? sociqTheme.pickerMarkup() : "") +
    '</div></details>' +
    '<details id="reports-menu"><summary class="reports-button action-summary" aria-label="Download report"><span class="summary-icon" aria-hidden="true">' + navIcons.reports + '</span>Download report<span class="reports-count-pill" id="reports-menu-count" hidden></span></summary>' +
    '<div class="reports-box" id="reports-menu-box"></div></details>' +
    '<details id="alerts-menu"><summary class="notice-button action-summary" aria-label="Notifications"><span class="summary-icon" aria-hidden="true">' + navIcons.alerts + '</span>Alerts</summary>' +
    '<div class="notice-box"><strong>Notifications</strong>' + notices + '</div></details>' +
    '<a class="avatar" href="settings.html" aria-label="Profile settings for ' + displayName + '">' + avatarMarkup(user.name) + '</a></div></div></header>';
  if (typeof sociqTheme !== "undefined") sociqTheme.bindPicker(byId("theme-menu"));
  renderReportsMenu();
  if (!reportsListenerBound && typeof sociqPdfReports !== "undefined") {
    reportsListenerBound = true;
    sociqPdfReports.onChange(renderReportsMenu);
  }
  var themeMenu = byId("theme-menu");
  var reportsMenu = byId("reports-menu");
  var alertsMenu = byId("alerts-menu");
  themeMenu.ontoggle = function () {
    if (this.open) {
      if (reportsMenu) reportsMenu.open = false;
      if (alertsMenu) alertsMenu.open = false;
    }
  };
  if (reportsMenu) {
    reportsMenu.ontoggle = function () {
      if (this.open) {
        if (themeMenu) themeMenu.open = false;
        if (alertsMenu) alertsMenu.open = false;
      }
    };
  }
  alertsMenu.ontoggle = function () {
    if (this.open) {
      if (themeMenu) themeMenu.open = false;
      if (reportsMenu) reportsMenu.open = false;
    }
  };
  byId("menu").onclick = function () {
    var open = byId("sidebar").classList.toggle("open");
    this.setAttribute("aria-expanded", open);
  };
}

function addPlatforms(select) {
  if (!select || select.tagName !== "SELECT") return;
  for (var id in sociqData.platforms) {
    var option = document.createElement("option");
    option.value = id;
    option.textContent = sociqData.platforms[id];
    select.appendChild(option);
  }
}

function showDashboard() {
  var form = byId("search-form");
  byId("welcome").textContent = "Welcome, " + user.name.split(" ")[0] + ". Explore the latest sample discussions.";

  var pillsContainer = byId("platform-pills");
  function syncPlatformPills() {
    var active = form.elements.platform.value;
    var display = byId("platform-display");
    if (display) {
      display.value = active && sociqData.platforms[active] ? sociqData.platforms[active] : "All platforms";
    }
    if (!pillsContainer) return;
    var buttons = pillsContainer.querySelectorAll("[data-platform-pill]");
    for (var i = 0; i < buttons.length; i++) {
      var isMatch = buttons[i].getAttribute("data-platform-pill") === active;
      buttons[i].classList.toggle("active", isMatch);
      buttons[i].setAttribute("aria-pressed", String(isMatch));
    }
  }
  if (pillsContainer) {
    var pillHtml = '<button type="button" class="platform-pill" data-platform-pill="">All platforms</button>';
    for (var pid in sociqData.platforms) {
      pillHtml += '<button type="button" class="platform-pill" data-platform-pill="' + pid + '">' +
        platformIcon(pid) + '<span>' + safe(sociqData.platforms[pid]) + '</span></button>';
    }
    pillsContainer.innerHTML = pillHtml;
    var pillButtons = pillsContainer.querySelectorAll("[data-platform-pill]");
    for (var pb = 0; pb < pillButtons.length; pb++) {
      pillButtons[pb].onclick = function () {
        form.elements.platform.value = this.getAttribute("data-platform-pill");
        syncPlatformPills();
      };
    }
    form.elements.platform.onchange = syncPlatformPills;
  }
  syncPlatformPills();

  function readFilters() {
    return {
      q: form.elements.q.value.trim(),
      from: form.elements.from.value,
      to: form.elements.to.value,
      platform: form.elements.platform.value
    };
  }

  function updateSearch() {
    var filters = readFilters();
    message("search-feedback", "");
    if (filters.from && filters.to && filters.from > filters.to) {
      message("search-feedback", "The end date must be on or after the start date.");
      return;
    }
    var query = new URLSearchParams();
    for (var key in filters) {
      if (filters[key]) query.set(key, filters[key]);
    }
    var state = query.toString();
    window.history.replaceState(null, "", dashboardLink(state));
    var results = renderResults(filters, state);
    user = sociqAccounts.recordSearch(filters, results) || user;
    mountWorkspace();
  }

  function renderResults(filters, state) {
    var results = sociqData.search(filters);
    var cards = "";
    var total = 0;
    for (var index = 0; index < results.length; index++) {
      var item = results[index];
      var match = item.matches[0];
      var href = topicLink("topic", item.topic, state);
      total += item.matches.length;
      cards += '<a class="panel result-card" href="' + safe(href) + '"><div><h3>' + safe(item.topic.name) +
        '</h3><p>' + safe(match.text) + '</p><p class="result-meta">' + platformIcon(match.platform) + '<span>' +
        safe(sociqData.platforms[match.platform]) + ' · ' + formatDay(match.date) +
        '</span></p></div><span class="quiet-tag">' + item.matches.length + (item.matches.length === 1 ? " match" : " matches") + '</span></a>';
    }
    byId("search-results").hidden = false;
    byId("results-count").textContent = total + (total === 1 ? " matching sample discussion" : " matching sample discussions") +
      " across " + results.length + (results.length === 1 ? " topic" : " topics");
    byId("results-list").innerHTML = cards || '<div class="panel empty"><h3>No matching discussions</h3><p>Try a different keyword, date range, or platform.</p></div>';
    return results;
  }

  var hasFilters = params.has("q") || params.has("from") || params.has("to") || params.has("platform");
  form.elements.q.value = params.get("q") || "";
  form.elements.from.value = params.get("from") || "";
  form.elements.to.value = params.get("to") || "";
  form.elements.platform.value = hasFilters ? params.get("platform") || "" : user.preferences.platform;
  syncPlatformPills();
  if (hasFilters) renderResults(readFilters(), window.location.search.slice(1));
  function openDatePicker(input) {
    if (input && typeof input.showPicker === "function") {
      try {
        input.showPicker();
      } catch (err) {}
    }
  }
  form.elements.from.onclick = function () { openDatePicker(this); };
  form.elements.to.onclick = function () { openDatePicker(this); };
  form.onsubmit = function (event) {
    event.preventDefault();
    updateSearch();
  };
  byId("clear-search").onclick = function () {
    form.reset();
    form.elements.platform.value = "";
    syncPlatformPills();
    window.history.replaceState(null, "", "dashboard.html");
    byId("search-results").hidden = true;
    message("search-feedback", "");
    mountWorkspace();
    form.elements.q.focus();
  };
}

function showTrending() {
  byId("trending-date").textContent = formatDay(sociqData.lastDate);
  var topics = sociqData.trending();
  var cards = "";
  for (var index = 0; index < topics.length; index++) {
    var item = topics[index];
    var sign = item.change >= 0 ? "+" : "−";
    var trendClass = item.change >= 0 ? "trend-up" : "trend-down";
    var href = topicLink("topic", item, "section=trending");
    var platformIconsHtml = "";
    for (var p = 0; p < item.breakdown.length; p++) {
      platformIconsHtml += platformIcon(item.breakdown[p].id, item.breakdown[p].name);
    }
    cards += '<a class="panel topic-card" href="' + safe(href) + '"><div class="card-top">' +
      '<span class="tag tag-' + (item.color || "slate") + '">' + safe(item.category) + '</span>' +
      '<span class="' + trendClass + '" title="Discussion change since previous day">' + sign + Math.abs(item.change) + '%</span></div>' +
      '<h3>' + safe(item.name) + '</h3><p>' + safe(item.description) + '</p>' +
      '<div class="card-facts"><strong>' + formatNumber(item.recent.volume) + '</strong> discussions · <strong>' +
      formatNumber(item.recent.engagement) + '</strong> interactions</div>' +
      '<div class="card-platforms" aria-label="Platforms">' + platformIconsHtml + '</div>' +
      '<div class="card-foot"><time datetime="' + sociqData.lastDate + '">' + formatDay(sociqData.lastDate) +
      '</time><span>Topic analysis</span></div></a>';
  }
  byId("topics").innerHTML = cards;
}

function showReport() {
  var root = byId(page + "-content");
  var topic = sociqData.topic(params.get("id"));
  if (!topic) {
    var fromTrending = new URLSearchParams(reportOrigin).get("section") === "trending";
    root.innerHTML = '<section class="panel empty"><h1>Topic unavailable</h1><p>Choose a sample topic from the workspace.</p>' +
      '<a class="btn btn-primary" href="' + safe(dashboardLink(reportOrigin)) + '">' +
      (fromTrending ? "Back to Trending topics" : "Back to Dashboard") + '</a></section>';
    return;
  }
  document.title = topic.name + " · " + (page === "topic" ? "Topic Analysis" : "Digital Insights") + " · Sociq";
  if (page === "topic") showTopic(topic, reportOrigin, root);
  else showInsights(topic, reportOrigin, root);
}

function showSettings() {
  var profile = byId("profile-form");
  var password = byId("password-form");
  var preferences = byId("preferences-form");
  addPlatforms(byId("settings-platform"));

  function showProfile() {
    byId("settings-avatar").innerHTML = avatarMarkup(user.name);
    byId("settings-identity").textContent = user.name + " · " + user.email;
    profile.elements.name.value = user.name;
    profile.elements.email.value = user.email;
    profile.elements.bio.value = user.bio;
  }

  showProfile();
  watchPasswords();
  var settingsTheme = byId("settings-theme-picker");
  if (settingsTheme && typeof sociqTheme !== "undefined") {
    settingsTheme.innerHTML = sociqTheme.pickerMarkup();
    sociqTheme.bindPicker(settingsTheme);
  }
  var tabs = document.querySelectorAll("[data-settings-tab]");
  var panels = document.querySelectorAll("[data-settings-panel]");

  function openSettingsTab(tabName, updateHash) {
    var activeName = "profile";
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("data-settings-tab") === tabName) {
        activeName = tabName;
        break;
      }
    }
    for (var t = 0; t < tabs.length; t++) {
      var isTab = tabs[t].getAttribute("data-settings-tab") === activeName;
      tabs[t].classList.toggle("active", isTab);
      tabs[t].setAttribute("aria-selected", String(isTab));
    }
    for (var p = 0; p < panels.length; p++) {
      var isPanel = panels[p].getAttribute("data-settings-panel") === activeName;
      panels[p].hidden = !isPanel;
    }
    if (updateHash) window.history.replaceState(null, "", "settings.html#" + activeName);
  }

  for (var i = 0; i < tabs.length; i++) {
    tabs[i].onclick = function () {
      openSettingsTab(this.getAttribute("data-settings-tab"), true);
    };
  }
  openSettingsTab(window.location.hash.replace("#", "") || "profile", false);
  window.onhashchange = function () {
    openSettingsTab(window.location.hash.replace("#", "") || "profile", false);
  };

  preferences.elements.platform.value = user.preferences.platform;
  preferences.elements["chart-metric"].value = user.preferences.chartMetric || "volume";
  preferences.elements["trend-notices"].checked = user.preferences.trendNotices;
  preferences.elements["sample-notices"].checked = user.preferences.sampleNotices;
  profile.onsubmit = function (event) {
    event.preventDefault();
    try {
      user = sociqAccounts.updateProfile(profile.elements.name.value, profile.elements.email.value, profile.elements.bio.value);
      showProfile();
      mountWorkspace();
      message("profile-feedback", "Profile saved.", true);
    } catch (error) {
      message("profile-feedback", error.message);
    }
  };
  password.onsubmit = function (event) {
    event.preventDefault();
    var button = password.querySelector("button[type=submit]");
    var next = byId("new").value;
    if (next !== byId("confirm").value) {
      message("password-feedback", "The new passwords must match.");
      return;
    }
    button.disabled = true;
    sociqAccounts.updatePassword(byId("current").value, next).then(function () {
      password.reset();
      message("password-feedback", "Password updated.", true);
      button.disabled = false;
    }).catch(function (error) {
      message("password-feedback", error.message);
      button.disabled = false;
    });
  };
  preferences.onsubmit = function (event) {
    event.preventDefault();
    try {
      user = sociqAccounts.updatePreferences({
        platform: preferences.elements.platform.value,
        chartMetric: preferences.elements["chart-metric"].value,
        trendNotices: preferences.elements["trend-notices"].checked,
        sampleNotices: preferences.elements["sample-notices"].checked
      });
      mountWorkspace();
      message("preferences-feedback", "Preferences saved.", true);
    } catch (error) {
      message("preferences-feedback", error.message);
    }
  };
  function formatSearchLabel(filters) {
    var parts = [];
    if (filters.q) parts.push('Keyword: "' + filters.q + '"');
    if (filters.platform && sociqData.platforms[filters.platform]) parts.push(sociqData.platforms[filters.platform]);
    if (filters.from && filters.to) parts.push(formatDay(filters.from) + " – " + formatDay(filters.to));
    else if (filters.from) parts.push("From " + formatDay(filters.from));
    else if (filters.to) parts.push("Through " + formatDay(filters.to));
    return parts.length ? parts.join(" · ") : "All discussions";
  }

  function renderSavedReports() {
    var container = byId("settings-reports-list");
    var clearBtn = byId("clear-pdf-reports");
    if (!container || typeof sociqPdfReports === "undefined") return;
    var items = sociqPdfReports.list();
    if (clearBtn) clearBtn.hidden = items.length === 0;
    if (!items.length) {
      container.innerHTML = '<div class="history-empty"><p class="muted">No downloaded reports yet. Open any topic report and click Download report to save it as a PDF here.</p>' +
        '<a class="btn btn-primary" href="trending.html">Browse trending topics</a></div>';
      return;
    }
    var html = "";
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var sourceLabel = item.sourcePage === "insights" ? "Digital Insights" : "Topic Analysis";
      var reportHref = (item.sourcePage === "insights" ? "insights.html" : "topic.html") + "?id=" + encodeURIComponent(item.topicId);
      html += '<article class="history-item">' +
        '<div class="history-item-head"><div>' +
        '<div class="reports-item-title"><strong>' + safe(item.topicName) + '</strong><span class="pdf-badge">PDF</span></div>' +
        '<small class="muted">' + safe(item.category) + ' · ' + safe(sourceLabel) + ' · ' + safe(formatTimestamp(item.downloadedAt)) + ' · ' + safe(sociqPdfReports.formatBytes(item.sizeBytes)) + '</small>' +
        '<small class="muted">' + safe(item.filename) + '</small></div>' +
        '<div class="history-item-actions">' +
        '<button class="btn btn-primary" type="button" data-settings-pdf-open="' + safe(item.id) + '">Open PDF</button>' +
        '<button class="btn btn-outline" type="button" data-settings-pdf-download="' + safe(item.id) + '">Download</button>' +
        '<a class="btn btn-outline" href="' + safe(reportHref) + '">View topic</a>' +
        '<button class="btn btn-outline" type="button" data-settings-pdf-remove="' + safe(item.id) + '">Remove</button>' +
        '</div></div></article>';
    }
    container.innerHTML = html;
    var openBtns = container.querySelectorAll("[data-settings-pdf-open]");
    for (var o = 0; o < openBtns.length; o++) {
      openBtns[o].onclick = function () {
        sociqPdfReports.openPdf(this.getAttribute("data-settings-pdf-open"));
      };
    }
    var dlBtns = container.querySelectorAll("[data-settings-pdf-download]");
    for (var d = 0; d < dlBtns.length; d++) {
      dlBtns[d].onclick = function () {
        sociqPdfReports.downloadStored(this.getAttribute("data-settings-pdf-download"));
      };
    }
    var rmBtns = container.querySelectorAll("[data-settings-pdf-remove]");
    for (var r = 0; r < rmBtns.length; r++) {
      rmBtns[r].onclick = function () {
        sociqPdfReports.remove(this.getAttribute("data-settings-pdf-remove"));
      };
    }
  }

  function renderHistory() {
    var container = byId("settings-history-list");
    var clearBtn = byId("clear-history");
    var history = Array.isArray(user.searchHistory) ? user.searchHistory : [];
    clearBtn.hidden = history.length === 0;
    if (!history.length) {
      container.innerHTML = '<div class="history-empty"><p class="muted">No previously searched topics yet. Search on the Dashboard to record your searches here.</p>' +
        '<a class="btn btn-primary" href="dashboard.html">Go to Dashboard</a></div>';
      return;
    }
    var html = "";
    for (var i = 0; i < history.length; i++) {
      var entry = history[i];
      var query = new URLSearchParams();
      if (entry.filters.q) query.set("q", entry.filters.q);
      if (entry.filters.from) query.set("from", entry.filters.from);
      if (entry.filters.to) query.set("to", entry.filters.to);
      if (entry.filters.platform) query.set("platform", entry.filters.platform);
      var state = query.toString();
      var searchHref = dashboardLink(state);
      var topicChips = "";
      if (entry.topics && entry.topics.length) {
        for (var t = 0; t < entry.topics.length; t++) {
          var item = entry.topics[t];
          var topicHref = topicLink("topic", item, state);
          topicChips += '<a class="history-topic-link" href="' + safe(topicHref) + '">' +
            '<strong>' + safe(item.name) + '</strong>' +
            '<small>' + safe(item.category) + ' · ' + item.matches + (item.matches === 1 ? ' match' : ' matches') + '</small></a>';
        }
      } else {
        topicChips = '<p class="muted">No matching topics found for this search.</p>';
      }
      html += '<article class="history-item">' +
        '<div class="history-item-head"><div><strong>' + safe(formatSearchLabel(entry.filters)) + '</strong>' +
        '<small class="muted">' + safe(formatTimestamp(entry.searchedAt)) + ' · ' + entry.topics.length + (entry.topics.length === 1 ? ' topic' : ' topics') + '</small></div>' +
        '<div class="history-item-actions"><a class="btn btn-outline" href="' + safe(searchHref) + '">Open search</a>' +
        '<button class="btn btn-outline" type="button" data-remove-history="' + i + '" aria-label="Remove search from history">Remove</button></div></div>' +
        '<div class="history-topics">' + topicChips + '</div></article>';
    }
    container.innerHTML = html;
    var removeButtons = container.querySelectorAll("[data-remove-history]");
    for (var r = 0; r < removeButtons.length; r++) {
      removeButtons[r].onclick = function () {
        var idx = parseInt(this.getAttribute("data-remove-history"), 10);
        user = sociqAccounts.removeSearch(idx);
        renderHistory();
      };
    }
  }

  byId("clear-history").onclick = function () {
    user = sociqAccounts.clearHistory();
    renderHistory();
  };

  var clearReportsBtn = byId("clear-pdf-reports");
  if (clearReportsBtn && typeof sociqPdfReports !== "undefined") {
    clearReportsBtn.onclick = function () {
      sociqPdfReports.clear();
    };
  }
  if (typeof sociqPdfReports !== "undefined") {
    sociqPdfReports.onChange(renderSavedReports);
  }

  renderHistory();
  renderSavedReports();
  document.querySelector("[data-logout]").onclick = logout;
}

if (workspace) {
  user = sociqAccounts.current();
  if (!user) {
    window.location.replace("login.html");
  } else {
    document.body.hidden = false;
    mountWorkspace();
    if (page === "dashboard") showDashboard();
    if (page === "trending") showTrending();
    if (topicsPage) showReport();
    if (page === "settings") showSettings();
  }
  window.onpageshow = function (event) {
    if (event.persisted && !sociqAccounts.current()) window.location.replace("login.html");
  };

} else {
  showAuth();
}
