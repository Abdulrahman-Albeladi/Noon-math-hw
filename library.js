'use strict';

const grades = {9: 'ثالث متوسط', 10: 'أول ثانوي', 11: 'ثاني ثانوي', 12: 'ثالث ثانوي'};
const subjects = {
  math: 'الرياضيات', science: 'العلوم', physics: 'الفيزياء',
  chemistry: 'الكيمياء', biology: 'الأحياء', arabic: 'الكفايات اللغوية', english: 'اللغة الإنجليزية'
};
const catalog = {
  riyadh: {
    9: ['math', 'science'],
    10: ['math'],
    11: ['math'],
    12: ['math']
  },
  qassim: {
    10: ['math', 'chemistry', 'biology', 'arabic'],
    11: ['math', 'physics', 'chemistry', 'biology', 'arabic'],
    12: ['math', 'physics', 'chemistry', 'biology']
  }
};
const qassimLinks = {
  math: 'https://elite-math-bootcamp.noon.edu.sa/',
  english: 'https://press.noon.edu.sa/p/qassim-level-1-practice/'
};
const levels = ['الأول', 'الثاني', 'الثالث'];

const school = document.body.dataset.school;
const byId = id => document.getElementById(id);
const query = params => '?' + new URLSearchParams(params);
function anchor(text, href, current = false) {
  const a = document.createElement('a');
  a.textContent = text;
  a.href = href;
  if (current) a.setAttribute('aria-current', 'page');
  if (a.origin !== location.origin) a.className = 'outbound';
  return a;
}

function renderHome(params) {
  const tabs = [...document.querySelectorAll('[data-section]')];
  const active = tabs.find(a => a.dataset.section === params.get('section')) || tabs[0];
  const previousSchool = params.get('school');
  // Keep existing school-specific bookmarks working.
  if (active.dataset.section === 'finals' && Object.hasOwn(catalog, previousSchool)) {
    params.delete('school');
    params.delete('section');
    location.replace(previousSchool + '/' + (params.size ? query(params) : '') + location.hash);
    return;
  }
  document.body.classList.toggle('past', active !== tabs[0]);
  for (const a of tabs) {
    a.href = query({section:a.dataset.section}) + location.hash;
    byId(a.dataset.section).hidden = a !== active;
    if (a === active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
}

function renderSchool(params) {
  const available = catalog[school];
  const grade = params.get('grade');
  const selected = params.get('subject');
  const english = school === 'riyadh' && selected === 'english';
  const list = !english && Object.hasOwn(available, grade) ? available[grade] : [];
  const gradeLinks = Object.keys(available).map(g =>
    anchor(grades[g], query({grade:g}), !english && g === grade));
  gradeLinks.push(anchor(subjects.english, school === 'qassim' ? qassimLinks.english :
    query({subject:'english'}), english));
  byId('grades').replaceChildren(...gradeLinks);

  // A sole subject, such as Riyadh secondary math, needs no extra click.
  const subject = list.length === 1 ? list[0] : list.includes(selected) ? selected : null;
  byId('subject-row').hidden = list.length < 2;
  byId('subjects').replaceChildren(...list.map(key => {
    const direct = school === 'qassim' && key === 'math';
    return anchor(subjects[key], direct ? qassimLinks.math : query({grade,subject:key}),
      !direct && subject === key);
  }));
  const links = byId('resources');
  links.replaceChildren();
  links.hidden = true;
  if (english) {
    links.append(...levels.map((level,i) => anchor('المستوى '+level,
      'https://press.noon.edu.sa/p/esl-level-'+(i+1)+'-practice/')));
  } else if (subject && !(school === 'qassim' && subject === 'math')) {
    const path = '../finals/'+subject+grade;
    const paired = ['math','physics','arabic'].includes(subject);
    if (list.length === 1) {
      const heading = document.createElement('h2');
      heading.textContent = subjects[subject];
      links.append(heading);
    }
    links.append(anchor(paired ? 'بدون حلول' : 'ورقة العمل مع الحلول', path+'.pdf'));
    if (paired) links.append(anchor('مع الحلول', path+'-solved.pdf'));
    for (const a of links.querySelectorAll('a')) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }
  links.hidden = !links.childElementCount;
}

function render() {
  const params = new URLSearchParams(location.search);
  if (school) renderSchool(params);
  else renderHome(params);
}
document.querySelectorAll('.schools a, .archive a[href$=".html"], .back, .logo').forEach(a => {
  if (!a.hash) a.hash = location.hash;
});
document.addEventListener('click', event => {
  const a = event.target.closest('a[data-section],.choices a:not(.outbound)');
  if (!a || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (a.hasAttribute('aria-current')) return;
  const group = a.parentElement;
  const next = new URL(a.href);
  next.hash = location.hash;
  history.pushState(null, '', next);
  render();
  group.querySelector('[aria-current]')?.focus({preventScroll:true});
});
window.addEventListener('popstate',render);
render();
