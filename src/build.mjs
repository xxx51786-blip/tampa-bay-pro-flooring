// Writes every page. Run: node src/build.mjs            (site, into the main folder)
//                       or: node src/build.mjs --preview DIR (all pages in one file)
import { writeFileSync, mkdirSync, cpSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shower, backsplash } from './walls.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const at = process.argv.indexOf('--preview'), PRE = at > 0 && process.argv[at + 1];

const TEL = '727-275-0409', E164 = '+17272750409', MAIL = 'info@tampabayproflooring.com';
// The live web address, ending in /. Change it if the domain changes, then run the build again.
const BASE = 'https://tampabayproflooring.com/';
// Finished projects, with more photos of the same job in more. The first is also the Home page photo. page is the matching floor page.
const PHOTOS = [
  { file: 'images/home-hero.webp', w: 1024, h: 682, title: 'Porcelain tile', city: 'St. Pete Beach', page: 'tile',
    text: 'Wood-look porcelain tile running from the kitchen through the living area and into the next rooms.',
    alt: 'Open living area and kitchen with light wood-look porcelain tile, a staircase and water views',
    more: [{ file: 'images/tile-hero.webp', w: 1152, h: 864, alt: 'Living room in the same home with wood-look porcelain tile, a corner fireplace and an arched window' },
      { file: 'images/tile-bedroom.webp', w: 960, h: 682, alt: 'Room in the same home with wood-look porcelain tile, blue-gray walls and a tray ceiling' }] },
  { file: 'images/lvp-hero.webp', w: 1200, h: 795, title: 'LVP', city: 'St. Petersburg', page: 'lvp',
    text: 'Gray wood-look planks through the kitchen, living room and a bedroom.',
    alt: 'Open kitchen and living room with gray wood-look LVP floors and a white island',
    more: [{ file: 'images/lvp-living.webp', w: 1176, h: 730, alt: 'Living room in the same home with gray wood-look LVP and a glass door' },
      { file: 'images/lvp-bedroom.webp', w: 1178, h: 768, alt: 'Bedroom in the same home with gray wood-look LVP' }] },
  { file: 'images/commercial-hero.webp', w: 1024, h: 662, title: 'Commercial LVP', city: 'Inverness', page: 'commercial', text: 'Light wood-look planks in the waiting room and an office.', alt: 'Office waiting room with light wood-look LVP, white walls and a reception window',
    more: [{ file: 'images/commercial-office.webp', w: 1024, h: 644, alt: 'Office in the same building with light wood-look LVP and a wide window' }] },
  { file: 'images/tile2-kitchen.webp', w: 956, h: 682, title: 'Gray porcelain tile', city: 'St. Pete Beach', page: 'tile',
    text: 'Gray wood-look porcelain tile through an open kitchen and living area.',
    alt: 'Open kitchen with gray wood-look porcelain tile, dark cabinets and a white marble-look backsplash',
    more: [{ file: 'images/tile2-living.webp', w: 1152, h: 864, alt: 'Living area in the same home with gray wood-look porcelain tile, glass doors and a vaulted ceiling' },
      { file: 'images/tile2-great-room.webp', w: 1152, h: 864, alt: 'Open room in the same home with gray wood-look porcelain tile running to the kitchen and front doors' }] },
  { file: 'images/laminate-hero.webp', w: 981, h: 654, title: 'Laminate', city: 'Clearwater', page: 'laminate',
    text: 'Gray wood-look laminate with white baseboards.',
    alt: 'Bright room with gray wood-look laminate, white baseboards and a wide window' }
];
const WANTED = ['Tiled shower', 'Kitchen backsplash', 'Wood floor', 'Shop or restaurant floor', 'Before and after pair', 'Close-up of edges or trim', 'Work in progress'];

// The code from the Roomvo account. Roomvo finds the account by the web address, so it only runs on the live site.
// It is left off the Free estimate page so nothing covers the form.
// On phones the button is asked to sit at the side, and site.js then hides it (see there).
const ROOMVO = `<script>
{ const s = document.createElement('script');
  s.async = true;
  s.id = 'roomvoAssistant';
  s.dataset.locale = 'en-us';
  s.dataset.position = matchMedia('(max-width:899px)').matches ? 'middle-right' : 'bottom-right';
  s.src = 'https://www.roomvo.com/static/scripts/b2b/common/assistant.js';
  document.body.append(s) }
</script>`;

// Notes about missing details show in the preview only, never on the live site.
const need = (note, live = '') => PRE ? note : live;

