# ELO INSTITUCIONAL

**Site publicado:** https://eloinstitucional.com.br/

**Portfólio:** https://www.murilogabriel.com.br/#elo-institucional

Projeto de extensão com foco nas conexões entre universidade, comunidade e território. O portal reúne apresentação institucional, ações, agenda, publicações, idealizador, parcerias e contato.

Portal institucional do ELO INSTITUCIONAL, em HTML, CSS e JavaScript. Sem frameworks, bibliotecas de runtime ou serviços de backend. A tag do Google (GTM-PXN6G2B9) está instalada para teste da integração de métricas; a política de privacidade e o consentimento ainda devem ser revisados antes do uso regular. Os arquivos originais em `esboço/` estão preservados.

## Abrir localmente

Com Node.js 18 ou superior, não é necessário instalar dependências:

```sh
npm start
```

Abra http://localhost:4173. Para outra porta: `PORT=8080 npm start`.

O site também funciona em qualquer servidor de arquivos estáticos, como `python3 -m http.server 4173`. Use HTTP em vez de abrir por `file://`, pois a navegação usa caminhos a partir da raiz.

## Organização e manutenção

```text
index.html                 Home pronta para servir
sobre/index.html           Página institucional
idealizador/index.html     Trajetória do idealizador
acoes/index.html           Formas de atuação e arquivo
acoes/setembro-amarelo-2026/  Página da 9ª Campanha Setembro Amarelo
acoes/reenconcavo-2023/    Página de uma ação documentada
acoes/saude-mental-psicoeducacao-2022/  Webconferência documentada
publicacoes/index.html     Publicações, documentos e registros
agenda/index.html          Agenda e histórico
parceira/index.html        Parcerias, redes e interlocuções
contato/index.html         Contato e canais oficiais
conteudos/index.html       Rota complementar preservada
404.html                   Página de endereço não encontrado
assets/css/style.css       Identidade e responsividade
assets/js/main.js          Menu, busca e transição entre páginas
assets/fonts/              Fontes locais e licenças OFL
assets/img/                Marca e fotografias locais otimizadas
content/site.json          Configuração, canais e publicação institucional
content/actions.json       Ações confirmadas
content/events.json        Programação datada e status editorial
content/idealizador.json   Trajetória e seleção acadêmica do idealizador
content/publications.json  Arquivo editorial de publicações
content/partners.json      Parcerias, vínculos e interlocuções
content/media.json         Vídeos e entrevistas selecionados
content/people.json        Pessoas (vazio até existir lista oficial)
content/sources.json       Proveniência e pendências editoriais
scripts/build.mjs          Templates e geração das páginas
scripts/serve.mjs          Servidor local de pré-visualização
scripts/check.mjs          Verificação de integridade
docs/                      Decisões editoriais e verificação
esboço/                    Materiais originais, sem alterações
```

Os HTMLs estão incluídos e funcionam sem build no servidor. Para modificar textos fixos ou componentes compartilhados, edite `scripts/build.mjs`; para atualizar conteúdo, edite os arquivos em `content/`. Depois execute:

```sh
npm run build
npm run check
```

Não edite apenas os HTMLs gerados: eles serão substituídos pelo próximo build. O gerador usa somente módulos nativos do Node e mantém todo conteúdo e navegação disponíveis sem JavaScript no navegador.

A transição em faixas entre páginas está ativa e respeita `prefers-reduced-motion`. A configuração permanece em `assets/js/main.js`.

## Cadastrar conteúdo real

Publicações, ações e eventos são listas independentes. Não adicionar itens fictícios. Cada ação ou evento publicado deve ter `sourceId` correspondente em `content/sources.json`. URLs podem apontar para documento, canal oficial ou página de detalhe real.

Publicações também aceitam `period` e `format`. Ações, eventos e conteúdos aceitam `date` no formato ISO (`AAAA-MM-DD`) quando confirmada. A data é exibida em português, sem deslocamento de fuso. Os filtros são construídos a partir dos tipos cadastrados; as listas vazias recebem mensagens próprias. A busca ignora acentos, aceita múltiplas palavras e mantém os critérios na URL.

Novos layouts de detalhes podem reutilizar `page()` no gerador. Esta versão não tem painel administrativo, autenticação nem CMS; a manutenção ocorre nos arquivos, como previsto para a solução estática.

