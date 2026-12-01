import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => { await TestBed.configureTestingModule({ imports: [App] }).compileComponents(); });
  it('should create the app', () => { const fixture = TestBed.createComponent(App); expect(fixture.componentInstance).toBeTruthy(); });
  it('should render the project wordmark', async () => { const fixture = TestBed.createComponent(App); await fixture.whenStable(); expect((fixture.nativeElement as HTMLElement).textContent).toContain('por onde foi?'); });
});
