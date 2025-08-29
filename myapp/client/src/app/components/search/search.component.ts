import { Component, OnDestroy, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, Subscription, Observable } from 'rxjs';
import { switchMap, debounceTime, distinctUntilChanged, tap } from 'rxjs/operators';
import { ApiStatus } from 'src/app/models/api-status';
import { StockService } from 'src/app/services/stock/stock.service';
import { SearchResult } from 'src/app/models/search-result';
import { ApiResponse } from 'src/app/models/api-response';
import { DatacacheService } from 'src/app/services/datacache/datacache.service';
// import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit, OnDestroy {
  @Input() currentTicker :string = "";
  private inputs = new Subject<string>();
  apiStatus = new ApiStatus();
  options: SearchResult[] = [];
  private ticker: string = null;
  private subscription: Subscription = null;
  currentInput = "";

  constructor(private stockService: StockService, private router: Router,
    private datacacheService: DatacacheService
    ) {
  }

  ngOnInit(): void {
    this.subscription = this.inputs.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.apiStatus.loading()),
      switchMap(input => this.stockService.search(input as string))
    ).subscribe((response: ApiResponse<SearchResult[]>) => {
      if (response.isFailure()) {
        const error = response.error;
        let errorMessage: string = null;
        if (error.isNotFound()) {
          errorMessage = 'No results';
        } else {
          errorMessage = 'Error occurred';
        }
        this.apiStatus.error(errorMessage);
      } else {
        this.options = response.data;
        this.apiStatus.success();
      }
    });

  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  changeInput(input: string): void {
    input = input.trim();
    if (input) {
      this.inputs.next(input);
      this.currentInput = input.toUpperCase();
    }
    this.ticker = null;
  }

  selectOption(ticker: string): void {
    this.ticker = ticker || null;
    this.navigateToDetails();
  }

  navigateToDetails(): void {
    if (this.ticker) {
      this.updateTicker(this.ticker);
      this.router.navigate(['/search', this.ticker]);
    }
  }

  updateTicker(ticker: string): void {
    this.datacacheService.curSearchTicker = ticker;
  }
}
