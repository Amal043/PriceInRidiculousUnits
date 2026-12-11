const IST_TIMEZONE = 'Asia/Kolkata';

const istPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const istDisplayFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

export function getIstSnapshot(date = new Date()) {
  const parts = istPartsFormatter.formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const year = map.year || '2026';
  const month = map.month || '01';
  const day = map.day || '01';
  const hour24 = Number(map.hour ?? 0) % 24;
  const minute = Number(map.minute ?? 0);
  const second = Number(map.second ?? 0);

  const dateKey = `${year}-${month}-${day}`;
  const isNightDangerWindow = hour24 >= 23 || hour24 < 4;

  const formatted12 = istDisplayFormatter.format(date).toUpperCase();

  return {
    year,
    month,
    day,
    hour24,
    minute,
    second,
    dateKey,
    formatted12,
    isNightDangerWindow,
  };
}

export function getIstDateKey(date = new Date()) {
  return getIstSnapshot(date).dateKey;
}

export function getIstYesterdayDateKey(date = new Date()) {
  const prev = new Date(date.getTime() - 24 * 60 * 60 * 1000);
  return getIstSnapshot(prev).dateKey;
}