## Fotografias e pendências editoriais

As fotografias atuais foram publicadas pelo perfil oficial `@elo.ufrb.oficial`, recebidas pela visualização pública, salvas localmente e convertidas para WebP e AVIF. As artes do Reencôncavo 2023 e da webconferência Saúde Mental e Psicoeducação vieram de páginas oficiais da UFRB. O HTML não depende de URLs temporárias. Os arquivos obtidos publicamente também foram preservados ao lado das versões otimizadas.

Na curadoria anterior, o Instagram restringiu legendas e permalinks. Na revisão de outubro, metadados públicos de posts específicos permitiram conferir várias legendas e datas; o feed e os vídeos integrais continuam parcialmente disponíveis. Solicite ao responsável pelo ELO:

- arquivos fotográficos originais em alta resolução;
- permalinks e legendas completas das publicações recentes;
- autorização e lista oficial de equipe e funções;
- confirmação de datas, participantes e locais das ações de 2026 ainda não documentadas fora da rede social.

Essas pendências estão registradas em `content/sources.json`. Nenhuma pessoa vista em fotografia foi cadastrada como integrante do projeto.

## Publicação e SEO

O endereço publicado informado pelo responsável está configurado em `origin`. Se houver mudança de domínio, preencha esse campo com a nova origem HTTPS real, sem caminho, e gere novamente canonical, `og:url`, `og:image` absoluto e sitemap. Title, descrição, demais metadados Open Graph, favicon e JSON-LD institucional já estão presentes.

Sirva o portal na raiz do domínio. No host estático, configure `404.html` como página de erro com status 404. Publique os HTMLs, `assets/`, o PDF em `esboço/`, `robots.txt` e o sitemap quando gerado. Não é necessário publicar `scripts/`, `content/`, `docs/` ou `package.json`. O servidor local é somente para desenvolvimento, vinculado a `127.0.0.1`.

## Conteúdo e validação

Veja [decisões editoriais](docs/decisoes-editoriais.md) para a proveniência do conteúdo, os limites do documento e os canais transcritos da capa. Veja [verificação](docs/verificacao.md) para os testes da versão.

Foram preparados foco visível, link de salto, navegação por teclado, menu com Escape, HTML semântico, alternativas para imagens, fontes locais e respeito a `prefers-reduced-motion`. A navegação e os textos permanecem disponíveis sem JavaScript.

## Revisão editorial de outubro de 2026

A pesquisa, as decisões e as pendências estão em [auditoria de conteúdo](docs/auditoria-conteudo-elo-2026.md). A ação sobre violência escolar tem documentação em `/acoes/pesquisa-escolas-reconcavo-2026/`. As fontes novas distinguem legenda pública conferida, cobertura de imprensa, documento institucional e informação pendente. A data de um post não é automaticamente a data da atividade.

A agenda usa datas civis no fuso `America/Bahia`. O build separa próximos e históricos; o navegador reclassifica os cards quando a data passa, inclusive em abas abertas e páginas restauradas. Sem JavaScript, a programação tem rótulo datado e data de conferência. Não cadastrar como evento futuro uma atividade sem data confirmada. `status: "cancelled"` e `"postponed"` retiram o item da programação futura; `endDate` opcional permite atividades de vários dias. A classificação considera o dia inteiro, sem inferir horário de término.

Para reproduzir uma data no build e na checagem:

```sh
ELO_BUILD_DATE=2026-10-18 npm run build
ELO_BUILD_DATE=2026-10-18 npm run check
```

Execute depois `npm run build` sem a variável para restaurar a classificação pela data real. Publique também `assets/js/agenda.mjs` e `assets/js/calendar.mjs`, servidos como JavaScript. `editorialReferenceDate` em `site.json` registra a data da pesquisa; não congela o relógio da agenda. O `origin` agora corresponde ao endereço publicado informado pelo responsável, com canonical e sitemap gerados; atualize-o se o domínio mudar.

Publicações usa `category` para as quatro áreas do arquivo e `type` para o filtro. `featured` identifica a seleção editorial; a home seleciona a ação por `featuredAction`, sem usar a ordem da lista. Seções documentais das ações ficam no próprio registro de `actions.json` e referenciam fontes por ID.
