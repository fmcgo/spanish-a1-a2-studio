// ==================== ESPAMON 2.5 ANIMATED SVG CREATURE & TRAINER SPRITE ENGINE ====================
// Renders genuine Pokémon/Pixar-style cartoon monster sprites with bodies, expressive eyes,
// horns/wings/tails/flames/shields, elemental auras, and 3-stage evolution upgrades!

(function () {
  window.renderTrainerSpriteSVG = function (weaponSvg, plusLv) {
    return `
      <svg viewBox="0 0 110 110" class="w-full h-full drop-shadow-md select-none">
        <!-- Warm Spanish Cape -->
        <path d="M30 62 Q16 84 22 100 L68 96 Q74 78 62 62 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
        <!-- Adventurer Tunic Body -->
        <rect x="34" y="60" width="32" height="34" rx="12" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>
        <rect x="34" y="76" width="32" height="6" fill="#f59e0b"/>
        <!-- Boots -->
        <ellipse cx="42" cy="98" rx="8" ry="5" fill="#78350f" stroke="#451a03" stroke-width="2"/>
        <ellipse cx="58" cy="98" rx="8" ry="5" fill="#78350f" stroke="#451a03" stroke-width="2"/>
        <!-- Head -->
        <circle cx="50" cy="40" r="20" fill="#fed7aa" stroke="#9a3412" stroke-width="2.5"/>
        <!-- Hair & Spanish Explorer Cap -->
        <path d="M29 36 C28 16 72 16 71 36 C60 28 40 28 29 36 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2.2"/>
        <ellipse cx="56" cy="33" rx="22" ry="5" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
        <circle cx="50" cy="24" r="4" fill="#fde047"/>
        <!-- Expressive Eyes & Confident Smile -->
        <circle cx="44" cy="42" r="3.2" fill="#1e293b"/><circle cx="57" cy="42" r="3.2" fill="#1e293b"/>
        <circle cx="45" cy="41" r="1.1" fill="#fff"/><circle cx="58" cy="41" r="1.1" fill="#fff"/>
        <circle cx="38" cy="47" r="2.6" fill="#fb7185" opacity="0.55"/><circle cx="62" cy="47" r="2.6" fill="#fb7185" opacity="0.55"/>
        <path d="M45 50 Q50 55 56 50" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `;
  };

  window.renderMonsterSpriteSVG = function (mon, stage, opts) {
    const o = opts || {};
    const st = Math.max(0, Math.min(2, Number(stage) || 0));
    const arch = (mon && mon.arch) || 'plant';
    const pal = (mon && mon.pal) || ['#ef4444', '#facc15', '#111827'];
    const c1 = pal[0], c2 = pal[1], cEye = pal[2] || '#111827';
    const isBoss = Boolean(mon && mon.isBoss);
    const idSeed = (mon && mon.id) || 'm';
    const silhouette = Boolean(o.silhouette);

    const aura = (isBoss || st === 2)
      ? `<circle cx="70" cy="70" r="56" fill="${c2}" opacity="${isBoss ? '0.26' : '0.16'}"/><circle cx="70" cy="70" r="46" fill="none" stroke="${c2}" stroke-width="${isBoss ? 3 : 2}" stroke-dasharray="9 6" opacity="0.7"/>`
      : st === 1
      ? `<circle cx="70" cy="72" r="46" fill="${c2}" opacity="0.12"/>`
      : '';

    const crown = (isBoss || st === 2)
      ? `<g transform="translate(46 4)"><path d="M4 22 L8 6 L18 15 L24 2 L30 15 L40 6 L44 22 Z" fill="#facc15" stroke="#92400e" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="14" r="3.2" fill="#dc2626"/><circle cx="13" cy="17" r="2.2" fill="#2563eb"/><circle cx="35" cy="17" r="2.2" fill="#16a34a"/></g>`
      : '';

    let body = '';
    if (arch === 'dragon') {
      // Fierce winged Spanish Dragon with horns, glowing eyes, fiery tail!
      body = `
        <!-- Dragon Wings -->
        <path d="M52 62 C16 26 4 46 14 78 C24 72 34 76 46 84 Z" fill="${c2}" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
        <path d="M88 62 C124 26 136 46 126 78 C116 72 106 76 94 84 Z" fill="${c2}" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
        <!-- Spiked Tail -->
        <path d="M96 98 Q126 102 128 80" fill="none" stroke="${c1}" stroke-width="10" stroke-linecap="round"/>
        <polygon points="132,74 120,76 128,88" fill="#facc15" stroke="#92400e" stroke-width="2"/>
        <!-- Muscular Dragon Body & Belly Scales -->
        <ellipse cx="70" cy="86" rx="30" ry="27" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="70" cy="90" rx="18" ry="18" fill="#fef3c7" opacity="0.88"/>
        <path d="M56 84 H84 M56 92 H84 M60 100 H80" stroke="#d97706" stroke-width="2" opacity="0.6"/>
        <!-- Claws -->
        <ellipse cx="48" cy="110" rx="11" ry="7" fill="${c1}" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="92" cy="110" rx="11" ry="7" fill="${c1}" stroke="#1e293b" stroke-width="2.5"/>
        <!-- Dragon Head + Horns -->
        <polygon points="48,36 36,14 58,28" fill="#fef08a" stroke="#78350f" stroke-width="2.5"/>
        <polygon points="92,36 104,14 82,28" fill="#fef08a" stroke="#78350f" stroke-width="2.5"/>
        <ellipse cx="70" cy="48" rx="26" ry="21" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <!-- Snout & Fangs -->
        <ellipse cx="70" cy="57" rx="16" ry="9" fill="${c1}" stroke="#1e293b" stroke-width="2"/>
        <path d="M56 59 Q70 67 84 59" fill="none" stroke="#1e293b" stroke-width="2.5"/>
        <polygon points="60,60 63,67 66,61" fill="#fff"/><polygon points="74,61 77,67 80,60" fill="#fff"/>
        <!-- Fierce Glowing Eyes -->
        <polygon points="50,42 64,46 54,51" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <polygon points="90,42 76,46 86,51" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <circle cx="57" cy="46" r="2.6" fill="#dc2626"/><circle cx="83" cy="46" r="2.6" fill="#dc2626"/>
      `;
    } else if (arch === 'plant') {
      // Adorable Pokémon-style Plant/Fruit Creature with leafy sprout, stubby arms/legs & big sparkly eyes!
      body = `
        <!-- Leafy Crown / Sprout -->
        <path d="M70 36 Q48 10 34 26 Q52 40 70 36 Z" fill="#22c55e" stroke="#14532d" stroke-width="2.8"/>
        <path d="M70 36 Q92 10 106 26 Q88 40 70 36 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.8"/>
        <path d="M70 34 Q70 12 76 10" fill="none" stroke="#14532d" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Cute Little Feet & Arms -->
        <ellipse cx="50" cy="112" rx="11" ry="7" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="90" cy="112" rx="11" ry="7" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="30" cy="78" rx="9" ry="7" fill="${c1}" stroke="#1e293b" stroke-width="2.5" transform="rotate(-25 30 78)"/>
        <ellipse cx="110" cy="78" rx="9" ry="7" fill="${c1}" stroke="#1e293b" stroke-width="2.5" transform="rotate(25 110 78)"/>
        <!-- Chubby Round Creature Body -->
        <ellipse cx="70" cy="74" rx="37" ry="35" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="56" cy="56" rx="10" ry="6" fill="#ffffff" opacity="0.32" transform="rotate(-25 56 56)"/>
        <!-- Cute Big Pokémon Eyes -->
        <circle cx="55" cy="72" r="8.5" fill="#fff" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="85" cy="72" r="8.5" fill="#fff" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="56" cy="72" r="4.8" fill="${cEye}"/><circle cx="84" cy="72" r="4.8" fill="${cEye}"/>
        <circle cx="58" cy="70" r="2" fill="#fff"/><circle cx="86" cy="70" r="2" fill="#fff"/>
        <circle cx="44" cy="82" r="4.5" fill="#fb7185" opacity="0.65"/><circle cx="96" cy="82" r="4.5" fill="#fb7185" opacity="0.65"/>
        <path d="M62 84 Q70 92 78 84" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>
      `;
    } else if (arch === 'beast') {
      // Fierce Bear / Lion / Bull / Wolf Monster with Mane/Horns, Snout, Paws!
      body = `
        <!-- Mane / Fluffy Ruff -->
        <circle cx="70" cy="56" r="34" fill="${c2}" stroke="#1e293b" stroke-width="2.8" stroke-dasharray="12 4"/>
        <!-- Body & Paws -->
        <ellipse cx="70" cy="92" rx="30" ry="24" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="70" cy="95" rx="16" ry="14" fill="#fef3c7" opacity="0.75"/>
        <ellipse cx="46" cy="112" rx="11" ry="7" fill="${c1}" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="94" cy="112" rx="11" ry="7" fill="${c1}" stroke="#1e293b" stroke-width="2.5"/>
        <!-- Ears / Horns -->
        <circle cx="44" cy="30" r="11" fill="${c1}" stroke="#1e293b" stroke-width="2.8"/>
        <circle cx="96" cy="30" r="11" fill="${c1}" stroke="#1e293b" stroke-width="2.8"/>
        <circle cx="44" cy="30" r="5" fill="#fda4af"/><circle cx="96" cy="30" r="5" fill="#fda4af"/>
        <!-- Head -->
        <ellipse cx="70" cy="54" rx="28" ry="24" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="70" cy="63" rx="14" ry="10" fill="#fef3c7" stroke="#1e293b" stroke-width="2"/>
        <ellipse cx="70" cy="59" rx="5.5" ry="3.8" fill="#1e293b"/>
        <!-- Fierce Cute Eyes -->
        <circle cx="56" cy="49" r="6" fill="#fff" stroke="#1e293b" stroke-width="2.2"/>
        <circle cx="84" cy="49" r="6" fill="#fff" stroke="#1e293b" stroke-width="2.2"/>
        <circle cx="57" cy="49" r="3.3" fill="${cEye}"/><circle cx="83" cy="49" r="3.3" fill="${cEye}"/>
        <path d="M63 67 Q70 72 77 67" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
      `;
    } else if (arch === 'bird') {
      // Majestic Parrot / Phoenix / Owl / Eagle Creature with Flapping Wings & Crest!
      body = `
        <!-- Spread Wings -->
        <path d="M46 66 C12 42 8 68 22 92 C32 88 40 84 48 84 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.8"/>
        <path d="M94 66 C128 42 132 68 118 92 C108 88 100 84 92 84 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.8"/>
        <!-- Head Crest Feathers -->
        <path d="M62 28 Q58 8 70 18 Q82 6 78 28 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>
        <!-- Talons -->
        <path d="M56 106 L50 116 M56 106 L58 116 M84 106 L82 116 M84 106 L90 116" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
        <!-- Plump Bird Body -->
        <ellipse cx="70" cy="70" rx="28" ry="36" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="70" cy="82" rx="17" ry="20" fill="#fffbeb" opacity="0.85"/>
        <!-- Eyes & Sharp Beak -->
        <circle cx="56" cy="54" r="7.5" fill="#fff" stroke="#1e293b" stroke-width="2.3"/>
        <circle cx="84" cy="54" r="7.5" fill="#fff" stroke="#1e293b" stroke-width="2.3"/>
        <circle cx="57" cy="54" r="4" fill="${cEye}"/><circle cx="83" cy="54" r="4" fill="${cEye}"/>
        <circle cx="59" cy="52" r="1.5" fill="#fff"/><circle cx="85" cy="52" r="1.5" fill="#fff"/>
        <polygon points="62,62 78,62 70,74" fill="#f59e0b" stroke="#92400e" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    } else if (arch === 'aquatic') {
      // Sea Monster: Shark / Octopus / Dolphin / Crab with Fins, Waves & Bubbles!
      body = `
        <!-- Water Aura & Bubbles -->
        <circle cx="24" cy="40" r="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
        <circle cx="116" cy="46" r="8" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
        <!-- Dorsal Fin & Side Fins -->
        <path d="M62 34 Q70 8 84 36 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.8"/>
        <path d="M36 74 Q14 70 18 92 Q30 92 42 86 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.6"/>
        <path d="M104 74 Q126 70 122 92 Q110 92 98 86 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.6"/>
        <!-- Tail Fin / Tentacles -->
        <path d="M46 104 Q38 118 52 116 M70 106 Q70 120 76 116 M94 104 Q102 118 88 116" fill="none" stroke="${c1}" stroke-width="7" stroke-linecap="round"/>
        <!-- Sleek Aquatic Body -->
        <ellipse cx="70" cy="70" rx="35" ry="34" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="70" cy="84" rx="22" ry="15" fill="#e0f2fe" opacity="0.9"/>
        <!-- Eyes & Tooth Grin -->
        <circle cx="55" cy="62" r="7.5" fill="#fff" stroke="#1e293b" stroke-width="2.3"/>
        <circle cx="85" cy="62" r="7.5" fill="#fff" stroke="#1e293b" stroke-width="2.3"/>
        <circle cx="56" cy="62" r="4" fill="${cEye}"/><circle cx="84" cy="62" r="4" fill="${cEye}"/>
        <path d="M55 79 Q70 89 85 79" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>
        <polygon points="62,81 65,87 68,82" fill="#fff"/><polygon points="72,82 75,87 78,81" fill="#fff"/>
      `;
    } else if (arch === 'knight') {
      // Armored Spanish Knight / Golem / Sword Spirit with Helmet Visor, Shield & Plume!
      body = `
        <!-- Helmet Plume -->
        <path d="M70 26 Q92 4 104 26 Q86 24 70 26 Z" fill="${c2}" stroke="#1e293b" stroke-width="2.5"/>
        <!-- Armored Shoulders & Torso -->
        <rect x="40" y="64" width="60" height="44" rx="14" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <circle cx="34" cy="76" r="13" fill="${c2}" stroke="#1e293b" stroke-width="2.6"/>
        <circle cx="106" cy="76" r="13" fill="${c2}" stroke="#1e293b" stroke-width="2.6"/>
        <!-- Chest Emblem -->
        <polygon points="70,74 82,86 70,98 58,86" fill="#facc15" stroke="#92400e" stroke-width="2.2"/>
        <!-- Steel Helmet -->
        <rect x="44" y="24" width="52" height="44" rx="16" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <!-- Glowing Visor Slit & Eyes -->
        <rect x="50" y="40" width="40" height="14" rx="6" fill="#0f172a"/>
        <circle cx="60" cy="47" r="4" fill="#38bdf8"/><circle cx="80" cy="47" r="4" fill="#38bdf8"/>
      `;
    } else if (arch === 'flame') {
      // Blazing Magma / Fire Titan with Flame Hair & Glowing Cracks!
      body = `
        <!-- Roaring Flame Mane -->
        <path d="M36 62 Q22 36 46 34 Q54 8 70 24 Q86 8 94 34 Q118 36 104 62 Z" fill="${c2}" stroke="#9a3412" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Magma Body -->
        <ellipse cx="70" cy="78" rx="34" ry="33" fill="${c1}" stroke="#450a0a" stroke-width="3"/>
        <path d="M46 72 L56 84 L48 96 M94 72 L84 84 L92 96" stroke="#fde047" stroke-width="3" fill="none" stroke-linecap="round"/>
        <!-- Blazing Eyes -->
        <polygon points="50,62 66,68 54,74" fill="#fef08a" stroke="#7c2d12" stroke-width="2"/>
        <polygon points="90,62 74,68 86,74" fill="#fef08a" stroke="#7c2d12" stroke-width="2"/>
        <path d="M56 88 Q70 98 84 88" fill="#fef08a" stroke="#7c2d12" stroke-width="2.4"/>
      `;
    } else if (arch === 'cat') {
      // Sleek Mystic Cat / Fox Creature with Pointy Ears & Curling Magic Tail!
      body = `
        <!-- Curling Mystic Tail -->
        <path d="M96 96 Q128 88 122 58 Q116 42 104 54" fill="none" stroke="${c2}" stroke-width="11" stroke-linecap="round"/>
        <!-- Body & Paws -->
        <ellipse cx="70" cy="88" rx="26" ry="24" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="54" cy="110" rx="9" ry="6" fill="${c1}" stroke="#1e293b" stroke-width="2.4"/>
        <ellipse cx="86" cy="110" rx="9" ry="6" fill="${c1}" stroke="#1e293b" stroke-width="2.4"/>
        <!-- Pointy Ears -->
        <polygon points="44,44 38,14 62,32" fill="${c1}" stroke="#1e293b" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="96,44 102,14 78,32" fill="${c1}" stroke="#1e293b" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="46,38 43,22 56,33" fill="${c2}"/><polygon points="94,38 97,22 84,33" fill="${c2}"/>
        <!-- Head -->
        <ellipse cx="70" cy="52" rx="27" ry="22" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <circle cx="58" cy="50" r="6.5" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <circle cx="82" cy="50" r="6.5" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <ellipse cx="58" cy="50" rx="2.2" ry="5" fill="#111"/><ellipse cx="82" cy="50" rx="2.2" ry="5" fill="#111"/>
        <polygon points="67,57 73,57 70,61" fill="#fb7185"/>
        <path d="M62 63 Q70 68 78 63" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (arch === 'bug') {
      // Armored Lizard / Scorpion / Beetle Monster with Pincers & Glowing Eyes!
      body = `
        <!-- Pincers / Antennae -->
        <path d="M40 60 Q14 44 24 28 Q34 38 42 46" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>
        <path d="M100 60 Q126 44 116 28 Q106 38 98 46" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>
        <!-- Segmented Armored Shell -->
        <ellipse cx="70" cy="76" rx="34" ry="30" fill="${c1}" stroke="#1e293b" stroke-width="3"/>
        <path d="M40 76 Q70 64 100 76 M44 90 Q70 80 96 90" fill="none" stroke="${c2}" stroke-width="3"/>
        <!-- Legs -->
        <path d="M42 96 L28 110 M56 102 L48 116 M84 102 L92 116 M98 96 L112 110" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <!-- Big Bright Eyes -->
        <circle cx="56" cy="60" r="8" fill="#fef08a" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="84" cy="60" r="8" fill="#fef08a" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="56" cy="60" r="3.5" fill="#111"/><circle cx="84" cy="60" r="3.5" fill="#111"/>
      `;
    } else {
      // Mystic Spirit / Moon Deity / Genie / Unicorn with Floating Halo & Star Sparkles!
      body = `
        <!-- Floating Mystic Halo & Stars -->
        <ellipse cx="70" cy="24" rx="22" ry="6" fill="none" stroke="#fde047" stroke-width="3.5"/>
        <polygon points="24,38 27,45 34,48 27,51 24,58 21,51 14,48 21,45" fill="#fde047"/>
        <polygon points="116,42 119,49 126,52 119,55 116,62 113,55 106,52 113,49" fill="#fde047"/>
        <!-- Wispy Floating Spirit Body -->
        <path d="M36 68 C36 34 104 34 104 68 C104 94 88 106 70 118 C64 104 54 106 48 112 C40 100 36 86 36 68 Z" fill="${c1}" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
        <!-- Inner Glow -->
        <ellipse cx="70" cy="66" rx="22" ry="20" fill="${c2}" opacity="0.45"/>
        <!-- Luminous Eyes -->
        <ellipse cx="57" cy="64" rx="5.5" ry="7.5" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <ellipse cx="83" cy="64" rx="5.5" ry="7.5" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <circle cx="58" cy="62" r="2.2" fill="#fff"/><circle cx="84" cy="62" r="2.2" fill="#fff"/>
        <path d="M62 79 Q70 85 78 79" fill="none" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round"/>
      `;
    }

    // Subtle cultural mini-emblem badge on chest/corner so every single one of 72 pets is visually unique!
    const emblem = (!silhouette && mon && mon.emoji)
      ? `<circle cx="114" cy="112" r="16" fill="#ffffff" stroke="${c2}" stroke-width="2.5"/><text x="114" y="118" text-anchor="middle" font-size="18">${mon.emoji}</text>`
      : '';

    return `
      <svg viewBox="0 0 140 140" class="w-full h-full select-none" style="${silhouette ? 'filter:brightness(0.18) contrast(1.2) opacity(0.55);' : ''}">
        ${aura}
        ${body}
        ${crown}
        ${emblem}
      </svg>
    `;
  };
})();