const NAV = [['home', 'Home'], ['tile', 'Tile'], ['showers-backsplashes', 'Showers & backsplashes'], ['lvp', 'LVP'], ['laminate', 'Laminate'], ['wood', 'Wood'], ['commercial', 'Commercial'], ['gallery', 'Gallery'], ['about', 'About'], ['service-areas', 'Service areas'], ['faq', 'FAQ'], ['free-estimate', 'Free estimate']];
const url = k => PRE ? '#' + k : k === 'home' ? './' : k + '.html';
const ico = { room: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg>', call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.500 2a13 13 0 0 0 5.500 5.500L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>', text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4zM8 9h8M8 12h5"/></svg>' };
const call = (label, c = '') => `<a class="btn ${c}" href="tel:${E164}">${ico.call}${label}</a>`;
const text = (label, c = '') => `<a class="btn ${c}" href="sms:${E164}">${ico.text}${label}</a>`;
const est = (c = '') => `<a class="btn ${c}" href="${url('free-estimate')}">Free estimate</a>`;

// ---- The illustrated room
const frond = (a, l, s = 1) => `<path transform="rotate(${a}) scale(1 ${s})" d="M0 0Q${l * .5} ${-l * .42} ${l} ${l * .12}Q${l * .5} ${-l * .12} 0 0z"/>`;
const ROOMS = {
  sofa: `<path fill="#06222b" opacity=".32" d="M745 474h390l-30 26H690z"/><rect x="775" y="318" width="330" height="110" rx="22" fill="#d9e9e8"/><path fill="#f2f9f8" d="M797 318h286a22 22 0 0 1 22 22H775a22 22 0 0 1 22-22z"/><rect x="795" y="396" width="145" height="44" rx="10" fill="#f2f9f8"/><rect x="940" y="396" width="145" height="44" rx="10" fill="#f2f9f8"/><rect x="775" y="432" width="330" height="36" rx="6" fill="#b7cfd0"/><rect x="746" y="376" width="50" height="94" rx="18" fill="#f2f9f8"/><rect x="1084" y="376" width="50" height="94" rx="18" fill="#b7cfd0"/><path d="M768 468v14M1112 468v14" stroke="#53301f" stroke-width="9"/><rect x="812" y="350" width="62" height="56" rx="10" fill="#ff9142" transform="rotate(-8 843 378)"/>`,
  tub: `<path fill="#06222b" opacity=".3" d="M770 484h340l-50 24H730z"/><path fill="#f7fbfb" d="M742 360h396q-8 118-70 124H812q-62-6-70-124z"/><path fill="#cfdfe0" d="M1040 360h98q-8 118-70 124h-56q34-30 28-124z"/><rect x="730" y="346" width="420" height="20" rx="10" fill="#fff"/><path d="M1096 346v-52q0-24-24-24t-24 20" fill="none" stroke="#e8b27d" stroke-width="10" stroke-linecap="round"/><path fill="#ff9142" d="M790 346h92v74q-46 12-92 0z"/><path fill="#0a2d37" opacity=".13" d="M850 346h32v74q-16 4-32 5z"/>`,
  kitchen: `<path fill="#06222b" opacity=".3" d="M745 480h400l-40 28H680z"/><path fill="#f3f8f7" d="M750 344h390v138H750z"/><path fill="#cddedf" d="M1040 344h100v138h-100z"/><path d="M880 356v114M1040 344v138M768 360h94v106h-94zM898 360h124v106H898z" fill="none" stroke="#a9c3c6" stroke-width="3"/><path fill="#fff" d="M732 328h426v20H732z"/><path fill="#b9ced0" d="M1040 328h118v20h-118z"/><path fill="#ff9142" d="M800 300h74q-4 28-26 28h-22q-22 0-26-28z"/><circle cx="820" cy="297" r="13" fill="#ffd27d"/><circle cx="846" cy="294" r="14" fill="#7fae5a"/><g stroke="#6d3817" stroke-width="7"><path d="M790 420l-14 98M846 420l14 98M960 420l-14 98M1016 420l14 98"/></g><rect x="776" y="408" width="84" height="16" rx="8" fill="#c27d43"/><rect x="946" y="408" width="84" height="16" rx="8" fill="#c27d43"/>`,
  bed: `<path fill="#06222b" opacity=".3" d="M745 494h400l-46 22H684z"/><rect x="742" y="292" width="400" height="150" rx="16" fill="#8a4b22"/><path fill="#a9622f" d="M758 292h368a16 16 0 0 1 16 16H742a16 16 0 0 1 16-16z"/><rect x="776" y="346" width="150" height="62" rx="18" fill="#fff"/><rect x="958" y="346" width="150" height="62" rx="18" fill="#dfebeb"/><path fill="#f4f9f8" d="M742 396h400v92H742z"/><path fill="#ff9142" d="M736 424h412v70H736z"/><path fill="#0a2d37" opacity=".13" d="M1050 424h98v70h-98z"/>`,
  table: `<path fill="#06222b" opacity=".3" d="M760 494h370l-50 24H710z"/><g fill="#d9e9e8"><rect x="782" y="318" width="80" height="130" rx="12"/><rect x="1022" y="318" width="80" height="130" rx="12"/></g><path d="M796 440v66M850 440v66M1036 440v66M1090 440v66" stroke="#8fb0b4" stroke-width="8"/><path d="M880 392l-22 118M1004 392l22 118" stroke="#5c2f14" stroke-width="13"/><ellipse cx="942" cy="388" rx="218" ry="20" fill="#8a4b22"/><ellipse cx="942" cy="382" rx="218" ry="18" fill="#c9854c"/><path fill="#fff" d="M916 322h50l-7 58h-36z"/><g fill="#ff9142"><circle cx="922" cy="304" r="17"/><circle cx="946" cy="290" r="19"/><circle cx="966" cy="308" r="15"/></g>`,
  shop: `<path d="M830 0v130M940 0v130M1050 0v130" stroke="#0a2d37" stroke-width="3"/><path fill="#0f3d4a" d="M796 160q0-38 34-38t34 38zM906 160q0-38 34-38t34 38zM1016 160q0-38 34-38t34 38z"/><path fill="#06222b" opacity=".32" d="M745 480h400l-40 28H680z"/><path fill="#f3f8f7" d="M745 346h400v136H745z"/><path fill="#cddedf" d="M1030 346h115v136h-115z"/><path d="M795 362v120M845 362v120M895 362v120M945 362v120M995 362v120" stroke="#b9ced0" stroke-width="3"/><path fill="#c9854c" d="M730 330h430v20H730z"/><path fill="#8a4b22" d="M1030 330h130v20h-130z"/><path fill="#0a2d37" d="M1040 276h78v46h-78zM1072 322h14v10h-14z"/>`
};
const scene = (id, floor, room) => `<svg class="scene" viewBox="0 0 1200 620" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="Drawing of a room with a new floor and a window onto Tampa Bay at sunrise">
<defs><linearGradient id="sk-${id}" x2="0" y2="1"><stop stop-color="#ff9142"/><stop offset="1" stop-color="#ffe3cc"/></linearGradient><linearGradient id="su-${id}" x2="0" y2="1"><stop stop-color="#ffd9b0" stop-opacity=".5"/><stop offset="1" stop-color="#ffd9b0" stop-opacity="0"/></linearGradient><clipPath id="wc-${id}"><path d="M740 70h390v240H740z"/></clipPath></defs>
<path fill="#0f3d4a" d="M0 0h1200v400H0z"/><path fill="#144c5b" d="M690 0h510v400H610z"/>
<g clip-path="url(#wc-${id})"><path fill="url(#sk-${id})" d="M740 70h390v170H740z"/><circle cx="985" cy="236" r="84" fill="#fff0d6"/><path fill="#1d6a7c" d="M740 236h390v80H740z"/><path d="M925 246h120M940 258h90M958 270h54" stroke="#ffe0b5" stroke-width="4" opacity=".8"/><path fill="#0a2d37" d="M740 236q50-14 104 0zM1078 236q30-9 60 0z"/><path fill="#0a2d37" d="M740 316v-24q80-26 180 4 60 6 110 20z"/><path d="M822 300q4-70 26-136" fill="none" stroke="#0a2d37" stroke-width="10" stroke-linecap="round"/><g fill="#0a2d37" transform="translate(848 162)">${frond(-28, 74) + frond(6, 80) + frond(38, 66) + frond(152, 66, -1) + frond(186, 80, -1) + frond(214, 72, -1) + frond(-78, 52)}</g></g>
<path d="M740 70h390v240H740zM935 70v240" fill="none" stroke="#fff" stroke-width="10"/><path fill="#fff" d="M724 308h422v14H724z"/><path fill="#dfebeb" d="M0 382h1200v18H0z"/>
<path fill="#9a7048" d="M0 400h1200v220H0z"/><g data-floor="${floor}"></g><path fill="url(#su-${id})" d="M775 400h330l-120 220H470z"/>${ROOMS[room]}
<path fill="#06222b" opacity=".3" d="M610 462h80l-34 14h-80z"/><g transform="translate(650 404)"><g fill="#2f8f7b">${frond(-62, 104) + frond(-104, 112, -1) + frond(-28, 88) + frond(-146, 92, -1)}</g><g fill="#56b396">${frond(-84, 122) + frond(-44, 80) + frond(-128, 84, -1)}</g></g><path fill="#ff9142" d="M618 400h64l-9 68h-46z"/><path fill="#0a2d37" opacity=".13" d="M660 400h22l-9 68h-19z"/></svg>`;

const hero = (id, h, p, floor, room) => `<section class="hero dark"><div class="say g"><div class="in"><h1>${h}</h1><p>${p}</p><div class="acts">${est()}${call('Call', 'alt')}${text('Text', 'alt')}</div></div></div>${scene(id, floor, room)}</section>`;
const photoHero = (h, p, { file, w, h: ph, alt }, cap = '') => `<section class="hero dark shot"><div class="say g"><div><h1>${h}</h1><p>${p}</p><div class="acts">${est()}${call('Call', 'alt')}${text('Text', 'alt')}</div></div></div><figure><img src="${file}" width="${w}" height="${ph}" alt="${alt}" fetchpriority="high">${cap && `<figcaption>${cap}</figcaption>`}</figure></section>`;
const sw = s => `<svg class="sw" viewBox="0 0 400 310" preserveAspectRatio="xMidYMid slice" data-sw="${s}" aria-hidden="true"></svg>`;
const roomvo = (h, p) => `<section class="sky band g" data-try${PRE ? '' : ' hidden'}><div class="in two" style="align-items:center"><div><h2>${h}</h2><p class="lead">${p}</p></div><div><button type="button" class="btn" data-roomvo>${ico.room}See it in your room</button>${PRE ? `<div class="need s" role="status"><b>Works on the live site only</b><br><span>Your Roomvo code is in place. It can’t run in this private preview.</span></div>` : '<p class="wide-only" style="margin-top:14px">You can also use the Roomvo button in the corner of the screen.</p>'}</div></div></section>`;
const cta = (h = 'Tell us about your floor') => `<section class="cta band g"><div class="in"><div><h2>${h}</h2><p class="lead">Estimates are free. Call, text or send the short form.</p></div><div class="acts">${est()}${call(TEL, 'alt')}${text('Text', 'alt')}</div></div></section>`;
const li = a => `<ul class="l">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const faq = a => a.map(([q, t], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${t}</p></details>`).join('');

