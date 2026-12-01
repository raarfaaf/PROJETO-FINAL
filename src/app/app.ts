import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FestivalEntry, Movie } from './consulta-filme/filme';
import { FilmeService } from './filme-service';

@Component({ selector: 'app-root', imports: [CommonModule, FormsModule], templateUrl: './app.html', styleUrl: './app.scss' })
export class App {
  private readonly filmeService = inject(FilmeService);
  readonly movies = signal<Movie[]>([]);
  readonly searchTerm = signal('');
  readonly searched = signal(false);
  readonly loading = signal(true);
  readonly apiError = signal('');
  readonly activeView = signal<'discover' | 'favorites'>('discover');
  readonly selectedMovieId = signal<string | null>(null);
  readonly favoriteIds = signal<string[]>(this.loadFavorites());
  readonly ratings = signal<Record<string, number>>(this.loadRatings());
  readonly filterYear = signal('Todos');
  readonly filterCountry = signal('Todos');
  readonly filterType = signal('Todos');
  readonly sortOrder = signal<'recent' | 'oldest'>('recent');
  readonly shareFeedback = signal('');
  readonly selectedMovie = computed(() => this.movies().find((movie) => movie.id === this.selectedMovieId()));
  readonly favoriteMovies = computed(() => this.movies().filter((movie) => this.favoriteIds().includes(movie.id)));
  readonly visibleMovies = computed(() => this.activeView() === 'favorites' ? this.favoriteMovies() : this.movies());
  readonly years = computed(() => this.selectedMovie()?.festivalHistory.map((item) => item.year).filter((year, index, all) => all.indexOf(year) === index).sort((a, b) => b - a) ?? []);
  readonly countries = computed(() => this.selectedMovie()?.festivalHistory.map((item) => item.country).filter((country, index, all) => all.indexOf(country) === index).sort() ?? []);
  readonly filteredHistory = computed(() => {
    const movie = this.selectedMovie();
    if (!movie) return [];
    return [...movie.festivalHistory].filter((item) => this.filterYear() === 'Todos' || item.year.toString() === this.filterYear()).filter((item) => this.filterCountry() === 'Todos' || item.country === this.filterCountry()).filter((item) => this.filterType() === 'Todos' || item.participation === this.filterType()).sort((a, b) => this.sortOrder() === 'recent' ? b.year - a.year : a.year - b.year);
  });

  constructor() { this.search(''); this.restoreSharedMovie(); }

  search(term = this.searchTerm()): void {
    const normalizedTerm = term.trim();
    this.searchTerm.set(normalizedTerm); this.activeView.set('discover'); this.selectedMovieId.set(null); this.searched.set(normalizedTerm.length > 0); this.resetFilters(); this.loading.set(true); this.apiError.set('');
    this.filmeService.obterFilmes(normalizedTerm).subscribe({ next: (movies) => { this.movies.set(movies); this.loading.set(false); }, error: (error) => { this.loading.set(false); this.apiError.set(error.error?.error || 'Não foi possível consultar o TMDB.'); this.movies.set([]); } });
    if (this.hasBrowser()) window.history.replaceState({}, '', normalizedTerm ? `/?q=${encodeURIComponent(normalizedTerm)}` : '/');
  }

  openMovie(movie: Movie): void {
    this.loading.set(true); this.apiError.set(''); this.resetFilters();
    this.filmeService.obterFilme(movie.id).subscribe({ next: (detail) => { this.movies.update((movies) => movies.some((item) => item.id === detail.id) ? movies.map((item) => item.id === detail.id ? detail : item) : [...movies, detail]); this.selectedMovieId.set(detail.id); this.loading.set(false); if (this.hasBrowser()) { window.history.pushState({}, '', `/?filme=${encodeURIComponent(detail.id)}`); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, error: (error) => { this.loading.set(false); this.apiError.set(error.error?.error || 'Não foi possível carregar os detalhes deste filme.'); } });
  }

  closeMovie(): void { this.selectedMovieId.set(null); this.shareFeedback.set(''); if (this.hasBrowser()) window.history.replaceState({}, '', '/'); }
  showFavorites(): void { this.activeView.set('favorites'); this.selectedMovieId.set(null); this.searched.set(false); this.searchTerm.set(''); if (this.hasBrowser()) window.history.replaceState({}, '', '/?favoritos=1'); }
  showDiscover(): void { this.activeView.set('discover'); this.selectedMovieId.set(null); this.searched.set(false); this.searchTerm.set(''); this.search(''); }
  toggleFavorite(movie: Movie, event?: Event): void { event?.stopPropagation(); const favorites = new Set(this.favoriteIds()); favorites.has(movie.id) ? favorites.delete(movie.id) : favorites.add(movie.id); const next = [...favorites]; this.favoriteIds.set(next); this.persist('por-onde-foi-favorites', JSON.stringify(next)); }
  isFavorite(movie: Movie): boolean { return this.favoriteIds().includes(movie.id); }
  setRating(movie: Movie, rating: number, event?: Event): void { event?.stopPropagation(); const next = { ...this.ratings(), [movie.id]: rating }; this.ratings.set(next); this.persist('por-onde-foi-ratings', JSON.stringify(next)); }
  ratingFor(movie: Movie): number { return this.ratings()[movie.id] ?? 0; }

  async shareMovie(): Promise<void> {
    const movie = this.selectedMovie(); if (!movie || !this.hasBrowser()) return;
    const url = window.location.href;
    try { if (navigator.share) await navigator.share({ title: `${movie.title} — Por onde foi?`, text: `Veja a trajetória de ${movie.title} nos festivais.`, url }); else await navigator.clipboard.writeText(url); this.shareFeedback.set('Link copiado'); window.setTimeout(() => this.shareFeedback.set(''), 2400); } catch { this.shareFeedback.set('Copie o link da barra do navegador'); }
  }

  clearFilters(): void { this.resetFilters(); }
  trackFestival(_: number, item: FestivalEntry): string { return item.id; }
  private resetFilters(): void { this.filterYear.set('Todos'); this.filterCountry.set('Todos'); this.filterType.set('Todos'); this.sortOrder.set('recent'); }
  private restoreSharedMovie(): void { if (!this.hasBrowser()) return; const params = new URLSearchParams(window.location.search); const movieId = params.get('filme'); if (movieId) this.openMovie({ id: movieId } as Movie); if (params.get('favoritos') === '1') this.activeView.set('favorites'); }
  private loadFavorites(): string[] { if (!this.hasBrowser()) return []; try { return JSON.parse(localStorage.getItem('por-onde-foi-favorites') ?? '[]') as string[]; } catch { return []; } }
  private loadRatings(): Record<string, number> { if (!this.hasBrowser()) return {}; try { return JSON.parse(localStorage.getItem('por-onde-foi-ratings') ?? '{}') as Record<string, number>; } catch { return {}; } }
  private persist(key: string, value: string): void { if (this.hasBrowser()) localStorage.setItem(key, value); }
  private hasBrowser(): boolean { return typeof window !== 'undefined' && typeof localStorage !== 'undefined'; }
}
