const steps = [
  { phase: 'peak', ms: 1200, line: '' },
  { phase: 'valley', ms: 1500, line: '' },
  { phase: 'burst', ms: 600, line: '' },
  {
    phase: 'wave',
    ms: 0,
    line: "Hey, I'm Souya. I'm a CSE student who builds things and asks too many questions. Want a tour?",
  },
];

const dialogue = document.querySelector('#dialogue');
const skipBtn = document.querySelector('#skip');
const intro = document.querySelector('#intro');
const mapPlaceholder = document.querySelector('#map-placeholder');

let skipped = false;
let finished = false;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function setPhase(phase) {
  document.body.dataset.phase = phase;
}

// Types one character at a time and stops cleanly if the intro is skipped.
async function typeLine(text, perCharMs = 35) {
  dialogue.textContent = '';
  for (const character of text) {
    if (skipped) return;
    dialogue.textContent += character;
    await wait(perCharMs);
  }
}

function finish() {
  if (finished) return;
  finished = true;
  intro.hidden = true;
  mapPlaceholder.hidden = false;
  try {
    localStorage.setItem('pavilion-intro', '1');
  } catch {
    // Storage may be unavailable; the intro still completes for this visit.
  }
}

async function playIntro() {
  for (const step of steps) {
    if (skipped) return;
    setPhase(step.phase);
    if (step.line) {
      await typeLine(step.line);
    } else {
      await wait(step.ms);
    }
  }
  if (!skipped) {
    // Leave the final line visible briefly before handing off to the map.
    await wait(800);
  }
  if (!skipped) finish();
}

skipBtn.addEventListener('click', () => {
  if (finished) return;
  skipped = true;
  setPhase('done');
  dialogue.textContent = '';
  finish();
});

// Skip the intro on return visits or when motion is reduced.
let seen = false;
try {
  seen = localStorage.getItem('pavilion-intro') === '1';
} catch {
  // Continue with the intro if storage is unavailable.
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (seen || reducedMotion) {
  finish();
} else {
  playIntro();
}
