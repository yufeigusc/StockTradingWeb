export class WatchlistItem {
    ticker: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;

    static with(ticker: string, name: string, price: number, change:number, changePercent: number): WatchlistItem {
        const item = new WatchlistItem();
        item.ticker = ticker;
        item.name = name;
        item.price = price;
        item.change = change;
        item.changePercent = changePercent;
        return item;
    }

    static from(item: WatchlistItem): WatchlistItem {
        const clone = new WatchlistItem();
        Object.assign(clone, item);
        return clone;
    }

    private round(value: number): number {
        return +(value.toFixed(2));
    }

    getChange(newPrice: number): number {
        return this.round(newPrice - this.price);
    }

    getChangePercent(newPrice: number): number {
        return this.round(((newPrice - this.price) / this.price) * 100);
    }
}
