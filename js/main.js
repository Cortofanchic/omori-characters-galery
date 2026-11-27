const WORLD_MAPS = {
  headspace: "../assets/locations/Headspace.png",
  farawayTown: "../assets/locations/Faraway.png",
  blackSpace: "../assets/locations/Black_space.png"
};

function initCatalogPage() {
  const container = document.getElementById("catalog-container");
  if (!container || typeof omoriWorld === "undefined") return;

  function countInNode(node) {
    if (Array.isArray(node)) return node.length;
    if (typeof node === "object" && node !== null) {
      return Object.values(node).reduce((acc, v) => acc + countInNode(v), 0);
    }
    return 0;
  }

  let html = "";
  Object.entries(omoriWorld).forEach(([worldKey, regions]) => {
    const mapUrl = WORLD_MAPS[worldKey];
    const mapHTML = mapUrl
      ? `<div class="world-section__map">
           <img src="${mapUrl}" class="world-section__map-img" alt="Карта ${WORLD_LABELS[worldKey] || worldKey}"
                onerror="this.parentElement.classList.add('u-hidden');" />
         </div>`
      : "";

    const regionCards = Object.entries(regions)
      .map(([regionKey, val]) => {
        const count = countInNode(val);
        return `
          <a href="region_catalog.html?world=${encodeURIComponent(worldKey)}&region=${encodeURIComponent(regionKey)}" class="region-card">
            <div>
              <h3 class="region-card__title">${formatLocationName(regionKey)}</h3>
              <p class="region-card__desc">Открыть дверь в эту область</p>
            </div>
            <span class="region-card__badge">Жителей: ${count} →</span>
          </a>
        `;
      })
      .join("");

    html += `
      <section class="world-section" id="${worldKey}">
        <div class="world-section__header">
          <h2 class="world-section__title">${WORLD_LABELS[worldKey] || worldKey}</h2>
        </div>
        ${mapHTML}
        <div class="world-section__grid">${regionCards}</div>
      </section>
    `;
  });

  container.innerHTML = html;
}

document.addEventListener("DOMContentLoaded", () => {
  const page = window.location.pathname.split("/").pop() || "index.html";

  if (page === "index.html") initIndexPage();
  if (page === "all_characters.html") initAllCharactersPage();
  if (page === "catalog.html") initCatalogPage();
  if (page === "region_catalog.html") initRegionCatalogPage();
  if (page === "character.html") initCharacterPage();
});

// Главная страница (index)
function initIndexPage() {
  const uniqueChars = getUniqueCharacters();
  const statsContainer = document.getElementById("worlds-preview");
  const featuredContainer = document.getElementById("featured-characters");
  const mewoBox = document.getElementById("mewo-hero-box");

  if (mewoBox && !mewoBox.querySelector("img")) {
    const mewoFirst = getCharacterSprites("Mewo").at(0);
    if (mewoFirst) {
      mewoBox.insertAdjacentHTML(
        "afterbegin",        `<img src="../assets/characters/Mewo/Mewo.png" alt="Mewo" class="hero__sprite" style="background: white"
              onerror="this.classList.add('u-hidden');" /><br />`
      );
    }
  }

  if (statsContainer) {
    const flat = getAllCharactersFlat();
    const counts = {
      headspace: new Set(flat.filter((i) => i.worldKey === "headspace").map((i) => i.name)).size,
      farawayTown: new Set(flat.filter((i) => i.worldKey === "farawayTown").map((i) => i.name)).size,
      blackSpace: new Set(flat.filter((i) => i.worldKey === "blackSpace").map((i) => i.name)).size
    };

    statsContainer.innerHTML = `
      <a href="catalog.html#headspace" class="world-card">
        <h3 class="world-card__title">✦ HEADSPACE</h3>
        <p>Яркий мир снов Омори, друзей и забавных существ.</p>
        <span class="world-card__count">Персонажей: ${counts.headspace}</span>
      </a>
      <a href="catalog.html#farawayTown" class="world-card">
        <h3 class="world-card__title">☀ FARAWAY TOWN</h3>
        <p>Уютный реальный городок, соседи и старые воспоминания.</p>
        <span class="world-card__count">Персонажей: ${counts.farawayTown}</span>
      </a>
      <a href="catalog.html#blackSpace" class="world-card">
        <h3 class="world-card__title">👁 BLACK SPACE</h3>
        <p>Скрытые комнаты, тени и загадочные обитатели глубин.</p>
        <span class="world-card__count">Персонажей: ${counts.blackSpace}</span>
      </a>
    `;
  }

  if (featuredContainer) {
    const favorites = ["Omori", "Basil", "Aubrey", "Kel", "Hero", "Mewo", "Sweetheart", "Stranger"];
    const picked = favorites
      .map((n) => uniqueChars.find((c) => c.name === n))
      .filter(Boolean);
    featuredContainer.innerHTML = picked
      .map((c) => createCharacterCardHTML(c))
      .join("");
  }
}

