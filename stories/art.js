'use strict';
// The pictures. Friends are drawn in a 100 x 100 box, and places in a 400 x 300 box.

const LIGHT_FILL = '<radialGradient id="lit"><stop offset=".2" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffd23d"/></radialGradient>';
const eyes = (left, right, y, size = 3.7) => `<circle cx="${left}" cy="${y}" r="${size}" fill="#121a40"/><circle cx="${right}" cy="${y}" r="${size}" fill="#121a40"/>`;

// The firefly from the Cahaya Kecil icon. Her face changes with the story, and --shine says how bright she is.
function drawKelip(happy) {
  return `<defs>${LIGHT_FILL}</defs>
    <g fill="#cfe6ff"><ellipse cx="26" cy="43" rx="18" ry="10" transform="rotate(28 26 43)"/><ellipse cx="74" cy="43" rx="18" ry="10" transform="rotate(-28 74 43)"/></g>
    <circle cx="50" cy="65" r="23" fill="#4a5890"/><circle class="shine" cx="50" cy="65" r="23" fill="url(#lit)"/>
    <path fill="none" stroke="#ff8f7a" stroke-width="3.5" stroke-linecap="round" d="${happy ? 'M43 20q-2-7-9-8M57 20q2-7 9-8' : 'M43 20q-4-4-11-1M57 20q4-4 11-1'}"/>
    <circle cx="50" cy="35" r="19" fill="#ff8f7a"/>${eyes(42.5, 57.5, 34)}
    <path fill="none" stroke="#121a40" stroke-width="3" stroke-linecap="round" d="${happy ? 'M44.5 41.500q5.5 5.5 11 0' : 'M45 46q5-5 10 0'}"/>
    ${happy ? '' : '<path fill="#9fd4ff" d="M61 39q5 7 0 9q-5-2 0-9Z"/>'}`;
}

