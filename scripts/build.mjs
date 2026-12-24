import { preparePortfolioDocuments } from "./portfolio-document.mjs";
import { enrichIndex, indexPage, searchIcon } from "./search-index.mjs";
import { enhanceSeo } from "./seo.mjs";
import { editorialPages, actionDossier, documentedAction, archiveGallery } from "./editorial.mjs";
import { calendarDay, partitionEvents, validDay } from "../assets/js/calendar.mjs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const data = JSON.parse(
  await readFile(join(root, "content/site.json"), "utf8"),
);
data.actions = JSON.parse(
  await readFile(join(root, "content/actions.json"), "utf8"),
);
data.events = JSON.parse(
  await readFile(join(root, "content/events.json"), "utf8"),
);
data.idealizador = JSON.parse(await readFile(join(root, "content/idealizador.json"), "utf8"));
await preparePortfolioDocuments(root,data.idealizador.portfolioCatalog);
data.publicationArchive = JSON.parse(await readFile(join(root, "content/publications.json"), "utf8"));
data.partners = JSON.parse(await readFile(join(root, "content/partners.json"), "utf8"));
data.media = JSON.parse(await readFile(join(root, "content/media.json"), "utf8"));
data.sources = JSON.parse(await readFile(join(root, "content/sources.json"), "utf8"));
const esc = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const arrow = '<span aria-hidden="true">↗</span>';
const next = '<span aria-hidden="true">→</span>';
const pdf = encodeURI(data.document);
const nav = [
  ["/", "INÍCIO"], ["/sobre/", "O ELO"],
  ["/idealizador/", "IDEALIZADOR"], ["/acoes/", "AÇÕES"],
  ["/agenda/", "AGENDAS"], ["/publicacoes/", "PUBLICAÇÃO"],
  ["/parceira/", "PARCEIRA"], ["/contato/", "CONTATO"],
];
const link = (href, title, cls = "text-link") =>
  `<a class="${cls}" href="${esc(href)}">${title}${next}</a>`;
const tag = (text) => `<p class="eyebrow">${text}</p>`;
const mark =
  '<span class="brand-circles" aria-hidden="true"><i></i><i></i><i></i></span>';
const icons = {
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z"/></svg>',
  file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></svg>',
  activity: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2.5-6 5 12 2.5-6h4"/></svg>',
  users: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 11a4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.7"/></svg>',
  graduation: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 10 10-5 10 5-10 5Z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6"/></svg>',
  message: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/><path d="M8 9h8M8 13h5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2Z"/></svg>',
  external: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7M21 3l-9 9"/><path d="M18 13v7H4V6h7"/></svg>',
};
const sectionIcon = (name, tone = "red") =>
  `<span class="section-icon icon-${tone}">${icons[name]}</span>`;
const formatDate = (date) =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
const picture = (item, options = {}) =>
  `<picture>${item.imageAvif ? `<source srcset="${esc(item.imageAvif)}" type="image/avif">` : ""}<img src="${esc(item.image)}" alt="${esc(item.alt || "")}" width="${item.imageWidth}" height="${item.imageHeight}"${options.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
const channelIcons = {
  Instagram:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/><circle class="icon-fill" cx="17.5" cy="6.7" r="1.15"/></svg>',
  YouTube:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M22 12c0-2.5-.3-4.2-.7-5.1a3 3 0 0 0-2.1-2.1C17.8 4.4 15.4 4.2 12 4.2s-5.8.2-7.2.6a3 3 0 0 0-2.1 2.1C2.3 7.8 2 9.5 2 12s.3 4.2.7 5.1a3 3 0 0 0 2.1 2.1c1.4.4 3.8.6 7.2.6s5.8-.2 7.2-.6a3 3 0 0 0 2.1-2.1c.4-.9.7-2.6.7-5.1Z"/><path class="icon-paper" d="m10 15.6 5.2-3.6L10 8.4v7.2Z"/></svg>',
  WhatsApp:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.7a8.5 8.5 0 1 1 16.2-4.1Z"/><path d="M8.1 7.6c.3-.6.5-.6.9-.6h.4c.2 0 .4 0 .5.4l.8 2c.1.3.1.5-.1.7l-.6.8c-.2.2-.2.4-.1.6.5 1 1.3 1.9 2.3 2.5.3.2.5.2.7-.1l.9-1c.2-.3.4-.3.7-.2l2 .9c.3.1.5.2.5.4 0 .2-.1 1.2-.7 1.8-.6.7-1.5 1-2.4 1-1 0-2.7-.6-4.5-2.2-2.2-1.9-3.5-4.3-3.5-5.7 0-.5.1-.9.2-1.3Z"/></svg>',
  "E-mail":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>',
  "X (Twitter)":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M4.1 3h4.7l4.2 5.6L17.8 3h2.1l-5.8 7.2L20.7 21H16l-4.7-6.3L6.2 21H4.1l6.1-7.9L4.1 3Zm4 1.7 9.1 14.6h1.4L9.5 4.7H8.1Z"/></svg>',
  TikTok:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M14.2 2h3.4c.3 2.1 1.5 3.5 3.6 4v3.5a9 9 0 0 1-3.6-1.1v7.1a6.6 6.6 0 1 1-5.7-6.6v3.6a3 3 0 1 0 2.3 2.9V2Z"/></svg>',
  Threads:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.1 2.5c-5.5 0-9 3.7-9 9.5 0 5.9 3.5 9.5 9.1 9.5 5 0 8.7-2.8 8.7-7.1 0-2.9-1.5-4.8-4.3-5.6-.5-2.4-2.1-3.8-4.6-3.8-2.2 0-3.7 1-4.6 2.7l2.5 1.2c.5-.9 1.2-1.3 2.2-1.3s1.7.5 2 1.3c-4.7.2-6.8 1.6-6.8 4.3 0 2.2 1.8 3.8 4.4 3.8 2.8 0 4.7-1.7 5-4.4.9.5 1.3 1.2 1.3 2.2 0 2.5-2.3 4.1-5.8 4.1-3.9 0-6.1-2.5-6.1-6.9 0-4.3 2.2-6.9 6-6.9 3 0 5 1.5 5.8 4.3l2.8-.8c-1.1-4-4.1-6.1-8.6-6.1Zm-.2 12c-1 0-1.7-.5-1.7-1.3 0-1.1 1.2-1.7 4.2-1.7-.1 1.9-1 3-2.5 3Z"/></svg>',
};
const externalLink = (href, title, icon = "external", cls = "platform-link") => {
  const symbol = channelIcons[icon] || icons[icon] || icons.external;
  const newTab = /^https?:/i.test(href);
  return `<a class="${cls}" href="${esc(href)}"${newTab ? ' target="_blank" rel="noopener noreferrer"' : ""}${newTab ? ` aria-label="${esc(title)} (abre em nova aba)"` : ""}><span class="platform-link-icon">${symbol}</span><span>${esc(title)}</span>${newTab ? arrow : next}</a>`;
};
const network = (
  className = "",
) => `<div class="network ${className}" role="img" aria-label="Universidade, Comunidade e Território conectados pela troca de saberes em mão dupla">
  <svg class="network-lines" viewBox="0 0 560 470" aria-hidden="true"><circle cx="280" cy="232" r="214"/><path d="M280 117 135 315 425 315Z"/><path d="M280 36V431M57 265H505"/><circle cx="280" cy="36" r="5"/><circle cx="57" cy="265" r="5"/><circle cx="480" cy="157" r="5"/></svg>
  <div class="network-node node-university"><span>01</span><strong>Universidade</strong><small>Ensino, pesquisa e extensão</small></div>
  <div class="network-node node-community"><span>02</span><strong>Comunidade</strong><small>Pessoas e saberes</small></div>
  <div class="network-node node-territory"><span>03</span><strong>Território</strong><small>Experiências e encontros</small></div>
  <span class="network-caption">CONHECIMENTO EM CIRCULAÇÃO</span>
