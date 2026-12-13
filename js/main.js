import { projects, translations } from './content.js';
import { initExperience } from './experience.js';

const root = document.documentElement;
const language = document.querySelector('#language');
const projectGrid = document.querySelector('#project-grid');
const projectTemplate = document.querySelector('#project-card');
const filters = document.querySelector('#project-filters');
const dialog = document.querySelector('#project-dialog');
const nav = document.querySelector('#site-nav');
const menu = document.querySelector('.menu-toggle');
const effects = document.querySelector('#effects');
const sound = document.querySelector('#sound');
const clock = document.querySelector('#brazil-clock');

let activeFilter = 'all';
let activeProject;
let audio;

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preferences still work for the current page when storage is unavailable.
  }
}

function makeTags(values) {
  return values.map(value => {
    const tag = document.createElement('li');
    tag.textContent = value;
    return tag;
  });
}

function renderProjects() {
  const copy = translations[language.value];
  const selection = projects.filter(project => activeFilter === 'all' || project.category === activeFilter);
  const cards = selection.map(project => {
    const card = projectTemplate.content.cloneNode(true);
    card.querySelector('.project-art').classList.add('art-' + project.category);
    card.querySelector('.art-label').textContent = project.label;
    card.querySelector('.project-glyph').textContent = project.glyph;
    card.querySelector('.project-category').textContent = copy[project.category];
    card.querySelector('.project-summary').textContent = project.copy[language.value][0];
    card.querySelector('.tags').append(...makeTags(project.tags));

    const button = card.querySelector('button');
    button.textContent = project.title;
    button.addEventListener('click', () => {
      activeProject = project;
      renderProjectDetail();
      dialog.showModal();
    });
    return card;
  });
  projectGrid.replaceChildren(...cards);
}

function renderProjectDetail() {
  const copy = translations[language.value];
  dialog.querySelector('#project-category').textContent = copy[activeProject.category];
  dialog.querySelector('#project-title').textContent = activeProject.title;
  dialog.querySelector('#project-description').textContent = activeProject.copy[language.value][1];
  dialog.querySelector('#project-tags').replaceChildren(...makeTags(activeProject.tags));
  dialog.querySelector('#project-repo').href = 'https://github.com/MarkDevBrasil/' + activeProject.repo;
}

function updateLanguage() {
  const copy = translations[language.value];
  root.lang = copy.locale;
  document.title = 'MarkDevBrasil — ' + copy.profileFocusValue;
  for (const element of document.querySelectorAll('[data-copy]')) {
    element.textContent = copy[element.dataset.copy];
  }
  for (const element of document.querySelectorAll('[data-copy-label]')) {
    element.setAttribute('aria-label', copy[element.dataset.copyLabel]);
  }
  renderProjects();
  if (dialog.open) renderProjectDetail();
}

function setMenu(open) {
  nav.dataset.open = open;
  menu.setAttribute('aria-expanded', open);
}

function setEffects(enabled) {
  effects.setAttribute('aria-pressed', enabled);
  root.dataset.effects = enabled ? 'on' : 'off';
  document.dispatchEvent(new Event('portfolio:effects'));
}

function playSound() {
  if (sound.getAttribute('aria-pressed') !== 'true' || audio?.state !== 'running') return;

  const wave = audio.createOscillator();
  const envelope = audio.createGain();
  const start = audio.currentTime;
  wave.type = 'sine';
  wave.frequency.setValueAtTime(440, start);
  wave.frequency.exponentialRampToValueAtTime(660, start + 0.1);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(0.07, start + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
  wave.connect(envelope).connect(audio.destination);
  wave.start(start);
  wave.stop(start + 0.15);
}

const storedLanguage = readPreference('markdev-language');
language.value = Object.hasOwn(translations, storedLanguage) ? storedLanguage : 'pt';
updateLanguage();
language.addEventListener('change', () => {
  updateLanguage();
  savePreference('markdev-language', language.value);
});

filters.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button || activeFilter === button.dataset.filter) return;
  filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
  activeFilter = button.dataset.filter;
  button.setAttribute('aria-pressed', 'true');
  renderProjects();
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  setMenu(false);
});
function updateCurrentSection() {
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
updateCurrentSection();
window.addEventListener('hashchange', updateCurrentSection);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true' && !dialog.open) {
    setMenu(false);
    menu.focus();
  }
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let effectsPreference = readPreference('markdev-effects') !== 'off';
function applyEffectsPreference() {
  effects.disabled = reduceMotion.matches;
  setEffects(effectsPreference && !reduceMotion.matches);
}
applyEffectsPreference();
reduceMotion.addEventListener('change', applyEffectsPreference);
effects.addEventListener('click', () => {
  effectsPreference = !effectsPreference;
  applyEffectsPreference();
  savePreference('markdev-effects', effectsPreference ? 'on' : 'off');
});

sound.hidden = typeof AudioContext !== 'function';
sound.addEventListener('click', async () => {
  if (sound.getAttribute('aria-pressed') === 'true') {
    sound.setAttribute('aria-pressed', 'false');
    return;
  }
  try {
    audio ??= new AudioContext();
    await audio.resume();
    sound.setAttribute('aria-pressed', 'true');
    playSound();
  } catch {
    sound.setAttribute('aria-pressed', 'false');
  }
});
document.addEventListener('click', event => {
  if (event.target.closest('button:not(#sound), .nav a, .hero-actions a')) playSound();
});

const brazilTime = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = brazilTime.format(now);
}
updateClock();
setInterval(updateClock, 1000 * 15);

root.classList.add('js');
menu.hidden = false;
filters.hidden = false;
document.querySelector('.preferences').hidden = false;
clock.hidden = false;
initExperience();
