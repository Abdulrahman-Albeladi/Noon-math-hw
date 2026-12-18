// Self-hosted Mozilla PDF.js 5.6.205, legacy build (Apache 2.0, see pdfjs/LICENSE).
import {getDocument, GlobalWorkerOptions} from './pdfjs/pdf.min.js';
GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.js', import.meta.url).href;

// Use the same paper and ink as the HTML sheets. Preserve colored figures and the
// Noon logo in the printed masthead. These display colors never touch the PDF.
function screenColors(ctx, w, h) {
  const pixels = ctx.getImageData(0, 0, w, h);
  const data = pixels.data;
  const masthead = 4 * w * Math.floor(h * 0.053);
  for (let i=0; i<data.length; i+=4) {
    const r=data[i], g=data[i+1], b=data[i+2];
    const mint=g-r;
    if (mint>3 && g>=b-3 && b>=r-3 && mint>(255-r)*0.3) {
      if (i<masthead && r>40 && g-r>25) continue;
      // Mint borders and marks become clay, retaining the lighter answer fills.
      const t=Math.min(1,(255-r+mint*1.3)/255);
      data[i]=253-97*t;
      data[i+1]=251-177*t;
      data[i+2]=246-208*t;
    } else if ((mint>=0 && g>=b-3 && b>=r-3) || Math.max(r,g,b)-Math.min(r,g,b)<18) {
      const shade=(r+g+b)/765;
      data[i]=58+195*shade;
      data[i+1]=35+216*shade;
      data[i+2]=24+222*shade;
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

export async function show(url) {
  const pages=document.querySelector('#pages');
  const status=document.querySelector('#status');
  const zoom=document.querySelector('#zoom');
  const pdf=await getDocument({url, isEvalSupported:false, useWasm:false}).promise;
  const width=matchMedia('(max-width:760px)').matches ? 1280 : 1680;
  const numbers=new Intl.NumberFormat('ar-SA');
  const blocks=[];
  for (let i=0;i<pdf.numPages;i++) {
    const block=document.createElement('div');
    block.className='leaf-page';
    block.setAttribute('aria-busy','true');
    const canvas=document.createElement('canvas');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','صفحة '+numbers.format(i+1)+' من '+numbers.format(pdf.numPages));
    canvas.width=595;
    canvas.height=842;
    block.append(canvas);
    blocks.push(block);
    pages.append(block);
  }
  pages.hidden=true;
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
  // Render in reading order, keeping only one page in flight.
  for (let i=0;i<blocks.length;i++) {
    const block=blocks[i];
    const canvas=block.firstElementChild;
    try {
      const page=await pdf.getPage(i+1);
      const viewport=page.getViewport({scale:width/page.getViewport({scale:1}).width});
      canvas.width=width;
      canvas.height=Math.ceil(viewport.height);
      const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
      await page.render({canvasContext:ctx,viewport}).promise;
      screenColors(ctx,canvas.width,canvas.height);
      page.cleanup();
      block.setAttribute('aria-busy','false');
    } catch {
      block.classList.add('error');
      const fallback=document.createElement('a');
      fallback.href=url+'#page='+(i+1);
      fallback.textContent='افتح الصفحة '+numbers.format(i+1)+' في ملف PDF';
      block.replaceChildren(fallback);
      block.setAttribute('aria-busy','false');
    }
    if (i===0) {
      status.hidden=true;
      zoom.hidden=false;
      pages.hidden=false;
    }
  }
  await pdf.destroy();
}
