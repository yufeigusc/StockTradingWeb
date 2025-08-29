import { Component, OnInit } from '@angular/core';
import { Router, Event, RoutesRecognized } from '@angular/router';
import { first } from 'rxjs';
import { DatacacheService } from 'src/app/services/datacache/datacache.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit{
  title = 'client';

  searchLink = { id: 'search', title: 'Search', path: 'search/home' };

  homeLink = { id: 'search', title: 'Search', path: 'search/home' };

  links = [
    this.searchLink,
    { id: 'watchlist', title: 'Watchlist', path: 'watchlist' },
    { id: 'portfolio', title: 'Portfolio', path: 'portfolio' }
  ];

  isNavbarCollapsed = true;

  activeLinkId: string = null;

  constructor(private router: Router, private datacacheService: DatacacheService) {
    
  }

  ngOnInit(): void {
    this.router.events.subscribe((event: Event) => {
      if (event instanceof RoutesRecognized) {
        const route = event.state.root.firstChild;
        const id = route.data['id'];
        if (id === 'details') {
          this.activeLinkId = 'search';
        }
        else if(id === 'search'){
          this.activeLinkId = null;
        }
        else if (this.activeLinkId !== id) {
          this.activeLinkId = id;
        }
      }
    });
  }
  toggleNavbar(): void {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;
  }

  closeNavbar(activeLinkId : string): void {
    const curTicker = this.datacacheService.curSearchTicker;
    if(curTicker.length > 0) { // user has searched something
      this.searchLink.path = 'search/' + curTicker;
      this.links[0].path = 'search/' + curTicker;
    }else{  // user does not have search result, restore default
      this.searchLink.path = 'search/home';
      this.links[0].path = 'search/home';
    }
    this.activeLinkId = activeLinkId;
    this.isNavbarCollapsed = true;
  }
  // switchPage(activeLinkId : string): void {
  //   const curTicker = this.datacacheService.curSearchTicker;
  //   if(curTicker.length > 0) { // user has searched something
  //     this.searchLink.path = 'search/' + curTicker;
  //     this.links[0].path = 'search/' + curTicker;
  //   }else{  // user does not have search result, restore default
  //     this.searchLink.path = 'search/home';
  //     this.links[0].path = 'search/home';
  //   }
  //   this.activeLinkId = activeLinkId;
  // }
}
