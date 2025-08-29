export interface SearchResultItem {
    ticker: string;
    name: string;
}

export interface Details {
    ticker: string;
    name: string;
    exchangeCode: string;
    lastPrice: number;
    change: number;
    changePercent: number;
    currentTimestamp: string;
    isMarketOpen: boolean;
    lastTimestamp: string;
    logo: string;
}

export interface Summary {
    highPrice: number;
    lowPrice: number;
    openPrice: number;
    prevClose: number;
    timeStamp: string;
    ipoStart: string;
    industry: string;
    webpage: string;
    companyPeers?: string[];
    chartData?: ChartItem[];
}

export interface ChartItem {
    date: number;
    open?: number;
    high?: number;
    low?: number;
    close: number;
    volume?: number;
}

export interface DetailsAndSummary {
    details: Details;
    summary: Summary;
}

export interface NewsItem {
    source: string;
    publishedDate: string;
    title: string;
    description: string;
    url: string;
    urlToImage: string;
}

export interface LastPrices {
    [ticker: string]: LastPriceItem;
}

export interface LastPriceItem{
    currentPrice: number;
    change: number;
    changePercent: number;
}

export interface SocialSum{
    twitter: Social;
    reddit: Social;
}

export interface Social{
    mention: number;
    positive: number;
    negative: number;
}

export interface Earning{
    actual: number;
    estimate: number;
    time: string;
    symbol: string;
    surprise : number;
}

export interface Trend{
    strongBuy:number;
    buy: number;
    hold:number;
    sell:number;
    strongSell:number;
    time: string;
}

export interface InsightsItem{
    socialsum: SocialSum;
    trend: Trend[];
    earnings: Earning[];
}