</div>`;

function header(path) {
  const menuSocials = data.channels
    .filter((channel) => ["Instagram", "YouTube", "X (Twitter)", "E-mail"].includes(channel.name))
    .map((channel) => {
      const label = channel.name === "X (Twitter)" ? "X" : channel.name;
      return `<a href="${esc(channel.url)}"${/^https?:/i.test(channel.url) ? ' target="_blank" rel="noopener noreferrer"' : ""}><span aria-hidden="true">${channelIcons[channel.name] || ""}</span><span>${label}</span></a>`;
    })
    .join("");
  const menuItems = nav
    .map(([url, label], index) => `<li><a href="${url}"${path === url || (path.startsWith("/acoes/") && url === "/acoes/") || (path === "/conteudos/" && url === "/publicacoes/") ? ' aria-current="page"' : ""}><span class="menu-number">${String(index + 1).padStart(2, "0")}</span><span class="menu-item-label">${label}</span></a></li>`)
    .join("");
  return `<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header"><div class="institution-bar"><div class="container"><span>Universidade Federal do Recôncavo da Bahia</span><span class="institution-mission">Ensino · Pesquisa · Extensão</span></div></div>
  <div class="container header-inner">
    <a class="brand" href="/" aria-label="ELO INSTITUCIONAL, início">${mark}<span>ELO <strong class="brand-second">INSTITUCIONAL</strong><small>Universidade em rede</small></span></a>
    <form class="portal-query-form" role="search" aria-label="Pesquisa geral do portal" action="/busca/">
    <input type="search" name="q" id="portal-query" aria-label="Pesquisar no site" placeholder="Pesquisar no site" required>
    <button aria-label="Pesquisar no site">${searchIcon}</button></form>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav"><span class="menu-toggle-copy" aria-hidden="true"><span class="menu-label">MENU</span><span class="menu-close-label">FECHAR</span></span><span class="menu-icon" aria-hidden="true"><i></i><i></i></span></button>
    <div class="menu-backdrop" aria-hidden="true"></div><div class="menu-layers" aria-hidden="true"><i class="menu-layer-orange"></i><i class="menu-layer-blue"></i></div>
    <nav id="primary-nav" aria-label="Navegação principal"><div class="menu-panel-header"><span>MENU</span><span>ELO INSTITUCIONAL</span></div><ol class="menu-list">${menuItems}</ol><div class="menu-socials"><p>CANAIS</p><div>${menuSocials}</div></div><div class="menu-panel-mark" aria-hidden="true">${mark}</div></nav>
  </div></header>`;
}

function channels() {
  return `<section class="channels section" id="canais" aria-labelledby="channels-title"><div class="container"><div class="section-heading"><div>${tag("Continue a conversa")}<h2 id="channels-title">Canais oficiais</h2></div><p>Acompanhe o ELO e fale com o projeto pelos canais verificados.</p></div><div class="channel-grid">${data.channels.map((c) => `<a class="channel" href="${esc(c.url)}"${/^https?:/i.test(c.url) ? ' target="_blank" rel="noopener noreferrer"' : ""}><span class="channel-icon">${channelIcons[c.name] || ""}</span><span class="channel-content"><span class="channel-top"><strong>${esc(c.name)}</strong>${/^https?:/i.test(c.url) ? arrow : next}</span><span class="channel-description">${esc(c.description)}</span><small>${esc(c.label)}</small></span></a>`).join("")}</div></div></section>`;
}

function footer() {
  const footerChannels = data.channels
    .filter((channel) => ["Instagram", "YouTube", "X (Twitter)", "E-mail"].includes(channel.name))
    .map((channel) => `<a href="${esc(channel.url)}"${/^https?:/i.test(channel.url) ? ' target="_blank" rel="noopener noreferrer"' : ""}><span class="footer-social-icon">${channelIcons[channel.name]}</span>${esc(channel.name)}</a>`)
    .join("");
  return `<footer class="site-footer"><div class="container"><div class="footer-main"><div class="footer-brand"><img src="/assets/img/elo-original.jpeg" alt="Logomarca do ELO INSTITUCIONAL" width="92" height="97" loading="lazy"><div><strong>ELO INSTITUCIONAL</strong><p>${esc(data.fullName)}.</p></div></div><div><p class="footer-label">Vínculo institucional</p><p>Universidade Federal do Recôncavo da Bahia<br>Licenciatura em Ciências Sociais · CAHL/UFRB</p><a class="footer-contact" href="/contato/">Contato</a></div><div class="footer-nav"><p class="footer-label">Navegação</p>${nav.map(([url, label]) => `<a href="${url}">${esc(label)}</a>`).join("")}</div><div class="footer-socials"><p class="footer-label">Canais oficiais</p>${footerChannels}</div></div><div class="footer-bottom"><span>ELO INSTITUCIONAL, projeto de extensão criado em 2022.</span><a href="#topo">Voltar ao início <span aria-hidden="true">↑</span></a></div><div class="footer-credit"><span>© ELO INSTITUCIONAL</span><span>Desenvolvido por <a href="https://murilogabriel.com.br" target="_blank" rel="noopener noreferrer">Murilo Gabriel</a></span></div></div></footer>`;
}

function page(path, title, description, body) {
  if (path === "/acoes/saude-mental-psicoeducacao-2022/") {
    body = body.replace(
      `${link("https://ufrb.edu.br/portal1/component/chronoforms5/?chronoform=ver-evento&id=1736", "Consultar a fonte oficial")}${link("/acoes/", "Voltar para ações")}`,
      `<div class="related-links">${externalLink("https://www.youtube.com/watch?v=e6O80rgJcUU", "Assistir na TV UFRB", "YouTube")}${externalLink("https://ufrb.edu.br/portal1/component/chronoforms5/?chronoform=ver-evento&id=1736", "Ver evento no Portal UFRB")}${link("/acoes/", "Voltar para ações")}</div>`,
    );
  }
  const origin = data.origin.replace(/\/$/, "");
  if (origin && !/^https:\/\/[^/]+$/.test(origin))
    throw new Error("origin deve ser uma origem HTTPS, sem caminho.");
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: data.name,
    description: data.description,
    foundingDate: "2022",
    parentOrganization: {
      "@type": "CollegeOrUniversity",
      name: "Universidade Federal do Recôncavo da Bahia",
    },
    sameAs: data.channels
      .filter((c) => !["E-mail", "WhatsApp"].includes(c.name))
      .map((c) => c.url),
    ...(origin
      ? { url: origin + "/", logo: origin + "/assets/img/elo-original.jpeg" }
      : {}),
  };
  return enhanceSeo(`<!doctype html>
