import { format, parseISO, differenceInDays, addDays, isAfter, isBefore, setHours, setMinutes } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { PEAK_HOURS } from '../types';

export const formatDate = (date: string | Date, formatStr: string = 'yyyy-MM-dd') => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, formatStr, { locale: zhCN });
};

export const formatDateTime = (date: string | Date) => {
  return formatDate(date, 'yyyy-MM-dd HH:mm');
};

export const formatDateTimeFull = (date: string | Date) => {
  return formatDate(date, 'yyyy年MM月dd日 HH:mm');
};

export const formatRelative = (date: string | Date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diff = differenceInDays(d, now);
  
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === -1) return '昨天';
  if (diff > 0 && diff < 7) return `${diff}天后`;
  if (diff < 0 && diff > -7) return `${Math.abs(diff)}天前`;
  return formatDate(d);
};

export const isExpiring = (date: string | Date, days: number = 90) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const threshold = addDays(new Date(), days);
  return isBefore(d, threshold) && isAfter(d, new Date());
};

export const isExpired = (date: string | Date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isBefore(d, new Date());
};

export const getDaysUntilExpire = (date: string | Date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return differenceInDays(d, new Date());
};

export const isPeakHour = (dateTime: string | Date) => {
  const d = typeof dateTime === 'string' ? parseISO(dateTime) : dateTime;
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  return PEAK_HOURS.some(peak => {
    const [startH, startM] = peak.start.split(':').map(Number);
    const [endH, endM] = peak.end.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return timeInMinutes >= startMinutes && timeInMinutes <= endMinutes;
  });
};

export const getPeakHourLabel = (dateTime: string | Date) => {
  const d = typeof dateTime === 'string' ? parseISO(dateTime) : dateTime;
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  const peak = PEAK_HOURS.find(peak => {
    const [startH, startM] = peak.start.split(':').map(Number);
    const [endH, endM] = peak.end.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return timeInMinutes >= startMinutes && timeInMinutes <= endMinutes;
  });

  return peak?.label || null;
};

export const getRecommendedTime = (date: string | Date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const hours = [
    { h: 8, m: 0, label: '08:00' },
    { h: 11, m: 30, label: '11:30' },
    { h: 16, m: 30, label: '16:30' },
    { h: 17, m: 0, label: '17:00' },
  ];
  return hours.map(h => ({
    value: format(setMinutes(setHours(d, h.h), h.m), "yyyy-MM-dd'T'HH:mm"),
    label: `${formatDate(d)} ${h.label}`,
  }));
};

export const getDurationLabel = (minutes: number) => {
  if (minutes < 60) return `${minutes}分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
};
