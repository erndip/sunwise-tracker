import { TanningSession } from '../types';
import { getLocalDateISO } from './uvCalculator';

const COLUMNS: (keyof TanningSession)[] = [
  'id',
  'location',
  'latitude',
  'longitude',
  'date',
  'startTime',
  'endTime',
  'uviIntegral',
  'sedDose',
  'jm2Dose',
  'burnLevel',
  'notes',
  'createdAt',
  'forecastUvi',
];

function toCell(value: unknown): string {
  if (value === undefined || value === null || value === '') return 'null';
  const text = Array.isArray(value) ? value.join(';') : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function sessionsToCsv(sessions: TanningSession[]): string {
  const rows = sessions.map((s) => COLUMNS.map((c) => toCell(s[c])).join(','));
  return [COLUMNS.join(','), ...rows].join('\r\n');
}

export function downloadSessionsCsv(sessions: TanningSession[]): void {
  const blob = new Blob([sessionsToCsv(sessions)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sunwise-sessions-${getLocalDateISO(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
