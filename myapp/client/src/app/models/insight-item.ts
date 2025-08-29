export interface SocialSum{
    twitter: Social;
    reddit: Social;
}

export interface Social{
    mention: number;
    positive: number;
    negative: number;
}

export interface Trend{
    strongBuy:number;
    buy: number;
    hold: number;
    sell: number;
    strongSell: number;
    time: string ;
}

export interface Earning{
    actual: string;
    estimate: string;
    time: string;
    symbol: string;
    surprise : number;
}

export interface InsightsItem{
    socialsum: SocialSum;
    trend: Trend[];
    earnings: Earning[];
}