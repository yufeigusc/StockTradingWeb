import { Parser } from '..';
import { NotFoundError, BadRequestError } from '../error';
import * as Validator from '../validator';

export const parseString = (value: any): string => {
    if (!Validator.isNonEmptyString(value)) {
        throw new NotFoundError();
    }
    return (value as string).trim();
};

export const parseNumber = (value: any): number => {
    if (!Validator.isNumber(value)) {
        throw new NotFoundError();
    }
    value = value as number;
    if (!Number.isInteger(value)) {
        value = +(value.toFixed(2));
    }
    return value;
};

export const parseArray = (value: any): any[] => {
    if (!Validator.isNonEmptyArray(value)) {
        throw new NotFoundError(value);
    }
    return value as any[];
};

export const parseSearch = (value: any): any[] => {
    if (!Validator.hasLength(value)) {
        throw new NotFoundError(value);
    }
    return value.result as any[];
};

export const parseJSON = (value: any): any[] => {
    if (!Validator.isNonEmptyJSON(value)) {
        throw new NotFoundError(value);
    }
    return value;
}

export const parseChartData = (value: any): { [key: string] : number []} => {
    if (!Validator.isNonEmptyJSON(value)) {
        throw new NotFoundError(value);
    }
    return value;
}

export const parseStringParameter = (value: any): string => {
    if (!Validator.isNonEmptyString(value)) {
        throw new BadRequestError();
    }
    return (value as string).trim();
};

export const parseArrayParameter = (values: any): string[] =>
    parseStringParameter(values).split(',').map((value: string) => parseStringParameter(value));
