// ==================== ESPAMON 3.0 PROCEDURAL 7-LAYER UNIQUE CREATURE SPRITE ENGINE ====================
// Guarantees 108 base creatures x 3 true morphological evolution stages = 324 100% distinct silhouettes!
// Genome g = [body(0-11), head(0-11), back(0-9), tail(0-9), eye(0-7), mark(0-7)]

(function () {
  window.renderTrainerSpriteSVG = function () {
    return `
      <svg viewBox="0 0 110 110" class="w-full h-full drop-shadow-md select-none">
        <path d="M30 62 Q16 84 22 100 L68 96 Q74 78 62 62 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
        <rect x="34" y="60" width="32" height="34" rx="12" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>
        <rect x="34" y="76" width="32" height="6" fill="#f59e0b"/>
        <ellipse cx="42" cy="98" rx="8" ry="5" fill="#78350f" stroke="#451a03" stroke-width="2"/>
        <ellipse cx="58" cy="98" rx="8" ry="5" fill="#78350f" stroke="#451a03" stroke-width="2"/>
        <circle cx="50" cy="40" r="20" fill="#fed7aa" stroke="#9a3412" stroke-width="2.5"/>
        <path d="M29 36 C28 16 72 16 71 36 C60 28 40 28 29 36 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2.2"/>
        <ellipse cx="56" cy="33" rx="22" ry="5" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
        <circle cx="50" cy="24" r="4" fill="#fde047"/>
        <circle cx="44" cy="42" r="3.2" fill="#1e293b"/><circle cx="57" cy="42" r="3.2" fill="#1e293b"/>
        <circle cx="45" cy="41" r="1.1" fill="#fff"/><circle cx="58" cy="41" r="1.1" fill="#fff"/>
        <circle cx="38" cy="47" r="2.6" fill="#fb7185" opacity="0.55"/><circle cx="62" cy="47" r="2.6" fill="#fb7185" opacity="0.55"/>
        <path d="M45 50 Q50 55 56 50" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `;
  };

  function drawBack(idx, c1, c2, st) {
    const sc = st === 2 ? 1.15 : st === 1 ? 1.04 : 0.88;
    const gOpen = `<g transform="translate(70 70) scale(${sc}) translate(-70 -70)">`;
    let p = '';
    switch (idx % 10) {
      case 1: // Bat/Dragon Wings
        p = `<path d="M48 64 C14 26 2 48 14 82 C26 74 36 78 48 86 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
             <path d="M92 64 C126 26 138 48 126 82 C114 74 104 78 92 86 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>`; break;
      case 2: // Feathered Phoenix/Angel Wings
        p = `<path d="M46 66 C12 34 6 64 20 94 C30 88 38 84 48 82 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>
             <path d="M94 66 C128 34 134 64 120 94 C110 88 102 84 92 82 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>
             <path d="M18 68 L36 72 M122 68 L104 72" stroke="#fff" stroke-width="2.2" opacity="0.7"/>`; break;
      case 3: // Flowing Spanish Cape
        p = `<path d="M40 54 L14 114 Q70 124 126 114 L100 54 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>`; break;
      case 4: // Spiky Dorsal Ridge
        p = `<polygon points="36,56 18,44 38,74 16,74 38,92" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>
             <polygon points="104,56 122,44 102,74 124,74 102,92" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>`; break;
      case 5: // Twin Botanical Leaf Fronds
        p = `<path d="M46 68 Q10 42 16 74 Q26 92 48 82 Z" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
             <path d="M94 68 Q130 42 124 74 Q114 92 92 82 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>`; break;
      case 6: // Water Wave Fins
        p = `<path d="M44 62 Q10 56 14 82 Q28 96 46 84 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>
             <path d="M96 62 Q130 56 126 82 Q112 96 94 84 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>`; break;
      case 7: // Floating Mystic Rune Ring
        p = `<circle cx="70" cy="68" r="46" fill="none" stroke="${c2}" stroke-width="4" stroke-dasharray="10 6"/>
             <circle cx="24" cy="68" r="6" fill="#fef08a" stroke="#92400e" stroke-width="2"/>
             <circle cx="116" cy="68" r="6" fill="#fef08a" stroke="#92400e" stroke-width="2"/>`; break;
      case 8: // Magma / Crystal Back Pillars
        p = `<polygon points="34,76 16,32 46,56" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>
             <polygon points="106,76 124,32 94,56" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>`; break;
      case 9: // Mechanical Windmill / Gear Blades
        p = `<rect x="14" y="64" width="112" height="10" rx="4" fill="${c2}" stroke="#1e293b" stroke-width="2.2" transform="rotate(28 70 69)"/>
             <rect x="14" y="64" width="112" height="10" rx="4" fill="${c2}" stroke="#1e293b" stroke-width="2.2" transform="rotate(-28 70 69)"/>`; break;
      default: // 0: Clean Subtle Aura
        p = st >= 1 ? `<circle cx="70" cy="72" r="44" fill="${c2}" opacity="0.16"/>` : '';
    }
    return gOpen + p + '</g>';
  }

  function drawTail(idx, c1, c2, st) {
    switch (idx % 10) {
      case 1: // Arrow Dragon Tail
        return `<path d="M92 98 Q126 102 128 76" fill="none" stroke="${c1}" stroke-width="9" stroke-linecap="round"/><polygon points="134,68 120,74 130,86" fill="${c2}" stroke="#1e293b" stroke-width="2"/>`;
      case 2: // Curling Fluffy Fox Tail
        return `<path d="M92 96 Q130 92 124 56 Q116 42 104 54" fill="none" stroke="${c2}" stroke-width="12" stroke-linecap="round"/>`;
      case 3: // Lion Tuft Tail
        return `<path d="M92 98 Q120 106 124 84" fill="none" stroke="${c1}" stroke-width="6" stroke-linecap="round"/><circle cx="124" cy="80" r="9" fill="${c2}" stroke="#1e293b" stroke-width="2.2"/>`;
      case 4: // Long Phoenix Plume Tail
        return `<path d="M88 96 Q126 112 132 76 Q114 82 94 92 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>`;
      case 5: // Fish Crescent Tail
        return `<path d="M90 96 L124 80 Q116 98 128 114 L90 104 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>`;
      case 6: // Scorpion Stinger Tail
        return `<path d="M92 96 Q128 84 118 48 Q112 36 102 42" fill="none" stroke="${c1}" stroke-width="8" stroke-linecap="round"/><polygon points="96,44 106,36 106,48" fill="#ef4444" stroke="#1e293b" stroke-width="1.8"/>`;
      case 7: // Wavy Octopus Tentacles
        return `<path d="M40 102 Q28 120 46 120 M56 106 Q54 124 64 120 M84 106 Q86 124 76 120 M100 102 Q112 120 94 120" fill="none" stroke="${c1}" stroke-width="7" stroke-linecap="round"/>`;
      case 8: // Lightning Bolt Tail
        return `<polygon points="92,98 112,86 106,96 128,74 116,96 122,102 96,108" fill="#facc15" stroke="#92400e" stroke-width="2"/>`;
      case 9: // Blazing Comet Flame Tail
        return `<path d="M90 96 Q126 100 132 72 Q114 78 108 68 Q104 84 90 90 Z" fill="#f97316" stroke="#9a3412" stroke-width="2.2"/>`;
      default: // 0: Cute Feet
        return `<ellipse cx="50" cy="112" rx="11" ry="7" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/><ellipse cx="90" cy="112" rx="11" ry="7" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>`;
    }
  }

  function drawBody(idx, c1, c2, st) {
    const sh = st >= 1 ? `<circle cx="34" cy="70" r="10" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/><circle cx="106" cy="70" r="10" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>` : '';
    switch (idx % 12) {
      case 0: // Chubby Round Plant/Fruit
        return `${sh}<ellipse cx="70" cy="76" rx="37" ry="34" fill="${c1}" stroke="#1e293b" stroke-width="3"/><ellipse cx="54" cy="58" rx="9" ry="5" fill="#fff" opacity="0.3" transform="rotate(-24 54 58)"/>`;
      case 1: // Muscular Winged Dragon
        return `${sh}<ellipse cx="70" cy="86" rx="30" ry="26" fill="${c1}" stroke="#1e293b" stroke-width="3"/><ellipse cx="70" cy="50" rx="25" ry="20" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 2: // Sleek Feline/Quadruped
        return `${sh}<ellipse cx="70" cy="90" rx="25" ry="22" fill="${c1}" stroke="#1e293b" stroke-width="3"/><ellipse cx="70" cy="54" rx="27" ry="22" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 3: // Bulky Bear / Titan
        return `${sh}<rect x="34" y="42" width="72" height="68" rx="28" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 4: // Tall Avian Egg-Body
        return `${sh}<ellipse cx="70" cy="72" rx="28" ry="38" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 5: // Streamlined Aquatic Torpedo
        return `${sh}<path d="M26 76 Q34 40 72 42 Q112 44 114 76 Q112 106 72 108 Q34 106 26 76 Z" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 6: // Octopus / Kraken Dome
        return `${sh}<path d="M34 86 C34 34 106 34 106 86 Q106 106 70 106 Q34 106 34 86 Z" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 7: // Armored Hex Knight
        return `${sh}<polygon points="44,34 96,34 108,68 94,108 46,108 32,68" fill="${c1}" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>`;
      case 8: // Floating Ethereal Spirit
        return `${sh}<path d="M36 68 C36 30 104 30 104 68 C104 94 90 108 70 118 C62 106 54 108 46 114 C40 100 36 86 36 68 Z" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      case 9: // Armored Beetle / Crab Oval
        return `${sh}<ellipse cx="70" cy="78" rx="40" ry="29" fill="${c1}" stroke="#1e293b" stroke-width="3"/><path d="M34 78 Q70 64 106 78" fill="none" stroke="${c2}" stroke-width="3"/>`;
      case 10: // Coiled Wyrm / Seahorse
        return `${sh}<path d="M44 108 C28 96 34 72 56 68 C42 52 54 32 76 34 C96 36 102 58 88 70 C106 78 104 108 74 112 Z" fill="${c1}" stroke="#1e293b" stroke-width="3"/>`;
      default: // 11: Crystal Prism Golem
        return `${sh}<polygon points="70,26 108,66 90,112 50,112 32,66" fill="${c1}" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>`;
    }
  }

  function drawMark(idx, c2) {
    switch (idx % 8) {
      case 1: return `<ellipse cx="70" cy="90" rx="16" ry="13" fill="#fef3c7" opacity="0.85"/><path d="M58 86 H82 M58 93 H82" stroke="#d97706" stroke-width="2" opacity="0.7"/>`;
      case 2: return `<polygon points="70,76 74,85 84,86 76,92 79,102 70,96 61,102 64,92 56,86 66,85" fill="${c2}" stroke="#1e293b" stroke-width="1.6"/>`;
      case 3: return `<polygon points="72,76 62,90 71,90 66,104 80,86 70,86" fill="#fde047" stroke="#92400e" stroke-width="1.6"/>`;
      case 4: return `<path d="M52 80 L62 90 L54 100 M88 80 L78 90 L86 100" stroke="#fde047" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
      case 5: return `<path d="M52 92 Q70 80 88 92" fill="none" stroke="#22c55e" stroke-width="3.2" stroke-linecap="round"/><circle cx="70" cy="86" r="4" fill="#bef264"/>`;
      case 6: return `<path d="M50 88 Q60 80 70 88 T90 88" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>`;
      case 7: return `<path d="M58 80 H82 V92 Q70 104 58 92 Z" fill="${c2}" stroke="#1e293b" stroke-width="2"/>`;
      default: return `<ellipse cx="70" cy="90" rx="17" ry="12" fill="#ffffff" opacity="0.28"/>`;
    }
  }

  function drawHead(idx, c1, c2, st) {
    const big = st === 2 ? 1.16 : st === 1 ? 1.06 : 0.92;
    const o = `<g transform="translate(70 36) scale(${big}) translate(-70 -36)">`;
    let p = '';
    switch (idx % 12) {
      case 0: // Leaf Sprout
        p = `<path d="M70 38 Q48 12 34 28 Q52 42 70 38 Z" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/><path d="M70 38 Q92 12 106 28 Q88 42 70 38 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>`; break;
      case 1: // Curved Dragon Horns
        p = `<polygon points="48,38 32,10 60,28" fill="#fef08a" stroke="#78350f" stroke-width="2.4"/><polygon points="92,38 108,10 80,28" fill="#fef08a" stroke="#78350f" stroke-width="2.4"/>`; break;
      case 2: // Pointy Fox/Cat Ears
        p = `<polygon points="44,44 36,12 62,32" fill="${c1}" stroke="#1e293b" stroke-width="2.6"/><polygon points="96,44 104,12 78,32" fill="${c1}" stroke="#1e293b" stroke-width="2.6"/><polygon points="46,38 42,20 56,33" fill="${c2}"/><polygon points="94,38 98,20 84,33" fill="${c2}"/>`; break;
      case 3: // Round Bear/Lion Ears
        p = `<circle cx="44" cy="30" r="11" fill="${c1}" stroke="#1e293b" stroke-width="2.6"/><circle cx="96" cy="30" r="11" fill="${c1}" stroke="#1e293b" stroke-width="2.6"/><circle cx="44" cy="30" r="5" fill="#fda4af"/><circle cx="96" cy="30" r="5" fill="#fda4af"/>`; break;
      case 4: // Wide Bull Horns
        p = `<path d="M46 36 Q20 26 22 8 Q34 22 54 28 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4"/><path d="M94 36 Q120 26 118 8 Q106 22 86 28 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4"/>`; break;
      case 5: // Feathered Bird Crest
        p = `<path d="M58 34 Q54 6 70 18 Q86 6 82 34 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.4"/>`; break;
      case 6: // Tall Shark Dorsal Crest
        p = `<path d="M58 38 Q70 4 86 38 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>`; break;
      case 7: // Knight Plume
        p = `<path d="M64 32 Q88 2 104 28 Q84 24 64 32 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.4"/>`; break;
      case 8: // Mystic Crescent Halo
        p = `<ellipse cx="70" cy="20" rx="24" ry="6" fill="none" stroke="#fde047" stroke-width="3.6"/>`; break;
      case 9: // Blazing Fire Hair
        p = `<path d="M40 42 Q32 18 52 24 Q64 4 72 22 Q86 6 92 26 Q108 18 100 42 Z" fill="#f97316" stroke="#9a3412" stroke-width="2.4"/>`; break;
      case 10: // Unicorn Spiral Horn
        p = `<polygon points="62,34 70,4 78,34" fill="#fef08a" stroke="#b45309" stroke-width="2.4"/>`; break;
      default: // 11: Bug Antennae / Pincers
        p = `<path d="M56 36 Q42 14 34 18 M84 36 Q98 14 106 18" fill="none" stroke="${c2}" stroke-width="4.5" stroke-linecap="round"/><circle cx="34" cy="18" r="4.5" fill="#fde047"/><circle cx="106" cy="18" r="4.5" fill="#fde047"/>`;
    }
    return o + p + '</g>';
  }

  function drawEyes(idx, cEye) {
    switch (idx % 8) {
      case 1: // Fierce Slanted Dragon Eyes
        return `<polygon points="48,54 64,59 53,64" fill="#fef08a" stroke="#1e293b" stroke-width="2"/><polygon points="92,54 76,59 87,64" fill="#fef08a" stroke="#1e293b" stroke-width="2"/><circle cx="56" cy="59" r="2.6" fill="#dc2626"/><circle cx="84" cy="59" r="2.6" fill="#dc2626"/><path d="M58 70 Q70 76 82 70" fill="none" stroke="#1e293b" stroke-width="2.4"/>`;
      case 2: // Glowing Knight Visor
        return `<rect x="48" y="52" width="44" height="14" rx="6" fill="#0f172a"/><circle cx="59" cy="59" r="4" fill="#38bdf8"/><circle cx="81" cy="59" r="4" fill="#38bdf8"/>`;
      case 3: // Vertical Cat Slit
        return `<circle cx="56" cy="58" r="7" fill="#fef08a" stroke="#1e293b" stroke-width="2"/><circle cx="84" cy="58" r="7" fill="#fef08a" stroke="#1e293b" stroke-width="2"/><ellipse cx="56" cy="58" rx="2.3" ry="5.5" fill="#111"/><ellipse cx="84" cy="58" rx="2.3" ry="5.5" fill="#111"/><path d="M64 69 Q70 74 76 69" fill="none" stroke="#1e293b" stroke-width="2.2"/>`;
      case 4: // Joyful Crescent Arc Eyes
        return `<path d="M48 60 Q56 50 64 60 M76 60 Q84 50 92 60" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/><circle cx="44" cy="67" r="4" fill="#fb7185" opacity="0.65"/><circle cx="96" cy="67" r="4" fill="#fb7185" opacity="0.65"/><path d="M62 69 Q70 77 78 69" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>`;
      case 5: // Starry Galaxy Eyes
        return `<circle cx="56" cy="58" r="8" fill="#1e1b4b" stroke="#fde047" stroke-width="2"/><circle cx="84" cy="58" r="8" fill="#1e1b4b" stroke="#fde047" stroke-width="2"/><polygon points="56,53 58,57 62,58 58,59 56,63 54,59 50,58 54,57" fill="#fef08a"/><polygon points="84,53 86,57 90,58 86,59 84,63 82,59 78,58 82,57" fill="#fef08a"/>`;
      case 6: // Bug Goggles
        return `<circle cx="55" cy="58" r="9" fill="#fef08a" stroke="#1e293b" stroke-width="2.4"/><circle cx="85" cy="58" r="9" fill="#fef08a" stroke="#1e293b" stroke-width="2.4"/><circle cx="55" cy="58" r="4" fill="#111"/><circle cx="85" cy="58" r="4" fill="#111"/>`;
      case 7: // Mystic Third Eye
        return `<circle cx="56" cy="60" r="6" fill="#fef08a" stroke="#1e293b" stroke-width="2"/><circle cx="84" cy="60" r="6" fill="#fef08a" stroke="#1e293b" stroke-width="2"/><circle cx="70" cy="46" r="5" fill="#38bdf8" stroke="#1e293b" stroke-width="1.8"/><circle cx="56" cy="60" r="2.5" fill="#111"/><circle cx="84" cy="60" r="2.5" fill="#111"/>`;
      default: // 0: Big Sparkly Cute
        return `<circle cx="55" cy="58" r="8" fill="#fff" stroke="#1e293b" stroke-width="2.3"/><circle cx="85" cy="58" r="8" fill="#fff" stroke="#1e293b" stroke-width="2.3"/><circle cx="56" cy="58" r="4.4" fill="${cEye}"/><circle cx="84" cy="58" r="4.4" fill="${cEye}"/><circle cx="58" cy="56" r="1.8" fill="#fff"/><circle cx="86" cy="56" r="1.8" fill="#fff"/><path d="M62 70 Q70 77 78 70" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>`;
    }
  }

  window.renderMonsterSpriteSVG = function (mon, stage, opts) {
    const o = opts || {};
    const st = Math.max(0, Math.min(2, Number(stage) || 0));
    const g = (mon && mon.g) || [0, 0, 0, 0, 0, 0];
    const pal = (mon && mon.pal) || ['#ef4444', '#facc15', '#111827'];
    const c1 = pal[0], c2 = pal[1], cEye = pal[2] || '#111827';
    const isBoss = Boolean(mon && mon.isBoss);
    const silhouette = Boolean(o.silhouette);

    // True morphological scale & evolution upgrades (Stage 0 Baby -> Stage 1 Armored -> Stage 2 Ultimate Crowned!)
    const evoAura = st === 2 || isBoss
      ? `<circle cx="70" cy="70" r="60" fill="${c2}" opacity="0.22"/><circle cx="70" cy="70" r="50" fill="none" stroke="${c2}" stroke-width="3" stroke-dasharray="10 6"/>`
      : st === 1
      ? `<circle cx="70" cy="72" r="50" fill="${c2}" opacity="0.14"/>`
      : '';

    // Stage 1 adds twin glowing energy shoulder blades; Stage 2 adds royal floating crown + twin star orbs!
    const evoDeco = st === 2
      ? `<g transform="translate(48 2)"><path d="M4 20 L8 6 L17 14 L22 2 L27 14 L36 6 L40 20 Z" fill="#facc15" stroke="#92400e" stroke-width="2.2" stroke-linejoin="round"/><circle cx="22" cy="13" r="3" fill="#dc2626"/></g>
         <polygon points="18,32 21,38 27,40 21,42 18,48 15,42 9,40 15,38" fill="#fde047"/>
         <polygon points="122,32 125,38 131,40 125,42 122,48 119,42 113,40 119,38" fill="#fde047"/>`
      : st === 1
      ? `<polygon points="16,58 28,50 24,68" fill="${c2}" stroke="#1e293b" stroke-width="1.8"/><polygon points="124,58 112,50 116,68" fill="${c2}" stroke="#1e293b" stroke-width="1.8"/>`
      : '';

    const scale = st === 0 ? 0.88 : st === 1 ? 0.96 : 1.03;
    const uid = 'mg_' + ((mon && mon.id) || 'x') + '_' + st;
    const gloss = `<defs>
      <radialGradient id="${uid}" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52"/>
        <stop offset="55%" stop-color="${c1}" stop-opacity="0"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.28"/>
      </radialGradient>
    </defs>`;
    const emblem = (!silhouette && mon && mon.emoji)
      ? `<circle cx="118" cy="116" r="15" fill="#ffffff" stroke="${c2}" stroke-width="2.5"/><text x="118" y="122" text-anchor="middle" font-size="16">${mon.emoji}</text>`
      : '';
    const mythicSpark = (!silhouette && mon && (mon.rarity === 'mythic' || mon.secretMythic))
      ? `<circle cx="70" cy="70" r="62" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/><circle cx="70" cy="70" r="54" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="4 6"/>`
      : '';

    return `
      <svg viewBox="0 0 140 140" class="w-full h-full select-none drop-shadow-sm" style="${silhouette ? 'filter:brightness(0.16) contrast(1.25) opacity(0.58);' : ''}">
        ${gloss}
        ${mythicSpark}
        ${evoAura}
        <g transform="translate(70 72) scale(${scale}) translate(-70 -72)">
          ${drawBack(g[2], c1, c2, st)}
          ${drawTail(g[3], c1, c2, st)}
          ${drawHead(g[1], c1, c2, st)}
          ${drawBody(g[0], c1, c2, st)}
          <ellipse cx="70" cy="74" rx="38" ry="36" fill="url(#${uid})" pointer-events="none"/>
          ${drawMark(g[5], c2)}
          ${drawEyes(g[4], cEye)}
        </g>
        ${evoDeco}
        ${emblem}
      </svg>
    `;
  };
})();
