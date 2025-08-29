import { ChartItem } from './chart-item';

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

export interface DetailsAndSummary {
    details: Details;
    summary: Summary;
}
