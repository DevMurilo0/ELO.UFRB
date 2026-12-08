const entities = {amp:"&", quot:'"', "#39":"'", lt:"<", gt:">", nbsp:" "};
const plain = html => html.replace(/<[^>]+>/g," ").replace(/&(amp|quot|#39|lt|gt|nbsp);/g,(_,k)=>entities[k]).replace(/\s+/g," ").trim();
const slug = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,110);

// Index the generated reading order so new sections, photographs and publications
// get the same permanent destination in the HTML and the search results.
export function indexPage(path, title, description, body, index) {
  const category = title.split(" | ")[0];
  index.push({title:category, description, category:"Página", href:path});
  const headings = [...body.matchAll(/<(h[1-4]|figcaption|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)];
  const ids = new Set();
  for (let i = headings.length - 1; i >= 0; i--) {
    const match = headings[i];
    const label = plain(match[2].match(/<h3>(.*?)<\/h3>/s)?.[1] || match[2]);
    if (!label) continue;
    const existing = match[0].match(/^<[^>]+? id="([^"]+)"/)?.[1];
    let id = existing || "busca-" + slug(label);
    while (ids.has(id)) id += "-2";
    ids.add(id);
    const end = headings[i+1]?.index ?? body.length;
    const content = plain(body.slice(match.index + match[0].length,end).replace(/<select\b[\s\S]*?<\/select>/g,""));
    const type = match[1] === "figcaption" ? "Fotografias" : category;
    index.push({title:label,description:content.slice(0,220),keywords:content,category:type,href:path+"#"+id});
    if (!existing) {
      const offset = match.index + match[1].length + 1;
      body = body.slice(0,offset) + ' id="'+id+'"' + body.slice(offset);
    }
  }
  return body;
}

export const searchIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>';

export function enrichIndex(index, data) {
  const f = data.idealizador;
  const collections = [
    ["/agenda/", "Evento", data.events],
    ["/publicacoes/", "Publicação", [...data.publicationArchive,...data.publications]],
    ["/acoes/", "Ação", data.actions],
    ["/idealizador/", "Entrevistas e debates", data.media],
    ["/idealizador/", "Registro de atuação", f.activities],
    ["/idealizador/", "Formação", f.milestones],
    ["/idealizador/", "Produção acadêmica", f.works],
    ["/idealizador/", "Vídeos", f.eloArchive.videos],
  ];
  for (const [path,category,records] of collections) {
    const items = new Map(records.map(item=>[item.title,item]));
    for (const entry of index.filter(entry=>entry.href.startsWith(path+"#"))) {
      const item = items.get(entry.title);
      if (!item) continue;
      entry.description = item.description || item.text || item.credit || entry.description;
      entry.category = category;
      entry.keywords = [item.year,item.date,item.location,item.vehicle,item.type,item.meta,item.category,...(item.topics || []),entry.keywords].filter(Boolean).join(" ");
    }
  }
  // Contextual sources are not necessarily photographs of the recorded activity.
  for (const record of f.activities.filter(item=>item.contextVisual)) {
    const visual=record.contextVisual;
    const entry=index.find(item=>item.href.startsWith("/idealizador/#") && item.title===visual.caption);
    if (!entry) continue;
    entry.title=visual.type==="historical-photo" ? "Florestan Fernandes — fotografia histórica" : visual.title;
    entry.category=visual.type==="historical-photo" ? "Fotografias" : "Documento oficial";
    entry.description=visual.caption;
    entry.keywords=[record.title,record.date,visual.credit,visual.license,visual.dateLabel,visual.summary].filter(Boolean).join(" ");
  }
  const sections = [
    ["trajetoria","Trajetória",f.trajectory[0]],["pesquisa","Pesquisa e atuação","Violência, Educação e Direitos Humanos"],
    ["formacao","Formação","Percurso acadêmico e docência"],["producao","Produção acadêmica","Livros, artigos e trabalhos selecionados"],
    ["midia","Entrevistas e debates","Imprensa, rádio e televisão"],["elo-em-atividade","Fotografias","Fotos e registros de atividades"],
    ["elo-em-video","Vídeos","Acervo audiovisual"],["registros","Registros de atividades","Pesquisa e atuação documentada"],
    ["portfolio-2026","Portfólio ilustrado de 2026",f.portfolioCatalog.summary],
  ];
  for (const [id,title,description] of sections) {
    index.push({title,description,category:"Idealizador",href:"/idealizador/#"+id});
  }
  for (const item of f.mediaReferences) {
    index.push({title:item.title,description:"Registro curricular de "+item.year,category:"Entrevistas",href:"/idealizador/#"+interviewId(item)});
  }
}
export const interviewId = item => "entrevista-"+slug(item.title)+"-"+item.year;
