const norm = s => String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const slug = s => norm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,110);
const terms = s => norm(s).trim().split(/\s+/).filter(Boolean);
const matches = (s,q) => terms(q).every(t=>norm(s).includes(t));
const svg = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
for(const h of document.querySelectorAll("main h1, main h2, main h3, main h4")){
 const id="busca-"+slug(h.textContent);
 if(!h.id&&!document.getElementById(id))h.id=id;
}
function revealTarget(){
 let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
 if(!id)return;
 const target=document.getElementById(id);
 if(target){
  if(target.closest("[hidden]")){const clear=document.querySelector("[data-research-clear]");if(target.closest("[data-research-record]"))clear?.click();if(target.closest("[data-portfolio-record]")){const q=document.querySelector("#portfolio-query");if(q){q.value="";q.dispatchEvent(new Event("input"));}}}
  const details=target.closest("details")||target.querySelector("details");
  if(details)details.open=true;
  target.scrollIntoView({block:"start",behavior:"instant"});
 }
}
if(location.hash.startsWith("#busca-")||location.hash.startsWith("#portfolio-")||location.hash.startsWith("#registro-"))requestAnimationFrame(revealTarget);
window.addEventListener("hashchange",revealTarget);
const header=document.querySelector(".header-inner");
if(header){
 const open=document.createElement("button");
 open.type="button";open.className="site-search-trigger";open.setAttribute("aria-label","Pesquisar em todo o site");open.innerHTML=svg+'<span>Buscar</span>';
 const menu=header.querySelector(".menu-toggle");
 header.insertBefore(open,menu);
 const dialog=document.createElement("dialog");dialog.className="elo-search-dialog";dialog.setAttribute("aria-labelledby","site-search-title");
 dialog.innerHTML='<div class="elo-search-dialog-head"><div><p class="eyebrow">ELO INSTITUCIONAL</p><h2 id="site-search-title">Buscar no site</h2></div><button type="button" class="elo-search-close" aria-label="Fechar pesquisa">×</button></div><label for="site-search-query">O que você procura?</label><div class="elo-search-field">'+svg+'<input id="site-search-query" type="search" placeholder="Ex.: Antônio Mateus, saúde mental, artigos…" autocomplete="off"></div><p id="site-search-status" role="status">Digite para pesquisar.</p><div id="site-search-results" class="elo-search-results"></div>';
 document.body.append(dialog);
 const input=dialog.querySelector("input"),results=dialog.querySelector("#site-search-results"),status=dialog.querySelector("#site-search-status");
 let catalog=null,pending=null;
 const load=()=>catalog?Promise.resolve(catalog):pending||(pending=fetch("/assets/search-index.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Índice indisponível");return r.json()}).then(a=>catalog=a).catch(e=>{pending=null;throw e}));
 const render=()=>{
  if(!catalog)return;
  const q=input.value.trim();
  results.replaceChildren();
  if(!q){status.textContent="Pesquise em páginas, ações, agenda, publicações, entrevistas e portfólio.";return;}
  const ts=terms(q);
  const found=catalog.filter(a=>matches([a.title,a.description,a.category,a.keywords].join(" "),q)).map(a=>({a,score:ts.reduce((n,t)=>n+(norm(a.title).includes(t)?5:0)+(norm(a.keywords).includes(t)?2:0),0)})).sort((a,b)=>b.score-a.score);
  status.textContent=found.length?found.length+" resultado(s)"+(found.length>50?" · mostrando os 50 mais relevantes":""):"Nenhum resultado. Tente outro termo.";
  for(const {a} of found.slice(0,50)){
   const link=document.createElement("a");link.href=a.href;link.className="elo-search-result";
   const category=document.createElement("small");category.textContent=a.category;
   const title=document.createElement("strong");title.textContent=a.title;
   const desc=document.createElement("span");desc.textContent=a.description;
   link.append(category,title,desc);results.append(link);
   link.addEventListener("click",()=>{dialog.close();if(new URL(a.href,location.origin).pathname===location.pathname)requestAnimationFrame(revealTarget)});
  }
 };
 open.addEventListener("click",()=>{dialog.showModal();input.focus();status.textContent="Carregando índice de busca…";load().then(render).catch(()=>status.textContent="Não foi possível carregar a busca. Feche e tente novamente.")});
 dialog.querySelector(".elo-search-close").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener("close",()=>open.focus());
 input.addEventListener("input",render);
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();results.querySelector("a")?.click()}});
}
const research=document.querySelector("#research-query");
if(research){
 let topic="Todos";
 const cards=[...document.querySelectorAll("[data-research-record]")],filters=[...document.querySelectorAll("[data-research-filter]")],count=document.querySelector("#research-count"),empty=document.querySelector("#research-empty");
 const update=()=>{let n=0;for(const card of cards){card.hidden=!(matches(card.textContent+" "+card.dataset.topics,research.value)&&(topic==="Todos"||card.dataset.topics.split("|").includes(topic)));if(!card.hidden)n++}count.textContent=n+" de "+cards.length+" registros";empty.hidden=n!==0;filters.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.researchFilter===topic)))};
 research.addEventListener("input",update);
 filters.forEach(b=>b.addEventListener("click",()=>{topic=b.dataset.researchFilter;update()}));
 document.querySelectorAll("[data-research-topic]").forEach(a=>a.addEventListener("click",()=>{topic=a.dataset.researchTopic;research.value="";update()}));
 document.querySelector("[data-research-clear]").addEventListener("click",()=>{research.value="";topic="Todos";update();research.focus()});
 update();
}
const pq=document.querySelector("#portfolio-query");
if(pq){
 const cards=[...document.querySelectorAll("[data-portfolio-record]")],count=document.querySelector("#portfolio-count"),empty=document.querySelector("#portfolio-empty");
 const update=()=>{let n=0;for(const card of cards){const li=[...card.querySelectorAll("li")];let total=0;const title=card.querySelector("h3").textContent;for(const row of li){row.hidden=!matches(title+" "+row.textContent,pq.value);if(!row.hidden)total++}card.hidden=total===0;if(total){n+=total;if(pq.value.trim())card.querySelector("details").open=true;}}count.textContent=n+" registros encontrados";empty.hidden=n!==0};
 pq.addEventListener("input",update);update();
}
