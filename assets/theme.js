(function () {
  "use strict";

  const STORAGE_KEY = "reco-theme";
  const LIGHT_META = "#f6f8fc";
  const DARK_META = "#090d16";
  const root = document.documentElement;
  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  function getSavedTheme() {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {
      // Ignore storage errors in restricted browsing modes.
    }
  }

  function resolveInitialTheme() {
    const saved = getSavedTheme();
    if (saved) return saved;
    return mediaQuery && mediaQuery.matches ? "dark" : "light";
  }

  function updateMetaColor(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? DARK_META : LIGHT_META);
    }
  }

  function updateToggleButton(theme) {
    const button = document.getElementById("themeToggle");
    if (!button) return;
    const isDark = theme === "dark";
    button.setAttribute("aria-pressed", String(isDark));
    const label = isDark ? "تغییر به حالت روشن" : "تغییر به حالت تیره";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  }

  function applyTheme(theme, animate) {
    if (animate) {
      root.classList.add("theme-transition");
      window.setTimeout(function () {
        root.classList.remove("theme-transition");
      }, 280);
    }
    root.dataset.theme = theme;
    updateMetaColor(theme);
    updateToggleButton(theme);
  }

  // Apply immediately in <head> before paint to avoid theme flash.
  const initialTheme = resolveInitialTheme();
  applyTheme(initialTheme, false);

  document.addEventListener("DOMContentLoaded", function () {
    const currentTheme = root.dataset.theme || initialTheme;
    updateToggleButton(currentTheme);
    updateMetaColor(currentTheme);

    const button = document.getElementById("themeToggle");
    if (button) {
      button.addEventListener("click", function () {
        const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
        saveTheme(nextTheme);
        applyTheme(nextTheme, true);
      });
    }

    if (mediaQuery && typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", function (event) {
        if (getSavedTheme()) return;
        applyTheme(event.matches ? "dark" : "light", true);
      });
    }
  });
})();
