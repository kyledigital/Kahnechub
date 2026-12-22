import {actor, web} from './learn-jamaica/silk.js';

const story = document.getElementById('learn-jamaica');
const get = selector => story.querySelector(selector);
const tabs = [...story.querySelectorAll('[role="tab"]')];
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function select(index) {
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === index ? 0 : -1;
    tab.setAttribute('aria-selected', String(i === index));
    panels[i].hidden = i !== index;
  });
}
function openChapter(index) {
  select(index);
  history.replaceState({...history.state, learnChapter:panels[index].id}, '');
}
tabs.forEach((tab, index) => {
  panels[index].setAttribute('role','tabpanel');
  panels[index].setAttribute('aria-labelledby',tab.id);
  tab.addEventListener('click', () => openChapter(index));
  tab.addEventListener('keydown', event => {
    const keys = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:tabs.length-1};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = (keys[event.key] + tabs.length) % tabs.length;
    openChapter(next);
    tabs[next].focus({preventScroll:true});
  });
});
select(Math.max(0, panels.findIndex(panel => panel.id === history.state?.learnChapter)));
get('.story-tabs').hidden = false;

// One real Proverb Showdown question. Nothing is sent to the live game.
const words = [...story.querySelectorAll('.word-options button')];
words.forEach(button => {
  button.setAttribute('aria-pressed','false');
  button.addEventListener('click', () => {
    const correct = button.textContent === 'buss';
    words.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    get('#proverb-prompt span').textContent = correct ? 'buss.' : '____';
    get('.proverb-play p').textContent = correct
      ? 'Right! Sooner or later, the truth comes out.'
      : 'Try again. Think of a secret coming out.';
  });
});

// Reuse the character from the case study, including his original greetings.
get('.anansi-sticker').innerHTML = actor;
get('.silk-drop').innerHTML = actor;
get('.anansi-scene').insertAdjacentHTML('afterbegin', web);
const greeting = get('.anansi-line');
const lines = [greeting.textContent, 'Just one game. Who reads books anyway?',
  'Bet you can’t get my first question right.', 'You still here? Good. Mi have a joke for you.'];
let line = 0;
function greet() {
  line = (line + 1) % lines.length;
  greeting.textContent = lines[line];
  get('.silk-drop').getAnimations({subtree:true}).forEach(animation => {
    animation.currentTime = 0;
    animation.play();
  });
}
get('.anansi-scene').addEventListener('click',greet);
get('.story-replay').addEventListener('click',greet);
