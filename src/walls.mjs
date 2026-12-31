// Draws images/shower.svg and images/backsplash.svg. They stand in until there are real job photos.
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5; return x - Math.floor(x) };
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

// A wall of tiles, w by h each, with every second row stepped over by half a tile
const wall = (id, X, Y, W, H, w, h, colors, grout, seed) => {
  let o = '';
  for (let j = 0; j * h < H; j++) for (let i = -1; i * w < W; i++)
    o += rect(X + i * w + (j % 2 ? w / 2 : 0) + 1.5, Y + j * h + 1.5, w - 3, h - 3, colors[Math.floor(rnd(seed + i * 7 + j * 31) * colors.length)], ' rx="2"');
  return `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${rect(X, Y, W, H, grout)}${o}</g>`;
};
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">${body}</svg>\n`;

const SEA = ['#cfe3e1', '#bfd9d7', '#dcebe8', '#b3d0cf'], CREAM = ['#f6efe4', '#efe5d6', '#fbf6ee', '#e9dcc9'], STONE = ['#8fa3a3', '#9db0af', '#839898'];

const shower = svg(
  wall('a', 0, 0, 900, 470, 100, 47, SEA, '#8fb0b0', 3) +
  wall('b', 0, 470, 900, 130, 45, 26, STONE, '#64797a', 9) +
  rect(0, 462, 900, 10, '#0f3d4a', ' opacity=".18"') +
  // niche
  rect(150, 190, 200, 118, '#0f3d4a') + wall('c', 158, 198, 184, 102, 46, 25, ['#ff9142'], '#ffe3cc', 5) +
  rect(180, 238, 26, 62, '#fff', ' rx="5"') + rect(186, 226, 14, 14, '#0f3d4a', ' rx="2"') + rect(216, 250, 30, 50, '#0f3d4a', ' rx="6"') + rect(266, 276, 48, 24, '#fbf6ee', ' rx="8"') +
  // shower head and valve
  '<path d="M560 92h-78a22 22 0 0 0-22 22v20" fill="none" stroke="#0a2d37" stroke-width="11"/><path d="M412 150a48 22 0 0 1 96 0z" fill="#0a2d37"/>' +
  [0, 1, 2, 3, 4, 5].map(i => `<path d="M${422 + i * 15} 162l${(i - 2.5) * 9} 250" stroke="#fff" stroke-width="3" stroke-dasharray="${16 + i * 3} 13" opacity=".75"/>`).join('') +
  '<circle cx="560" cy="300" r="25" fill="#0a2d37"/><path d="M560 300l25 13" stroke="#cfe3e1" stroke-width="7" stroke-linecap="round"/>' +
  // drain
  '<ellipse cx="458" cy="540" rx="40" ry="11" fill="#0a2d37"/><path d="M432 540h52M440 534h36M440 546h36" stroke="#9db0af" stroke-width="2.500"/>' +
  // glass panel and towel
  rect(668, 0, 232, 560, '#fff', ' opacity=".3"') + rect(662, 0, 9, 566, '#0a2d37') + rect(662, 558, 238, 9, '#0a2d37') + '<path d="M720 70l110 150M700 130l90 122" stroke="#fff" stroke-width="7" opacity=".6"/>' +
  rect(706, 300, 160, 10, '#0a2d37', ' rx="5"') + rect(742, 302, 88, 170, '#ff9142', ' rx="4"') + rect(742, 440, 88, 9, '#fff'));

const door = (x, y, w, h, side) => rect(x + 5, y + 5, w - 10, h - 10, '#0f3d4a') + rect(x + 19, y + 19, w - 38, h - 38, '#164b59') + rect(side ? x + w - 17 : x + 12, y + h / 2 - 20, 5, 40, '#ff9142', ' rx="2"');
const backsplash = svg(
  rect(0, 0, 900, 600, '#fbf6ee') + wall('a', 0, 120, 900, 290, 90, 42, CREAM, '#c4ad8f', 4) +
  // upper cabinets and hood
  rect(0, 0, 310, 178, '#0a2d37') + door(0, 0, 155, 178, 1) + door(155, 0, 155, 178) + rect(590, 0, 310, 178, '#0a2d37') + door(590, 0, 155, 178, 1) + door(745, 0, 155, 178) +
  '<path d="M405 0h90v80l65 72H340l65-72z" fill="#cfdedd"/>' + rect(336, 150, 228, 22, '#9fb8b8') +
  rect(0, 178, 310, 14, '#0f3d4a', ' opacity=".18"') + rect(590, 178, 310, 14, '#0f3d4a', ' opacity=".18"') +
  // counter, lower cabinets and stove
  rect(0, 404, 900, 30, '#fff') + rect(0, 430, 900, 7, '#bfd2d5') + rect(0, 437, 900, 163, '#0a2d37') + door(0, 437, 165, 180, 1) + door(165, 437, 165, 180) + door(570, 437, 165, 180, 1) + door(735, 437, 165, 180) +
  rect(334, 404, 232, 196, '#cfdedd') + rect(334, 398, 232, 10, '#0a2d37') + rect(356, 478, 188, 104, '#0a2d37', ' rx="6"') + rect(368, 458, 164, 8, '#7f9c9d', ' rx="4"') + [380, 420, 480, 520].map(x => `<circle cx="${x}" cy="434" r="9" fill="#0a2d37"/>`).join('') +
  // pot, plant, board and bowl
  rect(395, 346, 110, 52, '#ff9142', ' rx="8"') + rect(388, 338, 124, 11, '#ff9142', ' rx="5"') + rect(395, 349, 110, 4, '#0a2d37', ' opacity=".2"') + rect(442, 326, 16, 13, '#0a2d37', ' rx="4"') +
  '<path d="M96 350c-46-8-58-46-54-72 32 6 52 34 54 72zm4 0c-10-44 8-78 32-96 14 34 2 76-32 96zm4 0c12-34 40-48 68-46-8 28-32 46-68 46z" fill="#3f9b86"/><path d="M66 346h72l-9 58H75z" fill="#ff9142"/>' +
  rect(650, 262, 92, 142, '#c27d43', ' rx="12"') + '<circle cx="696" cy="284" r="8" fill="#efe5d6"/><path d="M760 362h104a52 42 0 0 1-104 0z" fill="#0f3d4a"/><circle cx="792" cy="352" r="17" fill="#ff9142"/><circle cx="826" cy="350" r="18" fill="#ffe3cc"/>');

export { shower, backsplash };
