const icons = {
  bolt: '<path d="M13 2 4 14h7l-1 8 10-12h-7l1-8z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  route: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h10a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h10"/>',
  chart: '<path d="M3 3v18h18M7 15l4-5 4 2 5-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  timer: '<circle cx="12" cy="14" r="7"/><path d="M12 14v-4M9 2h6m3 5 2-2"/>',
  flame: '<path d="M12 22c-5 0-7-3-7-7 0-3 1-5 4-8 0 3 1 4 2 4 2-2 3-5 2-9 4 3 6 8 6 13 0 4-3 7-7 7Z"/><path d="M10 18c0-1 1-2 2-3 1 1 2 2 2 3a2 2 0 0 1-4 0Z"/>',
  heart: '<path d="M12 21 4 13a5 5 0 0 1 8-6 5 5 0 0 1 8 6z"/>',
  pause: '<path d="M9 5v14M15 5v14" stroke-width="3"/>',
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor"/>',
  glasses: '<path d="M2 10h2m16 0h2M9.5 12h5"/><rect x="3" y="9" width="7" height="7" rx="3"/><rect x="14" y="9" width="7" height="7" rx="3"/>',
  runner: '<circle cx="15" cy="4.5" r="2"/><path d="m5 10 4-3 4 1 4 4h4m-7-3-4 6 4 2 1 5m-5-7-3 4H3"/>',
};

const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
document.querySelectorAll('[data-icon]').forEach((element) => {
  element.innerHTML = icon(element.dataset.icon);
});

const splits = [
  ['1', '5:12', '−2 m', '142'],
  ['2', '5:03', '+4 m', '148'],
  ['3', '4:58', '+1 m', '150'],
  ['4', '4:55', '−3 m', '152'],
  ['5', '5:02', '0 m', '149'],
];
document.querySelector('#splits-panel').innerHTML = '<table aria-label="Kilometre splits"><thead><tr><th scope="col">km</th><th scope="col">Pace</th><th scope="col">Elev.</th><th scope="col">HR (bpm)</th></tr></thead><tbody>' +
  splits.map((row) => '<tr>' + row.map((value) => '<td>' + value + '</td>').join('') + '</tr>').join('') + '</tbody></table>';

