const CONTRIB_USERNAME = 'unitreign';
const CONTRIB_CELL = 10;
const CONTRIB_GAP = 3;
const CONTRIB_MIN_WEEKS = 4;

let contribDays = null;

function contribGroupByWeek(days) {
  const weeks = [];
  let current = [];
  let currentMonth = null;
  days.forEach(day => {
    const d = new Date(day.date + 'T00:00:00');
    const dow = d.getDay();
    const month = d.getMonth();
    const weekBoundary = dow === 0;
    const monthBoundary = currentMonth !== null && month !== currentMonth;
    if ((weekBoundary || monthBoundary) && current.length) {
      weeks.push(current);
      current = [];
    }
    current.push(day);
    currentMonth = month;
  });
  if (current.length) weeks.push(current);
  return weeks;
}

function contribColumnSlots(weekSegment) {
  const slots = new Array(7).fill(null);
  weekSegment.forEach(day => {
    const dow = new Date(day.date + 'T00:00:00').getDay();
    slots[dow] = day;
  });
  return slots;
}

function contribWeeksThatFit(containerWidth) {
  const colWidth = CONTRIB_CELL + CONTRIB_GAP;
  // Row width is N*cell + (N-1)*gap (no trailing gap after the last column),
  // so add one gap back before dividing or we underfill by a full column's worth.
  const weeks = Math.floor((containerWidth + CONTRIB_GAP) / colWidth);
  return Math.max(CONTRIB_MIN_WEEKS, weeks);
}

function renderContribGrid() {
  const box = document.getElementById('contribGraph');
  if (!box || !contribDays) return;

  const containerWidth = box.clientWidth;
  if (!containerWidth) return;
  const weeksToShow = contribWeeksThatFit(containerWidth);

  const weeks = contribGroupByWeek(contribDays);
  const visibleWeeks = weeks.slice(-weeksToShow);

  box.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'contrib-grid';

  let lastMonth = null;
  visibleWeeks.forEach(week => {
    const col = document.createElement('div');
    col.className = 'contrib-col';

    const month = new Date(week[0].date + 'T00:00:00').toLocaleString('en-US', { month: 'short' }).toLowerCase();
    const label = document.createElement('span');
    label.className = 'contrib-month-label';
    if (month !== lastMonth) {
      label.textContent = month;
      lastMonth = month;
    }
    col.appendChild(label);

    contribColumnSlots(week).forEach(day => {
      const cell = document.createElement('div');
      if (day) {
        cell.className = `contrib-cell level-${day.level}`;
        cell.title = `${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`;
      } else {
        cell.className = 'contrib-cell contrib-cell-empty';
      }
      col.appendChild(cell);
    });

    grid.appendChild(col);
  });

  box.appendChild(grid);
  box.appendChild(contribLegend());
}

function contribLegend() {
  const legend = document.createElement('div');
  legend.className = 'contrib-legend';

  const lessLabel = document.createElement('span');
  lessLabel.className = 'contrib-legend-label';
  lessLabel.textContent = 'less';
  legend.appendChild(lessLabel);

  for (let level = 0; level <= 4; level++) {
    const swatch = document.createElement('div');
    swatch.className = `contrib-cell level-${level}`;
    legend.appendChild(swatch);
  }

  const moreLabel = document.createElement('span');
  moreLabel.className = 'contrib-legend-label';
  moreLabel.textContent = 'more';
  legend.appendChild(moreLabel);

  return legend;
}

async function loadContribData() {
  const box = document.getElementById('contribGraph');
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${CONTRIB_USERNAME}?y=last`);
    if (!res.ok) throw new Error('bad response');
    const data = await res.json();
    contribDays = data.contributions;
    renderContribGrid();
  } catch {
    if (box) box.innerHTML = '<p class="contrib-note">could not load contributions.</p>';
  }
}

let contribResizeTimer;
function scheduleContribRender() {
  clearTimeout(contribResizeTimer);
  contribResizeTimer = setTimeout(renderContribGrid, 100);
}

const contribGraphEl = document.getElementById('contribGraph');
if (contribGraphEl && 'ResizeObserver' in window) {
  new ResizeObserver(scheduleContribRender).observe(contribGraphEl);
} else {
  window.addEventListener('resize', scheduleContribRender);
}

loadContribData();
