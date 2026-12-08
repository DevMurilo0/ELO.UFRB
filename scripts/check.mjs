import { readFile, access, mkdtemp, cp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { calendarDay, partitionEvents, validDay } from "../assets/js/calendar.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const routes = [
  "/",
  "/sobre/",
  "/idealizador/",
  "/acoes/",
  "/publicacoes/",
  "/agenda/",
  "/parceira/",
  "/contato/",
  "/conteudos/",
  "/acoes/setembro-amarelo-2026/",
  "/acoes/reenconcavo-2023/",
  "/acoes/saude-mental-psicoeducacao-2022/",
  "/acoes/pesquisa-escolas-reconcavo-2026/",
  "/acoes/dialogo-colegio-portinari-2026/",
  "/acoes/escuta-cuidado-iguape-2026/",
  "/acoes/assedio-moral-saude-mental-2026/",
  "/acoes/saude-mental-ufrb-fm-2026/",
];
const pages = new Map();
for (const route of routes)
  pages.set(route, await readFile(join(root, route, "index.html"), "utf8"));
// SEO invariants for all public routes.
const seoTitles = new Set();
const seoDescriptions = new Set();
const seoOrigin = JSON.parse(await readFile(join(root,"content/site.json"),"utf8")).origin;
if (seoOrigin) {
  for (const [route,html] of pages) {
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title && description, route+": metadata");
    assert.ok(!seoTitles.has(title) && !seoDescriptions.has(description), route+": unique metadata");
    seoTitles.add(title); seoDescriptions.add(description);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    assert.ok(graph.some(n=>n["@type"]==="WebSite" && n.url===seoOrigin+"/"));
    assert.ok(graph.some(n=>n["@type"]==="Organization"));
    assert.ok(html.includes('rel="canonical" href="'+seoOrigin+route+'"'));
    assert.ok(html.includes('sizes="any"'));
    if(route!=="/") assert.ok(graph.some(n=>n["@type"]==="BreadcrumbList"));
    if(route==="/idealizador/") assert.ok(graph.some(n=>n["@type"]==="Person"));
    if(route.startsWith("/acoes/") && route!=="/acoes/") assert.ok(graph.some(n=>n["@type"]==="Article"));
    if(route==="/publicacoes/") assert.ok(graph.some(n=>n["@type"]==="ItemList"));
  }
  const notFound=await readFile(join(root,"404.html"),"utf8");
  assert.ok(notFound.includes('name="robots" content="noindex"'));
}
const expectedNavigation = ["INÍCIO", "O ELO", "IDEALIZADOR", "AÇÕES", "AGENDAS", "PUBLICAÇÃO", "PARCEIRA", "CONTATO"];
for (const [route, html] of pages) {
  const primary = html.match(/<nav id="primary-nav"[\s\S]*?<\/nav>/)?.[0] || "";
  const labels = [...primary.matchAll(/class="menu-item-label">([^<]+)<\/span>/g)].map(match => match[1]);
  assert.deepEqual(labels, expectedNavigation, `${route}: ordem e rótulos exatos do menu`);
  const footer = html.match(/<div class="footer-nav">([\s\S]*?)<\/div>/)?.[1] || "";
  assert.deepEqual([...footer.matchAll(/<a href="[^"]+">([^<]+)<\/a>/g)].map(match => match[1]), expectedNavigation, `${route}: navegação compartilhada no rodapé`);
}
const partnerNavigation = pages.get("/parceira/").match(/<nav id="primary-nav"[\s\S]*?<\/nav>/)[0];
assert.equal((partnerNavigation.match(/aria-current="page"/g) || []).length, 1, "Parceria: somente seu próprio item ativo");
assert.match(partnerNavigation, /href="\/parceira\/" aria-current="page"/);
let links = 0;
for (const [route, html] of pages) {
  assert.match(html, /<html lang="pt-BR">/, route + ": idioma");
  assert.equal(
    (html.match(/<h1[ >]/g) || []).length,
    1,
    route + ": apenas um h1",
  );
  assert.match(html, /class="page-transition"/, route + ": código da transição preservado");
  assert.match(
    html,
    /<meta name="description" content="[^"]+"/,
    route + ": descrição",
  );
  assert.match(html, /aria-current="page"/, route + ": navegação ativa");
  assert.doesNotMatch(
    html,
    /Inscrição e acesso devem ser confirmados|Informações no canal oficial|Ver no canal oficial/,
    route + ": sem chamadas genéricas",
  );
  assert.doesNotMatch(
    html,
    /\b(?:a|da|na|pela|à)\s+ELO(?:\.UFRB)?\b/i,
    route + ": referência direta ao ELO no masculino",
  );
  assert.match(
    html,
    /href="https:\/\/murilogabriel\.com\.br" target="_blank" rel="noopener noreferrer"/,
    route + ": crédito do desenvolvedor seguro",
  );
  assert.equal(
    (html.match(/class="transition-stripes"/g) || []).length,
    1,
    route + ": camada de transição única",
  );
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, route + ": IDs únicos");
  const json = html.match(
    /<script type="application\/ld\+json">(.*?)<\/script>/s,
  )[1];
  const schema = JSON.parse(json);
  assert.equal((schema["@graph"]?.find(node => node["@type"] === "Organization") || schema).name, "ELO INSTITUCIONAL");
  for (const [, attr, value] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
    if (!value.startsWith("/") && !value.startsWith("#")) continue;
    const [path, fragment] = decodeURI(value).split("#");
    const targetRoute = path || route;
    if (fragment) {
      const target = pages.get(targetRoute);
      assert.ok(
        target?.includes(`id="${fragment}"`),
        `${route}: âncora ${value}`,
      );
    }
    if (path)
      await access(join(root, path, path.endsWith("/") ? "index.html" : ""));
    links++;
  }
}
assert.match(
  pages.get("/acoes/"),
  /<h2 id="action-feature-title">Destaques de 2026<\/h2>/,
  "Destaques de 2026 é título de seção",
);
assert.match(pages.get("/"), /id="home-fieldnotes-title">O ELO acontece/, "Home apresenta suas ações");
assert.match(pages.get("/"), /id="home-reading-title">Ideias que continuam/, "Home apresenta publicações");
assert.match(pages.get("/"), /id="home-network-title">Ninguém faz/, "Home apresenta parcerias");
assert.match(pages.get("/"), /id="home-ending-title">A próxima conversa/, "Home apresenta contato");
assert.match(pages.get("/"), /id="trajetoria-idealizador"/, "Home apresenta idealizador");
assert.match(pages.get("/acoes/"), /class="actions-spotlight-layout"/, "Ações tem destaques distintos da campanha");
const actionHighlight = pages.get("/acoes/").split('<section class="section action-feature"')[1]?.split('<section class="section actions-intro"')[0] || "";
assert.doesNotMatch(actionHighlight, /9ª Campanha Setembro Amarelo/, "Campanha não se repete no destaque de Ações");
assert.match(pages.get("/acoes/"), /<h2\b[^>]*>Outras ações no acervo<\/h2>/, "Arquivo separa o restante do acervo");
assert.match(
  pages.get("/"),
  /<h2 id="movement-title">O conhecimento/,
  "O ELO em atividade é título de seção",
);
assert.match(
  pages.get("/acoes/"),
  /href="\/acoes\/setembro-amarelo-2026\/">Conheça a atividade/,
  "Destaque da campanha aponta para a página interna",
);
assert.match(
  pages.get("/acoes/setembro-amarelo-2026/"),
  /href="https:\/\/www\.instagram\.com\/p\/Db_rIESqtqY\//,
  "Página da campanha aponta para o post específico",
);
assert.equal(
  (pages.get("/acoes/setembro-amarelo-2026/").match(/<h1[ >]/g) || []).length,
  1,
  "Campanha possui um único h1",
);
assert.match(
  pages.get("/contato/"),
  /href="\/contato\/" aria-current="page">.*?CONTATO<\/span>/,
  "Contato é página interna ativa",
);
assert.match(
  await readFile(join(root, "assets/js/main.js"), "utf8"),
  /const PAGE_TRANSITIONS_ENABLED = true;/,
  "Transição entre páginas reativada",
);
assert.match(
  pages.get("/idealizador/"),
  /N1BZwAJ1t8o/,
  "Vídeo fornecido pelo projeto está disponível na página Idealizador",
);
const config = JSON.parse(
  await readFile(join(root, "content/site.json"), "utf8"),
);
assert.equal(config.channels.length, 7, "Sete canais transcritos da capa");

