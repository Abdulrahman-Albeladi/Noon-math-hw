'use strict';

const schools = {riyadh: 'مدارس المسارات الرياض', qassim: 'مدارس النخبة القصيم'};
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
const hints = {
  finals: 'اختر مدرستك ثم صفّك، أو اختر اللغة الإنجليزية للتدرّب حسب مستواك.',
  worksheets: 'راجع أوراق الاختبارين الأول والثاني حسب صفّك أو مستواك.',
  activities: 'اختر صفّك للتدرّب على الرياضيات ومراجعة إجاباتك.'
};
const icons = {
  star:'M12 2 15 8.5 22 9.5 17 14.5 18.2 22 12 18.3 5.8 22 7 14.5 2 9.5 9 8.5Z',
  file:'M14 2H5v20h14V7l-5-5v6h5M9 12h6m-6 4h5',
  pencil:'M4 16 17 3a2 2 0 0 1 3 3L7 19l-5 2Z M14 6l4 4M11 21h10',
  school:'M2 9 12 3l10 6M4 9v12h16V9M9 21v-7h6v7M12 8v2',
  check:'M4 12l5 5L20 6',
  math:'M3 7h7M6.5 3.5v7M15 7h6M4 15l5 5m0-5-5 5M15 16h6m-6 4h6',
  science:'M12 21V9M12 16Q12 4 2 5q0 11 10 11ZM12 12Q12 3 22 2q0 10-10 10Z',
  physics:'M12 11h.1v.1H12ZM5 5C11-1 25 15 19 19S-1 9 5 5ZM5 19C-1 13 15-1 19 5S11 25 5 19Z',
  chemistry:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
  biology:'M6 2c0 11 12 9 12 20M18 2C18 13 6 11 6 22M7 5h10M7 19h10',
  arabic:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
  english:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2Q3 12 12 22 21 12 12 2Z',
  external:'M9 5H4v15h15v-5M13 3h8v8M21 3 10 14',
  solved:'M14 2H5v20h14V7l-5-5v6h5M8 14l3 3 5-6',
  arrow:'M20 12H4m6-6-6 6 6 6'
};
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
const byId = id => document.getElementById(id);
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const sections = [...document.querySelectorAll('[data-section]')];
const urlFor = params => '?' + new URLSearchParams(params) + location.hash;
function option(label, params, selected, prefix='', suffix='') {
  return '<a data-route href="'+urlFor({section:'finals', ...params}).split('#')[0]+'"'+
    (selected?' aria-current="true"':'')+'>'+prefix+label+suffix+'</a>';
}
function renderFiles(grade, subject) {
  let description, links;
  if (subject === 'english') {
    description = 'اختر مستواك لفتح التدريب التفاعلي مع الشرح بالعربية.';
    links = levels.map((name,i) => '<a lang="ar" href="https://press.noon.edu.sa/p/esl-level-'+
      (i+1)+'-practice/">المستوى '+name+icon('external')+'</a>').join('');
  } else {
    const file = 'finals/'+subject+grade;
    const paired = ['math','physics','arabic'].includes(subject);
    description = paired ? 'حلّ الأسئلة أولًا، ثم راجع إجاباتك مع الحلول.' : 'ستجد مفتاح الإجابات في آخر صفحة من الورقة.';
    const pdf = (suffix, label, glyph) => '<a href="'+file+suffix+'.pdf" target="_blank" rel="noopener">'+
      icon(glyph)+label+'<bdi>PDF</bdi></a>';
    links = paired ? pdf('', 'بدون حلول', 'file')+pdf('-solved','مع الحلول','solved')
                   : pdf('', 'ورقة العمل مع الحلول', 'solved');
  }
  byId('resources').innerHTML = '<div><h3>'+subjects[subject]+(grade?' · '+grades[grade]:'')+'</h3><p>'+
    description+'</p></div><div class="files">'+links+'</div>';
}
function render() {
  const params = new URLSearchParams(location.search);
  const section = sections.find(a => a.dataset.section === params.get('section'))?.dataset.section || 'finals';
  const school = params.get('school') === 'qassim' ? 'qassim' : 'riyadh';
  const offered = catalog[school];
  const grade = Object.keys(offered).find(g => g === params.get('grade')) || Object.keys(offered)[0];
  const english = school === 'riyadh' && params.get('subject') === 'english';
  const direct = school === 'qassim' ? qassimLinks : {};
  const local = offered[grade].filter(key => !direct[key]);
  const subject = local.includes(params.get('subject')) ? params.get('subject') : local[0];
  sections.forEach(a => {
    const active = section === a.dataset.section;
    if (active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
    byId(a.dataset.section).hidden = !active;
    const route = english ? {school,subject:'english'} : {school,grade,subject};
    a.href = urlFor({section:a.dataset.section, ...route});
  });
  byId('hint').textContent = hints[section];
  if (section !== 'finals') return;
  byId('schools').innerHTML = Object.keys(catalog).map(key => option(schools[key],
    {school:key, grade:catalog[key][grade]?grade:Object.keys(catalog[key])[0]}, key===school,
    icon('school'),'<span class="mark">'+(key===school ? icon('check') : '')+'</span>')).join('');
  byId('grades').innerHTML = Object.keys(offered).map(g =>
    option(grades[g], {school,grade:g}, !english && grade===g)).join('') +
    (school === 'qassim'
      ? '<a href="'+qassimLinks.english+'">'+icon('english')+'اللغة الإنجليزية'+icon('external')+'</a>'
      : option('اللغة الإنجليزية',{school,subject:'english'},english,icon('english')));
  byId('subject-row').hidden = english;
  if (english) {
    byId('subjects').replaceChildren();
    renderFiles(null,'english');
    return;
  }
  byId('subjects').innerHTML = offered[grade].map(key => direct[key] ?
    '<a href="'+direct[key]+'">'+icon(key)+subjects[key]+icon('external')+'</a>' :
    option(subjects[key], {school,grade,subject:key}, key===subject,icon(key))).join('');
  renderFiles(grade,subject);
}
document.querySelectorAll('.archive a[href$=".html"]').forEach(a => a.hash = location.hash);
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-section],a[data-route]');
  if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.hasAttribute('aria-current')) return;
  const target = new URL(link.href);
  target.hash = location.hash;
  const group = link.parentElement;
  history.pushState(null, '', target);
  render();
  group.querySelector('[aria-current]')?.focus({preventScroll:true});
});
window.addEventListener('popstate',render);
render();
