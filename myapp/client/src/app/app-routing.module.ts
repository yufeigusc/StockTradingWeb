import { NgModule } from '@angular/core';
import { RouterModule, Routes, RouteReuseStrategy } from '@angular/router';
import { SearchComponent } from 'src/app/components/search/search.component';
import { DetailsComponent } from 'src/app/components/details/details.component';
import { WatchlistComponent } from 'src/app/components/watchlist/watchlist.component';
import { PortfolioComponent } from 'src/app/components/portfolio/portfolio.component';
import { RoutereuseService } from './services/routereuse/routereuse.service';

const routes: Routes = [
  {path: '', redirectTo: 'search/home', pathMatch: 'full'},
  { path: 'search/home', component: SearchComponent, data: { id: 'search' } },
  { path: 'search/:ticker', component: DetailsComponent, data: { id: 'details' } },
  { path: 'watchlist', component: WatchlistComponent, data: { id: 'watchlist' } },
  { path: 'portfolio', component: PortfolioComponent, data: { id: 'portfolio' } },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
  providers: [{
    provide: RouteReuseStrategy,
    useClass: RoutereuseService,
  }],
})
export class AppRoutingModule { }
