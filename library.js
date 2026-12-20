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
    10: ['chemistry', 'biology', 'arabic'],
    11: ['physics', 'chemistry', 'biology', 'arabic'],
    12: ['physics', 'chemistry']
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
  const schoolName = document.title.split(' | ')[0];
  const list = Object.hasOwn(available, grade) ? available[grade] : [];
  const subject = list.length === 1 ? list[0] : list.includes(selected) ? selected : null;
  const menu = byId('menu');
  const back = document.querySelector('.back');
  const atSchool = './' + location.hash;
  const link = args => query(args) + location.hash;

  function heading(title, caption, parent, label) {
    document.querySelector('h1').textContent = title;
    document.querySelector('.sub').textContent = caption;
    document.title = title + ' | ' + caption + ' | نون';
    if (parent) {
      back.href = parent;
      back.textContent = label;
    }
    menu.setAttribute('aria-label', title);
  }
  function choice(label, href) {
    const a = anchor('', href);
    a.classList.add('choice');
    const h = document.createElement('h2');
    h.textContent = label;
    a.append(h);
    menu.append(a);
  }
  function layout() {
    if ([3,5].includes(menu.childElementCount)) menu.classList.add('three');
  }

  if (selected === 'english' && school === 'riyadh') {
    heading(subjects.english, schoolName, atSchool, 'العودة إلى الصفوف');
    levels.forEach((level,i) => choice('المستوى '+level,
      'https://press.noon.edu.sa/p/esl-level-'+(i+1)+'-practice/'));
    return layout();
  }
  if (!list.length) {
    const qassim = school === 'qassim';
    heading(schoolName, qassim ? 'اختر الصف أو المادة' : 'اختر الصف أو اللغة الإنجليزية');
    for (const g of Object.keys(available)) choice(grades[g], link({grade:g}));
    if (qassim) {
      menu.classList.add('qassim-menu');
      choice(subjects.math, qassimLinks.math);
      choice(subjects.english, qassimLinks.english);
      return;
    }
    choice(subjects.english, link({subject:'english'}));
    return layout();
  }
  if (!subject) {
    heading(grades[grade], schoolName + ' · اختر المادة', atSchool, 'العودة إلى الصفوف');
    for (const key of list) choice(subjects[key], link({grade,subject:key}));
    return layout();
  }

  const paired = ['math','physics','arabic'].includes(subject);
  const solved = paired && params.get('solved') === '1';
  const pdf = '../finals/'+subject+grade+(solved ? '-solved' : '')+'.pdf';
  heading(subjects[subject]+' · '+grades[grade], schoolName+' · الاختبار النهائي',
    list.length === 1 ? atSchool : link({grade}),
    list.length === 1 ? 'العودة إلى الصفوف' : 'العودة إلى المواد');
  document.body.classList.add('reading');
  menu.hidden = true;
  const versions = byId('versions');
  if (paired) {
    versions.append(anchor('بدون حلول', link({grade,subject}), !solved),
      anchor('مع الحلول', link({grade,subject,solved:1}), solved));
  } else {
    versions.textContent = 'ورقة العمل مع الحلول';
  }
  document.querySelector('.print-pdf').href = pdf;
  byId('reader').hidden = false;
  import('./finals/reader.js?v=2').then(module => module.show(pdf)).catch(() => {
    byId('status').textContent = 'تعذّر عرض الورقة هنا. اضغط على «طباعة PDF» لفتح النسخة الأصلية.';
  });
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
  const a = event.target.closest('a[data-section]');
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
if (!school) window.addEventListener('popstate',render);
render();