const links = document.querySelectorAll('.nav-link');
function selectNav() {
  const destination = location.hash || '#overview';
  links.forEach((link) => {
    const selected = link.hash === destination;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', selectNav);
selectNav();

let elapsed = 28 * 60 + 36;
const clock = document.querySelector('#clock');
const glassClock = document.querySelector('#glass-clock');
function tick() {
  elapsed += 1;
  clock.textContent = Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0');
  glassClock.textContent = clock.textContent;
}
let interval = setInterval(tick, 1000);
const pause = document.querySelector('#pause');
const paceNote = document.querySelector('#pacer-note');
const runningNote = paceNote.textContent;
pause.addEventListener('click', () => {
  const isRunning = interval !== undefined;
  if (isRunning) {
    clearInterval(interval);
    interval = undefined;
  } else {
    interval = setInterval(tick, 1000);
  }
  pause.firstElementChild.innerHTML = icon(isRunning ? 'play' : 'pause');
  document.querySelector('#pause-label').textContent = isRunning ? 'Resume run' : 'Pause run';
  document.querySelector('#pacer-title').textContent = isRunning ? 'Run paused' : "You're on pace!";
  paceNote.textContent = isRunning ? 'Your demo timer is paused.' : runningNote;
});

const glassSettings = document.querySelector('#glass-settings');
const glassChoices = [...glassSettings.querySelectorAll('input[type="checkbox"]')];
const glassStorageKey = 'stridex.glass-display';

function updateGlassPreview() {
  glassChoices.forEach((choice) => {
    document.querySelector('[data-glass="' + choice.value + '"]').hidden = !choice.checked;
  });
  document.querySelector('#glass-empty').hidden = glassChoices.some((choice) => choice.checked);
}

try {
  const saved = JSON.parse(localStorage.getItem(glassStorageKey));
  if (Array.isArray(saved)) {
    glassChoices.forEach((choice) => { choice.checked = saved.includes(choice.value); });
  }
} catch {
  // The default display still works when storage is unavailable.
}
updateGlassPreview();

glassSettings.addEventListener('change', () => {
  updateGlassPreview();
  try {
    const selected = glassChoices.filter((choice) => choice.checked).map((choice) => choice.value);
    localStorage.setItem(glassStorageKey, JSON.stringify(selected));
  } catch {
    // The preview still responds when preferences cannot be saved.
  }
});

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(selected) {
  tabs.forEach((tab) => {
    const active = selected === tab;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
  if (selected.id === 'charts-tab') drawPaceChart(document.querySelector('#chart-large'));
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    const nextIndex = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
});

const map = document.querySelector('#map');
const ctx = map.getContext('2d');
const park = new Path2D('M247 41C293 20 350 28 386 46S467 55 497 78 520 117 565 132 665 134 704 166 712 220 681 253 706 306 663 357 584 405 525 398 435 420 390 394 353 348 311 339 255 355 226 322 215 282 185 254 187 201 213 174 229 139 213 115 217 71 247 41Z');
const lake = new Path2D('M291 94C323 78 343 90 366 107S404 115 417 145 444 160 468 151 503 158 516 182 555 215 582 214 627 222 633 245 612 271 591 293 604 325 570 347 512 343 482 355 440 361 420 340 403 308 383 297 340 286 317 297 284 288 284 266 299 242 277 222 243 194 255 170 281 154 276 132 273 107 291 94Z');
const route = new Path2D('M246 150C232 126 242 94 274 78S336 66 358 85 378 104 394 105 424 113 433 131 447 137 471 133 520 136 531 167 555 192 586 194 646 197 655 233 650 268 624 286 630 320 606 346 551 374 521 373 456 393 430 372 403 335 379 323 332 311 306 317 266 312 258 288 268 260 250 240 221 208 230 185 246 150 246 150');
let zoom = 1;
const zoomIn = document.querySelector('#zoom-in');
const zoomOut = document.querySelector('#zoom-out');

function drawMap() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#152536';
  ctx.fillRect(0, 0, map.width, map.height);
  ctx.translate(450, 225);
  ctx.scale(zoom, zoom);
  ctx.translate(-450, -225);
  ctx.save();
  ctx.translate(400, 230);
  ctx.rotate(-0.39);
  const blockColors = ['#1b2c3b', '#1d3040', '#223442', '#1d3140', '#233746'];
  for (let x = -650; x < 650; x += 49) {
    for (let y = -450; y < 450; y += 34) {
      const variant = Math.abs((x * 23 + y * 17) % blockColors.length);
      ctx.fillStyle = blockColors[variant];
      ctx.fillRect(x + 3, y + 3, 43, 28);
      ctx.fillStyle = '#293b48';
      for (let block = 0; block < 3; block += 1) {
        ctx.fillRect(x + 7 + block * 12, y + 7 + variant, 8, 12 + ((block + variant) % 3) * 2);
      }
    }
  }
  ctx.beginPath();
  for (let x = -650; x <= 650; x += 49) {
    ctx.moveTo(x, -450);
    ctx.lineTo(x, 450);
  }
  for (let y = -450; y <= 450; y += 34) {
    ctx.moveTo(-650, y);
    ctx.lineTo(650, y);
  }
  ctx.strokeStyle = '#3a4e5d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.lineWidth = 6;
  ctx.strokeStyle = '#405662';
  ctx.stroke(new Path2D('M-40 242C120 198 175 151 212 79S326 6 437 25 545 64 666 62 798 29 950 100M-30 358C130 376 223 422 328 424S477 408 613 425 778 371 831 268 871 132 927 116'));
  ctx.fillStyle = '#19383c';
  ctx.fill(park);
  ctx.strokeStyle = '#28484a';
  ctx.lineWidth = 3;
  ctx.stroke(park);
  ctx.save();
  ctx.clip(park);
  ctx.fillStyle = '#27514c';
  for (let dot = 0; dot < 270; dot += 1) {
    ctx.beginPath();
    ctx.arc(190 + ((dot * 89) % 530), 34 + ((dot * 113) % 370), 2 + dot % 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const water = ctx.createLinearGradient(240, 40, 640, 400);
  water.addColorStop(0, '#15394c');
  water.addColorStop(1, '#102b42');
  ctx.fillStyle = water;
  ctx.fill(lake);
  ctx.strokeStyle = '#30606e';
  ctx.stroke(lake);
  ctx.font = '600 14px "Segoe UI", sans-serif';
  ctx.fillStyle = '#8cb9c6';
  ctx.textAlign = 'center';
  ctx.fillText('LAKEVIEW LAKE', 450, 245);
  ctx.fillStyle = '#b3c3cf';
  ctx.fillText('NORTH SHORE', 134, 101);
  ctx.fillText('EAST PARK', 770, 305);
  ctx.fillText('N', 43, 44);
  ctx.fill(new Path2D('M43 52 49 70 43 66 37 70Z'));

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#0b202bd9';
  ctx.stroke(route);
  ctx.lineWidth = 5;
  ctx.shadowColor = '#22e9ff';
  ctx.shadowBlur = 13;
  ctx.strokeStyle = '#5bebfd';
  ctx.stroke(route);
  ctx.beginPath();
  ctx.fillStyle = '#d8ffff';
  ctx.arc(246, 150, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.fillStyle = '#10384b';
  ctx.arc(655, 233, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#76f3ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#aef8ff';
  for (const [x, y] of [[651, 229], [657, 229], [654, 232]]) {
    ctx.fillRect(x, y, 3, 3);
  }
  zoomOut.disabled = zoom <= 1;
  zoomIn.disabled = zoom >= 1.75;
}

zoomIn.addEventListener('click', () => {
  zoom += 0.25;
  drawMap();
});
zoomOut.addEventListener('click', () => {
  zoom -= 0.25;
  drawMap();
});
drawMap();

const pacePoints = [329, 323, 327, 312, 319, 316, 307, 312, 302, 306, 314, 305, 310, 297, 302, 303, 290, 298, 293, 300, 287, 294, 292];
function drawPaceChart(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const resolution = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * resolution);
  canvas.height = Math.round(height * resolution);
  const chart = canvas.getContext('2d');
  chart.scale(resolution, resolution);
  const left = 36;
  const right = width - 28;
  const top = 13;
  const bottom = height - 23;
  const plotY = (seconds) => top + ((seconds - 270) / 90) * (bottom - top);
  chart.font = '11px "Segoe UI",sans-serif';
  chart.fillStyle = '#a2b4ca';
  chart.strokeStyle = '#26394b';
  for (const [seconds, label] of [[270, '4:30'], [300, '5:00'], [330, '5:30'], [360, '6:00']]) {
    const y = plotY(seconds);
    chart.fillText(label, 6, y + 4);
    chart.beginPath();
    chart.moveTo(left, y);
    chart.lineTo(right, y);
    chart.stroke();
  }
  for (let km = 0; km <= 5; km += 1) {
    const x = left + km * (right - left) / 5;
    chart.fillText(km === 5 ? '5 km' : String(km), x - 3, height - 6);
  }
  const line = new Path2D();
  line.moveTo(left, plotY(pacePoints[0]));
  pacePoints.slice(1).forEach((point, index) => {
    line.lineTo(left + (index + 1) * (right - left) / (pacePoints.length - 1), plotY(point));
  });
  const area = new Path2D(line);
  area.lineTo(right, bottom);
  area.lineTo(left, bottom);
  area.closePath();
  const fill = chart.createLinearGradient(0, top, 0, bottom);
  fill.addColorStop(0, '#43def35c');
  fill.addColorStop(1, '#43def305');
  chart.fillStyle = fill;
  chart.fill(area);
  chart.lineWidth = 2.3;
  chart.lineJoin = 'round';
  chart.strokeStyle = '#52ddf6';
  chart.stroke(line);
  chart.beginPath();
  chart.arc(right, plotY(pacePoints.at(-1)), 3.2, 0, Math.PI * 2);
  chart.fillStyle = '#91f5ff';
  chart.fill();
}

const resizeCharts = new ResizeObserver((entries) => {
  entries.forEach(({ target }) => drawPaceChart(target));
});
document.querySelectorAll('#chart, #chart-large').forEach((canvas) => resizeCharts.observe(canvas));

