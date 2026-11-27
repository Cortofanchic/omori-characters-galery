const CHAR_ASSETS_DIR = "../assets/characters/";

const WORLD_LABELS = {
  headspace: "Headspace (Мир Снов)",
  farawayTown: "Faraway Town (Реальность)",
  blackSpace: "Black Space (Чёрное Пространство)"
};

const STICKERS_BY_WORLD = {
  headspace: ["✦", "★", "♡", "✿", "♪"],
  farawayTown: ["☀", "✎", "❀", "☺", "✉"],
  blackSpace: ["👁", "✖", "☠", "◈", "⁉"]
};

const FALLBACK_FOLDERS = {
  "Omori": ["!battle_omori.png", "DW_OMORI.png", "FA_OMORI.png", "01_OMORI_BATTLE.png", "01_PLAYER_MENU.png"],
  "Basil": ["MainCharacter_Basil.png", "DW_BASIL.png", "FA_BASIL.png", "BS_BASIL.png", "!battle_basil_something.png"],
  "Aubrey": ["!battle_aubrey.png", "DW_AUBREY.png", "FA_AUBREY.png", "02_AUBREY_BATTLE.png", "02_AUBREY_MENU.png"],
  "Kel": ["03_KEL_BATTLE.png", "DW_KEL.png", "FA_KEL.png", "03_FA_KEL_BATTLE.png", "03_KEL_MENU.png"],
  "Hero": ["04_HERO_BATTLE.png", "DW_HERO.png", "FA_HERO.png", "04_FA_HERO_BATTLE.png", "04_HERO_MENU.png"],
  "Mewo": ["[SF]Cat.png", "[SF]Silent_Cat.png"],
  "Sweetheart": ["!battle_sweetheart.png", "DW_SH_1.png", "$sprite_sweetheart_parasol.png", "SW_Sweetheart.png"],
  "Stranger": ["$bs_shadow.png", "!battle_shadow_basil.png", "$basil_shadow.png"]
};

function safeFsName(name) {
  return name.replace(/[<>:"/\\|?*]/g, "_").trim();
}

function getCharacterSprites(charName) {
  const cleanName = safeFsName(charName);
  const manifest = typeof CHAR_ASSETS_MANIFEST !== "undefined" ? CHAR_ASSETS_MANIFEST : {};
  const entryFiles = manifest[cleanName] || manifest[charName] || FALLBACK_FOLDERS[charName];

  if (Array.isArray(entryFiles) && entryFiles.length > 1) {
    return entryFiles.map((fileName) => ({
      url: `${CHAR_ASSETS_DIR}${encodeURIComponent(cleanName)}/${encodeURIComponent(fileName)}`,
      label: fileName.replace(/\.[^.]+$/, "")
    }));
  }

  if (Array.isArray(entryFiles) && entryFiles.length === 1) {
    const single = entryFiles.at(0);
    return [
      {
        url: `${CHAR_ASSETS_DIR}${encodeURIComponent(single)}`,
        label: single.replace(/\.[^.]+$/, "")
      }
    ];
  }

  return [
    {
      url: `${CHAR_ASSETS_DIR}${encodeURIComponent(cleanName)}.png`,
      label: cleanName
    }
  ];
}

function formatLocationName(key) {
  if (!key || key === "_area") return "Общая территория";
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function getAllCharactersFlat() {
  if (typeof omoriWorld === "undefined") return [];
  const list = [];

  function traverse(node, worldKey, regionKey, pathParts) {
    if (Array.isArray(node)) {
      node.forEach((name) => {
        list.push({
          name,
          worldKey,
          worldLabel: WORLD_LABELS[worldKey] || worldKey,
          regionKey: regionKey || "_area",
          regionLabel: formatLocationName(regionKey),
          fullPath: pathParts.map(formatLocationName).join(" → ")
        });
      });
    } else if (typeof node === "object" && node !== null) {
      Object.entries(node).forEach(([k, val]) => {
        const nextRegion = regionKey || k;
        traverse(val, worldKey, nextRegion, [...pathParts, k]);
      });
    }
  }

  Object.entries(omoriWorld).forEach(([worldKey, worldVal]) => {
    traverse(worldVal, worldKey, null, []);
  });
  return list;
}

function getUniqueCharacters() {
  const flat = getAllCharactersFlat();
  const map = new Map();

  flat.forEach((item) => {
    if (!map.has(item.name)) {
      map.set(item.name, {
        name: item.name,
        worlds: new Set([item.worldKey]),
        locations: [
          {
            worldKey: item.worldKey,
            worldLabel: item.worldLabel,
            regionKey: item.regionKey,
            fullPath: item.fullPath
          }
        ]
      });
    } else {
      const existing = map.get(item.name);
      existing.worlds.add(item.worldKey);
      existing.locations.push({
        worldKey: item.worldKey,
        worldLabel: item.worldLabel,
        regionKey: item.regionKey,
        fullPath: item.fullPath
      });
    }
  });

  return Array.from(map.values()).map((c) => ({
    ...c,
    worlds: Array.from(c.worlds)
  }));
}

function getStickerForChar(name, worldKey) {
  const pool = STICKERS_BY_WORLD[worldKey] || STICKERS_BY_WORLD.headspace;
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return pool[Math.abs(hash) % pool.length];
}

function createCharacterCardHTML(charObj, extraModifier = "") {
  const primaryWorld = Array.isArray(charObj.worlds) ? charObj.worlds.at(0) : charObj.worldKey;
  const sticker = getStickerForChar(charObj.name, primaryWorld);
  const initials = charObj.name.slice(0, 2).toUpperCase();
  const sprites = getCharacterSprites(charObj.name);
  const mainSprite = sprites.at(0) || null;

  let subtitle = "";
  if (Array.isArray(charObj.locations) && charObj.locations.length > 0) {
    subtitle = charObj.locations.at(0).fullPath;
    if (charObj.locations.length > 1) {
      subtitle += ` (+${charObj.locations.length - 1})`;
    }
  } else {
    subtitle = charObj.fullPath || "Неизвестно";
  }

  const countBadge =
    sprites.length > 1 ? `<span class="char-card__count">×${sprites.length}</span>` : "";

  const avatarContent = mainSprite
    ? `<img src="${mainSprite.url}" class="char-card__img" alt="${charObj.name}"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';" />
       <span class="u-hidden">${initials}</span>`
    : `<span>${initials}</span>`;

  const cardClasses = ["char-card", extraModifier].filter(Boolean).join(" ");

  return `
    <a href="character.html?name=${encodeURIComponent(charObj.name)}" class="${cardClasses}">
      ${countBadge}
      <div class="char-card__avatar">
        ${avatarContent}
        <span class="char-card__sticker">${sticker}</span>
      </div>
      <div class="char-card__name">${charObj.name}</div>
      <div class="char-card__meta">${subtitle}</div>
    </a>
  `;
}