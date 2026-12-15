const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const icons={cv:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6"/>',scholar:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3 0v6"/>',github:'<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.3.8-.6V20c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11.4 11.4 0 0 1 5.9 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.7c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7"/>',email:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>'}
all('[data-ico]').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[i.dataset.ico]+'</svg>')
all('[data-link]').forEach(a=>{a.href=profile[a.dataset.link];if(a.dataset.link!=='email'){a.target='_blank';a.rel='noopener'}})
function ext(url,txt){return '<a target="_blank" rel="noopener" href="'+url+'">'+txt+'</a>'}
// Link the field name without inserting HTML into translated text.
function linkField(el,t){
 const text=el.textContent
 const start=text.toLowerCase().indexOf(t.field.toLowerCase())
 if(start<0)return
 const a=document.createElement('a')
 a.textContent=text.slice(start,start+t.field.length)
 a.href=profile.lab
 a.className='lab'
 a.target='_blank'
 a.rel='noopener'
 a.title=t.labName
 a.setAttribute('aria-label',a.textContent+' · '+t.labName)
 el.replaceChildren(text.slice(0,start),a,text.slice(start+t.field.length))
}
function render(lang){
 let t=locale[lang];document.documentElement.lang=lang==='zh'?'zh-CN':lang
 all('[data-t]').forEach(el=>el.textContent=t[el.dataset.t])
 all('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.lang===lang))
 $('.language').setAttribute('aria-label',t.lang)
 if(!$('#papers'))return
 $('#menu').setAttribute('aria-label',t.menu)
 const vision=research[lang]
 const title=$('#vision-title')
 title.textContent=vision.title
 // Keep each half of the English headline together when space allows.
 if(lang==='en'&&vision.title.includes(', ')){
   const split=vision.title.indexOf(', ')+1
   const second=document.createElement('span')
   second.textContent=vision.title.slice(split)
   title.replaceChildren(vision.title.slice(0,split),second)
 }
 $('#vision-intro').textContent=vision.intro
 $('#themes').replaceChildren(...vision.directions.map(({title,summary},index)=>{
   const article=document.createElement('article')
   const heading=document.createElement('h3')
   const number=document.createElement('span')
   number.className='theme-index'
   number.textContent=String(index+1).padStart(2,'0')+' —'
   const body=document.createElement('p')
   heading.append(number,document.createTextNode(title))
   body.textContent=summary
   article.append(heading,body)
   return article
 }))
 $('#papers').innerHTML=papers.map(p=>{
   const doi='https://doi.org/'+p.doi
   return '<article class="paper" lang="en"><span class="year">'+p.year+'</span><div><h3>'+ext(doi,p.title)+'</h3><p>'+p.authors.map(a=>/^Li-?yao Wang$/i.test(a)?'<b>'+a+'</b>':a).join(', ')+'</p><div class="journal"><em>'+p.journal+'</em> '+p.ref+'</div><div class="refs">'+ext(doi,'DOI')+(p.full?ext(p.full,t.full):'')+(p.code?ext(p.code,t.code):'')+'</div></div></article>'
 }).join('')
 function group(label,jobs){return '<section><h3>'+label+'</h3><div>'+jobs.map(([role,place,date])=>'<div class="job"><div><b>'+role+'</b><p>'+place+'</p></div><time>'+date+'</time></div>').join('')+'</div></section>'}
 $('#timeline').innerHTML=group(t.education,t.educationItems.map(item=>[item.degree,item.institution,item.dates]))+
   group(t.training,internships.map(item=>[item.organization,item.location[lang],item.year]))
 for (const el of all('[data-t="role"],[data-t="bio"],#timeline section:first-child .job b'))linkField(el,t)
}
let start='en'
try{start=localStorage.getItem('lw-language')||start}catch{}
render(Object.hasOwn(locale,start)?start:'en')
all('[data-lang]').forEach(b=>b.onclick=()=>{
 const sec=$('nav .active') ? $($('nav .active').hash) : $('#home'),top=sec?.getBoundingClientRect().top
 render(b.dataset.lang)
 if(sec&&scrollY>0)scrollBy({top:sec.getBoundingClientRect().top-top,behavior:'instant'})
 window.dispatchEvent(new Event('layoutchange'))
 try{localStorage.setItem('lw-language',b.dataset.lang)}catch{}
})
if($('#menu')){
 const menu=state=>{$('header').classList.toggle('open',state);$('#menu').setAttribute('aria-expanded',state)}
 $('#menu').onclick=()=>menu(!$('header').classList.contains('open'))
 document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
 const nav=all('nav a')
 let active=null
 function scrollNav(){
  $('header').classList.toggle('dark',scrollY>12)
  const here=scrollY+innerHeight>=document.documentElement.scrollHeight-3?nav.at(-1):nav.filter(x=>$(x.hash).getBoundingClientRect().top<innerHeight*.50).pop()
  if(here===active)return
  active=here
  nav.forEach(x=>{
    x.classList.toggle('active',here===x)
    if(here===x)x.setAttribute('aria-current','location')
    else x.removeAttribute('aria-current')
  })
 }
 for(const event of ['scroll','resize','layoutchange'])addEventListener(event,scrollNav,{passive:true})
 scrollNav()
}
