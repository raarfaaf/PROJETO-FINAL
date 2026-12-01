# Entregas — Por onde foi?

- [x] **Pesquisa e resultados de filmes** — O sistema permite pesquisar filmes pelo título, realizador ou país e apresenta título, ano, país, realizador, género e imagem quando disponíveis.
- [x] **Detalhe e histórico de festivais** — O sistema apresenta, para cada filme, a lista de festivais, o ano, a edição e o tipo de participação, incluindo seleção oficial, exibição e competição.
- [x] **Prémios e informações dos festivais** — O sistema apresenta reconhecimentos, nome, local e período do festival, além de links para as fontes registadas.
- [x] **Filtros e ordenação** — O histórico pode ser filtrado por ano, país e tipo de participação e ordenado do mais recente para o mais antigo ou ao contrário.
- [x] **Favoritos** — O utilizador pode adicionar, remover e consultar filmes favoritos; a preferência fica guardada no navegador.
- [x] **Avaliação própria** — O utilizador pode atribuir de 1 a 5 estrelas a cada filme; a avaliação fica guardada no navegador.
- [x] **Partilha** — A página de detalhe tem URL partilhável e botão para partilhar ou copiar o link.
- [x] **Integração de produção** — Ligar o catálogo ao TMDB e a consulta de reconhecimentos da Wikidata SPARQL através de `server.cjs` e endpoints internos `/api`, sem expor a chave no frontend. A variável `TMDB_API_KEY` é lida por secret no Preview e por `.env` local.
