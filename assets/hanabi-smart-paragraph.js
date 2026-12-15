
(()=>{
  const selector='main p, main h1, main h2, main h3, main h4, main .guide-strategy, main .guide-option strong, main .service-item strong, footer p';
  const excluded='.eyebrow,.hero-slogan,.hero-positioning,.about-statement';
  const han=/[\p{Script=Han}]/gu;
  const count=s=>(s.match(han)||[]).length;
  let segmenter;try{segmenter=new Intl.Segmenter(document.documentElement.lang||'zh-HK',{granularity:'word'});}catch(e){}
  function protect(el){
    if(el.matches(excluded)||el.closest('form,button,[role=tab],.hero-message,.bp-hero-inner')||el.querySelector('br,.hb-wrap-tail')||count(el.textContent)<9)return;
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let nodes=[],n;
    while(n=walker.nextNode())if(n.textContent.trim())nodes.push(n);
    if(!nodes.length)return;
    const full=nodes.map(n=>n.textContent).join('');
    const end=full.trimEnd().length;
    if(!/[\p{Script=Han}][。！？、，；：!?.,）」』]*$/u.test(full.slice(0,end)))return;
    let start=end;
    if(segmenter){const words=[...segmenter.segment(full.slice(0,end))];for(let i=words.length-1;i>=0;i--){start=words[i].index;if(count(full.slice(start,end))>=4)break;}}
    else{while(start>0&&count(full.slice(start,end))<4)start--;}
    if(count(full.slice(start,end))<4||start<=0)return;
    let pos=0,first=null,last=null,off=0,lastOff=0;
    for(const node of nodes){let next=pos+node.length;if(first===null&&start<next){first=node;off=start-pos;}if(end<=next){last=node;lastOff=end-pos;break;}pos=next;}
    if(!first||!last)return;
    // Avoid cloning or splitting interactive links. If a tail includes a link,
    // protect the whole short link plus terminal punctuation as one unit.
    let r=document.createRange(),span=document.createElement('span');span.className='hb-wrap-tail';
    try{
      const a=first.parentElement.closest('a');
      if(a&&el.contains(a)&&a!==el)r.setStartBefore(a);else r.setStart(first,off);
      r.setEnd(last,lastOff);r.surroundContents(span);
    }catch(e){ /* preserve original markup if a complex inline boundary cannot be wrapped safely */ }
  }
  document.querySelectorAll(selector).forEach(protect);
})();