// Все персонажи (all_characters)
function initAllCharactersPage() {
  const allChars = getUniqueCharacters().sort((a, b) => a.name.localeCompare(b.name));
  const grid = document.getElementById("all-chars-grid");
  const searchInput = document.getElementById("char-search");
  const counter = document.getElementById("results-counter");
  const tabs = document.querySelectorAll(".filter-bar__tab");

  let activeWorld = "all";

  function render() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const filtered = allChars.filter((c) => {
      const matchWorld = activeWorld === "all" || c.worlds.includes(activeWorld);
      const matchText =
        c.name.toLowerCase().includes(query) ||
        c.locations.some((l) => l.fullPath.toLowerCase().includes(query));
      return matchWorld && matchText;
    });

    if (counter) {
      counter.textContent = `Страниц в скетчбуке: ${filtered.length} из ${allChars.length}`;
    }
    if (grid) {
      grid.innerHTML = filtered.length
        ? filtered.map((c) => createCharacterCardHTML(c)).join("")
        : `<p>Никого не найдено... <br>в White Space?</p>`;
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("filter-bar__tab--active"));
      btn.classList.add("filter-bar__tab--active");
      activeWorld = btn.dataset.world;
      render();
    });
  });

  if (searchInput) searchInput.addEventListener("input", render);
  render();
}

// Каталог конкретного региона (region_catalog)
function initRegionCatalogPage() {
  const params = new URLSearchParams(window.location.search);
  const worldKey = params.get("world") || "headspace";
  const regionKey = params.get("region") || "vastForest";

  const titleEl = document.getElementById("region-title");
  const subtitleEl = document.getElementById("region-subtitle");
  const gridEl = document.getElementById("region-chars-grid");

  const worldObj = typeof omoriWorld !== "undefined" ? omoriWorld[worldKey] : null;
  const regionNode = worldObj ? worldObj[regionKey] : null;

  if (titleEl) titleEl.textContent = formatLocationName(regionKey);
  if (subtitleEl) subtitleEl.textContent = WORLD_LABELS[worldKey] || worldKey;

  if (!regionNode || !gridEl) return;

  const items = [];
  function collect(node, path) {
    if (Array.isArray(node)) {
      node.forEach((name) => {
        items.push({
          name,
          worldKey,
          fullPath: path.map(formatLocationName).join(" → ")
        });
      });
    } else if (typeof node === "object" && node !== null) {
      Object.entries(node).forEach(([k, v]) => collect(v, [...path, k]));
    }
  }

  collect(regionNode, [regionKey]);
  gridEl.innerHTML = items.map((item) => createCharacterCardHTML(item)).join("");
}

