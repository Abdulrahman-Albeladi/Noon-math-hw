import copies from './pages/index.js?v=5';

// Each file is a lossless full-page render of the matching print PDF.
// Keep the image untouched, even for users with different system fonts.
export async function show(url, encoded = false) {
  const name = url.slice(url.lastIndexOf('/') + 1, -4);
  const {count, rev, width, height} = copies[name];
  const pages = document.querySelector('#pages');
  const status = document.querySelector('#status');
  const zoom = document.querySelector('#zoom');
  const numbers = new Intl.NumberFormat('ar-SA');
  const blocks = [];
  const fragment = document.createDocumentFragment();
  const title = document.querySelector('h1').textContent;

  const science = document.body.classList.contains('science9');
  const linked = science || document.body.classList.contains('math9');
  const sourceLinks = science ? await import('./pages/science9-links.js?v=1')
    : linked ? await import('./pages/math9-links.js?v=1') : null;
  const links = sourceLinks?.default[name];
  function pageContent(image, index) {
    if (!links) return image;
    const sheet = document.createElement('div');
    sheet.className = 'page-sheet';
    sheet.append(image);
    links[index].forEach(([page, left, top, width, height, offset], row) => {
      const jump = document.createElement('button');
      jump.type = 'button';
      const label = page === 0 ? 'العودة إلى الفهرس'
        : !name.endsWith('-exams') ? (science ? sourceLinks.topics[row] : 'السؤال ' + numbers.format(row + 1))
        : index > 0 ? 'العودة إلى النموذج'
        : (row < 5 ? 'النموذج ' : 'حلول النموذج ') + numbers.format(row % 5 + 1);
      jump.setAttribute('aria-label', label);
      jump.style.cssText = 'left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%';
      jump.onclick = () => {
        const target = blocks[page];
        target.tabIndex = -1;
        target.focus({preventScroll:true});
        const r = target.getBoundingClientRect();
        const toolbar = document.querySelector('.tools');
        window.scrollBy(0, r.top + r.height * offset / 100 - toolbar.offsetHeight - 20);
      };
      sheet.append(jump);
    });
    return sheet;
  }

  for (let i = 1; i <= count; i++) {
    const block = document.createElement('div');
    block.className = 'leaf-page';
    const image = document.createElement('img');
    image.alt = title + '، صفحة ' + numbers.format(i) + ' من ' + numbers.format(count);
    image.width = width;
    image.height = height;
    if (linked && i > 2) image.loading = 'lazy';
    image.decoding = 'async';
    image.fetchPriority = i === 1 ? 'high' : 'low';
    const source = new URL('./pages/' + name + '/' + i + '.webp', import.meta.url);
    source.searchParams.set('v', rev);
    image.onload = () => {
      if (i === 1) status.hidden = true;
      block.removeAttribute('aria-busy');
    };
    image.onerror = () => {
      if (i === 1) status.hidden = true;
      block.removeAttribute('aria-busy');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'إعادة تحميل الصفحة ' + numbers.format(i);
      retry.onclick = load;
      block.replaceChildren(retry);
    };
    function load() {
      block.setAttribute('aria-busy','true');
      block.replaceChildren(pageContent(image, i - 1));
      if (encoded) {
        const encodedUrl = new URL(source.href);
        encodedUrl.pathname += '.b64';
        fetch(encodedUrl).then(response=>{
          if (!response.ok) throw new Error('Page unavailable');
          return response.text();
        }).then(data=>{image.src='data:image/webp;base64,'+data.trim();}).catch(()=>image.onerror());
      } else image.src = source.href;
    }
    load();
    blocks.push(block);
    fragment.append(block);
  }
  pages.replaceChildren(fragment);
  zoom.hidden = false;
  zoom.addEventListener('click',()=>{
    const line=zoom.getBoundingClientRect().bottom+18;
    const first=blocks.find(el=>el.getBoundingClientRect().bottom>line)||blocks[0];
    const rect=first.getBoundingClientRect();
    const fraction=Math.max(0,(line-rect.top)/rect.height);
    const enlarged=pages.classList.toggle('zoomed');
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.setAttribute('aria-label',enlarged?'تصغير ورقة العمل':'تكبير ورقة العمل');
    for (const block of blocks) {
      block.scrollLeft=0;
      if (enlarged) block.tabIndex=0;
      else block.removeAttribute('tabindex');
    }
    const next=first.getBoundingClientRect();
    window.scrollBy(0,next.top-rect.top+fraction*(next.height-rect.height));
  });
}