const M = {
  tile: { n: 'Tile', room: 'tub', h: 'Tile floors that shrug off water', p: 'A strong pick for bathrooms, kitchens and entries, and cool underfoot in a Florida summer.', short: 'Handles water, sand and heavy use.', fit: 'Kitchens, baths, entries',
    good: ['Bathrooms, laundry rooms and kitchens', 'Entries that catch sand and rain', 'Homes with pets', 'Restaurants, shops and lobbies'], think: ['Tile is hard to stand on for long stretches', 'Grout needs regular cleaning, and some types need sealing', 'Slick finishes can be slippery when wet, so ask about texture'],
    pat: [['', 'Straight grid', 'Clean lines that suit most rooms.'], ['offset', 'Brick offset', 'Each row steps over by half a tile.'], ['diagonal', 'Diagonal', 'Makes narrow rooms feel wider and needs a few more cuts.']],
    steps: [['Check the base', 'Cracks and low spots in the slab are dealt with first.'], ['Plan the layout', 'Lines are set so the cut tiles land where they show least.'], ['Set the tile', 'Even spacing and full support under each piece.'], ['Grout and clean', 'We tell you when it’s ready to walk on.']],
    q: [['Porcelain or ceramic?', 'Porcelain is denser and takes in less water, so it suits busy or wet floors. Ceramic is often easier to cut and works well in lighter-use rooms.'], ['Can tile go over my old tile?', 'Sometimes. The old floor has to be solid and flat, and the added height has to clear doors and appliances. We’ll check that at the estimate.'], ['How soon can I walk on it?', 'It depends on the mortar and grout used. We’ll give you a time for your floor before we start.']] },
  lvp: { n: 'LVP', full: 'Luxury vinyl plank (LVP)', room: 'kitchen', h: 'LVP floors for busy Florida homes', p: 'Luxury vinyl plank gives you the look of wood with far less worry about spills, sand and paws.', short: 'The look of wood, with less worry about spills.', fit: 'Whole homes, rentals',
    good: ['One floor through the whole home', 'Kitchens and living areas', 'Homes with kids and pets', 'Rentals, offices and shops'], think: ['It can’t be sanded, so a badly damaged plank gets replaced', 'Bumps in the slab can show through, so prep matters', 'Strong direct sun can affect some products, so check the maker’s advice'],
    pat: [['', 'Staggered planks', 'The classic plank floor.'], ['wide', 'Wide planks', 'Fewer seams and a calmer look.'], ['diagonal', 'Diagonal', 'Adds movement to entries and living rooms, and needs a few more cuts.']],
    steps: [['Check for moisture', 'Most homes here sit on concrete, so this comes first.'], ['Flatten the floor', 'High and low spots are fixed so planks don’t flex.'], ['Lay the planks', 'End joints are spread out so the floor looks natural.'], ['Finish the edges', 'Trim and transitions tie the rooms together.']],
    q: [['Is LVP waterproof?', 'Most LVP planks are, and the product label will say. Water can still get under a floor at the edges, so wipe up big spills and fix leaks quickly.'], ['Click-together or glued down?', 'Both work. Click-together floors go in over an underlayment or an attached pad. Glue-down is often chosen for large rooms and business floors.'], ['What does wear layer mean?', 'It’s the clear top coat that takes the scuffs. A thicker one is worth paying for with big dogs, tenants or customers.']] },
  laminate: { n: 'Laminate', room: 'bed', h: 'Laminate floors for cozy rooms', p: 'A tough printed surface with a warm wood look, often at a friendly price.', short: 'A scratch-resistant wood look, often for less.', fit: 'Bedrooms, living rooms',
    good: ['Bedrooms and living rooms', 'Home offices and playrooms', 'Homes that want a wood look on a budget', 'Dry office space'], think: ['Standing water can swell the seams', 'Full bathrooms and laundry rooms are better with tile or LVP', 'It can sound hollow without a good underlayment'],
    pat: [['', 'Staggered planks', 'Simple, and right for most rooms.'], ['wide', 'Wide planks', 'A relaxed look for bigger rooms.'], ['diagonal', 'Diagonal', 'Adds interest to a plain square room.']],
    steps: [['Let it settle', 'Boxes rest in the room so the planks adjust to your home.'], ['Prepare the base', 'The floor is cleaned, flattened and given a moisture barrier where needed.'], ['Click it together', 'A small gap at the walls gives the floor room to move.'], ['Add the trim', 'Baseboard or molding covers the gap.']],
    q: [['Laminate or LVP?', 'Laminate usually resists scratches a little better. LVP copes better with water. For a kitchen or an entry in Florida, we’d lean toward LVP.'], ['Is there waterproof laminate?', 'Some products are sold as water-resistant or waterproof for a set number of hours. Read the warranty, because it normally covers spills and not flooding.'], ['Can laminate be refinished?', 'No. Keep a spare box so a damaged plank can be swapped.']] },
  wood: { n: 'Wood', room: 'table', h: 'Real wood floors, fitted for Florida', p: 'Nothing else has the same grain and warmth. With the right product and prep, it works well here.', short: 'Real grain and warmth, and it can often be refinished.', fit: 'Living and dining rooms',
    good: ['Living rooms, dining rooms and bedrooms', 'Homes you plan to keep for years', 'Matching or extending wood you already have', 'Studios, boutiques and offices'], think: ['Humidity makes wood move, so steady air conditioning helps', 'Bathrooms and laundry rooms are a poor fit', 'Dogs and dragged chairs will leave marks, though many floors can be sanded'],
    pat: [['', 'Straight planks', 'Lets the grain do the work.'], ['diagonal', 'Diagonal', 'Leads the eye across the room.'], ['herringbone', 'Herringbone', 'A classic for entries and dining rooms.']],
    steps: [['Test for moisture', 'Both the slab and the wood get checked.'], ['Let it adjust', 'The wood sits in your home before it goes down.'], ['Fit the boards', 'Glued, nailed or floated, depending on the wood and the base.'], ['Finish the edges', 'Trim covers the gap that lets wood expand.']],
    q: [['Solid or engineered?', 'Engineered wood has a real wood top over layered backing, so it moves less with humidity. It’s the usual choice over a concrete slab. Solid wood is normally nailed to a wood subfloor.'], ['Can it be refinished later?', 'Solid wood can, more than once. Engineered wood depends on how thick the top layer is, so ask before you buy.'], ['Will it survive the humidity?', 'Yes, if the slab is dry enough, the wood has adjusted and the air conditioning stays on. We’ll talk through all three.']] }
};
// Photos at the top of the floor pages. A page without one shows its drawing. Add cap for a caption.
const TOP = {
  tile: { file: 'images/tile-hero.webp', w: 1152, h: 864, alt: 'Living room with light wood-look porcelain tile, a corner fireplace and an arched window over the water', cap: 'Our work: porcelain tile in St. Pete Beach' },
  lvp: { ...PHOTOS[1], cap: 'Our work: LVP in St. Petersburg' },
  laminate: { ...PHOTOS[4], cap: 'Our work: laminate in Clearwater' },
  // A stock photo, not one of our jobs, so it has no "Our work" caption and stays out of PHOTOS and the Gallery.
  wood: { file: 'images/wood-hero.webp', w: 1080, h: 770, alt: 'Room with wide, dark wood plank floors, a stone fireplace and exposed beams' },
  commercial: { ...PHOTOS[2], cap: 'Our work: LVP in an Inverness office' }
};
const matPage = k => { const m = M[k]; return (TOP[k] ? photoHero(m.h, m.p, TOP[k], TOP[k].cap) : hero(k, m.h, m.p, k, m.room)) +
  `<section class="mist band g"><div class="in two"><div><h2>Where ${k === 'lvp' ? 'LVP' : m.n.toLowerCase()} works well</h2>${li(m.good)}</div><div><h2>What to think about first</h2>${li(m.think)}</div></div></section>
<section style="padding-top:clamp(48px,6.5vw,92px)"><div class="g"><div class="in"><h2>Three ways to lay it</h2></div></div><div class="three">${m.pat.map(([p, n, t]) => `<div>${sw((k + ' ' + p).trim())}<div class="cap"><h3>${n}</h3><p>${t}</p></div></div>`).join('')}</div></section>${k === 'tile' ? `
<section style="padding-top:clamp(28px,4vw,52px)"><div class="g"><div class="in"><h2>We tile walls too</h2></div></div>${wallCards()}</section>` : ''}
${roomvo(`See ${k === 'lvp' ? 'LVP' : m.n.toLowerCase()} in your own room`, 'Take a photo of your room and try different looks before you choose.')}
<section class="dark band g"><div class="in"><h2>How the job goes</h2><ol class="st">${m.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
<section class="band g"><div class="in two"><h2>Common questions about ${k === 'lvp' ? 'LVP' : m.n.toLowerCase()}</h2><div>${faq(m.q)}<p style="margin-top:20px"><a href="${url('faq')}">More flooring questions</a></p></div></div></section>
<section class="sky band g"><div class="in two"><h2>${NEAR[k][0]}</h2><div><p>${NEAR[k][1]}</p><div class="acts"><a class="btn alt" href="${url('service-areas')}">See every city</a></div></div></div></section>` + cta(`Thinking about ${k === 'lvp' ? 'LVP' : m.n.toLowerCase()}?`) };