<html lang="pt-BR"><head><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PXN6G2B9"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#c80d23"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="ELO INSTITUCIONAL"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">${origin ? `<link rel="canonical" href="${origin}${path}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/assets/img/elo-original.jpeg"><meta property="og:image:alt" content="Logomarca do projeto ELO INSTITUCIONAL">` : "<!-- Configure origin em content/site.json para gerar canonical, og:url e og:image absolutos. -->"}<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/public-sans-regular.woff2" as="font" type="font/woff2" crossorigin><script>try{if(sessionStorage.getItem("elo-transition")==="1")document.documentElement.classList.add("transition-arrival")}catch(e){}</script><link rel="stylesheet" href="/assets/css/style.css"><script src="/assets/js/main.js" defer></script><script type="module" src="/assets/js/agenda.mjs"></script><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script></head>
<body id="topo">${header(path)}<main id="conteudo">${body}</main>${footer()}<div class="page-transition" aria-hidden="true"><div class="transition-stripes"><i></i><i></i><i></i><i></i><i></i></div><div class="transition-signature">${mark}<strong>ELO INSTITUCIONAL</strong></div></div></body></html>`, path, data);
}

const heroImage = {
  image: "/assets/img/elo/elo-atividade-publico.webp",
  imageAvif: "/assets/img/elo/elo-atividade-publico.avif",
  imageWidth: 480,
  imageHeight: 640,
  alt: "Atividade pública do ELO INSTITUCIONAL com participantes reunidos em espaço universitário",
};
const featuredAction = data.actions.find(item => item.slug === data.featuredAction) || data.actions[0];
const referenceDate = process.env.ELO_BUILD_DATE || calendarDay();
if (!validDay(referenceDate)) throw new Error("ELO_BUILD_DATE deve ser AAAA-MM-DD.");
const { upcoming: upcomingEvents, past: pastEvents } = partitionEvents(data.events, referenceDate);
const nextEvent = upcomingEvents[0];
const agendaEmptyMessage = "Não há novas atividades confirmadas no momento. Acompanhe os canais oficiais para conhecer a próxima programação.";
const homeAgenda = `<section class="section home-agenda"><div class="container"><div class="agenda-label">${sectionIcon("calendar", "blue")}<h2>Agenda</h2></div>${upcomingEvents.map((nextEvent,index) => `<div class="agenda-strip" data-home-event data-event-end="${esc(nextEvent.endDate || nextEvent.date)}"${index ? " hidden" : ""}><time datetime="${esc(nextEvent.date)}">${esc(formatDate(nextEvent.date))}</time><div><h3>${esc(nextEvent.title)}</h3><p>${esc(nextEvent.location)}</p><p>${esc(nextEvent.time || "Horário não informado")}</p><p>Programação anunciada · consulte a fonte antes de participar.</p></div>${link("/agenda/", "Consultar programação")}</div>`).join("")}<div class="agenda-empty" data-home-agenda-empty${nextEvent ? " hidden" : ""}><p>${agendaEmptyMessage}</p>${link("/agenda/#historico", "Consultar o histórico")}</div><noscript><p>Programação conferida em ${esc(formatDate(referenceDate))}. Consulte os canais oficiais para atualizações.</p></noscript></div></section>`;
const featuredActionSource = featuredAction.sourceUrl
  ? externalLink(featuredAction.sourceUrl, "Ver publicação no Instagram", "Instagram")
  : `<div class="featured-source-pending"><span>Fonte</span><strong>${esc(featuredAction.sourceLabel || "Publicação oficial do ELO INSTITUCIONAL")}</strong></div>`;
const actionSpotlightSlugs = ["pesquisa-escolas-reconcavo-2026","dialogo-colegio-portinari-2026","saude-mental-ufrb-fm-2026"];
const actionSpotlights = actionSpotlightSlugs.map(slug => data.actions.find(item => item.slug === slug)).filter(Boolean);
const spotlightLead = actionSpotlights[0];
const actionSpotlight = `<section class="section action-feature" aria-labelledby="action-feature-title"><div class="container"><div class="major-section-heading action-feature-heading actions-spotlight-heading"><div><p class="eyebrow">Seleção editorial</p><h2 id="action-feature-title">Destaques de 2026</h2><p>Três frentes da extensão universitária, com registros próprios e caminhos distintos de atuação.</p></div><span class="actions-spotlight-count">03 / 2026</span></div><div class="actions-spotlight-layout"><a class="actions-spotlight-lead" href="${esc(spotlightLead.url)}"><div class="actions-spotlight-lead-image">${picture(spotlightLead)}<span class="actions-spotlight-image-index">01 — PESQUISA</span></div><div class="actions-spotlight-lead-copy"><p class="eyebrow">${esc(spotlightLead.type)} · ${esc(spotlightLead.year)}</p><h3>${esc(spotlightLead.title)}</h3><p>${esc(spotlightLead.description)}</p><span class="spotlight-arrow">Conheça a pesquisa ↗</span></div></a><div class="actions-spotlight-side">${actionSpotlights.slice(1).map((item,i)=>`<a class="actions-spotlight-side-item" href="${esc(item.url)}"><div class="actions-spotlight-side-image ${item.imageKind === "photo" ? "is-photo" : "is-art"}">${picture(item)}</div><div class="actions-spotlight-side-copy"><span class="eyebrow">0${i+2} / ${esc(item.type)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><span class="spotlight-arrow">Conheça a atividade ↗</span></div></a>`).join("")}</div></div></div></section>`;

const homeResearch = data.actions.find(item => item.slug === "pesquisa-escolas-reconcavo-2026");
const homeSchool = data.actions.find(item => item.slug === "dialogo-colegio-portinari-2026");
const homeRadio = data.actions.find(item => item.slug === "saude-mental-ufrb-fm-2026");
if (!homeResearch || !homeSchool || !homeRadio) throw new Error("Faltam ações documentadas para a seleção da home.");
const homeHighlight = {
  ...homeResearch,
  image: "/assets/img/acoes/pesquisa-escolas-2026.webp",
  imageAvif: "/assets/img/acoes/pesquisa-escolas-2026.avif",
  imageWidth: 828,
  imageHeight: 1104,
  alt: "Registro de encontro em espaço escolar, com público sentado e a marca do ELO ao fundo",
};
const homeDocs = ["instagram-DeILljpqIfd", "cientista-social-2026"].map(id => data.publicationArchive.find(item => item.id === id)).filter(Boolean);
const homePartners = [
  { name: "Universidade Federal do Recôncavo da Bahia", context: "Site institucional da UFRB", actionUrl: "https://www.ufrb.edu.br/" },
  data.partners.confirmed.find(item => item.name === "Núcleo Territorial de Educação 21"),
].filter(Boolean);
const homeStory = item => item ? `<article class="home-story-card"><a class="home-story-card-image" href="${esc(item.url)}">${picture(item)}<span aria-hidden="true" class="home-image-arrow">↗</span></a><div class="home-story-card-copy"><span>${esc(item.type)} · ${esc(item.year)}</span><h3><a href="${esc(item.url)}">${esc(item.title)}</a></h3><p>${esc(item.description)}</p></div></article>` : "";
const homeDoc = item => `<article class="home-doc-entry"><a href="${esc(item.relatedUrl || item.url)}"${item.relatedUrl ? "" : ' target="_blank" rel="noopener noreferrer"'} class="home-doc-image">${picture(item)}<span class="home-image-arrow" aria-hidden="true">↗</span></a><div><span>${esc(item.category)}</span><h3><a href="${esc(item.relatedUrl || item.url)}"${item.relatedUrl ? "" : ' target="_blank" rel="noopener noreferrer"'}>${esc(item.title)}</a></h3><p>${esc(item.description)}</p></div></article>`;
let home = `<div class="elo-entry" aria-hidden="true"><div class="elo-entry-orbit"><i class="elo-entry-ball ball-white"></i><i class="elo-entry-ball ball-orange"></i><i class="elo-entry-ball ball-blue"></i></div></div>
<section class="hero hero-centered home-opening"><div class="hero-orbits" aria-hidden="true"><i></i><i></i><i></i></div><div class="container hero-center-copy">${tag("Projeto de interlocução institucional · Desde 2022")}<h1 class="hero-brand">ELO <span class="hero-brand-name">INSTITUCIONAL</span></h1><p class="hero-kicker">Universidade em rede</p><p class="hero-fullname">${esc(data.fullName)}.</p><div class="hero-triad"><span><i aria-hidden="true"></i>Universidade</span><span><i aria-hidden="true"></i>Comunidade</span><span><i aria-hidden="true"></i>Território</span></div><a class="home-discover" href="#o-projeto">Descubra o que nos conecta <span aria-hidden="true">↓</span></a></div></section>
<section class="home-manifesto" id="o-projeto" aria-labelledby="movement-title"><div class="container home-manifesto-grid"><div class="home-manifesto-copy"><p class="home-label">UNIVERSIDADE · COMUNIDADE · TERRITÓRIO</p><h2 id="movement-title">O conhecimento<br>não termina <em>nos muros</em><br>da universidade.</h2><p class="home-manifesto-lead">A formação se constrói no encontro: entre pesquisa e cotidiano, ideias e experiências, universidade e sociedade civil.</p><p>Desde 2022, o ELO articula diferentes formas de diálogo no Recôncavo e além dele.</p>${link("/sobre/","Conheça o projeto")}</div><figure class="home-manifesto-photo">${picture(heroImage)}<figcaption>O ELO em atividade · registro do projeto</figcaption></figure></div><div class="container home-manifesto-signoff"><span>PROJETO DE EXTENSÃO DA UFRB</span><span>Conhecimento em circulação <span aria-hidden="true">↗</span></span></div></section>
__HOME_FOUNDER__
<section class="section home-fieldnotes" id="historias-em-movimento" aria-labelledby="home-fieldnotes-title"><div class="container"><div class="home-fieldnotes-header"><h2 id="home-fieldnotes-title">O ELO acontece<br><em>no encontro.</em></h2><div><p>Pesquisa, educação e diálogo mostram como a universidade se aproxima das escolas, comunidades e territórios.</p>${link("/acoes/","Explore as ações")}</div></div><div class="home-fieldnotes-grid"><article class="home-featured"><a class="home-featured-image" href="${esc(homeHighlight.url)}" aria-label="Conheça a pesquisa sobre violência escolar no Recôncavo">${picture(homeHighlight)}<span class="home-image-arrow" aria-hidden="true">↗</span></a><div class="home-featured-copy"><p class="context-heading">Pesquisa · 2026</p><h3><a href="${esc(homeHighlight.url)}">O que a escola tem a nos contar?</a></h3><p>Em diálogo com escolas públicas, o ELO documenta uma pesquisa sobre juventudes, convivência e violência escolar no Recôncavo, sem antecipar resultados ainda não publicados.</p>${link(homeHighlight.url,"Conheça a pesquisa")}</div></article><div class="home-fieldnotes-side">${homeStory(homeSchool)}${homeStory(homeRadio)}</div></div></div></section>
${homeAgenda}
<section class="section home-reading" id="ideias-em-circulacao" aria-labelledby="home-reading-title"><div class="container"><div class="home-reading-header"><div><h2 id="home-reading-title">Ideias que continuam<br><em>circulando.</em></h2><p>Textos, vídeos e documentos para ler, assistir e compartilhar, mesmo depois que os encontros terminam.</p></div>${link("/publicacoes/","Explore o acervo")}</div><div class="home-reading-grid"><a href="${pdf}" download class="home-reading-document"><div class="home-reading-document-image"><picture><source srcset="/assets/img/documentos/projeto-2025-2027.avif" type="image/avif"><img src="/assets/img/documentos/projeto-2025-2027.webp" width="495" height="700" loading="lazy" alt="Capa do projeto institucional ELO 2025 a 2027"></picture></div><div><span>DOCUMENTO INSTITUCIONAL · 2025—2027</span><h3>Uma proposta<br>de universidade<br>em rede.</h3><p>Conheça os fundamentos do projeto.</p><strong>Consultar o documento ↗</strong></div></a><div class="home-reading-list">${homeDocs.map(homeDoc).join("")}</div></div></div></section>
<section class="section home-network" id="conexoes" aria-labelledby="home-network-title"><div class="container home-network-grid"><div class="home-network-copy"><div class="home-network-mark" aria-hidden="true"><i></i><i></i><i></i></div><h2 id="home-network-title">Ninguém faz<br>extensão <em>sozinho.</em></h2><p>As conexões nascem de atividades concretas. Conheça duas colaborações documentadas no acervo do ELO.</p>${link("/parceira/","Conheça as conexões")}</div><div class="home-network-list">${homePartners.map((item,index)=>`<a href="${esc(item.actionUrl || "/parceira/")}" class="home-network-item"${item.actionUrl?.startsWith("https:") ? ' target="_blank" rel="noopener noreferrer"' : ""}><span class="home-network-number">0${index+1}</span><span><strong>${esc(item.name)}</strong><small>${esc(item.context)}</small></span><span aria-hidden="true">↗</span></a>`).join("")}</div></div></section>
<section class="home-ending" id="aproxime-se" aria-labelledby="home-ending-title"><div class="container home-ending-layout"><div><p>O ELO continua para além desta página.</p><h2 id="home-ending-title">A próxima conversa<br><em>pode começar aqui.</em></h2></div><div class="home-ending-links">${link("/contato/","Entre em contato")}<a href="https://www.instagram.com/elo.ufrb.oficial/" target="_blank" rel="noopener noreferrer">Acompanhe no Instagram <span aria-hidden="true">↗</span></a></div></div><div class="container home-ending-bottom"><span>Universidade · Comunidade · Território</span><span>ELO INSTITUCIONAL</span></div></section>`;

function intro(label, title, description) {
  return `<section class="page-intro"><div class="container"><nav class="breadcrumb" aria-label="Caminho da página"><a href="/">Início</a><span aria-hidden="true">/</span><span>${label}</span></nav>${tag("ELO INSTITUCIONAL · " + label)}<h1>${title}</h1><p class="lead">${description}</p></div><div class="intro-circle" aria-hidden="true"></div></section>`;
}

const objectives = [
  "Mobilizar redes de interatividade, comunicação e circulação do conhecimento entre Universidade, comunidades e territórios.",
  "Ampliar a reflexão sobre Estado, Direitos Humanos, Cidadania, Desigualdades Sociais, Segurança Pública, Território e Cultura.",
  "Produzir, sistematizar e disseminar conteúdos de interesse social em linguagens acessíveis e diferentes formatos.",
  "Experimentar recursos e ferramentas digitais que possibilitem novas conexões entre Universidade e Sociedade.",
  "Articular comunicação virtual, eventos e atividades presenciais dentro e fora da Universidade.",
  "Difundir conhecimentos produzidos na Universidade e nas comunidades, considerando as demandas sociais e as especificidades dos territórios.",
  "Desenvolver experiências de troca e produção conjunta por meio de metodologias participativas e ativas.",
  "Ampliar o acesso à informação, estimular a reflexão crítica e contribuir para processos de transformação social.",
  "Realizar seminários, campanhas, cursos, formações e rodas de conversa em formatos presenciais, virtuais ou híbridos.",
];

const about = `${intro("O ELO", "O projeto ELO INSTITUCIONAL", "Sociabilidades Virtuais em Rede e Interatividades Coletivas com a Sociedade Civil.")}<div class="container reading-layout"><aside class="page-index"><p class="eyebrow">Nesta página</p><nav aria-label="Seções do projeto">${[
  ["historia", "Nossa história"],
  ["universidade-em-rede", "Universidade em rede"],
  ["objetivos", "Objetivos"],
  ["metodologia", "Metodologia"],
  ["fundamentos", "Fundamentos"],
  ["renovacao", "Projeto 2025 a 2027"],
]
  .map(([id, t]) => `<a href="#${id}">${t}</a>`)
  .join(
    "",
  )}</nav><a class="text-link" href="${pdf}">Documento completo ${arrow}</a></aside><div class="reading-content">
