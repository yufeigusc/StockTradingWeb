import moment from 'moment';
import * as Request from '../request';
import * as Parser from '../../parser';
import { NotFoundError } from '../../error';
import { BaseURL, Token } from './config';

const buildURL = (resource: string): string => `${BaseURL}/${resource}`;

const get = async (url: string, params: { [param: string]: any } = {}) => {
    params.token = Token;
    return await Request.get(url, params);
};

// https://finnhub.io/api/v1/stock/profile2?symbol=<TICKER>&token=<API_Key >
export const getMetadata = async (ticker: string) => {
    const url = buildURL(`stock/profile2?symbol=${ticker}`);
    let data = await get(url);
    return data;
};
// To make summary chart
export const getLastDayPrices = async (ticker: string, toDate: string): Promise<any[]> => {
    const url = buildURL(`stock/candle?symbol=${ticker}`);
    const to = Date.parse(toDate) / 1000;
    const from = to - 6 * 60 * 60 ;
    const data = await get(url, {
        'resolution': 5,
        'from' : from,
        'to' : to
    });
    const obj = Parser.parseChartData(data);
    var length = obj[Object.keys(obj)[0]].length;
    var items = [];
    for(let i = 0; i < length; i++){
        items.push({
            "date": obj['t'][i]*1000,
            "open": obj['o'][i],
            "high": obj['h'][i],
            "low": obj['l'][i],
            "close": obj['c'][i],
            "volume": obj['v'][i],
        });
    }
    return Parser.parseArray(items);
};
// https://finnhub.io/api/v1/stock/candle?symbol=<TICKER>&resolution=<TIMEINTERVAL>&from=<UNIX_TIMESTAMP>&to=<UNIX_TIMESTAMP>1631627048&token=<API_KEY>
export const getLastTwoYearPrices = async (ticker: string): Promise<any[]> => {
    const url = buildURL(`stock/candle?symbol=${ticker}`);
    const to = Math.floor(Date.now() / 1000);
    const from = to -2 *365 * 24 * 60 * 60 ;
    const data = await get(url, {
        'resolution': "D",
        'from' : from,
        'to' : to
    });
    const obj = Parser.parseChartData(data);
    var length = obj[Object.keys(obj)[0]].length;
    var items = [];
    for(let i = 0; i < length; i++){
        items.push({
            "date": obj['t'][i]*1000,
            "open": obj['o'][i],
            "high": obj['h'][i],
            "low": obj['l'][i],
            "close": obj['c'][i],
            "volume": obj['v'][i],
        });
    }
    return Parser.parseArray(items);
};

// https://finnhub.io/api/v1/quote?symbol=<TICKER>&token=<API_KEY>
export const getCurrentTopOfBookAndLastPrice = async (ticker: string): Promise<{ [key: string]: any }> => {
    const url = buildURL(`quote?symbol=${ticker}`);
    let data = await get(url);
    data = Parser.parseJSON(data);
    return data;
};

export const getCurrentTopOfBookAndLastPrices = async (tickers: string[]): Promise<any[]> => {
    const url = buildURL(`quote?`);
    const dataList = await Promise.all(tickers.map(ticker => get(url, {
        'symbol': ticker
    })));

    if (dataList.length < tickers.length) {
        throw new NotFoundError();
    }
    return dataList;
};
//https://finnhub.io/api/v1/search?q=<SYMBOL>&token=<API_TOKEN>
export const search = async (query: string): Promise<any[]> => {
    const url = buildURL(`search?q=${query}`); 
    const data = await get(url, {
    });
    return Parser.parseSearch(data);
};
// https://finnhub.io/api/v1/companynews?symbol=<TICKER>&from=<DATE>&to=<DATE>&token=<API_KEY>
export const getNews = async (ticker: string): Promise<any[]> => {
    const url = buildURL(`company-news?symbol=${ticker}`);
    const toDate = new Date();
    const fromDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const fromDateFormatted = moment(fromDate).format('YYYY-MM-DD');
    const toDateFormatted = moment(toDate).format('YYYY-MM-DD');
    const data = await get(url, {
        'from' : fromDateFormatted,
        'to' : toDateFormatted
    });
    return Parser.parseArray(data);
};

// https://finnhub.io/api/v1/stock/social-sentiment?symbol=<TICKER>&from=2022-01-01&token=<API_KEY>
export const getSocial = async (ticker: string) : Promise<{ [key: string]: any }> =>{
    const url = buildURL(`stock/social-sentiment?symbol=${ticker}`);
    const data = await get(url, {
        'from' : "2022-01-01"
    });
    return Parser.parseJSON(data);
}
// https://finnhub.io/api/v1/stock/recommendation?symbol=TSLA&token=API_KEY
export const getTrend = async (ticker: string) : Promise<any[]> =>{
    const url = buildURL(`stock/recommendation?symbol=${ticker}`);
    const data = await get(url);
    return Parser.parseArray(data);
}
// https://finnhub.io/api/v1/stock/earnings?symbol=<TICKER>&token=<API_KEY>
export const getEarning = async (ticker: string) : Promise<any[]> =>{
    const url = buildURL(`stock/earnings?symbol=${ticker}`);
    const data = await get(url);
    return data;
    // return Parser.parseArray(data);
}

// https://finnhub.io/api/v1/stock/peers?symbol=<TICKER>&token=<API_KEY>
export const getCompanyPeers = async (ticker: string) : Promise<any[]> =>{
    const url = buildURL(`stock/peers?symbol=${ticker}`);
    const data = await get(url);
    return Parser.parseArray(data);
}