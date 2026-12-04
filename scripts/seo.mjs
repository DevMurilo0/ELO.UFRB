// SEO shared by the static build and published pages.
const metadata = {
  "/": ["ELO INSTITUCIONAL | Projeto de extensão da UFRB", "Conheça o ELO INSTITUCIONAL (ELO UFRB), projeto de extensão da Universidade Federal do Recôncavo da Bahia. Ações, pesquisas, publicações e diálogo com a sociedade."],
  "/sobre/": ["Sobre o ELO UFRB | História e objetivos do ELO INSTITUCIONAL", "Conheça o projeto ELO INSTITUCIONAL da UFRB, criado em 2022, sua história, objetivos e proposta de extensão universitária no Recôncavo da Bahia."],
  "/idealizador/": ["Antônio Mateus de Carvalho Soares | ELO INSTITUCIONAL UFRB", "Conheça Antônio Mateus de Carvalho Soares, professor e pesquisador da UFRB e idealizador do ELO. Trajetória, produção acadêmica e direitos humanos."],
  "/acoes/": ["Ações do ELO UFRB | Extensão universitária no Recôncavo", "Conheça as ações do ELO INSTITUCIONAL: educação, saúde mental, juventudes, pesquisas, campanhas e diálogo com comunidades do Recôncavo da Bahia."],
  "/publicacoes/": ["Publicações e artigos acadêmicos | ELO INSTITUCIONAL UFRB", "Consulte artigos, livros, pesquisas, documentos e entrevistas do acervo do ELO INSTITUCIONAL e do professor Antônio Mateus de Carvalho Soares."],
  "/agenda/": ["Agenda do ELO INSTITUCIONAL UFRB | Eventos e atividades", "Acompanhe a agenda e os registros de cursos, seminários, campanhas, rodas de conversa e atividades de extensão do ELO INSTITUCIONAL da UFRB."],
  "/parceira/": ["Parcerias e redes do ELO INSTITUCIONAL | UFRB", "Conheça os vínculos institucionais e parcerias do projeto ELO INSTITUCIONAL com escolas, universidades e comunidades do Recôncavo da Bahia."],
  "/contato/": ["Contato do ELO INSTITUCIONAL UFRB | Canais oficiais", "Entre em contato com o ELO INSTITUCIONAL da UFRB por e-mail, WhatsApp e redes sociais. Encontre os canais oficiais do projeto."],
  "/conteudos/": ["Acervo digital do ELO UFRB | Entrevistas e conteúdos", "Explore os conteúdos do ELO INSTITUCIONAL: entrevistas, vídeos, textos, transmissões e registros de extensão universitária."],
  "/acoes/setembro-amarelo-2026/": ["Setembro Amarelo 2026 no Recôncavo | ELO INSTITUCIONAL", "Conheça a 9ª Campanha Setembro Amarelo, Saúde Mental e Ética no Cotidiano, com mobilização no Recôncavo e encerramento no CAHL/UFRB."],
  "/acoes/reenconcavo-2023/": ["Movimentos Sociais e Universidade | ELO UFRB no Reencôncavo", "Registro do painel do ELO INSTITUCIONAL no Reencôncavo 2023, com representantes de movimentos sociais e docentes de Ciências Sociais da UFRB."],
  "/acoes/saude-mental-psicoeducacao-2022/": ["Saúde mental e psicoeducação | Webconferência ELO UFRB", "Conheça o registro da webconferência do ELO INSTITUCIONAL de 2022 sobre saúde mental, prevenção ao suicídio, escola, família e autocuidado."],
  "/acoes/pesquisa-escolas-reconcavo-2026/": ["Violência escolar e juventudes no Recôncavo | ELO UFRB", "Conheça os registros da pesquisa do ELO INSTITUCIONAL sobre violência escolar, juventudes e convivência nas escolas públicas do Recôncavo Baiano."],
  "/acoes/dialogo-colegio-portinari-2026/": ["Educação e saberes no Colégio Candido Portinari | ELO UFRB", "Registro do diálogo do ELO INSTITUCIONAL com educadores e educandos sobre literatura, saberes de matriz africana e educação básica."],
  "/acoes/escuta-cuidado-iguape-2026/": ["Escuta e cuidado em Santiago do Iguape | ELO INSTITUCIONAL", "Conheça a atividade divulgada para o colégio quilombola da Bacia do Iguape, com roda de conversa e diálogo entre escola, universidade e comunidade."],
  "/acoes/assedio-moral-saude-mental-2026/": ["Assédio moral e saúde mental | ELO INSTITUCIONAL UFRB", "Registro da mesa virtual anunciada na programação de setembro de 2026 sobre assédios, dignidade, saúde mental, Psicologia e Direito."],
  "/acoes/saude-mental-ufrb-fm-2026/": ["Saúde mental na UFRB FM | Entrevista ELO INSTITUCIONAL", "Entrevista com Antônio Mateus, Jaime Neto e Anamélia Rocha na UFRB FM sobre saúde mental, juventudes e responsabilidade coletiva."]
};
const labels = {"/":"Início","/sobre/":"O ELO","/idealizador/":"Idealizador","/acoes/":"Ações","/publicacoes/":"Publicações","/agenda/":"Agenda","/parceira/":"Parcerias","/contato/":"Contato","/conteudos/":"Acervo digital"};
const contextual = {
  "/sobre/":[["/idealizador/","Conheça o idealizador Antônio Mateus"],["/publicacoes/","Explore publicações e pesquisas do ELO"]],
  "/idealizador/":[["/publicacoes/","Consulte a produção acadêmica do idealizador"]],
  "/publicacoes/":[["/sobre/","Conheça o projeto ELO INSTITUCIONAL"],["/conteudos/","Explore o acervo digital"]],
  "/acoes/":[["/agenda/","Consulte a agenda de atividades do ELO"],["/sobre/","Conheça o projeto de extensão da UFRB"]],
  "/agenda/":[["/acoes/","Conheça as ações de extensão do ELO"],["/publicacoes/","Consulte os registros e publicações"]],
  "/parceira/":[["/sobre/","Conheça a proposta do ELO INSTITUCIONAL"],["/contato/","Entre em contato com o projeto"]],
  "/contato/":[["/sobre/","Conheça o projeto ELO UFRB"],["/agenda/","Acompanhe a agenda de atividades"]],
  "/conteudos/":[["/idealizador/","Conheça a trajetória acadêmica de Antônio Mateus"]]
};
const escapeHtml = (s) => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function enhanceSeo(html,path,data) {
  if (!data.origin) return html;
  const origin = data.origin.replace(/\/$/,"");
  const url = p => origin + p;
  const id = p => ({"@id":url(p)});
  const org = id("/#organization"), site = id("/#website"), person = id("/idealizador/#person"), page = id(path+"#webpage");
  if (path === "/404.html") return html.replace("</head>",'<meta name="robots" content="noindex"></head>');
  const [title,description] = metadata[path] || [];
  if (!title) return html;
  const action = (data.actions||[]).find(a=>a.url===path);
  const founder = data.idealizador;
  const sources = data.sources||[];
  const graph = [
    {"@type":"Organization",...org,name:data.name,alternateName:["ELO UFRB"],description:data.description,url:url("/"),logo:{"@type":"ImageObject",url:url("/assets/img/elo-original.jpeg")},foundingDate:"2022",founder:{"@type":"Person",...person,name:founder.name},parentOrganization:{"@type":"CollegeOrUniversity",name:"Universidade Federal do Recôncavo da Bahia",alternateName:"UFRB",url:"https://www.ufrb.edu.br/"},sameAs:data.channels.filter(c=>!["E-mail","WhatsApp"].includes(c.name)).map(c=>c.url)},
    {"@type":"WebSite",...site,url:url("/"),name:data.name,alternateName:["ELO UFRB"],publisher:org,inLanguage:"pt-BR"}
  ];
  const isCollection = ["/acoes/","/publicacoes/","/agenda/","/conteudos/"].includes(path);
  const webPage = {"@type":path==="/idealizador/"?"ProfilePage":isCollection?"CollectionPage":path==="/sobre/"?"AboutPage":path==="/contato/"?"ContactPage":"WebPage",...page,url:url(path),name:title,description,inLanguage:"pt-BR",isPartOf:site,about:org};
  graph.push(webPage);
  if (path !== "/") {
    const crumb=id(path+"#breadcrumb");
    const trail=[["/","Início"],...(action?[["/acoes/","Ações"]]:[]),[path,action?.title||labels[path]]];
    graph.push({"@type":"BreadcrumbList",...crumb,itemListElement:trail.map(([p,name],i)=>({"@type":"ListItem",position:i+1,name,item:url(p)}))});
    webPage.breadcrumb=crumb;
  }
  if (path === "/idealizador/" && founder) {
    const sameAs=(founder.profiles||[]).filter(p=>p.sourceId!=="ufrb-docentes-ciso").map(p=>sources.find(s=>s.id===p.sourceId)?.originUrl).filter(u=>/^https?:\/\//.test(u||""));
    graph.push({"@type":"Person",...person,name:founder.name,alternateName:[founder.shortName,"Antonio Mateus de Carvalho Soares"],description:founder.description,jobTitle:founder.role,url:url(path),image:url(founder.portrait.image),worksFor:{"@type":"CollegeOrUniversity",name:"Universidade Federal do Recôncavo da Bahia",url:"https://www.ufrb.edu.br/"},sameAs});
    webPage.mainEntity=person;
  }
  if (action) {
    const article=id(path+"#article");
    const record={"@type":"Article",...article,headline:action.title,description:action.description,url:url(path),mainEntityOfPage:page,publisher:org,inLanguage:"pt-BR",...(action.image?{image:url(action.image)}:{})};
    // Dates of activities are not publication dates.
    graph.push(record);
    webPage.mainEntity=article;
    const events={
      "/acoes/setembro-amarelo-2026/":{name:"Encerramento da 9ª Campanha Setembro Amarelo",date:"2026-09-30",venue:"Auditório do CAHL/UFRB"},
      "/acoes/reenconcavo-2023/":{name:"Movimentos Sociais e Universidade",date:"2023-03-09",venue:"Sala 16, CAHL/UFRB"}
    };
    const e=events[path];
    if(e){
      const event=id(path+"#event");
      graph.push({"@type":"Event",...event,name:e.name,startDate:e.date,location:{"@type":"Place",name:e.venue,address:{"@type":"PostalAddress",addressLocality:"Cachoeira",addressRegion:"BA",addressCountry:"BR"}},url:url(path),...(action.image?{image:url(action.image)}:{})});
      record.about=event;
    }
  }
  if (path === "/publicacoes/") {
    // Only direct sources and records actually present in the page; external works are not published by ELO.
    const direct=(data.publicationArchive||[]).filter(p=>p.category==="Produção acadêmica do idealizador"&&p.sourceId!=="escavador-mateus"&&p.type==="Artigo ou texto"&&/^https?:\/\//.test(p.url||"")&&html.includes(escapeHtml(p.title)));
    if(direct.length){
      const list=id(path+"#academic-articles");
      graph.push({"@type":"ItemList",...list,name:"Artigos e textos acadêmicos do idealizador",numberOfItems:direct.length,itemListElement:direct.map((p,i)=>({"@type":"ListItem",position:i+1,item:{"@type":"Article",headline:p.title,url:p.url,author:{"@type":"Person",...person,name:founder.name}}}))});
      webPage.mainEntity=list;
    }
  }
  html=html.replace(/<title>[^<]*<\/title>/,'<title>'+escapeHtml(title)+'</title>')
    .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+escapeHtml(description)+'">')
    .replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+escapeHtml(title)+'">')
    .replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+escapeHtml(description)+'">')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g,"\\u003c")+'</script>')
    .replace('<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">','<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml" sizes="any">');
  if(action && action.image){
    html=html.replace('<meta property="og:type" content="website">','<meta property="og:type" content="article">')
      .replace(/<meta property="og:image" content="[^"]*">/,'<meta property="og:image" content="'+escapeHtml(url(action.image))+'">')
      .replace(/<meta property="og:image:alt" content="[^"]*">/,'<meta property="og:image:alt" content="'+escapeHtml(action.alt||action.title)+'">');
  }
  const main=html.split('<main id="conteudo">')[1]?.split("</main>")[0]||"";
  const links=(contextual[path]||[]).filter(([href])=>!main.includes('href="'+href+'"'));
  if(links.length){
    const section='<section class="section" aria-label="Explore também"><div class="container"><h2>Explore também</h2><div class="related-links">'+links.map(([href,label])=>'<a class="text-link" href="'+href+'">'+escapeHtml(label)+'<span aria-hidden="true">→</span></a>').join("")+'</div></div></section>';
    html=html.replace("</main>",section+"</main>");
  }
  return html;
}