assert.ok(config.publications.every(item => item.title && item.url), "Documentos completos");
const actions = JSON.parse(
  await readFile(join(root, "content/actions.json"), "utf8"),
);
const events = JSON.parse(
  await readFile(join(root, "content/events.json"), "utf8"),
);
const sources = JSON.parse(
  await readFile(join(root, "content/sources.json"), "utf8"),
);
const editorialSource = [
  await readFile(join(root, "scripts/build.mjs"), "utf8"),
  JSON.stringify(config),
  JSON.stringify(actions),
  JSON.stringify(events),
].join("\n");
assert.doesNotMatch(
  editorialSource,
  /\b(?:a|da|na|pela|à)\s+ELO(?:\.UFRB)?\b/i,
  "Conteúdo editorial usa O ELO INSTITUCIONAL",
);
assert.ok(actions.length > 0, "Ações verificadas disponíveis");
assert.ok(Array.isArray(events), "Agenda aceita lista vazia");
const sourceIds = new Set(sources.map((source) => source.id));
const archive = JSON.parse(await readFile(join(root, "content/publications.json"), "utf8"));
const media = JSON.parse(await readFile(join(root, "content/media.json"), "utf8"));
const founder = JSON.parse(await readFile(join(root, "content/idealizador.json"), "utf8"));
assert.equal(sourceIds.size, sources.length, "IDs de fonte únicos");
for (const item of [...actions, ...events, ...archive, ...media, ...founder.works, ...founder.milestones, ...founder.profiles, ...(founder.activities || [])])
  assert.ok(sourceIds.has(item.sourceId), `Fonte registrada: ${item.sourceId}`);
