const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

function loadDotEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';
const WIKIDATA_ENDPOINT = 'https://query.wikidata.org/sparql';
const DIST_DIR = path.join(__dirname, 'dist', 'filmes', 'browser');
const FALLBACK_DIST_DIR = path.join(__dirname, 'dist', 'filmes');

const countryNames = {
  BR: 'Brasil', PT: 'Portugal', KR: 'Coreia do Sul', JP: 'Japão', US: 'Estados Unidos', FR: 'França', DE: 'Alemanha', GB: 'Reino Unido', IR: 'Irão', IT: 'Itália', ES: 'Espanha', NL: 'Países Baixos',
};

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}

async function getJson(url, headers = {}) {
  const response = await fetch(url, { headers: { Accept: 'application/json', ...headers } });
  if (!response.ok) throw new Error(`Pedido externo falhou (${response.status})`);
  return response.json();
}

function movieFromTmdb(movie, details = false) {
  const countries = details
    ? (movie.production_countries || []).map((item) => countryNames[item.iso_3166_1] || item.name).filter(Boolean)
    : (movie.origin_country || []).map((code) => countryNames[code] || code);
  const year = Number(String(movie.release_date || '').slice(0, 4)) || 0;
  return {
    id: String(movie.id),
    title: movie.title || movie.original_title || 'Sem título',
    originalTitle: movie.original_title || movie.title || 'Sem título',
    year,
    country: countries.join(', ') || 'Internacional',
    runtime: movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}min` : 'Duração não informada',
    genres: (movie.genres || []).map((genre) => genre.name).filter(Boolean),
    synopsis: movie.overview || 'Sinopse ainda não disponível no TMDB.',
    poster: movie.poster_path ? `${TMDB_IMAGE_BASE}/w500${movie.poster_path}` : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=85',
    backdrop: movie.backdrop_path ? `${TMDB_IMAGE_BASE}/w1280${movie.backdrop_path}` : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=85',
    accent: '#edb4a1',
    director: details ? (movie.credits?.crew || []).find((person) => person.job === 'Director')?.name || 'Realizador não informado' : 'Abrir para consultar',
    festivalHistory: [],
    tmdbUrl: `https://www.themoviedb.org/movie/${movie.id}`,
  };
}

function sparqlQuery(tmdbId) {
  return `
    SELECT ?film ?award ?awardLabel ?date ?event ?eventLabel WHERE {
      ?film wdt:P4947 "${String(tmdbId).replace(/"/g, '')}".
      OPTIONAL {
        ?film p:P166 ?awardStatement.
        ?awardStatement ps:P166 ?award.
        OPTIONAL { ?awardStatement pq:P585 ?date. }
        OPTIONAL { ?awardStatement pq:P805 ?event. }
      }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "pt,en". }
    }
    LIMIT 50
  `;
}

async function getFestivalHistory(tmdbId, movie) {
  const queryUrl = `${WIKIDATA_ENDPOINT}?format=json&query=${encodeURIComponent(sparqlQuery(tmdbId))}`;
  const source = `https://query.wikidata.org/#${encodeURIComponent(sparqlQuery(tmdbId))}`;
  try {
    const data = await getJson(queryUrl, { 'User-Agent': 'PorOndeFoi/1.0 (cinema research app)' });
    const rows = data.results?.bindings || [];
    const unique = new Map();
    rows.forEach((row, index) => {
      const award = row.awardLabel?.value;
      const event = row.eventLabel?.value;
      if (!award && !event) return;
      const year = Number(row.date?.value?.slice(0, 4)) || movie.year;
      const label = event || 'Reconhecimento registado na Wikidata';
      const key = `${label}-${award || 'sem-award'}-${year}`;
      if (unique.has(key)) return;
      unique.set(key, {
        id: `wikidata-${tmdbId}-${index}`,
        festival: label,
        city: 'Dados abertos',
        country: 'Internacional',
        year,
        edition: 'Registo Wikidata',
        participation: 'Competição',
        award: award || undefined,
        detail: `Registo de participação ou reconhecimento associado a ${movie.title}, obtido através da consulta SPARQL da Wikidata.`,
        period: year ? String(year) : 'Data não informada',
        source,
        sourceLabel: 'Wikidata SPARQL',
      });
    });
    return [...unique.values()];
  } catch (error) {
    console.error('[wikidata]', error.message);
    return [];
  }
}

async function tmdb(pathname, params = {}) {
  if (!TMDB_API_KEY) throw new Error('TMDB_API_KEY não configurada no backend.');
  const url = new URL(`${TMDB_BASE}${pathname}`);
  url.searchParams.set('api_key', TMDB_API_KEY);
  url.searchParams.set('language', 'pt-PT');
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return getJson(url);
}

async function searchMovies(query) {
  const data = query
    ? await tmdb('/search/movie', { query, include_adult: 'false', page: '1' })
    : await tmdb('/trending/movie/week');
  return (data.results || []).slice(0, 12).map((movie) => movieFromTmdb(movie));
}

async function getMovie(id) {
  const details = await tmdb(`/movie/${encodeURIComponent(id)}`, { append_to_response: 'credits' });
  const movie = movieFromTmdb(details, true);
  movie.festivalHistory = await getFestivalHistory(id, movie);
  return movie;
}

async function handleApi(req, res, requestUrl) {
  try {
    if (requestUrl.pathname === '/api/movies/search') {
      return json(res, 200, await searchMovies(requestUrl.searchParams.get('q') || ''));
    }
    const movieMatch = requestUrl.pathname.match(/^\/api\/movies\/([^/]+)$/);
    if (movieMatch) return json(res, 200, await getMovie(movieMatch[1]));
    return json(res, 404, { error: 'Endpoint não encontrado.' });
  } catch (error) {
    console.error('[api]', error.message);
    return json(res, 502, { error: error.message || 'Não foi possível consultar as APIs externas.' });
  }
}

function staticRoot() {
  return fs.existsSync(DIST_DIR) ? DIST_DIR : FALLBACK_DIST_DIR;
}

function serveStatic(req, res, requestUrl) {
  const root = staticRoot();
  let pathname = decodeURIComponent(requestUrl.pathname);
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.resolve(root, `.${pathname}`);
  if (!filePath.startsWith(path.resolve(root)) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const fallback = path.join(root, 'index.html');
    if (!fs.existsSync(fallback)) return json(res, 404, { error: 'Frontend ainda não foi compilado.' });
    return res.end(fs.readFileSync(fallback));
  }
  const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
  res.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

function startServer(port = PORT) {
  const server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (requestUrl.pathname.startsWith('/api/')) return handleApi(req, res, requestUrl);
    return serveStatic(req, res, requestUrl);
  });
  server.listen(port, '0.0.0.0', () => console.log(`Por onde foi? server listening on ${port}`));
  return server;
}

if (require.main === module) startServer(PORT);
module.exports = { startServer };