// The two wall tile services. Each has a section on the showers-backsplashes page and a card on the Home and Tile pages.
// img is a drawing until there is a job photo. A photo can take its place here.
const WALLS = {
  showers: { n: 'Shower tile', img: 'images/shower.svg', alt: 'Drawing of a shower with sea-green wall tile, a tiled shelf and a glass panel', short: 'Tiled shower walls and floors, set over a base that keeps water out.', fit: 'Bathrooms',
    p: 'A tiled shower takes water every day, so what’s behind the tile matters as much as the tile. We start there and work out.',
    good: ['Shower walls and shower floors', 'Walls around a bathtub', 'Large tile, for fewer grout lines to clean', 'Small tile on the floor, for more grip'],
    think: ['Tile and grout aren’t waterproof on their own. The layer behind them is', 'The floor has to slope to the drain', 'Natural stone usually needs sealing, and most porcelain doesn’t'],
    q: [['Can you tile over my old shower tile?', 'We’d usually advise against it. New tile hides whatever is going on behind the old wall, and that’s where shower leaks start.'], ['Which tile is best for a shower?', 'Porcelain is a safe pick for walls and floors because it takes in very little water. For the floor, choose a small tile or a textured one so it isn’t slick.'], ['How soon can I use the shower?', 'Not the same day. The grout and sealant need time to cure, and that depends on the products used. We’ll give you a date.']] },
  backsplashes: { n: 'Kitchen backsplashes', img: 'images/backsplash.svg', alt: 'Drawing of a kitchen with a cream tile backsplash between dark cabinets and a white counter', short: 'Wipe-clean tile between the counter and the cabinets.', fit: 'Kitchens',
    p: 'A backsplash protects the wall from splashes and grease, and it can change how the whole kitchen looks.',
    good: ['The wall between the counter and the cabinets', 'Behind the stove, up to the hood', 'Ceramic, porcelain, glass or stone tile', 'A fresh look without replacing the cabinets'],
    think: ['New counters go in before the backsplash', 'Outlets and switches need to sit flush with the new tile', 'Busy patterns and tiny tiles mean more grout to wipe'],
    q: [['Should the backsplash go to the ceiling?', 'It’s up to you. Stopping at the cabinets is the usual choice. Going higher behind the hood or an open shelf makes more of a feature.'], ['Can tile go over painted drywall?', 'Often, if the wall is sound, flat and clean. We’ll check it at the estimate.'], ['Can you do the floor and the backsplash together?', 'Yes. Tell us about both when you ask for the estimate.']] }
};
const wallCards = () => `<div class="duo">${Object.entries(WALLS).map(([k, w]) => `<a href="${url('showers-backsplashes')}${PRE ? '' : '#' + k}"><img src="${w.img}" width="900" height="600" alt="${w.alt}" loading="lazy"><div class="cap"><h3>${w.n}</h3><p>${w.short}</p><b>${w.fit}</b></div></a>`).join('')}</div>`;

