import { Component, inject, signal } from '@angular/core';
import { Movie } from '../consulta-filme/filme';
import { FilmeService } from '../filme-service';

@Component({ selector: 'app-lista-filmes', imports: [], templateUrl: './lista-filmes.html', styleUrl: './lista-filmes.scss' })
export class ListaFilmes {
  protected readonly filmeService = inject(FilmeService);
  readonly filmes = signal<Movie[]>([]);

  constructor() {}
  buscar(titulo: string): void { this.filmeService.obterFilmes(titulo).subscribe((filmes) => this.filmes.set(filmes)); }
}