const FRIENDS = {
  frog: `
    <g fill="#57b868"><ellipse cx="20" cy="80" rx="17" ry="11"/><ellipse cx="80" cy="80" rx="17" ry="11"/></g>
    <ellipse cx="50" cy="68" rx="32" ry="24" fill="#6fcf7a"/><ellipse cx="50" cy="75" rx="20" ry="16" fill="#d5f3b8"/>
    <g fill="#6fcf7a"><circle cx="30" cy="30" r="13"/><circle cx="70" cy="30" r="13"/><ellipse cx="50" cy="46" rx="34" ry="21"/></g>
    <g fill="#fff"><circle cx="30" cy="29" r="8.5"/><circle cx="70" cy="29" r="8.5"/></g>${eyes(31, 69, 30, 4.5)}
    <path fill="none" stroke="#1d5a35" stroke-width="3" stroke-linecap="round" d="M29 49q21 14 42 0"/>
    <g fill="#ff9d8a"><circle cx="24" cy="46" r="4"/><circle cx="76" cy="46" r="4"/></g>
    <g fill="#57b868"><ellipse cx="36" cy="90" rx="9" ry="5"/><ellipse cx="64" cy="90" rx="9" ry="5"/></g>`,
  turtle: `
    <path fill="#a9d46a" d="M10 72l-8 7 13 1Z"/>
    <g fill="#8fbf55"><rect x="19" y="68" width="15" height="20" rx="7"/><rect x="55" y="68" width="15" height="20" rx="7"/></g>
    <path fill="none" stroke="#a9d46a" stroke-width="13" stroke-linecap="round" d="M66 70q12-4 14-16"/>
    <circle cx="82" cy="47" r="14" fill="#a9d46a"/>${eyes(79, 89, 44, 3)}
    <path fill="none" stroke="#3c5b1c" stroke-width="2.5" stroke-linecap="round" d="M79 52q5 4 10 0"/>
    <path fill="#2f8f6b" d="M8 74Q10 32 42 32T76 74Z"/><path fill="#246f54" d="M6 70h72q2 8-6 8H12q-8 0-6-8Z"/>
    <g fill="#5fc296"><path d="M42 38l11 7-4 13H35l-4-13Z"/><path d="M25 48l3 11-6 8h-8q2-12 11-19Z"/><path d="M59 48l-3 11 6 8h8q-2-12-11-19Z"/></g>`,
  mousedeer: `
    <g stroke="#8a4f28" stroke-width="5" stroke-linecap="round"><path d="M38 78v18M46 80v17M55 80v17M63 78v18"/></g>
    <ellipse cx="50" cy="71" rx="21" ry="16" fill="#b86f3c"/>
    <path fill="#fff3e0" d="M41 57h18l-4 22q-5 5-10 0Z"/><path fill="#b86f3c" d="M48 58h4l-1 18h-2Z"/>
    <g fill="#b86f3c"><ellipse cx="25" cy="24" rx="8" ry="15" transform="rotate(-42 25 24)"/><ellipse cx="75" cy="24" rx="8" ry="15" transform="rotate(42 75 24)"/></g>
    <g fill="#f4b9a2"><ellipse cx="26" cy="25" rx="4" ry="10" transform="rotate(-42 26 25)"/><ellipse cx="74" cy="25" rx="4" ry="10" transform="rotate(42 74 25)"/></g>
    <path fill="#c97f49" d="M29 34Q32 15 50 15T71 34Q70 48 60 58q-10 7-20 0Q30 48 29 34Z"/>
    <ellipse cx="50" cy="54" rx="10" ry="8" fill="#fff3e0"/><ellipse cx="50" cy="49.5" rx="5" ry="3.5" fill="#3a2114"/>
    <g fill="#fff"><circle cx="39" cy="36" r="6.5"/><circle cx="61" cy="36" r="6.5"/></g>${eyes(40, 60, 37, 4.6)}
    <path fill="none" stroke="#3a2114" stroke-width="2.2" stroke-linecap="round" d="M45 56q5 4 10 0"/>`,
  owl: `
    <path fill="#8467b8" d="M22 12q14 6 28 6t28-6q4 14 1 26 3 44-29 48Q18 82 21 38q-3-12 1-26Z"/>
    <g fill="#6a4f9c"><path d="M21 44q-12 14-4 34 12-4 12-20Z"/><path d="M79 44q12 14 4 34-12-4-12-20Z"/></g>
    <ellipse cx="50" cy="66" rx="18" ry="17" fill="#d9c8f5"/>
    <path fill="none" stroke="#8467b8" stroke-width="2.5" stroke-linecap="round" d="M39 60l4 4 4-4M53 60l4 4 4-4M46 69l4 4 4-4"/>
    <g fill="#fff"><circle cx="36" cy="35" r="14"/><circle cx="64" cy="35" r="14"/></g>${eyes(38, 62, 36, 6.5)}
    <g fill="#fff"><circle cx="40" cy="33.5" r="2"/><circle cx="64" cy="33.5" r="2"/></g>
    <path fill="#ffb03b" d="M45 42h10l-5 9Z"/>
    <g stroke="#ffb03b" stroke-width="4" stroke-linecap="round"><path d="M38 85v5M44 85v5M56 85v5M62 85v5"/></g>`,
};

