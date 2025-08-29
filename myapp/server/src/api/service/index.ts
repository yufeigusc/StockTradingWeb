import { count } from 'console';
import moment from 'moment-timezone';
import { parse } from 'path';
import { Parser, Finnhub} from '../common';
import { getEarning } from '../common/external/finnhub';
import { SearchResultItem, Details, Summary, ChartItem, DetailsAndSummary, NewsItem, LastPrices, SocialSum, Social, Trend, InsightsItem, Earning } from './models';

export const search = async (query: string): Promise<SearchResultItem[]> => {
    const items = await Finnhub.search(query);
    const searchResultItems: SearchResultItem[] = [];
    items.forEach(item => {
        try {
            if(item.type === "Common Stock" && !item.symbol.includes(".")){
                searchResultItems.push({
                ticker: item.symbol,
                name: item.description
                });
            }
        } catch (error) {
            console.log("service error");
            // Skip item
        }
    });
    return Parser.parseArray(searchResultItems);
};

const buildDetails = (metadata: any, currentTopOfBookAndLastPrice: any): Details => {
    const ticker = metadata.ticker;
    const name = metadata.name;
    const exchangeCode = metadata.exchange;

    const lastPrice = Parser.parseNumber(currentTopOfBookAndLastPrice.c);
    const timestamp = Parser.parseNumber(currentTopOfBookAndLastPrice.t);

    const change = Parser.parseNumber(currentTopOfBookAndLastPrice.d);
    const changePercent = Parser.parseNumber(currentTopOfBookAndLastPrice.dp*100);

    const lastUnixTime = new Date(timestamp*1000);

    const lastTimestampMoment = moment(lastUnixTime).tz('America/Los_Angeles');
    const currentTimestampMoment = moment().tz('America/Los_Angeles');
    const isMarketOpen = currentTimestampMoment.diff(lastTimestampMoment, 'seconds') < 60;

    const lastTimestamp = lastTimestampMoment.format('YYYY-MM-DD HH:mm:ss');
    const currentTimestamp = currentTimestampMoment.format('YYYY-MM-DD HH:mm:ss');

    const logo = metadata.logo;

    return {
        ticker,
        name,
        exchangeCode,
        lastPrice,
        change,
        changePercent,
        currentTimestamp,
        isMarketOpen,
        lastTimestamp,
        logo
    };
};

export const getSocial = async (ticker: string): Promise<SocialSum> => {
    const items = await Finnhub.getSocial(ticker);
    var twitterMention = 0;
    var twitterPositive = 0;
    var twitterNegative = 0;
    var redditMention = 0;
    var redditPositive = 0;
    var redditNegative = 0;

    for (const item of items.twitter){
        twitterMention  += item.mention;
        twitterPositive += item.positiveMention;
        twitterNegative += item.negativeMention;
    }

    for (const item of items.reddit){
        redditMention  += item.mention;
        redditPositive += item.positiveMention;
        redditNegative += item.negativeMention;
    }

    var twitter : Social = {
        mention:  twitterMention ,
        positive: twitterPositive,
        negative: twitterNegative
    };
    var reddit : Social = {
        mention:  redditMention ,
        positive: redditPositive,
        negative: redditNegative
    };
    return {
        twitter: twitter,
        reddit : reddit
    };
}

export const getTrend = async (ticker: string): Promise<Trend[]> => {
    const items = await Finnhub.getTrend(ticker);
    const parsedItems = items.map((item:any) => ({
        strongBuy: item.strongBuy,
        buy: item.buy,
        hold: item.hold,
        sell: item.sell,
        strongSell: item.strongSell,
        time: item.period
    }));

    return parsedItems;
}

export const getPeers = async (ticker: string): Promise<string[]> => {
    const items= await Finnhub.getCompanyPeers(ticker);
    // items.shift();
    
    // fetchurls
    // const promises: Promise<{[key:string] : any}>[] = [];
    // const parsedList : {[key:string]: string}[] = [];
    // items.forEach(item => {
    //     promises.push(Finnhub.getMetadata(item));
    //     // parsedItems.push(await Finnhub.getMetadata(item).then(metadata => metadata.weburl));
    // });
    // const resolvedItems = await Promise.all(promises);
    // let counter = 0;
    // for (const i of resolvedItems){
    //     parsedList.push({name: items[counter], url: i.weburl});
    //     counter++;
    // }
    return items;
}

export const getTotalEarnings = async (ticker: string): Promise<Earning[]> => {
    const items = await Finnhub.getEarning(ticker);
    const parsedItems: Earning[] = [];
    for(const item of items){
        if(item.actual != null && item.estimate != null){
            parsedItems.push({
                actual: item.actual,
                estimate: item.estimate,
                time: item.period,
                symbol: item.symbol,
                surprise : item.surprise
            })
        }
    }

    return parsedItems;
}