const AREAS = {
  Pinellas: ['Belleair', 'Belleair Beach', 'Belleair Bluffs', 'Belleair Shore', 'Clearwater', 'Dunedin', 'East Lake', 'Gulfport', 'Indian Rocks Beach', 'Indian Shores', 'Kenneth City', 'Largo', 'Madeira Beach', 'North Redington Beach', 'Oldsmar', 'Palm Harbor', 'Pinellas Park', 'Redington Beach', 'Redington Shores', 'Safety Harbor', 'Seminole', 'South Pasadena', 'St. Pete Beach', 'St. Petersburg', 'Tarpon Springs', 'Tierra Verde', 'Treasure Island'],
  Hillsborough: ['Apollo Beach', 'Bloomingdale', 'Brandon', 'Carrollwood', 'Citrus Park', 'Dover', 'FishHawk', 'Gibsonton', 'Lithia', 'Lutz', 'Plant City', 'Riverview', 'Ruskin', 'Seffner', 'Sun City Center', 'Tampa', 'Temple Terrace', 'Thonotosassa', 'Town ’n’ Country', 'Valrico', 'Westchase', 'Wimauma'],
  Pasco: ['Bayonet Point', 'Dade City', 'Elfers', 'Holiday', 'Hudson', 'Land O’ Lakes', 'New Port Richey', 'Odessa', 'Port Richey', 'San Antonio', 'St. Leo', 'Trinity', 'Wesley Chapel', 'Zephyrhills'],
  Hernando: ['Brooksville', 'Hernando Beach', 'Masaryktown', 'Ridge Manor', 'Spring Hill', 'Weeki Wachee'],
  Manatee: ['Anna Maria', 'Bayshore Gardens', 'Bradenton', 'Bradenton Beach', 'Cortez', 'Ellenton', 'Holmes Beach', 'Lakewood Ranch', 'Longboat Key', 'Myakka City', 'Palmetto', 'Parrish'],
  Sarasota: ['Englewood', 'Fruitville', 'Gulf Gate Estates', 'Laurel', 'Longboat Key', 'Nokomis', 'North Port', 'Osprey', 'Sarasota', 'Siesta Key', 'South Venice', 'Venice']
};

// Search title, description, and the towns named on each floor page
const LOCAL = {
  tile: ['Tile Installation in Tampa & Clearwater, FL', 'Tile floor installation for bathrooms, kitchens and entries in Tampa, Clearwater, Brandon and nearby. Installed by the owner. Free estimates: 727-275-0409.'],
  lvp: ['LVP Installation in St. Petersburg & Tampa, FL', 'Luxury vinyl plank (LVP) installation in St. Petersburg, Tampa, Largo and nearby. Installed by the owner, with 15 years of experience. Call or text 727-275-0409.'],
  laminate: ['Laminate Flooring Installation in Tampa Bay, FL', 'Laminate floor installation for bedrooms and living rooms in Tampa, Wesley Chapel, Spring Hill and nearby. Installed by the owner. Free estimates: 727-275-0409.'],
  wood: ['Wood Floor Installation in Tampa & Sarasota, FL', 'Solid and engineered wood floor installation in Tampa, St. Petersburg, Bradenton and Sarasota. Installed by the owner. Free estimates: 727-275-0409.']
};
const NEAR = {
  tile: ['Tile installation around Tampa Bay', 'We install tile floors in Tampa, Clearwater, Brandon, Riverview, Dunedin, Palm Harbor and the beach towns, and south to Bradenton and Sarasota.'],
  lvp: ['LVP installation in St. Petersburg and beyond', 'We install LVP in St. Petersburg, Largo, Pinellas Park, Seminole, Tampa and Brandon, and across the rest of the Tampa Bay area.'],
  laminate: ['Laminate installation near you', 'We install laminate in Tampa, Wesley Chapel, Land O’ Lakes, New Port Richey, Spring Hill and Brooksville, and across the rest of the Tampa Bay area.'],
  wood: ['Wood floors from Tampa to Sarasota', 'We install solid and engineered wood in Tampa, St. Petersburg, Clearwater, Lakewood Ranch, Bradenton, Sarasota and Venice, and the towns between.']
};

const FAQS = {
  'Getting started': [
    ['Are estimates really free?', `Yes. Call or text <a href="tel:${E164}">${TEL}</a>, or send the <a href="${url('free-estimate')}">short form</a>.`],
    ['What should I have ready?', 'The rooms you want done, a rough size, the floor you like and a few photos of what’s there now. If you’re not sure about any of it, call anyway.'],
    ['Who will be in my home?', 'The owner installs your floor, with 15 years of experience.'],
    ['Do you tile showers and kitchen backsplashes?', `Yes, on their own or along with a new floor. See <a href="${url('showers-backsplashes')}">showers and backsplashes</a>.`],
    ['Which towns do you cover?', `Pinellas, Hillsborough, Pasco, Hernando, Manatee and Sarasota counties. See the <a href="${url('service-areas')}">full list of towns</a>.`],
    ['What changes the price of a new floor?', 'Mostly the size of the space, the material, the layout, and what has to happen first. Taking out an old floor, leveling a slab, stairs and lots of doorways all add work. You’ll have an estimate before you decide.']],
  'Choosing a floor in Florida': [
    ['What floor is best for a Florida home?', `<a href="${url('tile')}">Tile</a> and <a href="${url('lvp')}">LVP</a> are the easy choices, because they cope with humidity, sand and wet feet. <a href="${url('wood')}">Engineered wood</a> can do well in living areas and bedrooms if the slab is dry and the air conditioning stays on.`],
    ['What holds up best at a beach house or rental?', 'Tile or LVP. Sand scratches wood and can wear at laminate, so put good mats at the doors whichever you pick.'],
    ['Why does everyone talk about slab moisture?', 'Most homes here sit on concrete, and concrete can hold and pass moisture. Too much of it can loosen glue, cup wood or swell laminate. That’s why the slab gets checked before the floor goes down.'],
    ['What about a flood or a big leak?', 'Tile usually comes through best. LVP planks may survive, but water trapped underneath still has to be dried out, which can mean lifting the floor. Laminate and wood often need replacing. Call your insurer before you throw anything away.'],
    ['Do condos have flooring rules?', 'Many do. Associations often ask for a certain sound rating, approval in writing and set work hours. Get the rules before you buy materials, and send them to us with your request.']],
  'During and after': [
    ['How long will it take?', 'It depends on the size, the material and the condition of the floor underneath. Tile takes longer than click-together planks because the mortar and grout need time to set. You’ll get a timeline with your estimate.'],
    ['How much extra flooring should I buy?', 'About 10% over the measured size is common, and about 15% for diagonal or herringbone layouts. Keep the leftovers, because the same color may be hard to find later.'],
    ['How do I look after a new floor?', 'Sweep or vacuum grit often, use felt pads under furniture and wipe up spills. Use a barely damp mop on wood and laminate, and skip the steam mop unless the maker says it’s safe.']]
};

