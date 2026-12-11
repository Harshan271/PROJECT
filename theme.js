"use strict";

var sociqTheme = (function () {
  var storageKey = "sociq.theme.v1";
  var listeners = [];

  var darkThemes = [
    {
      id: "midnight-indigo", name: "Midnight Indigo",
      bg: "#0F172A", surface: "#1E293B", surfaceHover: "#273549",
      border: "#334155", accent: "#818CF8", accentHover: "#A5B4FC",
      accentInk: "#0F172A", chartGrid: "#334155"
    },
    {
      id: "dark-business-teal", name: "Dark Business Teal",
      bg: "#12161E", surface: "#1C222D", surfaceHover: "#252D3B",
      border: "#2E384A", accent: "#2DD4BF", accentHover: "#5EEAD4",
      accentInk: "#091314", chartGrid: "#2E384A"
    },
    {
      id: "las-vegas-violet", name: "Las Vegas Violet",
      bg: "#0D0B1A", surface: "#181430", surfaceHover: "#221D42",
      border: "#312A5C", accent: "#A78BFA", accentHover: "#C4B5FD",
      accentInk: "#0D0B1A", chartGrid: "#312A5C"
    },
    {
      id: "neon-matrix-green", name: "Neon Matrix Green",
      bg: "#0E1113", surface: "#171C20", surfaceHover: "#20282D",
      border: "#2B363C", accent: "#4ADE80", accentHover: "#86EFAC",
      accentInk: "#07130B", chartGrid: "#2B363C"
    },
    {
      id: "norway-cyber-pink", name: "Norway Cyber Pink",
      bg: "#0D0E12", surface: "#171920", surfaceHover: "#21242E",
      border: "#303444", accent: "#E879F9", accentHover: "#F0ABFC",
      accentInk: "#130816", chartGrid: "#303444"
    },
    {
      id: "design-soul-orange", name: "Design Soul Orange",
      bg: "#0A0A0A", surface: "#161616", surfaceHover: "#222222",
      border: "#2E2E2E", accent: "#FB923C", accentHover: "#FDBA74",
      accentInk: "#140B04", chartGrid: "#2E2E2E"
    },
    {
      id: "cloudpeak-royal", name: "CloudPeak Royal Blue",
      bg: "#070B19", surface: "#111833", surfaceHover: "#192347",
      border: "#253363", accent: "#60A5FA", accentHover: "#93C5FD",
      accentInk: "#070B19", chartGrid: "#253363"
    },
    {
      id: "crimson-obsidian", name: "Crimson Obsidian",
      bg: "#110C0F", surface: "#1F161B", surfaceHover: "#2B1F26",
      border: "#3D2B35", accent: "#FB7185", accentHover: "#FDA4AF",
      accentInk: "#14090C", chartGrid: "#3D2B35"
    },
    {
      id: "amber-gold", name: "Amber Gold",
      bg: "#12100B", surface: "#1F1B12", surfaceHover: "#2B2519",
      border: "#3D3524", accent: "#FBBF24", accentHover: "#FCD34D",
      accentInk: "#12100B", chartGrid: "#3D3524"
    },
    {
      id: "arctic-cyan", name: "Arctic Cyan",
      bg: "#0B141A", surface: "#13222C", surfaceHover: "#1B303E",
      border: "#264254", accent: "#22D3EE", accentHover: "#67E8F9",
      accentInk: "#071317", chartGrid: "#264254"
    },
    {
      id: "emerald-forest", name: "Emerald Forest",
      bg: "#0B1510", surface: "#14241C", surfaceHover: "#1C3327",
      border: "#274736", accent: "#34D399", accentHover: "#6EE7B7",
      accentInk: "#07130E", chartGrid: "#274736"
    },
    {
      id: "steel-monochrome", name: "Steel Monochrome",
      bg: "#121316", surface: "#1D1F24", surfaceHover: "#282B32",
      border: "#363A43", accent: "#D4D4D8", accentHover: "#F4F4F5",
      accentInk: "#111215", chartGrid: "#363A43"
    },
    {
      id: "coral-sunset", name: "Coral Sunset",
      bg: "#150E10", surface: "#24181C", surfaceHover: "#312126",
      border: "#452E35", accent: "#F87171", accentHover: "#FCA5A5",
      accentInk: "#150B0B", chartGrid: "#452E35"
    },
    {
      id: "mint-graphite", name: "Mint Graphite",
      bg: "#0F1716", surface: "#182624", surfaceHover: "#213431",
      border: "#2D4743", accent: "#5EEAD4", accentHover: "#99F6E4",
      accentInk: "#0A1413", chartGrid: "#2D4743"
    },
    {
      id: "plum-velvet", name: "Plum Velvet",
      bg: "#140E1A", surface: "#22182C", surfaceHover: "#2E213B",
      border: "#412E54", accent: "#C084FC", accentHover: "#D8B4FE",
      accentInk: "#120A19", chartGrid: "#412E54"
    }
  ];

  var lightThemes = [
    {
      id: "royal-blue", name: "Cobalt Blue",
      top: "#D3E3FD", left: "#0B57D0", right: "#C2C7CE",
      bg: "#F3F6FC", surface: "#FFFFFF", surfaceHover: "#EAEFF9",
      border: "#C7D2E5", accentHover: "#0842A0", chartGrid: "#DCE3F0"
    },
    {
      id: "cool-silver", name: "Silver Blue",
      top: "#E2E2E6", left: "#0B57D0", right: "#C2C4C9",
      bg: "#F5F5F7", surface: "#FFFFFF", surfaceHover: "#ECECEF",
      border: "#D1D3D9", accentHover: "#0842A0", chartGrid: "#E2E4EA"
    },
    {
      id: "steel-blue", name: "Steel Blue",
      top: "#D3E3FD", left: "#2C5282", right: "#9BBDF9",
      bg: "#F2F6FC", surface: "#FFFFFF", surfaceHover: "#E8EFFA",
      border: "#C0D3F2", accentHover: "#1E3F6B", chartGrid: "#DCE6F6"
    },
    {
      id: "denim-slate", name: "Denim Slate",
      top: "#D8E2FF", left: "#475871", right: "#B4C5E4",
      bg: "#F4F6FA", surface: "#FFFFFF", surfaceHover: "#EAEFF7",
      border: "#C8D4E8", accentHover: "#354358", chartGrid: "#DDE4F0"
    },
    {
      id: "misty-teal", name: "Misty Slate",
      top: "#D6E7EC", left: "#45595E", right: "#B3C6CB",
      bg: "#F3F8F9", surface: "#FFFFFF", surfaceHover: "#E8F0F2",
      border: "#C4D5D9", accentHover: "#334448", chartGrid: "#DCE7EA"
    },
    {
      id: "mint-aqua", name: "Mint Aqua",
      top: "#B2F5EA", left: "#006A60", right: "#64D8CB",
      bg: "#F1FBF9", surface: "#FFFFFF", surfaceHover: "#E3F7F4",
      border: "#A7E3DA", accentHover: "#00524A", chartGrid: "#D3EFEA"
    },
    {
      id: "forest-sage", name: "Leaf Green",
      top: "#BDF0A8", left: "#335C28", right: "#95CA80",
      bg: "#F3FAF0", surface: "#FFFFFF", surfaceHover: "#E7F5E1",
      border: "#B7DEB0", accentHover: "#26471D", chartGrid: "#D8ECD2"
    },
    {
      id: "olive-moss", name: "Olive Moss",
      top: "#DCE6D3", left: "#4B5844", right: "#B6C3AD",
      bg: "#F5F8F3", surface: "#FFFFFF", surfaceHover: "#EBF0E7",
      border: "#CBD6C4", accentHover: "#394433", chartGrid: "#DFE7DA"
    },
    {
      id: "warm-gold", name: "Warm Gold",
      top: "#FBE178", left: "#614E00", right: "#D6BF56",
      bg: "#FCF9EC", surface: "#FFFFFF", surfaceHover: "#F8F1D5",
      border: "#E5D696", accentHover: "#4A3B00", chartGrid: "#EFE5BE"
    },
    {
      id: "apricot-terracotta", name: "Apricot",
      top: "#FCDAC2", left: "#854516", right: "#F8AD78",
      bg: "#FDF6F1", surface: "#FFFFFF", surfaceHover: "#FAECE2",
      border: "#EBC6AD", accentHover: "#68340F", chartGrid: "#F3DDD0"
    },
    {
      id: "warm-taupe", name: "Warm Sand",
      top: "#F5DACE", left: "#685247", right: "#D5B9AC",
      bg: "#FAF5F3", surface: "#FFFFFF", surfaceHover: "#F3E9E4",
      border: "#DFCBC1", accentHover: "#503E35", chartGrid: "#EDE0DA"
    },
    {
      id: "rose-coral", name: "Rose Coral",
      top: "#FFD8E4", left: "#7E354D", right: "#F89AB5",
      bg: "#FDF4F7", surface: "#FFFFFF", surfaceHover: "#FAE7EE",
      border: "#ECC0CE", accentHover: "#61273A", chartGrid: "#F4D9E2"
    },
    {
      id: "dusty-mauve", name: "Dusty Mauve",
      top: "#F5D9DE", left: "#674B52", right: "#D4B4BB",
      bg: "#FAF4F6", surface: "#FFFFFF", surfaceHover: "#F3E8EA",
      border: "#DFC7CC", accentHover: "#4F383E", chartGrid: "#ECDEE1"
    },
    {
      id: "orchid-pink", name: "Orchid Pink",
      top: "#FAD5F8", left: "#773E73", right: "#EE9CEB",
      bg: "#FCF4FC", surface: "#FFFFFF", surfaceHover: "#F7E8F6",
      border: "#E4BEE2", accentHover: "#5B2E58", chartGrid: "#F0D9EF"
    },
    {
      id: "soft-lavender", name: "Soft Lavender",
      top: "#EADBFB", left: "#5D4187", right: "#C9A7F5",
      bg: "#F8F4FC", surface: "#FFFFFF", surfaceHover: "#EFE7F9",
      border: "#D5C0EE", accentHover: "#473069", chartGrid: "#E6DAF5"
    }
  ];

  function hexToRgb(hex) {
    var clean = String(hex || "").replace("#", "");
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 129, g: 140, b: 248 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslHex(h, s, l) {
    s /= 100; l /= 100;
    var a = s * Math.min(l, 1 - l);
    function f(n) {
      var k = (n + h / 30) % 12;
      var c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return ("0" + Math.round(255 * c).toString(16)).slice(-2);
    }
    return "#" + f(0) + f(8) + f(4);
  }

  function customDarkPalette(hex) {
    var rgb = hexToRgb(hex);
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    var sat = Math.max(hsl.s, 45);
    return {
      id: "custom",
      name: "Custom Dark",
      bg: hslHex(hsl.h, Math.min(sat, 34), 7),
      surface: hslHex(hsl.h, Math.min(sat, 30), 12),
      surfaceHover: hslHex(hsl.h, Math.min(sat, 30), 17),
      border: hslHex(hsl.h, Math.min(sat, 26), 22),
      accent: hslHex(hsl.h, Math.min(sat + 15, 92), 68),
      accentHover: hslHex(hsl.h, Math.min(sat + 15, 92), 77),
      accentInk: "#090D16",
      chartGrid: hslHex(hsl.h, Math.min(sat, 26), 22)
    };
  }

  function customLightPalette(hex) {
    var rgb = hexToRgb(hex);
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    var sat = Math.max(hsl.s, 28);
    var accentL = Math.min(Math.max(hsl.l, 22), 34);
    var accent = hslHex(hsl.h, Math.min(sat + 10, 88), accentL);
    return {
      id: "custom",
      name: "Custom Light",
      top: hslHex(hsl.h, Math.min(sat, 72), 88),
      left: accent,
      right: hslHex(hsl.h, Math.min(sat, 65), 68),
      bg: hslHex(hsl.h, Math.min(sat, 50), 96),
      surface: "#FFFFFF",
      surfaceHover: hslHex(hsl.h, Math.min(sat, 55), 92),
      border: hslHex(hsl.h, Math.min(sat, 42), 82),
      accentHover: hslHex(hsl.h, Math.min(sat + 10, 88), Math.max(accentL - 7, 16)),
      chartGrid: hslHex(hsl.h, Math.min(sat, 35), 88)
    };
  }

  function findDark(id, customHex) {
    if (id === "custom") return customDarkPalette(customHex);
    for (var i = 0; i < darkThemes.length; i++) {
      if (darkThemes[i].id === id) return darkThemes[i];
    }
    return darkThemes[0];
  }

  function findLight(id, customHex) {
    if (id === "custom") return customLightPalette(customHex);
    for (var i = 0; i < lightThemes.length; i++) {
      if (lightThemes[i].id === id) return lightThemes[i];
    }
    return lightThemes[5];
  }

  function load() {
    var fallback = {
      mode: "dark",
      darkId: "midnight-indigo",
      customDarkHex: "#2DD4BF",
      lightId: "mint-aqua",
      customHex: "#006A60"
    };
    try {
      var raw = localStorage.getItem(storageKey);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        mode: parsed.mode === "light" ? "light" : "dark",
        darkId: parsed.darkId || fallback.darkId,
        customDarkHex: parsed.customDarkHex || fallback.customDarkHex,
        lightId: parsed.lightId || fallback.lightId,
        customHex: parsed.customHex || fallback.customHex
      };
    } catch (err) {
      return fallback;
    }
  }

  function tokensFor(state) {
    if (state.mode !== "light") {
      var d = findDark(state.darkId, state.customDarkHex);
      var drgb = hexToRgb(d.accent);
      return {
        bg: d.bg,
        surface: d.surface,
        surfaceHover: d.surfaceHover,
        chrome: d.surface,
        navActiveBg: d.bg,
        inputBg: d.bg,
        border: d.border,
        text: "#F8FAFC",
        muted: "#CBD5E1",
        accent: d.accent,
        accentHover: d.accentHover,
        accentInk: d.accentInk,
        positive: "#34D399",
        neutral: "#94A3B8",
        negative: "#F87171",
        chartGrid: d.chartGrid,
        chartFill: "rgba(" + drgb.r + ", " + drgb.g + ", " + drgb.b + ", 0.16)"
      };
    }
    var p = findLight(state.lightId, state.customHex);
    var rgb = hexToRgb(p.left);
    return {
      bg: p.bg,
      surface: p.surface,
      surfaceHover: p.surfaceHover,
      chrome: p.top,
      navActiveBg: p.surface,
      inputBg: "#FFFFFF",
      border: p.border,
      text: "#111827",
      muted: "#475569",
      accent: p.left,
      accentHover: p.accentHover,
      accentInk: "#FFFFFF",
      positive: "#059669",
      neutral: "#64748B",
      negative: "#DC2626",
      chartGrid: p.chartGrid,
      chartFill: "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.16)"
    };
  }

  function apply(state) {
    var current = state || load();
    var t = tokensFor(current);
    var root = document.documentElement;
    root.setAttribute("data-theme-mode", current.mode);
    root.style.colorScheme = current.mode;
    root.style.setProperty("--bg", t.bg);
    root.style.setProperty("--surface", t.surface);
    root.style.setProperty("--surface-hover", t.surfaceHover);
    root.style.setProperty("--chrome", t.chrome);
    root.style.setProperty("--nav-active-bg", t.navActiveBg);
    root.style.setProperty("--input-bg", t.inputBg);
    root.style.setProperty("--border", t.border);
    root.style.setProperty("--text", t.text);
    root.style.setProperty("--muted", t.muted);
    root.style.setProperty("--accent", t.accent);
    root.style.setProperty("--accent-hover", t.accentHover);
    root.style.setProperty("--accent-ink", t.accentInk);
    root.style.setProperty("--positive", t.positive);
    root.style.setProperty("--neutral", t.neutral);
    root.style.setProperty("--negative", t.negative);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", current.mode === "light" ? t.chrome : t.bg);
    return t;
  }

  function set(partial) {
    var next = load();
    if (partial.mode) next.mode = partial.mode === "light" ? "light" : "dark";
    if (partial.darkId) next.darkId = partial.darkId;
    if (partial.customDarkHex) next.customDarkHex = partial.customDarkHex;
    if (partial.lightId) next.lightId = partial.lightId;
    if (partial.customHex) next.customHex = partial.customHex;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (err) {
      // Ignore storage quota errors
    }
    var tokens = apply(next);
    syncAllPickers(next);
    for (var i = 0; i < listeners.length; i++) {
      listeners[i](next, tokens);
    }
    return next;
  }

  function eyedropperSvg(stroke) {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + stroke +
      '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/>' +
      '<path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3L15 6Z"/></svg>';
  }

  function pickerMarkup() {
    var state = load();

    var darkSwatches = "";
    for (var d = 0; d < darkThemes.length; d++) {
      var ditem = darkThemes[d];
      var dSelected = state.mode === "dark" && state.darkId === ditem.id;
      darkSwatches += '<button type="button" class="theme-tile theme-dark-tile' + (dSelected ? ' selected' : '') +
        '" data-dark-theme="' + ditem.id + '" title="' + ditem.name + '" aria-label="' + ditem.name +
        '" aria-pressed="' + dSelected + '">' +
        '<span class="theme-swatch" style="--sw-top:' + ditem.bg + ';--sw-left:' + ditem.accent + ';--sw-right:' + ditem.surface + '"></span>' +
        '<span class="theme-check" aria-hidden="true">✓</span></button>';
    }
    var customDarkSelected = state.mode === "dark" && state.darkId === "custom";
    darkSwatches += '<label class="theme-tile theme-dark-tile theme-custom-tile' + (customDarkSelected ? ' selected' : '') +
      '" data-custom-kind="dark" title="Custom dark color" aria-label="Custom dark color">' +
      '<input type="color" class="theme-color-input" data-custom-input="dark" value="' + state.customDarkHex + '" aria-label="Pick custom dark theme color">' +
      '<span class="theme-custom-circle" style="background-color:' + (customDarkSelected ? state.customDarkHex : '#818CF8') + '">' +
      eyedropperSvg('#090D16') + '</span>' +
      '<span class="theme-check" aria-hidden="true">✓</span></label>';

    var lightSwatches = "";
    for (var i = 0; i < lightThemes.length; i++) {
      var item = lightThemes[i];
      var selected = state.mode === "light" && state.lightId === item.id;
      lightSwatches += '<button type="button" class="theme-tile' + (selected ? ' selected' : '') +
        '" data-light-theme="' + item.id + '" title="' + item.name + '" aria-label="' + item.name +
        '" aria-pressed="' + selected + '">' +
        '<span class="theme-swatch" style="--sw-top:' + item.top + ';--sw-left:' + item.left + ';--sw-right:' + item.right + '"></span>' +
        '<span class="theme-check" aria-hidden="true">✓</span></button>';
    }
    var customLightSelected = state.mode === "light" && state.lightId === "custom";
    lightSwatches += '<label class="theme-tile theme-custom-tile' + (customLightSelected ? ' selected' : '') +
      '" data-custom-kind="light" title="Custom light color" aria-label="Custom light color">' +
      '<input type="color" class="theme-color-input" data-custom-input="light" value="' + state.customHex + '" aria-label="Pick custom light theme color">' +
      '<span class="theme-custom-circle" style="background-color:' + (customLightSelected ? state.customHex : '#64D8CB') + '">' +
      eyedropperSvg('#111827') + '</span>' +
      '<span class="theme-check" aria-hidden="true">✓</span></label>';

    return '<div class="theme-picker" data-theme-picker>' +
      '<div class="theme-mode-row" role="group" aria-label="Theme mode">' +
      '<button type="button" class="btn theme-mode-btn' + (state.mode === "dark" ? " active" : "") + '" data-theme-mode="dark" aria-pressed="' + (state.mode === "dark") + '">Dark</button>' +
      '<button type="button" class="btn theme-mode-btn' + (state.mode === "light" ? " active" : "") + '" data-theme-mode="light" aria-pressed="' + (state.mode === "light") + '">Light</button>' +
      '</div>' +
      '<div class="theme-group" data-theme-group="dark"' + (state.mode === "dark" ? '' : ' hidden') + '>' +
      '<p class="theme-group-label">Dark themes</p>' +
      '<div class="theme-grid">' + darkSwatches + '</div>' +
      '</div>' +
      '<div class="theme-group" data-theme-group="light"' + (state.mode === "light" ? '' : ' hidden') + '>' +
      '<p class="theme-group-label">Light themes</p>' +
      '<div class="theme-grid">' + lightSwatches + '</div>' +
      '</div></div>';
  }

  function syncAllPickers(state) {
    var pickers = document.querySelectorAll("[data-theme-picker]");
    for (var p = 0; p < pickers.length; p++) {
      var picker = pickers[p];
      var modeButtons = picker.querySelectorAll("[data-theme-mode]");
      for (var m = 0; m < modeButtons.length; m++) {
        var btnMode = modeButtons[m].getAttribute("data-theme-mode");
        var isMode = state.mode === btnMode;
        modeButtons[m].classList.toggle("active", isMode);
        modeButtons[m].setAttribute("aria-pressed", String(isMode));
      }

      var darkGroup = picker.querySelector('[data-theme-group="dark"]');
      var lightGroup = picker.querySelector('[data-theme-group="light"]');
      if (darkGroup) darkGroup.hidden = state.mode !== "dark";
      if (lightGroup) lightGroup.hidden = state.mode !== "light";

      var darkTiles = picker.querySelectorAll("[data-dark-theme]");
      for (var d = 0; d < darkTiles.length; d++) {
        var isDarkTile = state.mode === "dark" && darkTiles[d].getAttribute("data-dark-theme") === state.darkId;
        darkTiles[d].classList.toggle("selected", isDarkTile);
        darkTiles[d].setAttribute("aria-pressed", String(isDarkTile));
      }

      var lightTiles = picker.querySelectorAll("[data-light-theme]");
      for (var t = 0; t < lightTiles.length; t++) {
        var isLightTile = state.mode === "light" && lightTiles[t].getAttribute("data-light-theme") === state.lightId;
        lightTiles[t].classList.toggle("selected", isLightTile);
        lightTiles[t].setAttribute("aria-pressed", String(isLightTile));
      }

      var customDark = picker.querySelector('[data-custom-kind="dark"]');
      if (customDark) {
        var isCD = state.mode === "dark" && state.darkId === "custom";
        customDark.classList.toggle("selected", isCD);
        var dInput = customDark.querySelector(".theme-color-input");
        var dCircle = customDark.querySelector(".theme-custom-circle");
        if (dInput) dInput.value = state.customDarkHex;
        if (dCircle) dCircle.style.backgroundColor = isCD ? state.customDarkHex : "#818CF8";
      }

      var customLight = picker.querySelector('[data-custom-kind="light"]');
      if (customLight) {
        var isCL = state.mode === "light" && state.lightId === "custom";
        customLight.classList.toggle("selected", isCL);
        var lInput = customLight.querySelector(".theme-color-input");
        var lCircle = customLight.querySelector(".theme-custom-circle");
        if (lInput) lInput.value = state.customHex;
        if (lCircle) lCircle.style.backgroundColor = isCL ? state.customHex : "#64D8CB";
      }
    }
  }

  function bindPicker(root) {
    if (!root) return;
    var modeButtons = root.querySelectorAll("[data-theme-mode]");
    for (var m = 0; m < modeButtons.length; m++) {
      modeButtons[m].onclick = function () {
        set({ mode: this.getAttribute("data-theme-mode") });
      };
    }
    var darkTiles = root.querySelectorAll("[data-dark-theme]");
    for (var d = 0; d < darkTiles.length; d++) {
      darkTiles[d].onclick = function () {
        set({ mode: "dark", darkId: this.getAttribute("data-dark-theme") });
      };
    }
    var lightTiles = root.querySelectorAll("[data-light-theme]");
    for (var t = 0; t < lightTiles.length; t++) {
      lightTiles[t].onclick = function () {
        set({ mode: "light", lightId: this.getAttribute("data-light-theme") });
      };
    }
    var darkInput = root.querySelector('[data-custom-input="dark"]');
    if (darkInput) {
      darkInput.oninput = function () {
        set({ mode: "dark", darkId: "custom", customDarkHex: this.value });
      };
    }
    var lightInput = root.querySelector('[data-custom-input="light"]');
    if (lightInput) {
      lightInput.oninput = function () {
        set({ mode: "light", lightId: "custom", customHex: this.value });
      };
    }
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  apply();

  return {
    darkThemes: darkThemes,
    lightThemes: lightThemes,
    load: load,
    tokens: function () { return tokensFor(load()); },
    apply: apply,
    set: set,
    pickerMarkup: pickerMarkup,
    bindPicker: bindPicker,
    onChange: onChange
  };
})();