export const getInsight = async(ticker:string) : Promise<InsightsItem> => {
    const trend = await getTrend(ticker);
    const socialsum = await getSocial(ticker);
    const earnings = await getTotalEarnings(ticker);
    let insight: InsightsItem = {
        trend : trend,
        socialsum : socialsum,
        earnings: earnings
    }
    return insight;
}

const getSummaryChartData = async (ticker: string, startDate: string): Promise<ChartItem[]> => {
    const items = await Finnhub.getLastDayPrices(ticker, startDate);
    const parsedItems = items.map((item: any) => ({
        date: Parser.parseNumber(item.date),
        open: Parser.parseNumber(item.open),
        high: Parser.parseNumber(item.high),
        low: Parser.parseNumber(item.low),
        close: Parser.parseNumber(item.close),
        volume: Parser.parseNumber(item.volume)
    }));
    return Parser.parseArray(parsedItems);
};

const buildSummary = async (metadata: any, currentTopOfBookAndLastPrice: any): Promise<Summary> => {
    const ticker = metadata.ticker;

    const timestamp = Parser.parseNumber(currentTopOfBookAndLastPrice.t);
    const timestampMoment = moment(timestamp*1000);
    const currentTimestampMoment = moment();
    const isMarketOpen = currentTimestampMoment.diff(timestampMoment, 'seconds') <= 300;

    var startDate:string = '';
    if(isMarketOpen){
        startDate = currentTimestampMoment.format('YYYY-MM-DD HH:mm:ss');
    }else{
        startDate = timestampMoment.format('YYYY-MM-DD HH:mm:ss');
    }

    let summary: Summary = {
        highPrice: currentTopOfBookAndLastPrice.h,
        lowPrice: currentTopOfBookAndLastPrice.l,
        openPrice: currentTopOfBookAndLastPrice.o,
        prevClose: currentTopOfBookAndLastPrice.pc,
        timeStamp: timestampMoment.format('YYYY-MM-DD HH:mm:ss'),
        chartData: await getSummaryChartData(ticker, startDate),

        ipoStart: metadata.ipo,
        industry: metadata.finnhubIndustry,
        webpage: metadata.weburl,
        companyPeers: await getPeers(ticker)
    };

    return summary;
};

export const getDetailsAndSummary = async (ticker: string): Promise<DetailsAndSummary> => {
    const [
        metadata,
        currentTopOfBookAndLastPrice
    ] = await Promise.all([
        Finnhub.getMetadata(ticker),
        Finnhub.getCurrentTopOfBookAndLastPrice(ticker)
    ]);

    const details = buildDetails(metadata, currentTopOfBookAndLastPrice);
    const summary = await buildSummary(metadata, currentTopOfBookAndLastPrice);

    return {
        details,
        summary
    };
};

export const getNews = async (ticker: string): Promise<NewsItem[]> => {
    const newsItems: NewsItem[] = [];
    const items = await Finnhub.getNews(ticker);
    for(const item of items){
        try{
            if(item.image.length === 0){
                continue;
            }
            newsItems.push({
                source: item.source,
                publishedDate: moment(item.datetime*1000).format('MMMM DD, YYYY'),
                title: item.headline,
                description: item.headline,
                url: item.url,
                urlToImage: item.image
            });
        }
        catch (error){
            console.log("service:getNews error");
        }
        if(newsItems.length === 20){
            break;
        }
    }
    return Parser.parseArray(newsItems);
};

export const getHistoricalChartData = async (ticker: string): Promise<ChartItem[]> => {
    const items = await Finnhub.getLastTwoYearPrices(ticker);
    const parsedItems = items.map((item: any) => ({
        date: Parser.parseNumber(item.date),
        open: Parser.parseNumber(item.open),
        high: Parser.parseNumber(item.high),
        low: Parser.parseNumber(item.low),
        close: Parser.parseNumber(item.close),
        volume: Parser.parseNumber(item.volume)
    }));
    return Parser.parseArray(parsedItems);
};

export const getLastPrices = async (tickers: string[]): Promise<LastPrices> => {
    const currentTopOfBookAndLastPrices = await Finnhub.getCurrentTopOfBookAndLastPrices(tickers);
    const lastPrices: LastPrices = {};
    var counter = 0;
    currentTopOfBookAndLastPrices.forEach(currentTopOfBookAndLastPrice => {
        const ticker = tickers[counter];
        counter += 1;
        lastPrices[ticker] = {
            currentPrice: Parser.parseNumber(currentTopOfBookAndLastPrice.c),
            change: Parser.parseNumber(currentTopOfBookAndLastPrice.d),
            changePercent: Parser.parseNumber(currentTopOfBookAndLastPrice.dp),
        };
    });
    return lastPrices;
};