<section id="historia">${tag("01 · Nossa história")}<h2>Uma rede que começa com pessoas</h2><p>O ELO INSTITUCIONAL foi criado em 2022, ao final da fase mais aguda da pandemia de COVID-19, para ampliar e qualificar a extensão universitária por meio de diferentes canais de comunicação.</p><p>O Instagram foi inicialmente escolhido como principal canal, especialmente por sua presença entre as juventudes. Com o desenvolvimento do projeto, a comunicação passou a integrar diferentes plataformas, linguagens e públicos.</p><p>Vinculado ao Curso de Licenciatura em Ciências Sociais do CAHL/UFRB, o ELO busca fortalecer a interlocução da Universidade Federal do Recôncavo da Bahia com instituições de ensino, movimentos sociais, comunidades tradicionais e territórios.</p></section>
<section id="universidade-em-rede">${tag("02 · Nossa proposta")}<h2>Uma universidade <em>em rede</em></h2><p>A rede é formada por pessoas, ideias, conhecimentos, territórios, vínculos e ações. Nessa perspectiva, a comunicação faz parte do próprio trabalho extensionista: aproxima pessoas, articula ideias e mobiliza ações coletivas.</p><p>As redes virtuais levam conhecimentos da Universidade aos territórios. Os territórios também chegam à Universidade, com suas experiências, demandas, saberes e sujeitos. O digital e o presencial são dimensões de um mesmo processo de aproximação.</p><blockquote>“Uma rede não se constrói apenas conectando plataformas, constrói-se aproximando pessoas, criando vínculos e transformando encontros em possibilidades de ação coletiva.”<cite>Projeto ELO INSTITUCIONAL 2025 a 2027 · Considerações</cite></blockquote></section>
<section id="objetivos">${tag("03 · Objetivos")}<h2>Aproximar, compartilhar<br>e <em>construir.</em></h2><p class="lead">Promover maior interatividade e aproximação entre a Universidade, a Comunidade e o Território, por meio de trocas de conhecimentos, experiências e saberes.</p><p>O objetivo geral envolve estruturar canais de comunicação e ações extensionistas que dinamizem a circulação do conhecimento e fortaleçam uma universidade em rede.</p><h3>Objetivos específicos</h3><ol class="objectives">${objectives.map((t) => `<li>${t}</li>`).join("")}</ol></section>
<section id="metodologia">${tag("04 · Metodologia")}<h2>Escuta e participação<br><em>como prática.</em></h2><p>O projeto adota metodologias dialógicas, crítico-comunicativas, ativas e participativas. A sociedade civil participa dos processos de construção, circulação e compartilhamento de conhecimentos.</p><p>Estudantes, professores(as), pesquisadores(as), representantes de instituições, movimentos sociais, comunidades tradicionais e demais agentes da sociedade civil podem contribuir com suas experiências, demandas e opiniões.</p><p>A proposta articula produção digital com campanhas, cursos, seminários, mesas de debate, rodas de conversa, formações, entrevistas e ações territoriais. As atividades podem ser presenciais, virtuais ou híbridas, na Universidade e em espaços externos.</p><p>Os registros dessas experiências podem circular em textos, imagens, vídeos, entrevistas e transmissões, ampliando as possibilidades de diálogo.</p>${link("/acoes/", "Conheça as formas de atuação")}${link("/parceira/", "Parcerias e interlocuções")}</section>
<section id="fundamentos">${tag("05 · Fundamentos")}<h2>Ideias que sustentam<br><em>os encontros.</em></h2><div class="concepts"><div><h3>Cibercultura e virtualidade</h3><p>A partir de Pierre Lévy, o projeto compreende as tecnologias digitais em suas relações com a cultura, as sociabilidades e as possibilidades de produção compartilhada de conhecimentos.</p></div><div><h3>Sociedade em rede</h3><p>Em diálogo com Manuel Castells, considera as conexões entre sujeitos e os fluxos de informação como caminhos para práticas educacionais e extensionistas.</p></div><div><h3>Redes e comunidades</h3><p>As referências a Raquel Recuero, Larissa Adler Lomnitz e Zygmunt Bauman ajudam a pensar redes constituídas por pessoas, interações, laços sociais e experiências comuns.</p></div><div><h3>Inteligência coletiva</h3><p>O conhecimento é uma construção compartilhada. Diferentes sujeitos produzem, comentam, reelaboram e colocam seus saberes em circulação.</p></div></div><p class="caption">Síntese da fundamentação teórica do documento. As referências bibliográficas completas estão no PDF.</p></section>
<section id="renovacao">${tag("06 · Documento institucional")}<h2>O projeto 2025 a 2027</h2><dl class="project-facts"><div><dt>Criação do projeto</dt><dd>2022</dd></div><div><dt>Período de renovação</dt><dd>Dezembro de 2025 a dezembro de 2027</dd></div><div><dt>Carga horária prevista</dt><dd>400 horas</dd></div><div><dt>Vínculo</dt><dd>Licenciatura em Ciências Sociais · CAHL/UFRB</dd></div></dl><a class="text-link" href="${pdf}" download>Baixar o projeto completo <span class="file-type">PDF · 18 páginas</span>${next}</a><p class="source-note">Conteúdo desta página adaptado do Projeto ELO INSTITUCIONAL 2025 a 2027. A carga horária corresponde à proposta de renovação, não a uma certificação individual.</p></section>
</div></div>${archiveGallery(data.actions.find(item=>item.slug==="setembro-amarelo-2026").gallery.filter(item=>["registro-3466.jpg","registro-3415.jpg","registro-3406.jpg"].some(name=>item.image.endsWith(name))),{esc,picture},"elo-em-imagens","Universidade, comunidade e território em encontro","Registros da 9ª Campanha Setembro Amarelo de 2026 ilustram a participação coletiva e a extensão em prática.")}${channels()}`;

function empty(
  title,
  text,
  destination = "/#canais",
  label = "Acompanhe os canais do ELO",
) {
  return `<div class="empty-state"><span class="empty-symbol" aria-hidden="true"><i></i><i></i></span><div><h3>${title}</h3><p>${text}</p>${link(destination, label)}</div></div>`;
}

function genericEntries(items) {
  return items
    .map(
      (item) =>
        `<article class="archive-entry" data-entry data-type="${esc(item.type)}" data-search="${esc([item.title, item.description, item.type].join(" "))}">${tag(esc(item.type))}<h3><a href="${esc(item.url)}">${esc(item.title)}</a></h3><p>${esc(item.description)}</p>${item.date ? `<p class="caption"><time datetime="${esc(item.date)}">${new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(item.date))}</time></p>` : ""}${link(item.url, "Saiba mais")}</article>`,
    )
    .join("");
}

function filters(items, noun) {
  if (!items.length) return "";
  const types = [...new Set(items.map((i) => i.type))];
  return `<form class="archive-filters" role="search" data-filters><div><label for="archive-search">Buscar ${noun}</label><input id="archive-search" type="search" name="q" placeholder="Digite um tema ou palavra-chave" autocomplete="off"></div><div><label for="archive-type">Tipo de material</label><select id="archive-type" name="tipo"><option value="">Todos os tipos</option>${types.map((t) => `<option>${esc(t)}</option>`).join("")}</select></div><button class="filter-button" type="submit">Buscar ${next}</button></form><p class="search-status" role="status" aria-live="polite" data-search-status>${items.length} ${items.length === 1 ? "item disponível" : "itens disponíveis"}</p>`;
}

function archive(
  items,
  noun,
  emptyTitle,
  emptyText,
  renderer = genericEntries,
) {
  return `<div data-archive>${filters(items, noun)}<div class="archive-results">${items.length ? renderer(items) : empty(emptyTitle, emptyText)}</div>${items.length ? '<div class="no-results" data-no-results hidden><h3>Nenhum resultado encontrado.</h3><p>Tente outro termo ou selecione todos os tipos.</p><button class="text-button" type="button" data-reset>Limpar busca</button></div><noscript><p>Todos os materiais estão listados abaixo. Para usar os filtros, ative o JavaScript.</p></noscript>' : ""}</div>`;
}

const actionArchive = data.actions
  .filter(item => !actionSpotlightSlugs.includes(item.slug))
  .sort((a,b) => (b.date || b.publicationDate || b.year).localeCompare(a.date || a.publicationDate || a.year))
  .map(
    (item) =>
      `<article class="archive-action${item.image ? "" : " archive-action-text"}"><div class="archive-action-year">${esc(item.year)}</div>${item.image ? `<a class="archive-action-image" href="${esc(item.url)}">${picture(item)}</a>` : ""}<div class="archive-action-copy">${tag(esc(item.type))}<p class="place">${esc(item.date ? formatDate(item.date) : item.publicationDate ? "Registro de " + formatDate(item.publicationDate) : item.year)}<br>${esc(item.location)}</p><h3><a href="${esc(item.url)}">${esc(item.title)}</a></h3>${item.subtitle ? `<p class="action-subtitle">${esc(item.subtitle)}</p>` : ""}<p>${esc(item.description)}</p>${item.status === "announced" ? '<p class="record-status">Programação anunciada · realização não confirmada</p>' : ""}${link(item.url, "Conheça a atividade")}</div></article>`,
  )
  .join("");
const actionFormats = [
  ["message", "Encontros e diálogo", "Seminários, rodas de conversa e entrevistas."],
  ["graduation", "Formação", "Cursos e formações em diferentes formatos."],
  ["users", "Mobilização", "Campanhas e atividades com comunidades e instituições."],
  ["pin", "Presença nos territórios", "Ações presenciais, virtuais e híbridas."],
]
  .map(([icon, title, description], index) => `<div class="action-format">${sectionIcon(icon, ["red", "orange", "blue", "red"][index])}<h3>${title}</h3><p>${description}</p></div>`)
  .join("");
function actionRelatedRecords(data, esc, picture, formatDate, link) {
  const selections = [
    ["instagram-DccAoDwKNHr", "Abertura da campanha"],
    ["parceria-nte21", "Pesquisa e articulação"],
    ["instagram-DepiEkvqjst", "Educação e território"],
  ];
  const records = selections.map(([id, label]) => {
    const item = data.publicationArchive.find(entry => entry.id === id);
    if (!item || !item.image || !data.actions.some(action => action.url === item.relatedUrl)) throw new Error("Registro de ação incompleto: " + id);
    return `<article class="archive-action"><div class="archive-action-year">${esc(item.year)}</div><figure class="archive-action-image">${picture(item)}</figure><div class="archive-action-copy"><p class="eyebrow">${esc(label)}</p><p class="place">Publicado em ${esc(formatDate(item.date))}</p><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><p class="source-note">${esc(item.imageCredit)}</p><div class="related-links">${link(item.relatedUrl, "Conheça a ação relacionada")}<a class="text-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Publicação original no Instagram <span aria-hidden="true">↗</span></a></div></div></article>`;
  }).join("");
  return `<section class="section archive-section" id="registros-institucionais" aria-labelledby="registros-institucionais-title"><div class="container"><div class="section-heading"><div><p class="eyebrow">Do acervo institucional</p><h2 id="registros-institucionais-title">Conexões que ampliam as ações</h2></div><p>Registros complementares de pesquisa, educação e mobilização. As datas indicam a publicação na fonte original, não necessariamente a realização de uma atividade.</p></div><div class="action-archive">${records}</div><div class="related-links">${link("/publicacoes/", "Explore o arquivo de publicações")}</div></div></section>`;
}

