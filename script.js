/* ===================================================================
   Project Alpha: script.js
   One config object controls every download link, version and size.
   Everything else wires up OS detection and the split download button.
   =================================================================== */

const DOWNLOADS = {
  mac:     { label: "Mac",     url: "https://github.com/shreetheman2011/projectAlphaSite/releases/download/v1.0.0/ProjectAlpha-mac.zip",     version: "1.0.0", size: "823 MB" },
  windows: { label: "Windows", url: "https://github.com/shreetheman2011/projectAlphaSite/releases/download/v1.0.0/ProjectAlpha-windows.zip", version: "1.0.0", size: "832 MB" }
};

/**
 * Pure platform detection, kept free of `navigator`/`window` so it can be
 * exercised with simulated inputs (see the bottom of this file for the
 * manual test run, and the README for how to re-run it).
 *
 * `info` mirrors the handful of navigator properties we actually read:
 *   { uaDataPlatform, platform, userAgent }
 *
 * Returns { platform: 'mac' | 'windows', supported: boolean }.
 * Only Mac and Windows are supported. Anything that doesn't clearly say
 * "mac" or "win" (phones, tablets, Linux, anything unrecognized) falls
 * back to Windows with `supported: false`, which shows a note in the UI.
 */
function detectPlatform(info) {
  const uaData = (info.uaDataPlatform || "").toLowerCase();
  const plat = (info.platform || "").toLowerCase();
  const ua = (info.userAgent || "").toLowerCase();

  const platformStr = uaData || plat;

  // "macintosh" (not just "mac") in the UA, because an iPhone's UA contains
  // the substring "like Mac OS X" and would otherwise false-positive.
  const looksLikeMac = platformStr.includes("mac") || ua.includes("macintosh");
  if (looksLikeMac) {
    return { platform: "mac", supported: true };
  }

  const looksLikeWindows = platformStr.includes("win") || ua.includes("windows");
  if (looksLikeWindows) {
    return { platform: "windows", supported: true };
  }

  return { platform: "windows", supported: false };
}

function readRealEnvironment() {
  const uaData = typeof navigator !== "undefined" ? navigator.userAgentData : undefined;
  return {
    uaDataPlatform: uaData?.platform,
    platform: typeof navigator !== "undefined" ? navigator.platform : "",
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : ""
  };
}

function iconMarkup(platformKey) {
  return platformKey === "mac"
    ? '<span class="icon-mac"></span>'
    : '<span class="icon-win"><span></span><span></span><span></span><span></span></span>';
}

function applyDownloadUI(result) {
  const main = DOWNLOADS[result.platform];
  const otherKey = result.platform === "mac" ? "windows" : "mac";
  const other = DOWNLOADS[otherKey];

  const dlMain = document.getElementById("dlMain");
  const dlIcon = document.getElementById("dlIcon");
  const dlLabel = document.getElementById("dlLabel");
  const dlMeta = document.getElementById("dlMeta");
  const dlAlt = document.getElementById("dlAlt");
  const dlFallbackNote = document.getElementById("dlFallbackNote");

  dlMain.href = main.url;
  dlMain.setAttribute("aria-label", `Download Project Alpha for ${main.label}`);
  dlIcon.innerHTML = iconMarkup(result.platform);
  dlLabel.textContent = `Download for ${main.label}`;
  dlMeta.textContent = `v${main.version} · ${main.size}`;

  dlAlt.href = other.url;
  dlAlt.textContent = `Download for ${other.label}`;

  dlFallbackNote.hidden = result.supported;
}

/* ---------- split-button dropdown ---------- */
function initDownloadMenu() {
  const toggle = document.getElementById("dlToggle");
  const menu = document.getElementById("dlMenu");
  const menuItems = () => Array.from(menu.querySelectorAll('[role="menuitem"]'));

  function openMenu(focusFirst) {
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (focusFirst) menuItems()[0]?.focus();
  }

  function closeMenu(returnFocus) {
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus) toggle.focus();
  }

  function isOpen() {
    return !menu.hidden;
  }

  toggle.addEventListener("click", () => {
    isOpen() ? closeMenu(false) : openMenu(false);
  });

  toggle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openMenu(true);
    } else if (e.key === "Escape" && isOpen()) {
      closeMenu(true);
    }
  });

  menu.addEventListener("keydown", (e) => {
    const items = menuItems();
    const currentIndex = items.indexOf(document.activeElement);

    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Tab") {
      closeMenu(false);
    }
  });

  document.addEventListener("click", (e) => {
    if (isOpen() && !e.target.closest("#dl")) {
      closeMenu(false);
    }
  });
}

function init() {
  const result = detectPlatform(readRealEnvironment());
  applyDownloadUI(result);
  initDownloadMenu();

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}

// Expose the pure function for the Node-based test run described in the
// README, without affecting browser behavior.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { detectPlatform };
}
