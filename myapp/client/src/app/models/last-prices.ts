export interface LastPrices {
    [ticker: string]: LastPriceItem;
}

export interface LastPriceItem{
    currentPrice: number;
    change: number;
    changePercent: number;
}