// Things the little lights hide under.
const COVERS = {
  pad: '<ellipse cx="50" cy="62" rx="48" ry="26" fill="#3aa57c"/><path fill="#1b2a63" d="M50 62 96 46v22Z"/><path fill="none" stroke="#7fd8a4" stroke-width="3" stroke-linecap="round" d="M44 62H12M46 57 26 45M46 67 28 79M52 68l6 15"/>',
  stone: '<path fill="#8593a8" d="M6 84Q2 52 26 38T72 34Q98 46 95 84Q50 96 6 84Z"/><path fill="#a9b6c9" d="M18 62Q22 46 40 42q14-2 10 5-22 4-32 15Z"/><g fill="#6b788d"><circle cx="66" cy="62" r="4"/><circle cx="78" cy="72" r="3"/><circle cx="50" cy="76" r="3"/></g>',
  tuft: '<path fill="#3f8f66" d="M8 94Q12 56 2 34 24 50 28 72 28 36 20 10 44 34 46 68 52 30 62 6 68 38 62 70 72 42 96 28 84 56 92 94 50 100 8 94Z"/><path fill="#5bb584" d="M30 94Q36 62 30 40 46 60 48 78 56 54 70 42 62 68 70 94Z"/>',
  leaves: '<g fill="#2f8f6b"><ellipse cx="30" cy="44" rx="30" ry="17" transform="rotate(38 30 44)"/><ellipse cx="72" cy="42" rx="30" ry="17" transform="rotate(-38 72 42)"/></g><ellipse cx="50" cy="66" rx="31" ry="20" fill="#4bb287"/><path fill="none" stroke="#2f8f6b" stroke-width="3" stroke-linecap="round" d="M24 66h50M18 34l22 18M84 32 62 52"/>',
};

const SKY = '<path fill="#121a40" d="M0 0h400v300H0z"/><g fill="#8fa3e6"><circle cx="34" cy="30" r="1.6"/><circle cx="118" cy="16" r="1.2"/><circle cx="176" cy="38" r="1.5"/><circle cx="262" cy="20" r="1.3"/><circle cx="378" cy="64" r="1.6"/><circle cx="16" cy="92" r="1.2"/></g><circle cx="338" cy="42" r="21" fill="#f4efcf"/><circle cx="347" cy="36" r="18" fill="#121a40"/>';
const RIPPLES = 'fill="none" stroke="#33488c" stroke-width="3" stroke-linecap="round"';
const reed = (x, y, tall) => `<path fill="none" stroke="#2f6a5a" stroke-width="4" stroke-linecap="round" d="M${x} ${y}q-3-${tall / 2} 2-${tall}"/><rect x="${x - 2}" y="${y - tall - 16}" width="8" height="22" rx="4" fill="#8a5a3a"/>`;
const pad = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.27}" fill="#2f8f6b"/><path fill="#1b2a63" d="M${x} ${y}l${w * 0.9}-${w * 0.18}v${w * 0.24}Z"/>`;
const blades = (y, colour, shift) => `<path fill="${colour}" d="M0 300V${y}${Array.from({ length: 14 }, (_, i) => `q${8 + shift}-${26 + ((i * 7 + shift * 3) % 22)} ${15}-${2}q${2} ${4} ${15} ${2}`).join('')}V300Z"/>`;

