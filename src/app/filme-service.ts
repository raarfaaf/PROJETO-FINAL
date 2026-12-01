import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Filme, ListaFilme, Movie } from './consulta-filme/filme';

@Injectable({ providedIn: 'root' })
export class FilmeService {
  private readonly http = inject(HttpClient);

  obterFilmes(titulo = ''): Observable<Movie[]> {
    return this.http.get<Movie[]>('/api/movies/search', { params: { q: titulo } });
  }

  obterFilme(id: string): Observable<Movie> {
    return this.http.get<Movie>(`/api/movies/${encodeURIComponent(id)}`);
  }

  // Assinaturas próximas do projeto-base para facilitar a migração dos componentes antigos.
  obterFilmesLegado(titulo = ''): Observable<ListaFilme> {
    return this.obterFilmes(titulo) as unknown as Observable<ListaFilme>;
  }

  obterFilmeLegado(id: string): Observable<Filme | undefined> {
    return this.obterFilme(id) as unknown as Observable<Filme | undefined>;
  }
}
