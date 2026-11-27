(function initLayoutAndTheme() {
  // путь к PNG-картинке для иконки вкладки браузера
  const FAVICON_URL = "../assets/characters/Bun/!battle_bun_bunny.png";

  function setBrowserFavicon(iconUrl) {
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      document.head.appendChild(link);
    }
    link.href = iconUrl;
  }

  // Мгновенно устанавливаем иконку вкладки при загрузке скрипта
  setBrowserFavicon(FAVICON_URL);

  const savedTheme = localStorage.getItem("omori_theme") || "light";
  const isDark = savedTheme === "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  const bulbHTML = `
    <div class="hanging-bulb" title="Лампочка над головой...">
      <div class="hanging-bulb__cord"></div>
      <div class="hanging-bulb__glass"></div>
    </div>
  `;

  const headerHTML = `
    <header class="header">
      <div class="header__inner">
        <a href="index.html" class="header__logo">
          ${isDark ? "BLACK SPACE" : "WHITE SPACE"} // OMORI
        </a>
        <nav class="nav">
          <ul class="nav__list">
            <li><a href="index.html" class="nav__link ${currentPage === 'index.html' ? 'nav__link--active' : ''}">Комната</a></li>
            <li><a href="all_characters.html" class="nav__link ${currentPage === 'all_characters.html' ? 'nav__link--active' : ''}">Скетчбук</a></li>
            <li><a href="catalog.html" class="nav__link ${currentPage === 'catalog.html' ? 'nav__link--active' : ''}">Двери и миры</a></li>
            <li><a href="about.html" class="nav__link ${currentPage === 'about.html' ? 'nav__link--active' : ''}">О проекте</a></li>
            <li>
              <button type="button" id="nav-theme-toggle" class="btn btn--sm" title="Сменить тему сайта">
                ${isDark ? "☀ WHITE SPACE" : "☾ BLACK SPACE"}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  `;

  // Вставляем шапку и лампочку сразу до отрисовки <main>
  document.body.insertAdjacentHTML("afterbegin", headerHTML);
  document.body.insertAdjacentHTML("afterbegin", bulbHTML);

  function updateThemeUI(theme) {
    const dark = theme === "dark";
    const label = dark ? "BLACK SPACE" : "WHITE SPACE";

    const navBtn = document.getElementById("nav-theme-toggle");
    if (navBtn) navBtn.textContent = dark ? "☀ WHITE SPACE" : "☾ BLACK SPACE";

    const logo = document.querySelector(".header__logo");
    if (logo) logo.textContent = `${label} // OMORI`;

    const footerBadge = document.querySelector(".footer__badge");
    if (footerBadge) footerBadge.textContent = label;

    const lightBtn = document.getElementById("theme-btn-light");
    const darkBtn = document.getElementById("theme-btn-dark");
    if (lightBtn && darkBtn) {
      lightBtn.classList.toggle("btn--active", !dark);
      darkBtn.classList.toggle("btn--active", dark);
    }
  }

  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document.documentElement.style.backgroundColor = dark ? "#000000" : "#ffffff";
    localStorage.setItem("omori_theme", theme);
    updateThemeUI(theme);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const currentNow = document.documentElement.getAttribute("data-theme") || "light";
    const darkNow = currentNow === "dark";

    const tgLink =
      typeof SITE_CONFIG !== "undefined" && SITE_CONFIG.telegramUrl
        ? SITE_CONFIG.telegramUrl
        : "https://t.me";

    const footerHTML = `
      <footer class="footer">
        Ты живёшь в <span class="footer__badge">${darkNow ? "BLACK SPACE" : "WHITE SPACE"}</span> столько, сколько себя помнишь ✦
        <a href="${tgLink}" target="_blank" rel="noopener noreferrer" class="footer__link">
          Наш Telegram
        </a>
      </footer>
    `;
    document.body.insertAdjacentHTML("beforeend", footerHTML);

    const aboutTgBtn = document.getElementById("about-tg-link");
    if (aboutTgBtn) {
      aboutTgBtn.href = tgLink;
    }

    const navBtn = document.getElementById("nav-theme-toggle");
    if (navBtn) {
      navBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }

    const lightBtn = document.getElementById("theme-btn-light");
    const darkBtn = document.getElementById("theme-btn-dark");
    if (lightBtn) lightBtn.addEventListener("click", () => applyTheme("light"));
    if (darkBtn) darkBtn.addEventListener("click", () => applyTheme("dark"));

    updateThemeUI(currentNow);
  });
})();