const actions = `${intro("Ações", "Ações do ELO INSTITUCIONAL", "Atividades, campanhas e diálogos que aproximam Universidade, sociedade civil e território.")}${actionSpotlight}<section class="section actions-intro" aria-labelledby="how-elo-works"><div class="container"><div class="major-section-heading">${sectionIcon("activity", "red")}<div>${tag("Extensão universitária")}<h2 id="how-elo-works">Como o ELO atua</h2><p>O projeto organiza diferentes formas de encontro, formação e circulação de conhecimentos.</p></div></div><div class="action-format-grid">${actionFormats}</div></div></section><section class="section archive-section"><div class="container"><div class="major-section-heading">${sectionIcon("file", "orange")}<div>${tag("Memória do projeto")}<h2>Outras ações no acervo</h2><p>Atividades documentadas por fontes oficiais, organizadas por ano.</p></div></div><div class="action-archive">${actionArchive}</div></div></section>${actionRelatedRecords(data, esc, picture, formatDate, link)}${channels()}`;

const editorial = editorialPages({ data, esc, tag, link, externalLink, picture, intro, formatDate, filters });
const idealizadorPage = editorial.idealizador;
const publicationPage = editorial.publicacao;
const partnerPage = editorial.parceira;
home = home.replace("__HOME_FOUNDER__", editorial.homeFounder);

