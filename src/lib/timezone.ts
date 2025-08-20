
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const JORDAN_TIMEZONE = 'Asia/Amman'; // GMT+3

export const getJordanTime = (date?: Date): Date => {
  const sourceDate = date || new Date();
  return toZonedTime(sourceDate, JORDAN_TIMEZONE);
};

export const fromJordanTime = (date: Date): Date => {
  return fromZonedTime(date, JORDAN_TIMEZONE);
};

export const getCurrentJordanDate = (): Date => {
  return getJordanTime();
};

export const getJordanTimezoneName = (): string => {
  return JORDAN_TIMEZONE;
};
