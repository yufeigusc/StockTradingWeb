import { Injectable } from '@angular/core';
import { PortfolioItem } from 'src/app/models/portfolio-item';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {
  constructor() {
    this.init();
  }

  private init(): void {
    // this.clearStorage();
    const portfolio = this.fetchPortfolio();
    this.storePortfolio(portfolio);
  }

  getPortfolio(): PortfolioItem[] {
    return this.fetchPortfolio();
  }

  getMoney(): number {
    return this.fetchMoney();
  }

  getMaxSellQuantity(ticker: string): number {
    let portfolio = this.fetchPortfolio();
    const existingItem = portfolio.find(item => item.ticker === ticker);
    if (existingItem) {
      return existingItem.quantity;
    }
    return 0;
  }

  buy(ticker: string, name: string, quantity: number, price: number): void {
    const portfolio = this.fetchPortfolio();
    const existingItem = portfolio.find(item => item.ticker === ticker);
    if (existingItem) {
      existingItem.buy(quantity, price);
    } else {
      this.addToPortfolio(portfolio, PortfolioItem.with(ticker, name, quantity, price));
    }
    this.storePortfolio(portfolio);
    var money = this.fetchMoney();
    this.storeMoney(money - quantity * price);
  }

  private addToPortfolio(portfolio: PortfolioItem[], item: PortfolioItem): void {
    portfolio.push(item);
    portfolio.sort((item1, item2) => {
      const ticker1 = item1.ticker;
      const ticker2 = item2.ticker;
      if (ticker1 < ticker2) {
        return -1;
      }
      if (ticker1 > ticker2) {
        return 1;
      }
      return 0;
    });
  }

  sell(ticker: string, quantity: number): void {
    let portfolio = this.fetchPortfolio();
    var price = 0;
    const existingItem = portfolio.find(item => item.ticker === ticker);
    if (existingItem.sell(quantity)) {
      portfolio = portfolio.filter(item => item.ticker !== ticker);
      price = existingItem.price;
    }
    this.storePortfolio(portfolio);
    var money = this.fetchMoney();
    this.storeMoney(money + quantity * price);
  }

  isPortfolioEmpty(): boolean {
    return this.fetchPortfolio().length === 0;
  }

  private fetchPortfolio(): PortfolioItem[] {
    return (JSON.parse(localStorage.getItem('portfolio')) || []).map(item => PortfolioItem.from(item));
  }

  isOwned(ticker: string): boolean {
    const portfolio = this.fetchPortfolio();
    const existingItem = portfolio.find(item => item.ticker === ticker);
    return existingItem != null;
  }

  private fetchMoney(): number {
    const money = localStorage.getItem('money');
    if(money){
      return +money;
    }else{
      this.storeMoney(25000);
      return 25000;
    }
  }

  private storeMoney(money: number): void {
    localStorage.setItem('money', money.toString());
  }

  private storePortfolio(portfolio: PortfolioItem[]): void {
    localStorage.setItem('portfolio', JSON.stringify(portfolio));
  }

  private clearStorage(): void {
    localStorage.clear();
  }
}