const actionsPage = actions;

function eventEntry(item) {
  const status = item.status === "documented" ? "Encontro documentado em cobertura posterior" : "Programação anunciada · realização não confirmada";
  return `<article class="agenda-entry" id="${esc(item.slug)}" data-event-date="${esc(item.date)}" data-event-end="${esc(item.endDate || item.date)}"><time datetime="${esc(item.date)}">${esc(formatDate(item.date))}</time><div>${item.image ? `<figure class="agenda-photo">${picture(item)}<figcaption>${esc(item.imageCredit || "Material original da atividade")}</figcaption></figure>` : ""}${tag(esc(item.type))}<h3>${esc(item.title)}</h3><p class="record-status">${status}</p><p>${esc(item.description)}</p><dl><div><dt>Quando</dt><dd>${esc(formatDate(item.date))}${item.time ? ", " + esc(item.time) : ""}</dd></div><div><dt>Onde</dt><dd>${esc(item.location)}</dd></div>${item.speaker ? `<div><dt>Convidada</dt><dd>${esc(item.speaker)}</dd></div>` : ""}${item.mediation ? `<div><dt>Mediação</dt><dd>${esc(item.mediation)}</dd></div>` : ""}</dl>${item.verificationNote ? `<p class="source-note">${esc(item.verificationNote)}</p>` : ""}<div class="related-links">${item.relatedUrl ? link(item.relatedUrl, "Documentação da atividade") : ""}${item.url ? externalLink(item.url, "Consultar anúncio original", "Instagram") : `<p class="source-note">Fonte: ${esc(item.sourceLabel)}. Permalink e cobertura posterior pendentes.</p>`}</div></div></article>`;
}
const agendaPast = data.actions.filter(item => item.date && item.slug !== featuredAction.slug && item.slug !== "pesquisa-escolas-reconcavo-2026").sort((a,b) => b.date.localeCompare(a.date)).map(item => `<a class="past-event" href="${esc(item.url)}"><time datetime="${esc(item.date)}">${esc(formatDate(item.date))}</time><span><small>${esc(item.type)}</small><strong>${esc(item.title)}</strong><em>${esc(item.location)}</em></span>${arrow}</a>`).join("");
const agenda = `${intro("Agenda", "Agenda do ELO INSTITUCIONAL", "Programação e memória das atividades. Anúncios e registros de realização são identificados separadamente.")}<section class="section"><div class="container"><div class="major-section-heading">${sectionIcon("calendar", "blue")}<div><h2 data-agenda-heading>Programação a partir de ${esc(formatDate(referenceDate))}</h2><p>Datas confirmadas na divulgação. Consulte os canais oficiais antes de participar.</p></div></div><div class="agenda-empty" data-agenda-empty${upcomingEvents.length ? " hidden" : ""}><p>${agendaEmptyMessage}</p>${link("#historico", "Consultar o histórico")}</div><div class="agenda-list" data-agenda-upcoming>${upcomingEvents.map(eventEntry).join("")}</div><noscript><p>Esta seleção foi gerada em ${esc(formatDate(referenceDate))}; datas anteriores à sua visita pertencem ao histórico.</p></noscript></div></section><section class="section past-events" id="historico"><div class="container"><div class="section-heading"><div><h2>Histórico de atividades e anúncios</h2></div><p>A passagem da data não comprova a realização de uma atividade.</p></div><div class="agenda-list" data-agenda-past>${pastEvents.map(eventEntry).join("")}</div><div class="past-event-list">${agendaPast}</div></div></section>`;

