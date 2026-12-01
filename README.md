# Por onde foi?

Aplicação Angular para pesquisar filmes no **TMDB** e consultar reconhecimentos associados através da **Wikidata SPARQL**. O projeto usa a estrutura Angular do projeto de referência apenas como base de organização; a integração com as APIs é feita pelo backend deste projeto.

## Como iniciar no Windows

É necessário ter Node.js 20 ou superior instalado. Na pasta que contém o `package.json`, instale as dependências:

```powershell
npm install
```

Crie um ficheiro `.env` na raiz do projeto a partir do exemplo:

```powershell
Copy-Item .env.example .env
notepad .env
```

Dentro do `.env`, informe a sua chave do TMDB:

```env
TMDB_API_KEY=coloque_a_sua_chave_aqui
```

Não publique esse ficheiro nem o envie para o GitHub. O `.gitignore` já está preparado para ignorar `.env`.

Depois, inicie o frontend e o backend juntos:

```powershell
npm start
```

Abra `http://localhost:3000`. O runner inicia o Angular na porta 3000 e o proxy de APIs na porta 3001. As chamadas do navegador usam apenas `/api`, por isso a chave TMDB não fica exposta no código do frontend.

## APIs utilizadas

A pesquisa e os detalhes dos filmes passam pelo endpoint interno `GET /api/movies/search?q=...`, que consulta o endpoint de pesquisa do TMDB. O detalhe `GET /api/movies/:id` consulta o TMDB com créditos, posters, sinopse, país, ano e duração.

O mesmo endpoint de detalhe executa uma consulta SPARQL no Wikidata usando o identificador TMDB (`P4947`) e os reconhecimentos associados ao filme (`P166`). Cada registo recebido mantém um link para a consulta utilizada, para que a fonte possa ser conferida.

O acesso ao TMDB é feito no ficheiro `server.cjs`. A variável `TMDB_API_KEY` só é lida pelo backend. Em Preview gerido, ela fica guardada como secret do projeto; localmente, fica no ficheiro `.env` ignorado pelo Git.

## Comandos úteis

```powershell
# desenvolvimento com Angular + proxy API
npm start

# build de produção
npm run build

# servidor de produção local depois do build
npm run start:prod

# testes unitários
npm test
```

O build de produção é gerado em `dist/filmes`.
