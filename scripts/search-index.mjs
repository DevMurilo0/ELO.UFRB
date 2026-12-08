export function searchIndex(data) {
 const list=[], normalize=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(), slug=s=>normalize(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,110);
 const add=(title,description,category,href,keywords="")=>{if(title&&href&&href.startsWith("/"))list.push({title,description:String(description||"").slice(0,480),category,href,keywords:String(keywords||"")});};
 const target=(path,t)=>path+"#busca-"+slug(t);
 const pages=[["/","ELO INSTITUCIONAL","Universidade em rede · UFRB"],["/sobre/","O ELO","História, proposta e objetivos"],["/idealizador/","Antônio Mateus de Carvalho Soares","Trajetória do idealizador, pesquisa e atuação"],["/acoes/","Ações","Atividades de extensão universitária"],["/agenda/","Agenda","Eventos e programação"],["/publicacoes/","Publicações","Artigos, livros, notícias e registros"],["/parceira/","Parcerias","Redes e vínculos institucionais"],["/contato/","Contato","Canais oficiais"],["/conteudos/","Acervo digital","Conteúdos e vídeos"]];
 pages.forEach(([href,t,d])=>add(t,d,"Página",href));
 data.actions.forEach(a=>add(a.title,a.description,"Ações",a.url,[a.type,a.year,a.location].join(" ")));
 data.events.forEach(a=>add(a.title,a.description,"Agenda",target("/agenda/",a.title),[a.date,a.location,a.type].join(" ")));
 data.publicationArchive.forEach(a=>add(a.title,a.description,"Publicações",target("/publicacoes/",a.title),[a.type,a.category,a.year,a.date].join(" ")));
 (data.publications||[]).forEach(a=>add(a.title,a.description,"Documentos",target("/publicacoes/",a.title),a.type));
 const f=data.idealizador;
 f.axes.forEach(a=>add(a.title,a.text,"Pesquisa","/idealizador/#pesquisa"));
 f.activities.forEach(a=>add(a.title,a.description,"Pesquisa e atuação","/idealizador/#"+a.recordId,[a.date,...a.topics].join(" ")));
 f.milestones.forEach(a=>add(a.title,a.text,"Formação",target("/idealizador/",a.title),a.year));
 f.works.forEach(a=>add(a.title,a.credit,"Produção acadêmica",target("/idealizador/",a.title),a.meta));
 data.media.filter(a=>a.scope==="idealizador").forEach(a=>add(a.title,a.description,"Entrevistas",target("/idealizador/",a.title),[a.vehicle,a.year].join(" ")));
 add("Portfólio ilustrado 2026",f.portfolioCatalog.summary,"Portfólio","/idealizador/#portfolio-2026");
 f.portfolioCatalog.groups.forEach(g=>g.records.forEach(([page,title])=>add(title,g.name+" · página "+page,"Portfólio","/idealizador/#portfolio-"+g.id,"2026 "+g.name)));
 return list.filter((x,i)=>list.findIndex(y=>y.title===x.title&&y.href===x.href)===i);
}