const reenconcavoImage = data.actions.find((item) => item.slug === "reenconcavo-2023");
const setembroAmarelo = actionDossier(featuredAction, {data, esc, link, externalLink, picture, intro, formatDate});
const researchAction = data.actions.find(item => item.slug === "pesquisa-escolas-reconcavo-2026");
const researchPage = actionDossier(researchAction, {data, esc, link, externalLink, picture, intro, formatDate});
const reenconcavo = `${intro("Painel · 2023", "Movimentos Sociais e Universidade", "Projeto ELO INSTITUCIONAL, interação em redes.")}<article class="action-article"><section class="action-facts"><div class="container action-facts-grid"><time datetime="2023-03-09"><strong>09</strong><span>março<br>2023</span></time><dl><div><dt>Horário</dt><dd>14h às 16h</dd></div><div><dt>Local</dt><dd>Sala 16, CAHL/UFRB<br>Cachoeira, BA</dd></div><div><dt>Tipo</dt><dd>Painel</dd></div></dl></div></section><section class="section action-document"><div class="container action-document-grid"><div class="action-document-image">${picture(reenconcavoImage)}<span class="image-source">Arte oficial do Reencôncavo 2023, CAHL/UFRB</span></div><div><h2>Sobre a atividade</h2><p class="lead">O painel foi divulgado na programação do Reencôncavo 2023, evento anual de acolhimento da comunidade acadêmica da UFRB.</p><p>Realizado pelo CAHL nos dias 7, 8 e 9 de março, o evento reuniu atividades dos cursos do Centro. O painel do ELO propôs a interlocução entre representantes de movimentos sociais, docentes e Universidade.</p><p>A programação oficial identifica a atividade como “Projeto @Elo.Ufrb, interação em redes”. Não há registro publicado sobre conclusões do debate.</p></div></div></section><section class="section participant-section"><div class="container"><div class="major-section-heading">${sectionIcon("users", "blue")}<div>${tag("Participações divulgadas em 2023")}<h2>Participantes e mediação</h2></div></div><div class="participant-grid"><div><h3>Daniel Bispo</h3><p>Levante Popular da Juventude<br>Coordenador Estadual, conforme a programação.</p></div><div><h3>Yalaxé Juçara Lopes</h3><p>Movimento Mulheres do Axé do Brasil<br>Coordenação do movimento, conforme a programação.</p></div><div><h3>Dinho Oliveira</h3><p>Movimento dos Trabalhadores Sem Teto, MTST<br>Coordenação do movimento, conforme a programação.</p></div></div><div class="mediation"><h3>Mediação</h3><p>Prof. Antonio Mateus de Carvalho Soares<br>Prof. José Raimundo dos Santos</p><small>Licenciatura em Ciências Sociais, conforme a programação oficial de 2023.</small></div></div></section><section class="section action-source"><div class="container"><p class="eyebrow">Links relacionados</p><h2>Programação oficial do CAHL/UFRB</h2><p>As informações desta página foram transcritas da programação institucional do Reencôncavo 2023.</p><div class="related-links">${externalLink("https://ufrb.edu.br/cahl/eventos/2506-reenconcavo-2023", "Ver programação no site do CAHL/UFRB")}${link("/acoes/", "Voltar para ações")}</div></div></section></article>`;

const mentalHealthImage = data.actions.find((item) => item.slug === "saude-mental-psicoeducacao-2022");
const mentalHealth = `${intro("Webconferência · 2022", "Saúde Mental e Psicoeducação", "Debate sobre preservação da vida e prevenção ao suicídio.")}<article class="action-article"><section class="action-facts"><div class="container action-facts-grid"><time datetime="2022-09-29"><strong>29</strong><span>setembro<br>2022</span></time><dl><div><dt>Horário</dt><dd>19h às 21h</dd></div><div><dt>Formato</dt><dd>Online</dd></div><div><dt>Canal</dt><dd>TV UFRB</dd></div></dl></div></section><section class="section action-document"><div class="container action-document-grid"><div class="action-document-image">${picture(mentalHealthImage)}<span class="image-source">Arte oficial publicada pelo Portal UFRB</span></div><div><h2>Sobre a atividade</h2><p class="lead">A webconferência do ELO INSTITUCIONAL reuniu especialistas e agentes sociais para debater formas de preservação da vida e prevenção ao suicídio.</p><p>A programação abordou relações entre saúde mental, consequências da pandemia, escola, família, relações abusivas e autocuidado. A transmissão ocorreu pela TV UFRB.</p></div></div></section><section class="section participant-section"><div class="container"><div class="major-section-heading">${sectionIcon("users", "blue")}<div>${tag("Participações divulgadas em 2022")}<h2>Participantes e mediação</h2></div></div><div class="participant-grid"><div><h3>Victor Pablo da Silveira</h3><p>Médico psiquiatra</p></div><div><h3>Jacy Vieira</h3><p>Perita criminal e docente</p></div><div><h3>Paulo Sérgio Ribeiro</h3><p>Advogado e psicanalista</p></div><div><h3>Danúbia Azevedo</h3><p>Psicóloga clínica</p></div></div><div class="mediation"><h3>Mediação</h3><p>Prof. Dr. Antonio Mateus Soares</p><small>CAHL/UFRB, conforme a divulgação oficial de 2022.</small></div></div></section><section class="section action-source"><div class="container"><p class="eyebrow">Fonte</p><h2>Evento publicado no Portal UFRB</h2><p>A página institucional foi publicada em 26 de setembro de 2022.</p>${link("https://ufrb.edu.br/portal1/component/chronoforms5/?chronoform=ver-evento&id=1736", "Consultar a fonte oficial")}${link("/acoes/", "Voltar para ações")}</div></section></article>`;

const contents = `${intro("Conteúdos", "Acervo digital do ELO", "Documentos, registros e produções audiovisuais estão organizados em Publicações.")}<section class="section"><div class="container editorial-split"><div><h2>Explore o arquivo</h2><p>Escolha notícias e registros, documentos, vídeos ou conteúdos educativos.</p>${link("/publicacoes/", "Abrir Publicações")}</div><div>${externalLink("https://www.youtube.com/@ELOUFRB", "Canal do ELO no YouTube", "YouTube")}${link("/acoes/", "Memória das ações")}</div></div></section>`;