const P = {
  home: ['Flooring Installation in Tampa Bay | Tampa Bay Pro Flooring', 'Tile, LVP, laminate and wood floors, shower tile and kitchen backsplashes, installed by the owner around Tampa Bay. Free estimates: 727-275-0409.',
    photoHero('New floors &amp; tile, installed by the owner', 'Tile, LVP, laminate and wood floors, plus shower tile and kitchen backsplashes, all around Tampa Bay.', PHOTOS[0], `Our work: ${PHOTOS[0].title.toLowerCase()} in ${PHOTOS[0].city}`) +
    `<section class="facts g" aria-label="About us in short"><div class="in"><div><b>15 years</b>of experience</div><div><b>Owner-installed</b>every floor</div><div><b>Insured</b>for your peace of mind</div><div><b>Free estimates</b>by call, text or form</div></div></section>
${roomvo('Try floors in your own room', 'Take a photo of your room and see how a new floor could look in it before you choose.')}
<section style="padding-top:clamp(48px,6.5vw,92px)"><div class="g"><div class="in"><h2>Which floor are you after?</h2><p class="lead">Not sure yet? That’s fine. Tell us about the room and we’ll help you narrow it down.</p></div></div><div class="four">${Object.entries(M).map(([k, m]) => `<a href="${url(k)}">${sw(k)}<div class="cap"><h3>${m.full || m.n}</h3><p>${m.short}</p><b>${m.fit}</b></div></a>`).join('')}</div></section>
<section style="padding-top:clamp(28px,4vw,52px)"><div class="g"><div class="in"><h2>Showers and backsplashes</h2><p class="lead">We tile walls too, on their own or along with your new floor.</p></div></div>${wallCards()}</section>
<section class="dark band g"><div class="in"><h2>What happens after you call</h2><ol class="st"><li><h3>You tell us about it</h3><p>The room, the floor you like and a few photos if you have them.</p></li><li><h3>We take a look</h3><p>We measure and check what’s under the old floor.</p></li><li><h3>You get a free estimate</h3><p>Ask us anything before you decide.</p></li><li><h3>The owner installs it</h3><p>Then we walk the finished floor with you.</p></li></ol></div></section>
<section class="band g"><div class="in two"><div><h2>At home</h2>${li(['Kitchens and bathrooms', 'Showers and backsplashes', 'Living rooms and bedrooms', 'Whole-home floors', 'Condos and rentals'])}<div class="acts">${est()}</div></div><div><h2>At work</h2>${li(['Shops and showrooms', 'Offices and lobbies', 'Restaurants and cafés', 'Rental and multi-unit property'])}<div class="acts"><a class="btn alt" href="${url('commercial')}">Commercial floors</a></div></div></div></section>
<section class="sky band g"><div class="in two"><h2>From Spring Hill down to Sarasota</h2><div><p>We work across Pinellas, Hillsborough, Pasco, Hernando, Manatee and Sarasota counties, including Tampa, St. Petersburg, Clearwater, Brandon, Wesley Chapel, Bradenton, Sarasota and the beaches.</p><div class="acts"><a class="btn alt" href="${url('service-areas')}">See every city</a></div></div></div></section>` + cta()],
  ...Object.fromEntries(Object.entries(M).map(([k, m]) => [k, [...LOCAL[k], matPage(k)]])),
  'showers-backsplashes': ['Shower Tile & Kitchen Backsplash Installation, Tampa Bay', 'Shower tile and kitchen backsplash installation in Tampa, St. Petersburg, Clearwater, Bradenton and Sarasota. Installed by the owner. Free estimates: 727-275-0409.',
    `<section class="dark band g"><div class="in"><h1>Shower tile and kitchen backsplashes</h1><p class="lead">The same care we put into floors, on your walls. Installed by the owner.</p><div class="acts">${est()}${call('Call', 'alt')}${text('Text', 'alt')}</div></div></section>
${Object.entries(WALLS).map(([k, w], i) => `<section id="${k}" class="band g${i ? ' mist' : ''}"><div class="in"><div class="two wall${i ? ' flip' : ''}"><img src="${w.img}" width="900" height="600" alt="${w.alt}"><div><h2>${w.n}</h2><p class="lead">${w.p}</p><div class="acts">${est()}</div>${need(`<div class="need s"><b>Photo needed</b><br>A finished ${k === 'showers' ? 'shower' : 'backsplash'} to replace this drawing, with the city it’s in.</div>`)}</div></div><div class="two" style="margin-top:clamp(36px,4.5vw,60px)"><div><h3>Good choices</h3>${li(w.good)}</div><div><h3>What to think about first</h3>${li(w.think)}</div></div></div></section>`).join('\n')}
<section style="padding-top:clamp(48px,6.5vw,92px)"><div class="g"><div class="in"><h2>Three looks that suit both</h2></div></div><div class="three">${[['brick', 'Brick offset', 'The classic subway look. Each row steps over by half a tile.'], ['stack', 'Straight stack', 'Joints line up for a clean, modern look.'], ['herringbone', 'Herringbone', 'More movement, more cuts, and a good way to draw the eye.']].map(([p, n, t]) => `<div>${sw('wall ' + p)}<div class="cap"><h3>${n}</h3><p>${t}</p></div></div>`).join('')}</div></section>
<section class="dark band g"><div class="in"><h2>How the job goes</h2><ol class="st">${[['Check the wall', 'Soft spots, old damage and uneven areas come first.'], ['Get the base right', 'In a shower, the waterproof layer goes in before any tile.'], ['Plan and set the tile', 'Cuts are planned to land where they show least.'], ['Grout and seal the edges', 'Corners and counters get a flexible seal, because they move a little.']].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
${Object.entries(WALLS).map(([k, w], i) => `<section class="band g"${i ? ' style="padding-top:0"' : ''}><div class="in two"><h2>Questions about ${k === 'showers' ? 'shower tile' : 'backsplashes'}</h2><div>${faq(w.q)}</div></div></section>`).join('\n')}
<section class="sky band g"><div class="in two"><h2>Tiling a floor as well?</h2><div><p>We install tile floors in bathrooms, kitchens and entries across Tampa Bay, Bradenton and Sarasota.</p><div class="acts"><a class="btn alt" href="${url('tile')}">Tile floors</a><a class="btn alt" href="${url('service-areas')}">See every city</a></div></div></div></section>` + cta('Tell us about your shower or kitchen')],
  commercial: ['Commercial Flooring in Tampa & St. Petersburg, FL', 'Commercial floor installation for shops, offices, restaurants and rentals in Tampa, St. Petersburg, Clearwater and Sarasota. Free estimates: 727-275-0409.',
    photoHero('Commercial floors built for busy days', 'For shops, offices, restaurants and rental property around Tampa Bay, installed by the owner.', TOP.commercial, TOP.commercial.cap) +
    `<section class="band g"><div class="in"><h2>Match the floor to the traffic</h2><div class="two" style="margin-top:30px"><div><h3>Shops and showrooms</h3><p>LVP or tile. Both stand up to foot traffic and clean quickly at closing.</p></div><div><h3>Restaurants and cafés</h3><p>Tile with some texture, so wet shoes keep their grip.</p></div><div><h3>Offices</h3><p>LVP or laminate. Ask about underlayment if noise matters.</p></div><div><h3>Rentals and multi-unit</h3><p>LVP, with a few spare boxes kept for quick repairs between tenants.</p></div></div></div></section>
${roomvo('See a new floor in your space', 'Take a photo of your shop, office or rental and try different looks.')}
<section class="mist band g"><div class="in two"><div><h2>What helps us give you a good estimate</h2>${li(['Rough square footage, or a floor plan', 'Photos of the floor you have now', 'Your opening hours and any deadline', 'Building rules, such as elevator or delivery times'])}</div><div><h2>Need proof of insurance?</h2><p class="lead">We’re insured. If your landlord or property manager needs paperwork, tell us when you call.</p><div class="acts">${call(TEL)}${text('Text', 'alt')}</div></div></div></section>` + cta('Planning a business floor?')],
  gallery: ['Tampa Bay Flooring Gallery | Tampa Bay Pro Flooring', 'See the tile, LVP, laminate and wood floors we install in homes and businesses across Tampa Bay, Bradenton and Sarasota.',
    `<section class="band g"><div class="in"><h1>Our work</h1><p class="lead">Real floors we’ve installed around Tampa Bay.</p>${PHOTOS.map(p => `<article class="job${p.more ? '' : ' solo'}"><div class="about"><div><h2>${p.title}, ${p.city}</h2><p class="lead">${p.text}</p></div><a class="btn alt" href="${url(p.page)}">More about ${p.page === 'lvp' ? 'LVP' : p.page} floors</a></div><div class="pics${p.more?.length === 1 ? ' pair' : ''}">${[p, ...p.more || []].map((x, i) => `<img src="${x.file}" width="${x.w}" height="${x.h}" alt="${x.alt}"${i ? ' loading="lazy"' : ''}>`).join('')}</div></article>`).join('')}${need(`<div class="gal">${WANTED.map(w => `<div class="need"><b>Photo needed</b><span>${w}</span></div>`).join('')}</div>`, '<p class="lead" style="margin-top:36px">More project photos are on the way.</p>')}</div></section>` + cta('Want yours to look like new?')],
  about: ['Owner-Installed Flooring in Tampa Bay | About Us', 'Meet Tampa Bay Pro Flooring: the owner installs your floor, with 15 years of experience in homes and businesses around Tampa Bay.',
    `<section class="dark band g"><div class="in two" style="align-items:center"><div><h1>The owner installs your floor</h1><p class="lead">Tampa Bay Pro Flooring is an owner-installed company. The person who owns the business is the one fitting your floor.</p><p style="margin-top:14px">That’s 15 years of experience on every job, in homes and businesses alike.</p><div class="acts">${call(TEL)}${text('Text', 'alt')}</div></div>${need('<div class="need" style="min-height:360px"><b>Photo needed</b><span>The owner at work, or beside the truck</span></div>', `<div style="border-radius:8px;overflow:hidden">${scene('about', 'wood', 'sofa').replace('class="scene"', 'class="scene" style="height:clamp(270px,32vw,420px)"')}</div>`)}</div></section>
<section class="band g"><div class="in two"><div><h2>What you can count on</h2>${li(['One person to talk to', '15 years of experience', 'Insured', 'Free estimates', 'Tile, LVP, laminate and wood floors', 'Shower tile and kitchen backsplashes'])}</div>${need(`<div><h2>Our story</h2><div class="need s"><b>Details needed</b><br>The owner’s name, how they got into flooring, and what they care about on a job. Two or three sentences is plenty.</div><div class="need s"><b>Reviews needed</b><br>Real customer reviews will go here once there are some to share.</div></div>`, `<div><h2>Homes and businesses</h2><p class="lead">From one bathroom to a whole shop floor, you deal with the owner from the first call to the last piece of trim.</p><div class="acts">${est()}</div></div>`)}</div></section>` + cta()],
  'service-areas': ['Flooring Installer Near You: Tampa, St. Pete, Sarasota', 'Floor installation in Tampa, St. Petersburg, Clearwater, Wesley Chapel, Spring Hill, Bradenton, Sarasota and dozens more towns. See if we cover yours.',
    `<section class="sky band g"><div class="in"><h1>We cover Tampa Bay, Bradenton and Sarasota</h1><p class="lead">Pinellas, Hillsborough, Pasco, Hernando, Manatee and Sarasota counties. If your town isn’t listed, call or text and ask.</p><div class="acts">${call(TEL)}${text('Text', 'alt')}</div></div></section>
<section class="band g"><div class="in">${Object.entries(AREAS).map(([c, a]) => `<div class="county"><h2>${c}</h2><ul>${a.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div></section>` + cta('In one of these towns?')],
  faq: ['Flooring FAQ for Tampa Bay Homes | Tampa Bay Pro Flooring', 'Straight answers on the best floors for Florida humidity, concrete slabs, condos, beach rentals, floods, timing and what changes the price.',
    `<section class="dark band g"><div class="in"><h1>Flooring questions, answered</h1><p class="lead">What people around Tampa Bay ask before they pick a floor.</p></div></section>
${Object.entries(FAQS).map(([h, q], i) => `<section class="band g${i === 1 ? ' mist' : ''}"><div class="in two"><h2>${h}</h2><div>${faq(q)}</div></div></section>`).join('')}` + cta('Still have a question?')],
  'free-estimate': ['Free Flooring Estimate in Tampa Bay | Call or Text', 'Get a free estimate for new floors, shower tile or a kitchen backsplash in the Tampa Bay area. Call or text 727-275-0409, or fill in the short form.',
    `<section class="band g"><div class="in two"><div><h1>Get a free estimate</h1><p class="lead">Four quick questions. Rough answers are fine.</p><p style="margin-top:22px">Rather talk? Call or text <a href="tel:${E164}"><b>${TEL}</b></a>${MAIL ? `, or email <a href="mailto:${MAIL}" style="overflow-wrap:anywhere">${MAIL}</a>` : ''}.</p><div class="acts">${call('Call', 'alt')}${text('Text', 'alt')}</div>${need('<div class="need s"><b>Details needed</b><br>Business hours, and how soon you usually reply.</div>')}</div>
<form id="form"><fieldset class="w"><legend>What would you like done?</legend>${['Tile floor', 'LVP', 'Laminate', 'Wood', 'Shower tile', 'Backsplash', 'Not sure yet'].map((t, i) => `<label for="floor${i}"><input type="radio" id="floor${i}" name="floor" value="${t}"${t === 'Not sure yet' ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><label class="f" for="fname">Name<input id="fname" name="name" autocomplete="name" required></label><label class="f" for="fphone">Phone<input id="fphone" name="phone" type="tel" autocomplete="tel" required></label><label class="f w" for="fcity">City<input id="fcity" name="city" list="cities" autocomplete="address-level2" required></label><datalist id="cities">${[...new Set(Object.values(AREAS).flat())].map(c => `<option value="${c}">`).join('')}</datalist><details class="w"><summary>Add size or photos (optional)</summary><label class="f w" for="fsize">Rough size<input id="fsize" name="size" placeholder="300 sq ft, or two bedrooms"></label><label class="f w" for="photos">Photos (optional)<input id="photos" name="photos" type="file" accept="image/*" multiple><small>The room as it looks now.</small></label><div id="shots" class="w"></div></details><label class="trap" aria-hidden="true">Leave this empty<input id="website" name="website" tabindex="-1" autocomplete="off"></label><button class="btn w" id="send">Get my free estimate</button><p id="via" class="w" hidden>Your request is emailed to us through Web3Forms.</p><button class="link w" id="viamail" hidden>Email it instead</button>
<div id="done" class="w" role="status" hidden><div id="ready"><h3 id="onemore">One more step to send it</h3><p>Your request is written out below. Send it as a text${MAIL ? ' or an email' : ''}.</p><pre id="msg"></pre><p id="addp" style="font-weight:600"></p><div class="acts"><a class="btn" id="bysms">Text it</a><a class="btn" id="bygmail" data-to="${MAIL}" target="_blank" rel="noopener" hidden>Open in Gmail</a>${MAIL ? `<a class="btn alt" id="bymail" data-to="${MAIL}">Email app</a>` : ''}<button type="button" class="btn alt" id="copy">Copy</button></div><p style="margin-top:14px">${MAIL ? `Text to ${TEL}, or email ${MAIL}.` : `On a computer? Copy it and text it to ${TEL}, or give us a call.`}</p></div><div id="thanks" hidden><h3>Thanks, we have your request</h3><p id="sendpics" hidden>Please text your photos to <a href="sms:${E164}">${TEL}</a>.</p><p>If you need us sooner, call or text ${TEL}.</p></div></div></form></div></section>`]
};

const header = k => `<header><div class="g"><div class="in top"><a href="${url('home')}"><img src="images/logo.svg" width="780" height="210" alt="Tampa Bay Pro Flooring, home"></a>${text('Text', 'alt')}${call(TEL, 'alt')}${est()}<button class="btn alt" id="menu" aria-expanded="false" aria-controls="nav">Menu</button></div></div><div class="g"><nav id="nav" class="in" aria-label="Main">${NAV.map(([n, t]) => `<a href="${url(n)}"${['service-areas', 'free-estimate'].includes(n) ? ' class="phone-only"' : ''}${n === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div></header>`;
const footer = `<footer class="dark g"><div class="in"><div><img src="images/logo-dark.svg" width="780" height="210" alt="Tampa Bay Pro Flooring"><p style="margin-top:14px">Owner-installed floors for homes and businesses around Tampa Bay. Insured.</p></div><ul>${NAV.map(([n, t]) => `<li><a href="${url(n)}">${t}</a></li>`).join('')}</ul><div class="ct"><a href="tel:${E164}">Call ${TEL}</a><a href="sms:${E164}">Text ${TEL}</a>${MAIL ? `<a href="mailto:${MAIL}">${MAIL}</a>` : ''}<span style="margin-top:12px">Tampa Bay Pro Flooring LLC</span></div></div></footer>
<div id="bar">${call('Call', 'alt')}${text('Text', 'alt')}${est()}</div>`;
// Phones only: opens Roomvo from the middle of the right edge. Hidden until Roomvo has loaded.
const tab = `<button type="button" id="tab" data-roomvo data-try${PRE ? '' : ' hidden'}>${ico.room}<span>See it in your room</span></button>`;
// What search engines read. Add openingHours, sameAs (Google, Facebook) and a street address here once they are known.
const file = k => k === 'home' ? '' : k + '.html';
const BIZ = {
  '@type': 'HomeAndConstructionBusiness', '@id': BASE + '#business', name: 'Tampa Bay Pro Flooring', legalName: 'Tampa Bay Pro Flooring LLC', url: BASE,
  description: 'Owner-installed tile, LVP, laminate and wood floors, shower tile and kitchen backsplashes for homes and businesses around Tampa Bay.',
  telephone: E164, ...(MAIL && { email: MAIL }), logo: BASE + 'images/logo.png', image: BASE + 'images/share.png',
  address: { '@type': 'PostalAddress', addressRegion: 'FL', addressCountry: 'US' },
  areaServed: Object.entries(AREAS).flatMap(([c, a]) => [{ '@type': 'AdministrativeArea', name: `${c} County, FL` }, ...a.map(t => ({ '@type': 'Place', name: `${t.replaceAll('’', "'")}, FL` }))]).filter((x, i, l) => l.findIndex(y => y.name === x.name) === i),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Flooring and tile installation', itemListElement: [...Object.entries(M).map(([k, m]) => [`${m.full || m.n} installation`, BASE + file(k)]), ...Object.entries(WALLS).map(([k, w]) => [`${w.n} installation`, `${BASE}showers-backsplashes.html#${k}`])].map(([name, url]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, url } })) }
};
const ld = (k, desc) => {
  const g = [k === 'home' ? BIZ : { '@type': 'HomeAndConstructionBusiness', '@id': BIZ['@id'], name: BIZ.name, telephone: E164, url: BASE, address: BIZ.address, image: BIZ.image }];
  // Google reads the name it shows above search results from this. The home page is the only place it looks.
  if (k === 'home') g.push({ '@type': 'WebSite', '@id': BASE + '#website', name: BIZ.name, alternateName: [BIZ.legalName, 'tampabayproflooring.com'], url: BASE, publisher: { '@id': BIZ['@id'] } });
  else g.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', BASE], [NAV.find(n => n[0] === k)[1], BASE + file(k)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  if (M[k] || k === 'commercial' || k === 'showers-backsplashes') g.push({ '@type': 'Service', serviceType: k === 'commercial' ? 'Commercial flooring installation' : k === 'showers-backsplashes' ? 'Shower tile and kitchen backsplash installation' : `${M[k].full || M[k].n} installation`, description: desc, url: BASE + file(k), provider: { '@id': BIZ['@id'] }, areaServed: Object.keys(AREAS).map(c => ({ '@type': 'AdministrativeArea', name: `${c} County, FL` })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g });
};
// Makes phones fetch the new look or script as soon as it changes
const ver = f => PRE ? '' : '?v=' + createHash('sha1').update(readFileSync(join(root, f))).digest('hex').slice(0, 8);
const esc = t => t.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const doc = (title, desc, k, body, extra = '', tail = '') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
${extra}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${esc(desc)}">
${PRE ? '' : `<link rel="canonical" href="${BASE + file(k)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tampa Bay Pro Flooring"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE + file(k)}"><meta property="og:image" content="${BASE}images/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
`}
<link rel="icon" href="images/favicon.svg" type="image/svg+xml"><link rel="icon" href="images/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="images/phone-home-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400..700&display=swap"><link rel="stylesheet" href="site.css${ver('site.css')}">
${PRE ? '' : `<script type="application/ld+json">${ld(k, desc)}</script>`}</head><body>
${header(k)}
${body}
${footer}${!PRE && k === 'free-estimate' ? '' : '\n' + tab}
<script src="site.js${ver('site.js')}"></script>${PRE || k === 'free-estimate' ? '' : '\n' + ROOMVO}${tail}
</body></html>
`;
writeFileSync(join(root, 'images/shower.svg'), shower);
writeFileSync(join(root, 'images/backsplash.svg'), backsplash);
if (PRE) {
  mkdirSync(PRE, { recursive: true });
  for (const f of ['site.css', 'site.js', 'images']) cpSync(join(root, f), join(PRE, f), { recursive: true });
  const meta = '<meta name="claude:search" content="Twelve-page website preview for a Tampa Bay flooring company: tile, showers and backsplashes, LVP, laminate, wood, commercial, gallery, about, service areas, FAQ and a free estimate form. Visitors compare floors, find a room visualizer button, call, text or write a request. Teal and sunrise orange. Also called a flooring contractor website.">\n';
  writeFileSync(join(PRE, 'index.html'), doc('Tampa Bay Pro Flooring', P.home[1], 'home', Object.entries(P).map(([k, p]) => `<main data-page="${k}"${k === 'home' ? '' : ' hidden'}>${p[2]}</main>`).join('\n'), meta, readFileSync(join(root, 'src/keep-form.html'), 'utf8')));
} else for (const [k, p] of Object.entries(P)) writeFileSync(join(root, k === 'home' ? 'index.html' : k + '.html'), doc(p[0], p[1], k, `<main>${p[2]}</main>`));
if (!PRE) {
  writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(P).map(k => `<url><loc>${BASE + file(k)}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
}