const PLACES = {
  river: `${SKY}
    <ellipse cx="200" cy="264" rx="230" ry="40" fill="#0c1230"/>
    <g fill="#26376f"><path d="M188 238C194 205 190 180 186 150H214C210 180 206 205 212 238Z"/><ellipse cx="200" cy="88" rx="128" ry="70"/><ellipse cx="96" cy="126" rx="82" ry="52"/><ellipse cx="306" cy="124" rx="84" ry="54"/><ellipse cx="200" cy="140" rx="106" ry="42"/></g>
    <path fill="none" stroke="#26376f" stroke-width="7" stroke-linecap="round" d="M191 196Q160 204 150 240M193 206Q176 214 170 240M209 196Q240 204 250 240M207 206Q224 214 230 240"/>
    <path ${RIPPLES} d="M40 262H110M150 256H262M296 262H362M96 278H190M224 282H308"/>`,
  wind: `${SKY}
    <ellipse cx="200" cy="272" rx="230" ry="34" fill="#0c1230"/>
    <g fill="#26376f"><path d="M60 300C70 230 58 190 40 150H72C74 190 88 240 92 300Z"/><ellipse cx="86" cy="98" rx="98" ry="46" transform="rotate(-9 86 98)"/><ellipse cx="136" cy="70" rx="66" ry="30" transform="rotate(-12 136 70)"/></g>
    <g fill="none" stroke="#b9c8ff" stroke-width="5" stroke-linecap="round"><path class="gust" d="M150 124h118q26 0 24-20-3-15-17-13-11 2-10 12"/><path class="gust" d="M120 156h226q24 1 23 21-2 16-18 15-11-2-10-12"/><path class="gust" d="M176 236h92q18 1 17 16-2 11-13 10"/></g>
    <g fill="#4f7d5c"><ellipse cx="262" cy="70" rx="10" ry="5" transform="rotate(-24 262 70)"/><ellipse cx="330" cy="222" rx="10" ry="5" transform="rotate(18 330 222)"/><ellipse cx="140" cy="208" rx="9" ry="4.5" transform="rotate(-30 140 208)"/></g>`,
  pond: `${SKY}
    <path fill="#18224f" d="M0 160q60-34 130-14t140-10 130 18v146H0Z"/>
    <path fill="#1b2a63" d="M0 190q200-26 400 0v110H0Z"/>
    ${pad(150, 246, 84)}${pad(318, 212, 48)}${pad(350, 276, 40)}${pad(34, 216, 30)}
    <g fill="#f9a8d0"><path d="M318 208q-14-8-12-20 9 3 12 12 3-9 12-12 2 12-12 20Z"/><path d="M318 208q-7-12 0-24 7 12 0 24Z" fill="#ffd3e8"/></g>
    <path ${RIPPLES} d="M232 240h52M20 266h46M214 284h70"/>
    ${reed(20, 206, 66)}${reed(36, 208, 46)}${reed(382, 206, 58)}`,
  bank: `${SKY}
    <path fill="#18224f" d="M0 150q90-40 190-12t210-16v178H0Z"/>
    <path fill="#1b2a63" d="M214 196q90-14 186-4v108H196q-10-60 18-104Z"/>
    <path fill="#3a4a45" d="M0 204q110-26 196-8 40 14 24 50-12 30 6 54H0Z"/>
    <g fill="#566a60"><ellipse cx="30" cy="272" rx="18" ry="9"/><ellipse cx="190" cy="278" rx="14" ry="7"/><ellipse cx="62" cy="288" rx="10" ry="5"/></g>
    <path ${RIPPLES} d="M262 222h60M300 250h74M250 278h54"/>
    ${reed(366, 214, 60)}${reed(384, 218, 44)}`,
  grass: `${SKY}
    <g fill="#1a2554"><ellipse cx="60" cy="150" rx="90" ry="62"/><ellipse cx="210" cy="164" rx="100" ry="50"/><ellipse cx="350" cy="150" rx="96" ry="66"/></g>
    ${blades(222, '#255046', 0)}`,
  branch: `${SKY}
    <g fill="#26376f"><ellipse cx="20" cy="36" rx="98" ry="54"/><ellipse cx="400" cy="250" rx="80" ry="60"/><path d="M-10 300C40 240 30 120 0 40H40C70 130 70 230 66 300Z"/></g>
    <path fill="none" stroke="#5a4334" stroke-width="17" stroke-linecap="round" d="M34 232Q170 206 386 224"/><path fill="none" stroke="#5a4334" stroke-width="8" stroke-linecap="round" d="M286 219q34-26 52-60"/>
    <g fill="#2f8f6b"><ellipse cx="344" cy="150" rx="17" ry="9" transform="rotate(-50 344 150)"/><ellipse cx="322" cy="168" rx="15" ry="8" transform="rotate(20 322 168)"/><ellipse cx="386" cy="212" rx="17" ry="9" transform="rotate(-30 386 212)"/><ellipse cx="82" cy="212" rx="15" ry="8" transform="rotate(30 82 212)"/></g>`,
};