for (const event of events) {
  assert.ok(validDay(event.date), `Data válida: ${event.slug}`);
  if (event.endDate) assert.ok(validDay(event.endDate) && event.endDate >= event.date);
}
for (const event of events)
  assert.ok(
    event.url || event.sourceStatus === "pending_exact_post_url",
    `Evento possui URL específica ou pendência explícita: ${event.slug}`,
  );
for (const action of actions)
  assert.ok(
    action.url || action.sourceStatus === "pending_exact_post_url",
    `Ação possui URL específica ou pendência explícita: ${action.slug}`,
  );
assert.match(
  pages.get("/"),
  /class="agenda-label"[\s\S]*?<svg[^>]+aria-hidden="true"/,
  "Agenda da home possui ícone SVG",
);
assert.match(
  pages.get("/"),
  /class="context-heading">Pesquisa · 2026<\/p>/,
  "Pesquisa sobre escolas ocupa o destaque principal da home",
);
assert.match(
  pages.get("/"),
  /O que a escola tem a nos contar\?/,
  "Home apresenta a pesquisa com título editorial",
);
assert.doesNotMatch(
  pages.get("/"),
  /9ª Campanha Setembro Amarelo|href="\/acoes\/setembro-amarelo-2026/i,
  "Campanha Setembro Amarelo não aparece mais na home",
);
assert.match(
  pages.get("/"),
  /Saberes e formação no Colégio Candido Portinari/,
  "Home mantém o diálogo escolar",
);
assert.match(
  pages.get("/"),
  /id="home-reading-title">Ideias que continuam/,
  "Publicações possui cabeçalho contextual",
);
// Regras temporais: listas vazias, ordem, dia civil e passagem de data.
assert.deepEqual(partitionEvents([], "2026-10-18"), {upcoming:[],past:[]});
const fixture = [
 {slug:"late",date:"2026-11-03"}, {slug:"old",date:"2026-09-30"},
 {slug:"next",date:"2026-10-19"}, {slug:"today",date:"2026-10-18"},
 {slug:"cancelled",date:"2026-10-20",status:"cancelled"},
 {slug:"invalid",date:"2026-02-30"},
];
assert.deepEqual(partitionEvents(fixture,"2026-10-18").upcoming.map(x=>x.slug),["today","next","late"]);
assert.deepEqual(partitionEvents(fixture,"2026-11-04").upcoming,[]);
assert.deepEqual(partitionEvents(fixture,"2026-10-20").past.map(x=>x.slug),["next","today","old"]);
assert.equal(calendarDay(new Date("2026-10-19T02:59:59Z")),"2026-10-18");
assert.equal(calendarDay(new Date("2026-10-19T03:00:00Z")),"2026-10-19");
assert.throws(() => partitionEvents([],"2026-02-30"));
assert.equal(validDay("2024-02-29"),true);
assert.equal(validDay("2026-02-29"),false);
assert.deepEqual(partitionEvents([{slug:"range",date:"2026-10-17",endDate:"2026-10-20"}],"2026-10-19").past,[]);
const referenceDate = process.env.ELO_BUILD_DATE || calendarDay();
const expected = partitionEvents(events, referenceDate);
const agendaHtml = pages.get("/agenda/");
const futureHtml = agendaHtml.match(/data-agenda-upcoming>([\s\S]*?)<\/div><noscript>/)?.[1] || "";
for (const item of expected.past) assert.ok(!futureHtml.includes(`id="${item.slug}"`), `${item.slug} não aparece como futuro`);
for (const item of expected.upcoming) assert.ok(futureHtml.includes(`id="${item.slug}"`));
assert.match(agendaHtml,/id="historico"/);
if (!expected.upcoming.length) assert.match(pages.get("/"),/Não há novas atividades confirmadas no momento/);
assert.doesNotMatch(pages.get("/publicacoes/"),/O que está circulando agora/);
for (const category of new Set(archive.map(item=>item.category))) assert.ok(pages.get("/publicacoes/").includes(category));
for (const route of routes) {
 const html=pages.get(route);
 assert.match(html,/src="\/assets\/js\/agenda.mjs"/);
 for (const [,source] of html.matchAll(/srcset="([^"]+)"/g)) await access(join(root,source));
 for (const img of html.matchAll(/<img\b[^>]*>/g)) {
  assert.match(img[0],/alt="[^"]*"/);
  assert.match(img[0],/width="\d+"/);
  assert.match(img[0],/height="\d+"/);
 }
}
for (const action of actions) for (const id of action.sourceIds || []) assert.ok(sourceIds.has(id));
for (const action of actions) for (const section of action.sections || []) assert.ok(sourceIds.has(section.sourceId));
// Integração em cópia temporária: nenhuma edição nos dados do usuário.
const fixtureRoot = await mkdtemp(join(tmpdir(), "elo-empty-agenda-"));
try {
  await cp(join(root,"content"),join(fixtureRoot,"content"),{recursive:true});
  await cp(join(root,"scripts"),join(fixtureRoot,"scripts"),{recursive:true});
  await mkdir(join(fixtureRoot,"assets/js"),{recursive:true});
  await cp(join(root,"assets/js/calendar.mjs"),join(fixtureRoot,"assets/js/calendar.mjs"));
  await cp(join(root,"assets/img/idealizador/portfolio/paginas"),join(fixtureRoot,"assets/img/idealizador/portfolio/paginas"),{recursive:true});
  await writeFile(join(fixtureRoot,"content/events.json"),"[]");
  execFileSync(process.execPath,[join(fixtureRoot,"scripts/build.mjs")],{env:{...process.env,ELO_BUILD_DATE:"2026-10-18"},stdio:"pipe"});
  const emptyHome = await readFile(join(fixtureRoot,"index.html"),"utf8");
  const emptyAgenda = await readFile(join(fixtureRoot,"agenda/index.html"),"utf8");
  assert.match(emptyHome,/Não há novas atividades confirmadas no momento/);
  assert.match(emptyAgenda,/data-agenda-upcoming><\/div>/);
  assert.doesNotMatch(emptyHome,/data-home-event/);
  assert.doesNotMatch(emptyHome+emptyAgenda,/undefined|Invalid Date/);
} finally { await rm(fixtureRoot,{recursive:true,force:true}); }
for (const action of actions.filter(item=>item.detailTemplate === "record")) {
  assert.ok(pages.get("/acoes/").includes(action.url), `Ação visível no arquivo: ${action.slug}`);
  assert.ok(pages.get(action.url).includes(action.title.replace(/&/g,"&amp;")), `Detalhe gerado: ${action.slug}`);
  for (const section of action.sections) assert.ok(pages.get(action.url).includes(section.text));
}
for (const item of founder.activities || []) assert.ok(pages.get("/idealizador/").includes(item.title), `Registro de atuação visível: ${item.title}`);
for (const item of archive) assert.ok(pages.get("/publicacoes/").includes(item.title.replaceAll("&","&amp;")), `Publicação gerada: ${item.id}`);
// As mídias autorizadas precisam ser arquivos reais, íntegros e efetivamente renderizados.
const imageAssets = JSON.parse(await readFile(join(root,"content/image-assets.json"),"utf8"));
const assetByPath = new Map(imageAssets.map(asset => [asset.image, asset]));
for (const asset of imageAssets) {
  assert.ok(sourceIds.has(asset.imageSourceId), `Origem da imagem: ${asset.id}`);
  assert.equal(asset.imageRightsStatus,"authorized_by_project_and_subject",asset.id);
  const original = await readFile(join(root,asset.original));
  assert.equal(createHash("sha256").update(original).digest("hex"),asset.sha256,`Original íntegro: ${asset.id}`);
  assert.equal(original.length,asset.originalBytes);
  assert.ok(original[0] === 0xff && original[1] === 0xd8,`Original JPEG real: ${asset.id}`);
  assert.ok(asset.imageWidth <= asset.originalWidth && asset.imageHeight <= asset.originalHeight,`Sem ampliação artificial: ${asset.id}`);
  assert.ok(Math.abs(asset.imageWidth / asset.imageHeight - asset.originalWidth / asset.originalHeight) < .005,`Proporção preservada: ${asset.id}`);
  for (const path of [asset.image,asset.imageAvif]) {
    await access(join(root,path));
    assert.ok([...pages.values()].some(html => html.includes(path)),`Imagem visível no HTML: ${path}`);
  }
}
for (const action of actions) {
  assert.ok(action.image,`Ação possui material visual: ${action.slug}`);
  assert.ok(pages.get("/acoes/").includes(action.image));
  assert.ok(pages.get(action.url).includes(action.image),`Imagem no detalhe: ${action.slug}`);
  for (const item of action.gallery || []) assert.ok(pages.get(action.url).includes(item.image));
}
for (const [items, route] of [[events,"/agenda/"],[archive,"/publicacoes/"]]) {
  for (const item of items.filter(item=>item.image)) assert.ok(pages.get(route).includes(item.image),`Imagem renderizada: ${item.slug || item.id}`);
}
assert.ok(assetByPath.has(founder.portrait.image) || sources.some(s=>s.id===founder.portrait.sourceId && s.files?.some(file=>file.path===founder.portrait.image)),"Retrato tem proveniência registrada");
await access(join(root,founder.portrait.image));
assert.ok(founder.portrait.width > 320 && founder.portrait.height > 318,"Retrato de resolução superior ao anterior");
for (const route of ["/","/idealizador/"]) {
  assert.ok(pages.get(route).includes(founder.portrait.image));
  if (founder.portrait.imageAvif) assert.ok(pages.get(route).includes(founder.portrait.imageAvif));
}
for (const html of pages.values()) {
  assert.doesNotMatch(html,/src="\/assets\/img\/idealizador\/antonio-mateus\.webp"/,"Sem retrato antigo nas páginas");
  assert.doesNotMatch(html,/https?:[^" ]*(?:cdninstagram|fbcdn)/,"Renderização independente do CDN do Instagram");
}
// Regressão: referências do YouTube preservam a miniatura e o player sob demanda.
for (const item of media.filter(item => item.provider === "youtube")) {
  assert.ok(item.thumbnail?.image, `Miniatura cadastrada: ${item.videoId}`);
  assert.equal(item.thumbnail.imageWidth / item.thumbnail.imageHeight, 16 / 9);
  assert.ok(item.thumbnail.sourceUrl.startsWith(`https://i.ytimg.com/vi/${item.videoId}/`), "Miniatura do mesmo vídeo");
  const html = pages.get("/idealizador/");
  assert.ok(html.includes(`data-video="${item.videoId}"`), "Player sob demanda renderizado");
  assert.ok(html.includes(item.thumbnail.image), "Miniatura local renderizada");
}
for (const item of media.filter(item => item.previewVideoId)) {
  assert.match(item.previewVideoId,/^[A-Za-z0-9_-]{11}$/);
  const html = pages.get("/idealizador/");
  assert.ok(html.includes('data-video="'+item.previewVideoId+'"'),"Player da entrevista");
  assert.ok(html.includes("https://i.ytimg.com/vi/"+item.previewVideoId+"/hqdefault.jpg"),"Miniatura do próprio vídeo");
  if (item.previewFallback) await access(join(root,item.previewFallback.image));
}
{
  const featured = media.filter(item=>item.featured);
  assert.deepEqual(featured.slice(0,2).map(item=>item.id),["jornal-da-manha-2016","youtube-conexao-sociedade-2023"]);
  const section = pages.get("/idealizador/").split('id="midia"')[1].split("</section>")[0];
  const firstTitles = [...section.matchAll(/<h3\b[^>]*>([^<]+)<\/h3>/g)].map(match=>match[1]);
  assert.deepEqual(firstTitles.slice(0,2),[featured[0].title,featured[1].title]);
}
assert.doesNotMatch(pages.get("/idealizador/"), /<iframe/, "Player não carregado antes da interação");
console.log(
  `OK: ${pages.size} páginas; ${links} referências locais; headings, metadados, âncoras, JSON-LD e integridade editorial.`,
);

// Registros complementares da página de ações: origem, imagem e vínculo editorial.
{
  const section = pages.get("/acoes/").match(/<section[^>]+id="registros-institucionais"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, "Seção de registros complementares presente");
  for (const id of ["instagram-DccAoDwKNHr","parceria-nte21","instagram-DepiEkvqjst"]) {
    const item = archive.find(record => record.id === id);
    assert.ok(item && actions.some(action => action.url === item.relatedUrl), `Registro relacionado: ${id}`);
    for (const value of [item.image, item.imageAvif, item.relatedUrl, item.url]) assert.ok(section.includes(value), `Vínculo e mídia: ${id} · ${value}`);
  }
  assert.equal((section.match(/loading="lazy"/g) || []).length, 3);
}

assert.match(pages.get("/"), /Projeto de interlocução institucional/);
assert.match(pages.get("/"), /A formação se constrói no encontro/);
assert.match(pages.get("/"), /escolas, comunidades e territórios/);
assert.match(pages.get("/idealizador/"), /Sociólogo, urbanista/);
assert.match(pages.get("/publicacoes/"), /Produção acadêmica do idealizador/);

// Recorte editorial aplicado somente à entrevista ALBA do Instagram.
assert.equal(media.filter(item => item.previewCrop === "alba-frame").length, 1);
assert.equal(media.find(item => item.previewCrop === "alba-frame").id, "alba-entrevista-indexada");
assert.equal((pages.get("/idealizador/").match(/video-preview-alba-frame/g) || []).length, 1);

for (const html of pages.values()) assert.match(html, /placeholder="Pesquisar no site"/);
const profile = pages.get("/idealizador/");
assert.match(profile, /id="profile-query"/);
assert.match(profile, /id="folio-select"/);
for (const item of media.filter(item=>!item.featured)) {
  assert.ok(profile.includes(item.title));
  assert.ok(profile.includes(item.url.replaceAll("&","&amp;")));
}
for (const group of founder.portfolioCatalog.groups) {
  for (const [page] of group.records) await access(join(root,"assets/img/idealizador/portfolio/paginas",page+".jpg"));
}
assert.match(pages.get("/idealizador/"), /id="registros"/);
const siteSearchIndex=JSON.parse(await readFile(join(root,"assets/search-index.json"),"utf8"));
assert.ok(siteSearchIndex.length>50);
assert.ok(siteSearchIndex.some(x=>x.category==="Portfólio"&&x.title.includes("TV Bahia")));

{
 const covers=founder.portfolioCatalog.groups.map(g=>g.cover);
 assert.equal(new Set(covers).size,founder.portfolioCatalog.groups.length);
 for(const cover of covers){await access(join(root,cover));assert.ok(pages.get("/idealizador/").includes(cover));}
 assert.equal(founder.portfolioCatalog.groups.reduce((n,g)=>n+g.records.length,0),53);
}

for (const entry of siteSearchIndex) {
  const [path, id] = entry.href.split("#");
  const html = pages.get(path);
  assert.ok(html, entry.href);
  if (id?.startsWith("folio-")) assert.ok(html.includes('<option value="'+id.slice(6)+'">'), entry.href);
  else if (id) assert.ok(html.includes('id="'+id+'"'), entry.href);
}
const profileImages = [...profile.split("<main")[1].split("</main>")[0].matchAll(/<img\b[^>]*? src="([^"]+)"/g)].map(match=>match[1]);
assert.equal(new Set(profileImages).size,profileImages.length,"Imagens únicas na página Idealizador");

{
  const contextualRecords = founder.activities.filter(record=>record.contextVisual);
  assert.equal(contextualRecords.length,2);
  for(const record of contextualRecords){
    const visual=record.contextVisual;
    assert.ok(sourceIds.has(visual.sourceId));
    assert.ok(profile.includes(visual.caption));
    assert.ok(profile.includes(sources.find(source=>source.id===visual.sourceId).originUrl));
    assert.ok(!record.image,"Material de contexto não deve ser cadastrado como foto da atividade");
  }
  assert.match(profile,/CC BY 3\.0/);
  assert.match(profile,/Resolução CEJUVE nº 01\/2025/);
}

assert.ok(siteSearchIndex.some(item=>item.category==="Documento oficial"&&item.title==="Resolução CEJUVE nº 01/2025"));
assert.ok(siteSearchIndex.some(item=>item.category==="Fotografias"&&item.title==="Florestan Fernandes — fotografia histórica"));

{
 const catalog=founder.portfolioCatalog;
 const pdf=await readFile(join(root,catalog.selectionDocument));
 assert.ok(pdf.subarray(0,8).toString()==="%PDF-1.4");
 assert.match(pdf.toString("latin1"), /\/Type \/Pages \/Count 53\b/);
 assert.ok(profile.includes(catalog.selectionDocument));
 assert.match(profile, /<h2[^>]*>Portfólio<\/h2>/);
 assert.doesNotMatch(profile, /<a id="folio-image"/);
 assert.match(profile, /id="folio-source"/);
 for(const source of Object.values(catalog.pageSources)) assert.ok(sourceIds.has(source.sourceId));
}
