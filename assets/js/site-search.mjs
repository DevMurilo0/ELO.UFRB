const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let catalog;
function loadIndex() {
  catalog ??= fetch("/assets/search-index.json").then(response => {
    if (!response.ok) throw Error("Índice indisponível");
    return response.json();
  }).catch(error => { catalog = undefined; throw error; });
  return catalog;
}

async function search(query, container, local) {
  const list = container.querySelector("[data-search-list]");
  const status = container.querySelector("[data-search-message]");
  container.dataset.query = query;
  list.replaceChildren();
  status.textContent = query ? "Pesquisando…" : local ? "" : "Digite um termo no campo de pesquisa.";
  if (!query) return;
  try {
    const catalog = await loadIndex();
    if (container.dataset.query !== query) return;
    const terms = normalize(query).split(/\s+/);
    const found = [];
    for (const entry of catalog) {
      if (local && !entry.href.startsWith("/idealizador/#")) continue;
      const title = normalize(entry.title);
      const corpus = normalize([title,entry.category,entry.description,entry.keywords].join(" "));
      if (!terms.every(term => corpus.includes(term))) continue;
      const score = terms.filter(term => title.includes(term)).length + (title === normalize(query) ? 5 : 0);
      found.push({entry,score});
    }
    found.sort((a,b)=>b.score-a.score || a.entry.title.localeCompare(b.entry.title,"pt-BR"));
    status.textContent = found.length ? found.length + (found.length === 1 ? " resultado encontrado" : " resultados encontrados") + (local ? " nesta trajetória" : " para “" + query + "”") : "Nenhum resultado para “" + query + "”. Experimente outras palavras.";
    const renderResult = ({entry}) => {
      const link = document.createElement("a");
      link.className = "elo-search-result";
      link.href = entry.href;
      for (const [tag,text] of [["small",entry.category],["strong",entry.title],["span",entry.description]]) {
        const part = document.createElement(tag);
        part.textContent = text;
        link.append(part);
      }
      const action = document.createElement("span");
      action.className = "search-result-action";
      action.textContent = "Ver conteúdo →";
      link.append(action);
      list.append(link);
    };
    const initial = local ? 6 : found.length;
    found.slice(0, initial).forEach(renderResult);
    if (found.length > initial) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "search-show-more";
      more.textContent = "Mostrar mais resultados (" + (found.length - initial) + ")";
      more.addEventListener("click", () => { found.slice(initial).forEach(renderResult); more.remove(); });
      list.append(more);
    }
  } catch {
    if (container.dataset.query === query) status.textContent = "Não foi possível carregar a pesquisa. Tente novamente.";
  }
}

const page = document.querySelector(".search-page");
if (page) {
  const query = new URLSearchParams(location.search).get("q")?.trim() || "";
  document.querySelector("#portal-query").value = query;
  document.querySelector("#search-page-query").value = query;
  search(query,page,false);
}

const local = document.querySelector(".profile-search");
if (local) {
  const input = local.querySelector("input");
  input.addEventListener("input",()=>search(input.value.trim(),local,true));
  local.addEventListener("submit",event=>{
    event.preventDefault();
    search(input.value.trim(),local,true);
  });
}

const reader = document.querySelector("#folio-select");
if (reader) {
  const update = () => {
    const number = location.hash.match(/^#folio-(\d+)$/)?.[1];
    if (!number || ![...reader.options].some(option=>option.value === number)) return;
    reader.value = number;
    for (const note of document.querySelectorAll("[data-folio-pages]")) {
      note.hidden = !note.dataset.folioPages.split(" ").includes(number);
    }
    const image = document.querySelector("#folio-image img");
    const option = reader.selectedOptions[0];
    image.src = "/assets/img/idealizador/portfolio/paginas/"+number+".jpg";
    image.alt = option.text;
    const source = document.querySelector("#folio-source");
    source.href = option.dataset.source;
    source.textContent = option.dataset.sourceLabel+" ↗";
    reader.scrollIntoView({block:"start"});
  };
  reader.addEventListener("change",()=>{location.hash = "folio-"+reader.value});
  addEventListener("hashchange",update);
  update();
}

function revealInterview() {
  if (!location.hash.startsWith("#entrevista-")) return;
  const target = document.getElementById(location.hash.slice(1));
  const details = target?.closest("details");
  if (details) {
    details.open = true;
    target.scrollIntoView();
  }
}
revealInterview();
addEventListener("hashchange",revealInterview);