const contactActions = {
  Instagram: "Abrir Instagram",
  YouTube: "Abrir canal no YouTube",
  WhatsApp: "Abrir conversa",
  "E-mail": "Enviar e-mail",
  "X (Twitter)": "Abrir perfil no X",
  TikTok: "Abrir TikTok",
  Threads: "Abrir Threads",
};
const contact = `${intro("Contato", "Fale com o ELO", "Canais oficiais para acompanhar as atividades e entrar em contato com o projeto.")}<section class="section contact-section" aria-labelledby="contact-channels-title"><div class="container contact-layout"><div class="contact-heading">${tag("Contato e redes")}<h2 id="contact-channels-title">Canais oficiais</h2><p>Escolha o canal mais adequado para acompanhar publicações, assistir a registros ou enviar uma mensagem.</p></div><div class="contact-list">${data.channels.map((channel) => `<a class="contact-channel" href="${esc(channel.url)}"${/^https?:/i.test(channel.url) ? ' target="_blank" rel="noopener noreferrer"' : ""}><span class="contact-channel-icon">${channelIcons[channel.name] || ""}</span><span class="contact-channel-copy"><strong>${esc(channel.name)}</strong><small>${esc(channel.label)}</small></span><span class="contact-channel-action">${esc(contactActions[channel.name] || "Abrir canal")} <i aria-hidden="true">${/^https?:/i.test(channel.url) ? "↗" : "→"}</i></span></a>`).join("")}</div></div></section>`;

const pages = [
  ...data.actions.filter(item => item.detailTemplate === "record").map(item => [item.url, item.title + " | ELO INSTITUCIONAL", item.description, documentedAction(item,{data, esc, link, externalLink, picture, intro, formatDate})]),
  [researchAction.url, "Violência escolar e juventudes no Recôncavo | ELO INSTITUCIONAL", researchAction.description, researchPage],
  ["/", "ELO INSTITUCIONAL | Universidade em rede", data.description, home],
  [
    "/sobre/",
    "O ELO | História, proposta e objetivos",
    "Conheça a história, os objetivos e a metodologia do ELO INSTITUCIONAL, projeto de extensão criado em 2022. Consulte a proposta de renovação 2025 a 2027.",
    about,
  ],
  [
    "/idealizador/",
    "Antônio Mateus de Carvalho Soares | Idealizador do ELO INSTITUCIONAL",
    "Conheça Antônio Mateus de Carvalho Soares, idealizador do ELO INSTITUCIONAL, sua trajetória acadêmica e os eixos Violência, Educação e Direitos Humanos.",
    idealizadorPage,
  ],
  [
    "/acoes/",
    "Ações e extensão universitária | ELO INSTITUCIONAL",
    "Conheça as formas de atuação previstas no ELO INSTITUCIONAL: encontros, formações, campanhas, comunicação em rede e ações territoriais.",
    actionsPage,
  ],
  [
    "/publicacoes/",
    "Publicações e materiais | ELO INSTITUCIONAL",
    "Consulte documentos, materiais e canais de conteúdo do ELO INSTITUCIONAL.",
    publicationPage,
  ],
  [
    "/agenda/",
    "Agenda de encontros e atividades | ELO INSTITUCIONAL",
    "Espaço para a programação de seminários, cursos, rodas de conversa e atividades presenciais, virtuais e híbridas do ELO INSTITUCIONAL.",
    agenda,
  ],
  [
    "/parceira/",
    "Parcerias e redes | ELO INSTITUCIONAL",
    "Conheça parcerias confirmadas, vínculos institucionais e interlocuções construídas nas atividades do ELO INSTITUCIONAL.",
    partnerPage,
  ],
  [
    "/contato/",
    "Contato e canais oficiais | ELO INSTITUCIONAL",
    "Entre em contato com o ELO INSTITUCIONAL e acesse seus canais oficiais.",
    contact,
  ],
  [
    "/acoes/setembro-amarelo-2026/",
    "9ª Campanha Setembro Amarelo | ELO INSTITUCIONAL",
    featuredAction.description,
    setembroAmarelo,
  ],
  [
    "/acoes/reenconcavo-2023/",
    "Movimentos Sociais e Universidade | ELO INSTITUCIONAL",
    "Registro do painel Movimentos Sociais e Universidade: interação em redes, divulgado na programação do Reencôncavo 2023.",
    reenconcavo,
  ],
  [
    "/acoes/saude-mental-psicoeducacao-2022/",
    "Saúde Mental e Psicoeducação | ELO INSTITUCIONAL",
    "Registro da webconferência Saúde Mental e Psicoeducação, promovida pelo ELO INSTITUCIONAL em 29 de setembro de 2022.",
    mentalHealth,
  ],
  [
    "/conteudos/",
    "Conteúdos e acervo digital | ELO INSTITUCIONAL",
    "Espaço de conteúdos do ELO INSTITUCIONAL: textos, vídeos, entrevistas, transmissões e registros. Acesse os canais oficiais.",
    contents,
  ],
];
await mkdir(join(root,"assets"), {recursive:true});
const index = [];
for (const [path, title, description, body] of pages) {
  const dir = join(root, path);
  await mkdir(dir, { recursive: true });
  const indexed = indexPage(path, title, description, body, index);
  await writeFile(join(dir, "index.html"), page(path, title, description, indexed));
}
enrichIndex(index,data);
for (const group of data.idealizador.portfolioCatalog.groups) {
  for (const [number,title] of group.records) {
    index.push({title,category:"Portfólio",description:group.name+" · página "+number,href:"/idealizador/#folio-"+number});
  }
}
await writeFile(join(root,"assets/search-index.json"), JSON.stringify(index)+"\n");
await mkdir(join(root,"busca"), {recursive:true});
await writeFile(join(root,"busca/index.html"),page("/busca/","Pesquisa no portal | ELO INSTITUCIONAL","Resultados da pesquisa em todo o portal ELO.",
  '<section class="section"><div class="container search-page"><p class="eyebrow">Pesquisa geral</p><h1>Pesquisa no portal</h1><p class="search-intro">Encontre ações, publicações e histórias do ELO.</p><form class="search-page-form" role="search" action="/busca/"><label for="search-page-query">O que você procura?</label><div class="search-page-field"><input id="search-page-query" name="q" type="search" placeholder="Digite um assunto ou palavra-chave" required><button type="submit">Pesquisar</button></div></form><p role="status" data-search-message></p><div data-search-list></div></div></section>'));
await writeFile(
  join(root, "404.html"),
  page(
    "/404.html",
    "Página não encontrada | ELO INSTITUCIONAL",
    "Encontre os caminhos do portal ELO INSTITUCIONAL.",
    `${intro("Página não encontrada", "Vamos retomar<br><em>a conexão?</em>", "O endereço que você acessou não corresponde a uma página do portal.")}<section class="section"><div class="container">${link("/", "Voltar ao início")}${link("/publicacoes/", "Consultar publicações")}</div></section>`,
  ),
);
if (data.origin) {
  await writeFile(
    join(root, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([p]) => `<url><loc>${esc(data.origin.replace(/\/$/, "") + p)}</loc></url>`).join("")}</urlset>`,
  );
}
await writeFile(
  join(root, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /scripts/\nDisallow: /content/\nDisallow: /docs/\n${data.origin ? `Sitemap: ${data.origin.replace(/\/$/, "")}/sitemap.xml\n` : ""}`,
);
console.log(
  `Geradas ${pages.length} páginas, página 404 e robots.txt. ${data.origin ? "SEO absoluto configurado." : "Canonical aguardando domínio oficial em content/site.json."}`,
);
