import { Component, inject, signal } from '@angular/core';
import { Movie } from './filme';
import { FilmeService } from '../filme-service';

@Component({ selector: 'app-consulta-filme', imports: [], templateUrl: './consulta-filme.html', styleUrl: './consulta-filme.scss' })
export class ConsultaFilme {
  private readonly filmeService = inject(FilmeService);
  readonly filme = signal<Movie | undefined>(undefined);

  constructor() {}
  obterFilme(id: string): void { this.filmeService.obterFilme(id).subscribe((movie) => this.filme.set(movie)); }
}
