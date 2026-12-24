import { searchIcon } from "./search-index.mjs";

export function founderUi(founder, sources, formatDate, esc, picture) {
  const catalog = founder.portfolioCatalog;
  const pageImage = number => "/assets/img/idealizador/portfolio/paginas/"+number+".jpg";
  const pageLink = number => catalog.pageSources?.[number] || {url:pageImage(number),label:"Ver imagem do registro"};
  const sourceLink = (number, id="") => {
    const target=pageLink(number);
    return '<a class="text-link folio-source-link"'+(id?' id="'+esc(id)+'"':'')+' href="'+esc(target.url)+'" target="_blank" rel="noopener noreferrer">'+esc(target.label)+' ↗</a>';
  };
  const portfolioDocuments = '<div class="folio-documents"><a class="text-link" href="'+esc(catalog.selectionDocument)+'" target="_blank" rel="noopener noreferrer">Consultar portfólio em PDF · 53 páginas selecionadas ↗</a>'+(catalog.document?'<a class="text-link" href="'+esc(catalog.document)+'">Baixar apresentação original · PowerPoint ↗</a>':'')+'</div>';
  const localSearch = `<form role="search" class="profile-search" aria-label="Pesquisa do idealizador">
    <div class="profile-search-heading"><label for="profile-query">Busque na trajetória</label><span>Pesquise por tema, obra ou atividade</span></div>
    <div class="profile-query-field">${searchIcon}<input id="profile-query" type="search" placeholder="Ex.: educação, entrevista, livro" autocomplete="off"><button type="submit">Buscar</button></div>
    <div class="profile-search-results"><p data-search-message role="status" aria-live="polite"></p><div data-search-list></div></div></form>`;

  const contextVisual = record => {
    const visual = record.contextVisual;
    if (!visual) return "";
    const source = sources.find(item=>item.id===visual.sourceId);
    if (!source) throw new Error("Fonte contextual não registrada: "+visual.sourceId);
    const link = (url, label) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
    if (visual.type === "historical-photo") return '<figure class="activity-context activity-context-photo"><div class="activity-context-visual"><img src="'+esc(visual.imageUrl)+'" alt="'+esc(visual.alt)+'" width="'+visual.width+'" height="'+visual.height+'" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div><figcaption>'+esc(visual.caption)+'</figcaption><p class="activity-context-credit">'+esc(visual.credit)+' · '+link(visual.licenseUrl,visual.license)+' · '+link(source.originUrl,"Fonte")+'</p></figure>';
    if (visual.type === "official-document") return '<figure class="activity-context activity-context-document"><a class="activity-document-preview" href="'+esc(source.originUrl)+'" target="_blank" rel="noopener noreferrer"><span class="activity-document-kicker">Documento oficial · Bahia</span><strong>'+esc(visual.title)+'</strong><small>'+esc(visual.dateLabel)+'</small><span>'+esc(visual.summary)+'</span><span class="activity-document-link">Consultar documento (PDF) ↗</span></a><figcaption>'+esc(visual.caption)+'</figcaption></figure>';
    throw new Error("Tipo de material contextual inválido");
  };
  const records = [...founder.activities].sort((a,b)=>b.date.localeCompare(a.date));
  const axes = founder.axes.map(axis => `<article class="axis-row"><h3>${esc(axis.title)}</h3><div><p>${esc(axis.text)}</p>
    ${records.filter(record=>record.topics.includes(axis.title)).map(record=>`<a href="#${esc(record.recordId)}">${esc(record.title)}</a>`).join("")}</div></article>`).join("");
  const research = `<section id="pesquisa" class="section research-sheet"><div class="container research-spread">
    <header><p class="eyebrow">Pesquisa e atuação</p><h2>Eixos de pesquisa</h2></header><div>${axes}</div></div></section>`;
  const recordsSection = `<section id="registros" class="section"><div class="container"><h2>Registros de atuação</h2>
    ${records.map(record => {
      const source = sources.find(item=>item.id===record.sourceId);
      return `<article class="activity-row" id="${esc(record.recordId)}"><header><time datetime="${esc(record.date)}">${esc(formatDate(record.date))}</time><small>${esc(record.dateLabel)}</small></header>
      <div><h3>${esc(record.title)}</h3><p>${esc(record.description)}</p><a class="text-link" href="${esc(source.originUrl)}">Consultar o registro original ↗</a></div>
      ${record.image ? `<figure>${picture(record)}<figcaption>${esc(record.imageCredit)}</figcaption></figure>` : contextVisual(record)}</article>`;
    }).join("")}</div></section>`;

  const plates = catalog.selection.map(item => {
    const group = catalog.groups.find(group=>group.id===item.group);
    return `<figure class="folio-plate" id="portfolio-${esc(group.id)}"><div class="folio-visual"><img src="${esc(group.cover)}" alt="${esc(group.coverAlt)}" width="${item.width}" height="${item.height}" loading="lazy"></div>
      <figcaption><small>Portfólio de 2026 · p. ${item.page}</small><h3>${esc(item.title)}</h3><p>${esc(item.caption)}</p>${sourceLink(item.page)}</figcaption></figure>`;
  }).join("");
  const entries = catalog.groups.flatMap(group=>group.records).sort(([a],[b])=>a-b);
  const first = entries[0];
  const firstImage = "/assets/img/idealizador/portfolio/paginas/"+first[0]+".jpg";
  const portfolio = `<section id="portfolio-2026" class="section folio"><div class="container">
    <header class="folio-heading"><div><p class="eyebrow">Acervo de Antônio Mateus Soares · 2026</p><h2 id="busca-portfolio-ilustrado">Portfólio</h2></div><p>Registros da trajetória profissional selecionados da edição de 2026. As legendas identificam a atividade e a página de origem.</p></header>
    <div class="folio-spread">${plates}</div>
    <div class="folio-reader"><div><h3>Folhear os registros</h3><label for="folio-select">Página do portfólio</label>
    <select id="folio-select">${entries.map(([page,title])=>`<option value="${page}" data-source="${esc(pageLink(page).url)}" data-source-label="${esc(pageLink(page).label)}">${page} · ${esc(title)}</option>`).join("")}</select>
    ${founder.portfolioHighlights.map(note=>`<p data-folio-pages="${note.recordPages.join(" ")}"${note.recordPages.includes(first[0]) ? "" : " hidden"}>${esc(note.text)}</p>`).join("")}
    ${portfolioDocuments}${sourceLink(first[0],"folio-source")}</div>
    <div id="folio-image"><img width="1280" height="887" src="${firstImage}" alt="${esc(first[1])}" loading="lazy"></div></div></div></section>`;
  const callout = '<a class="folio-shortcut" href="#portfolio-2026">Portfólio · 2026 <span aria-hidden="true">↘</span></a>';
  return {localSearch, callout, research, recordsSection, portfolio};
}
