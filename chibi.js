/* Chibi bride & groom, drawn as SVG from the pre-wedding photos:
 * bride: long black hair with side-swept bangs, yellow flowers, pearl earrings, veil, white dress.
 * groom: short black side-parted hair, thin rectangular glasses, black suit, white shirt, black tie. */
const Chibi = (() => {
  const INK = '#4a3530', SKIN = '#ffe2cf', HAIR = '#2a1f1f', BLUSH = '#ff9fb2';

  const eye = (x, y, kind) => kind === 'happy'
    ? `<path d="M${x - 10} ${y + 4} Q${x} ${y - 9} ${x + 10} ${y + 4}" fill="none" stroke="${HAIR}" stroke-width="4.5" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="9" ry="12" fill="${HAIR}"/>
       <circle cx="${x - 3}" cy="${y - 4.5}" r="3.6" fill="#fff"/><circle cx="${x + 3.2}" cy="${y + 4}" r="1.8" fill="#fff"/>`;

  const eyes = (expr, y = 112) => {
    const [l, r] = expr === 'happy' ? ['happy', 'happy'] : expr === 'wink' ? ['open', 'happy'] : ['open', 'open'];
    return eye(78, y, l) + eye(122, y, r);
  };

  const mouth = (kind, lip) => kind === 'grin'
    ? `<path d="M86 134 Q100 156 114 134 Z" fill="${lip}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
       <path d="M89 135 L111 135 L109 140 L91 140 Z" fill="#fff"/>`
    : kind === 'o'
      ? `<ellipse cx="100" cy="141" rx="7" ry="8" fill="${lip}" stroke="${INK}" stroke-width="2.5"/>`
      : `<path d="M90 136 Q100 148 110 136" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;

  const cheeks = `<ellipse cx="66" cy="132" rx="11" ry="7" fill="${BLUSH}" opacity=".65"/>
                  <ellipse cx="134" cy="132" rx="11" ry="7" fill="${BLUSH}" opacity=".65"/>`;
  const face = `<ellipse cx="100" cy="110" rx="58" ry="54" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`;

  const flower = (x, y, s = 1) => {
    let p = '';
    for (let i = 0; i < 5; i++) {
      const a = i * 72 * Math.PI / 180;
      p += `<circle cx="${(x + Math.cos(a) * 6 * s).toFixed(1)}" cy="${(y + Math.sin(a) * 6 * s).toFixed(1)}" r="${5 * s}" fill="#ffd23f" stroke="#e0a800" stroke-width="1"/>`;
    }
    return p + `<circle cx="${x}" cy="${y}" r="${3.5 * s}" fill="#f08a24"/>`;
  };

  function brideHead({ eyes: e = 'open', mouth: m = 'smile' } = {}) {
    return `
      <path d="M36 74 Q100 4 164 74 L196 214 L4 214 Z" fill="#fff" opacity=".75" stroke="#eadfd6" stroke-width="2"/>
      <path d="M38 104 Q32 30 100 26 Q168 30 162 104 L170 176 Q146 188 134 156 L66 156 Q54 188 30 176 Z" fill="${HAIR}"/>
      ${face}
      <circle cx="45" cy="134" r="5" fill="#fff" stroke="#cfc4ba" stroke-width="1.5"/>
      <circle cx="155" cy="134" r="5" fill="#fff" stroke="#cfc4ba" stroke-width="1.5"/>
      <path d="M41 108 Q34 40 100 34 Q166 38 160 106 Q152 76 132 64 Q112 88 64 86 Q50 92 41 108 Z" fill="${HAIR}"/>
      <path d="M70 52 Q96 40 122 46" fill="none" stroke="#5a4848" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      ${flower(150, 56)}${flower(163, 74, .75)}
      ${cheeks}${eyes(e)}
      <path d="M64 94 Q72 89 82 92 M118 92 Q128 89 136 94" fill="none" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/>
      ${mouth(m, '#d9566b')}`;
  }

  function groomHead({ eyes: e = 'open', mouth: m = 'grin' } = {}) {
    return `
      <ellipse cx="42" cy="114" rx="10" ry="13" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="158" cy="114" rx="10" ry="13" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
      <path d="M40 106 Q30 30 100 24 Q170 28 160 106 Z" fill="${HAIR}"/>
      ${face}
      <path d="M38 104 Q28 30 100 22 Q172 26 164 100 Q160 74 146 62 Q120 72 94 56 Q78 74 56 70 Q44 82 38 104 Z" fill="${HAIR}"/>
      <path d="M78 40 Q110 30 140 44" fill="none" stroke="#5a4848" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      ${cheeks}${eyes(e, 113)}
      <g fill="#fff" fill-opacity=".18" stroke="#5b5f66" stroke-width="3.5">
        <rect x="58" y="98" width="38" height="28" rx="8"/><rect x="104" y="98" width="38" height="28" rx="8"/>
      </g>
      <path d="M96 108 Q100 104 104 108 M58 106 L46 102 M142 106 L154 102" fill="none" stroke="#5b5f66" stroke-width="3"/>
      <path d="M62 90 Q74 84 88 88 M112 88 Q126 84 138 90" fill="none" stroke="${HAIR}" stroke-width="3.5" stroke-linecap="round"/>
      ${mouth(m, '#c9505f')}`;
  }

  /* square token for the grid cells */
  function token(who, expr) {
    const bg = who === 'bride' ? '#ffe6ec' : '#e4edfb';
    const head = who === 'bride' ? brideHead(expr) : groomHead(expr);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${bg}"/>
      <g transform="translate(10 18) scale(.9)">${head}</g></svg>`;
  }

  /* full body for the celebration scene (viewBox 200 × 300) */
  function brideBody(expr) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" overflow="visible">
      <path d="M74 158 Q100 150 126 158 L130 200 Q168 266 176 292 L24 292 Q32 266 70 200 Z" fill="#fff" stroke="#e0d3c8" stroke-width="3"/>
      <path d="M70 200 Q100 210 130 200" fill="none" stroke="#f0c9d2" stroke-width="5"/>
      <path d="M40 270 Q100 282 160 270" fill="none" stroke="#f3e9e1" stroke-width="3"/>
      <g class="arm-wave"><path d="M126 166 Q152 150 160 118" fill="none" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
        <path d="M126 166 Q152 150 160 118" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".25"/>
        <circle cx="161" cy="112" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/></g>
      <path d="M74 166 Q70 196 92 212" fill="none" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
      <g transform="translate(100 214)">
        <path d="M-6 6 L-12 40 M6 6 L12 40 M0 6 L0 42" stroke="#6aa84f" stroke-width="5" stroke-linecap="round"/>
        <circle cx="-14" cy="-2" r="11" fill="#f7b6c4"/><circle cx="12" cy="-4" r="12" fill="#fff" stroke="#eadfd6"/>
        <circle cx="0" cy="-14" r="11" fill="#ffd23f"/><circle cx="-2" cy="6" r="10" fill="#f48fb1"/><circle cx="16" cy="10" r="8" fill="#ffe08a"/>
      </g>
      ${brideHead(expr)}
    </svg>`;
  }

  function groomBody(expr) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" overflow="visible">
      <rect x="72" y="262" width="24" height="30" rx="6" fill="#23252e"/><rect x="104" y="262" width="24" height="30" rx="6" fill="#23252e"/>
      <ellipse cx="82" cy="293" rx="16" ry="6" fill="#111"/><ellipse cx="118" cy="293" rx="16" ry="6" fill="#111"/>
      <path d="M64 162 Q100 148 136 162 L142 270 L58 270 Z" fill="#2d2f3a" stroke="#1d1f27" stroke-width="3"/>
      <path d="M86 156 L100 198 L114 156 Z" fill="#fff"/>
      <path d="M97 164 L103 164 L106 196 L100 204 L94 196 Z" fill="#15161c"/>
      <path d="M86 156 L100 198 M114 156 L100 198" stroke="#1d1f27" stroke-width="3"/>
      <circle cx="122" cy="186" r="6" fill="#f48fb1"/>
      <path d="M66 168 Q52 202 60 232" fill="none" stroke="#2d2f3a" stroke-width="18" stroke-linecap="round"/>
      <circle cx="61" cy="238" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
      <g class="arm-wave"><path d="M134 168 Q168 150 180 110" fill="none" stroke="#2d2f3a" stroke-width="18" stroke-linecap="round"/>
        <circle cx="182" cy="100" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/></g>
      ${groomHead(expr)}
    </svg>`;
  }

  const uri = svg => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`;

  const EXPR = [
    { eyes: 'open', mouth: 'grin' }, { eyes: 'happy', mouth: 'grin' },
    { eyes: 'wink', mouth: 'smile' }, { eyes: 'open', mouth: 'o' }, { eyes: 'happy', mouth: 'smile' },
  ];
  const BRIDE_TOKENS = EXPR.map(e => uri(token('bride', e)));
  const GROOM_TOKENS = EXPR.map(e => uri(token('groom', e)));

  return { BRIDE_TOKENS, GROOM_TOKENS, brideBody, groomBody, token };
})();