// Страница персонажа (character)
function initCharacterPage() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get("name") || "Omori";
  const uniqueChars = getUniqueCharacters();
  const charData = uniqueChars.find((c) => c.name === name) || uniqueChars.at(0);

  const container = document.getElementById("character-profile");
  if (!container || !charData) return;

  const sticker = getStickerForChar(charData.name, charData.worlds.at(0));
  const sprites = getCharacterSprites(charData.name);
  const initials = charData.name.slice(0, 2).toUpperCase();

  let currentIndex = 0;
  let fullSheetMode = true;

  const locationTags = charData.locations
    .map(
      (loc) =>
        `<a href="region_catalog.html?world=${encodeURIComponent(loc.worldKey)}&region=${encodeURIComponent(loc.regionKey)}" class="profile__tag">
          ${loc.worldLabel}: ${loc.fullPath}
        </a>`
    )
    .join("");

  container.innerHTML = `
    <div class="polaroid">
      <div class="polaroid__stage" id="carousel-stage"></div>

      <div class="polaroid__controls">
        <button type="button" class="polaroid__arrow" id="prev-sprite-btn" title="Предыдущий спрайт (←)">◀</button>
        <span class="polaroid__counter" id="carousel-counter">1 / ${Math.max(1, sprites.length)}</span>
        <button type="button" class="polaroid__arrow" id="next-sprite-btn" title="Следующий спрайт (→)">▶</button>
      </div>

      <div id="carousel-caption" class="polaroid__caption">${charData.name} ${sticker}</div>

      <button type="button" class="polaroid__mode-btn" id="toggle-crop-btn">
        Режим: Весь файл целиком
      </button>
    </div>

    <div>
      <h1 class="page-title">${charData.name}</h1>
      <p style="font-size: 21px; margin-bottom: 10px;">
        Запись из скетчбука <strong>WHITE SPACE</strong>. Листай спрайты стрелками <small>◀ / ▶</small> или нажми на локацию ниже:
      </p>
      <div class="profile__tags">${locationTags}</div>

      <div class="profile__note">
        <strong>✦ Заметка на полях:</strong><br/>
        Локаций для нахождения персонажа: <b>${charData.locations.length}</b>.
        Спрайтов в альбоме: <b>${sprites.length}</b>.
      </div>
      <div class="profile__actions">
        <a href="all_characters.html" class="btn">← В скетчбук</a>
        <a href="catalog.html" class="btn">К белой двери</a>
      </div>
    </div>
  `;

  const stageEl = document.getElementById("carousel-stage");
  const counterEl = document.getElementById("carousel-counter");
  const captionEl = document.getElementById("carousel-caption");
  const prevBtn = document.getElementById("prev-sprite-btn");
  const nextBtn = document.getElementById("next-sprite-btn");
  const toggleCropBtn = document.getElementById("toggle-crop-btn");

  function renderSlide() {
    if (!sprites || sprites.length === 0) {
      stageEl.innerHTML = `<span>${initials}</span>`;
      counterEl.textContent = "0 / 0";
      return;
    }

    const item = sprites.at(currentIndex);
    counterEl.textContent = `${currentIndex + 1} / ${sprites.length}`;
    captionEl.textContent = `${item.label} ${sticker}`;

    const imgModifier = fullSheetMode ? "polaroid__img" : "polaroid__img polaroid__img--zoomed";
    const imgTitle = fullSheetMode ? "Нажми, чтобы приблизить" : "Нажми, чтобы вернуть исходный размер";

    stageEl.innerHTML = `
      <img src="${item.url}" class="${imgModifier}" alt="${item.label}" title="${imgTitle}"
           onerror="this.classList.add('u-hidden'); this.nextElementSibling.classList.remove('u-hidden');" />
      <span class="u-hidden">${initials}</span>
    `;

    const activeImg = stageEl.querySelector("img");
    if (activeImg) {
      activeImg.addEventListener("click", () => toggleCropBtn.click());
    }
  }

  prevBtn.addEventListener("click", () => {
    if (sprites.length <= 1) return;
    currentIndex = (currentIndex - 1 + sprites.length) % sprites.length;
    renderSlide();
  });

  nextBtn.addEventListener("click", () => {
    if (sprites.length <= 1) return;
    currentIndex = (currentIndex + 1) % sprites.length;
    renderSlide();
  });

  toggleCropBtn.addEventListener("click", () => {
    fullSheetMode = !fullSheetMode;
    toggleCropBtn.textContent = fullSheetMode
      ? "Режим: Весь файл целиком"
      : "Режим: Крупно";
    renderSlide();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") prevBtn.click();
    if (e.key === "ArrowRight") nextBtn.click();
  });

  renderSlide();
}