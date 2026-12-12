// Enemy and delver portraits: layered SVG shapes drawn by code,
// a distinct silhouette per creature kind, tinted by its hue.
function shade(hue, light, sat = 55) { return `hsl(${hue},${sat}%,${light}%)`; }
function eyes(hue, y = 78, spread = 26, r = 7, glow = '#ffd98a') {
  return `<circle cx="${100 - spread}" cy="${y}" r="${r}" fill="${glow}"/>
          <circle cx="${100 + spread}" cy="${y}" r="${r}" fill="${glow}"/>
          <circle cx="${100 - spread}" cy="${y}" r="${r / 2.4}" fill="#160a10"/>
          <circle cx="${100 + spread}" cy="${y}" r="${r / 2.4}" fill="#160a10"/>`;
}
const SHAPES = {
  imp: h => `
    <path d="M100 30 L58 6 L70 48 Z" fill="${shade(h, 32)}"/>
    <path d="M100 30 L142 6 L130 48 Z" fill="${shade(h, 32)}"/>
    <ellipse cx="100" cy="105" rx="56" ry="66" fill="${shade(h, 42)}"/>
    <ellipse cx="100" cy="132" rx="34" ry="36" fill="${shade(h, 58)}"/>
    <path d="M52 96 L14 130 L48 140 Z" fill="${shade(h, 34)}"/>
    <path d="M148 96 L186 130 L152 140 Z" fill="${shade(h, 34)}"/>
    ${eyes(h, 84, 24, 9)}
    <path d="M78 118 Q100 136 122 118 L114 132 L100 122 L86 132 Z" fill="#fff3d6"/>
    <path d="M100 168 Q138 188 126 214" stroke="${shade(h, 30)}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M126 200 L140 222 L114 220 Z" fill="${shade(h, 55)}"/>`,
  beast: h => `
    <path d="M48 44 L34 8 L74 30 Z" fill="${shade(h, 30)}"/>
    <path d="M152 44 L166 8 L126 30 Z" fill="${shade(h, 30)}"/>
    <ellipse cx="100" cy="102" rx="64" ry="60" fill="${shade(h, 38)}"/>
    <path d="M62 128 L100 186 L138 128 Q100 146 62 128Z" fill="${shade(h, 52)}"/>
    ${eyes(h, 84, 30, 8, '#ff9a5c')}
    <ellipse cx="100" cy="138" rx="13" ry="9" fill="#1c0f14"/>
    <path d="M74 152 L82 172 L90 154 M110 154 L118 172 L126 152" fill="#fff3d6"/>
    <path d="M40 120 L8 150 M160 120 L192 150" stroke="${shade(h, 28)}" stroke-width="13" stroke-linecap="round"/>`,
  bat: h => `
    <path d="M84 88 Q30 40 4 84 Q30 92 26 122 Q52 104 66 132 Q74 104 84 104Z" fill="${shade(h, 30)}"/>
    <path d="M116 88 Q170 40 196 84 Q170 92 174 122 Q148 104 134 132 Q126 104 116 104Z" fill="${shade(h, 30)}"/>
    <ellipse cx="100" cy="112" rx="38" ry="48" fill="${shade(h, 44)}"/>
    <path d="M74 74 L66 40 L92 62Z M126 74 L134 40 L108 62Z" fill="${shade(h, 34)}"/>
    ${eyes(h, 98, 16, 7, '#ff8ab0')}
    <path d="M88 126 L94 142 L100 128 L106 142 L112 126" fill="#fff3d6"/>`,
  toad: h => `
    <ellipse cx="100" cy="128" rx="74" ry="56" fill="${shade(h, 36)}"/>
    <circle cx="62" cy="76" r="19" fill="${shade(h, 44)}"/><circle cx="138" cy="76" r="19" fill="${shade(h, 44)}"/>
    <circle cx="62" cy="76" r="9" fill="#ffd98a"/><circle cx="138" cy="76" r="9" fill="#ffd98a"/>
    <circle cx="62" cy="76" r="4" fill="#160a10"/><circle cx="138" cy="76" r="4" fill="#160a10"/>
    <path d="M48 140 Q100 168 152 140" stroke="#1c2a14" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="112" r="8" fill="${shade(h, 52)}"/><circle cx="128" cy="104" r="6" fill="${shade(h, 52)}"/>
    <circle cx="100" cy="96" r="5" fill="${shade(h, 52)}"/>
    <path d="M34 168 L10 190 M166 168 L190 190" stroke="${shade(h, 30)}" stroke-width="14" stroke-linecap="round"/>`,
  rogue: h => `
    <path d="M100 22 Q150 44 146 96 L54 96 Q50 44 100 22Z" fill="${shade(h, 34)}"/>
    <ellipse cx="100" cy="104" rx="42" ry="46" fill="#e8c39a"/>
    <path d="M56 92 Q100 74 144 92 L144 116 Q100 100 56 116Z" fill="${shade(h, 24)}"/>
    ${eyes(h, 102, 18, 6, '#2a1a10')}
    <path d="M62 148 Q100 128 138 148 L152 206 L48 206Z" fill="${shade(h, 40)}"/>
    <circle cx="150" cy="160" r="17" fill="#c99a3c"/><text x="150" y="168" font-size="19" text-anchor="middle" fill="#5a3c08" font-weight="bold">$</text>
    <path d="M48 158 L16 186" stroke="#d8dee8" stroke-width="7" stroke-linecap="round"/>`,
  skeleton: h => `
    <ellipse cx="100" cy="88" rx="48" ry="54" fill="#ece2cc"/>
    <rect x="76" y="128" width="48" height="26" rx="7" fill="#ded0b2"/>
    <circle cx="80" cy="88" r="13" fill="#160a10"/><circle cx="120" cy="88" r="13" fill="#160a10"/>
    <circle cx="80" cy="88" r="5" fill="#7fd8e8"/><circle cx="120" cy="88" r="5" fill="#7fd8e8"/>
    <path d="M100 102 L92 120 L108 120Z" fill="#160a10"/>
    <path d="M84 140 L84 152 M96 140 L96 152 M108 140 L108 152 M120 140 L120 152" stroke="#8a7a5a" stroke-width="4"/>
    <path d="M58 168 Q100 150 142 168 M62 190 Q100 174 138 190" stroke="#ece2cc" stroke-width="9" fill="none"/>
    <path d="M52 160 L18 196 M148 160 L182 130" stroke="#ece2cc" stroke-width="10" stroke-linecap="round"/>
    <path d="M182 130 L192 92" stroke="#b9c4d4" stroke-width="7" stroke-linecap="round"/>`,
  wraith: h => `
    <path d="M100 18 Q152 52 146 128 L132 204 L116 168 L100 210 L84 168 L68 204 L54 128 Q48 52 100 18Z" fill="${shade(h, 52, 45)}" opacity="0.92"/>
    <path d="M100 34 Q138 60 134 118 L66 118 Q62 60 100 34Z" fill="${shade(h, 66, 40)}" opacity="0.75"/>
    ${eyes(h, 88, 22, 8, '#eafcff')}
    <ellipse cx="100" cy="124" rx="11" ry="17" fill="#10222e"/>
    <path d="M56 118 L16 148 M144 118 L184 148" stroke="${shade(h, 58, 45)}" stroke-width="11" stroke-linecap="round" opacity="0.85"/>`,
  shroom: h => `
    <path d="M22 96 Q100 6 178 96 Q100 122 22 96Z" fill="${shade(h, 42)}"/>
    <circle cx="66" cy="62" r="13" fill="#f3e9d2" opacity="0.85"/><circle cx="126" cy="46" r="9" fill="#f3e9d2" opacity="0.85"/>
    <circle cx="150" cy="76" r="7" fill="#f3e9d2" opacity="0.85"/>
    <path d="M70 104 L62 196 Q100 210 138 196 L130 104Z" fill="#e8dcc2"/>
    ${eyes(h, 140, 20, 7, '#3a2a18')}
    <path d="M84 166 Q100 178 116 166" stroke="#6b4f35" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M64 152 L30 178 M136 152 L170 178" stroke="#e8dcc2" stroke-width="12" stroke-linecap="round"/>`,
  golem: h => `
    <path d="M58 60 L142 60 L156 150 L128 206 L72 206 L44 150Z" fill="${shade(h, 36, 22)}"/>
    <path d="M58 60 L100 34 L142 60 L128 92 L72 92Z" fill="${shade(h, 46, 22)}"/>
    ${eyes(h, 76, 22, 6, '#ffb347')}
    <path d="M78 108 L122 108" stroke="#1c1410" stroke-width="8" stroke-linecap="round"/>
    <circle cx="100" cy="150" r="19" fill="#ffb347"/><circle cx="100" cy="150" r="10" fill="#ffe9b0"/>
    <path d="M48 92 L8 160 L34 176 L58 128Z M152 92 L192 160 L166 176 L142 128Z" fill="${shade(h, 30, 22)}"/>
    <path d="M70 120 L86 140 M130 118 L116 142" stroke="${shade(h, 24, 22)}" stroke-width="5"/>`,
  cultist: h => `
    <path d="M100 14 Q152 58 148 120 L52 120 Q48 58 100 14Z" fill="${shade(h, 30)}"/>
    <ellipse cx="100" cy="98" rx="36" ry="42" fill="#160a18"/>
    ${eyes(h, 92, 16, 6, '#d8b0ff')}
    <path d="M58 140 Q100 122 142 140 L158 210 L42 210Z" fill="${shade(h, 38)}"/>
    <circle cx="100" cy="166" r="15" fill="none" stroke="#d8b0ff" stroke-width="4"/>
    <path d="M100 151 L100 181 M86 166 L114 166" stroke="#d8b0ff" stroke-width="4"/>
    <path d="M146 128 L178 70" stroke="#8a6a42" stroke-width="7" stroke-linecap="round"/>
    <circle cx="180" cy="62" r="12" fill="#b18cff"/>`,
  serpent: h => `
    <path d="M100 196 Q40 186 52 142 Q64 100 118 104 Q168 108 156 62" stroke="${shade(h, 42)}" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M100 196 Q40 186 52 142 Q64 100 118 104 Q168 108 156 62" stroke="${shade(h, 58)}" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="4 20"/>
    <ellipse cx="156" cy="54" rx="30" ry="24" fill="${shade(h, 48)}" transform="rotate(-18 156 54)"/>
    <circle cx="146" cy="46" r="6" fill="#ffd98a"/><circle cx="168" cy="42" r="6" fill="#ffd98a"/>
    <path d="M178 62 L200 72 M200 72 L192 60 M200 72 L190 80" stroke="#e5484d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M140 70 L146 84 L152 70" fill="#fff3d6"/>`,
  knight: h => `
    <path d="M100 10 Q126 44 118 76 L82 76 Q74 44 100 10Z" fill="${shade(h, 55)}"/>
    <path d="M62 64 Q100 44 138 64 L134 128 Q100 148 66 128Z" fill="#9aa6b8"/>
    <path d="M62 64 Q100 44 138 64 L136 84 L64 84Z" fill="#78859c"/>
    <rect x="72" y="94" width="56" height="9" rx="4" fill="#160a10"/>
    <circle cx="86" cy="98" r="4" fill="#ffb347"/><circle cx="114" cy="98" r="4" fill="#ffb347"/>
    <path d="M56 140 Q100 124 144 140 L154 208 L46 208Z" fill="${shade(h, 36)}"/>
    <path d="M46 150 L14 120 L30 196 L52 188Z" fill="#78859c"/>
    <circle cx="34" cy="152" r="10" fill="${shade(h, 55)}"/>
    <path d="M150 142 L186 84" stroke="#d8dee8" stroke-width="8" stroke-linecap="round"/>
    <path d="M186 84 L196 62 L176 76Z" fill="#eef2f8"/>`,
};
export function enemyPortrait(shape, hue, size = 168) {
  const draw = SHAPES[shape] || SHAPES.imp;
  return `<svg class="portrait" width="${size}" height="${size}" viewBox="0 0 200 224" role="img" aria-label="${shape}">${draw(hue)}</svg>`;
}
export function delverPortrait(size = 168) {
  return `<svg class="portrait" width="${size}" height="${size}" viewBox="0 0 200 224" role="img" aria-label="The Delver">
    <path d="M100 16 Q150 48 144 104 L56 104 Q50 48 100 16Z" fill="#5e2a3e"/>
    <ellipse cx="100" cy="102" rx="38" ry="44" fill="#e8c39a"/>
    <path d="M62 84 Q100 62 138 84 L138 70 Q100 48 62 70Z" fill="#3a1c28"/>
    <circle cx="84" cy="100" r="5.5" fill="#2a1a10"/><circle cx="116" cy="100" r="5.5" fill="#2a1a10"/>
    <path d="M86 128 Q100 138 114 128" stroke="#8a4a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M54 146 Q100 128 146 146 L160 212 L40 212Z" fill="#7a3b2e"/>
    <path d="M40 212 L54 146 L78 156 L70 212Z" fill="#93503c"/>
    <circle cx="100" cy="172" r="14" fill="#ffb347"/><circle cx="100" cy="172" r="7" fill="#ffe9b0"/>
    <path d="M146 154 L184 108" stroke="#d8dee8" stroke-width="8" stroke-linecap="round"/>
    <path d="M184 108 L196 84 L172 98Z" fill="#eef2f8"/>
    <path d="M52 158 L20 132 L30 196 L56 190Z" fill="#5f7d99"/>
    <path d="M38 146 L38 182 M26 164 L50 164" stroke="#bfe9f7" stroke-width="4"/>
  </svg>`;
}
