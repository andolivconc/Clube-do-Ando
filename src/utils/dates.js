export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const formatDateKeyBR = (dateKey) => {
  const parts = String(dateKey || '').split('-');
  if (parts.length !== 3) return dateKey;
  const [y, m, d] = parts;
  const mName = MONTH_NAMES[Number(m) - 1] || m;
  return `${Number(d)} de ${mName} de ${y}`;
};

export const getCurrentSunSatWeekKey = () => {
  const now = new Date();
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - now.getDay());
  return `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
};

export const getCurrentSatFriRange = () => {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Dom, 1=Seg, ..., 6=Sáb
  const diffToSaturday = dayOfWeek === 6 ? 0 : -(dayOfWeek + 1);
  const start = new Date(now);
  start.setDate(now.getDate() + diffToSaturday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6); // Sexta-feira

  const toISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return { start: toISO(start), end: toISO(end) };
};

export const parseBookMonthSortValue = (monthStr) => {
  if (!monthStr) return 0;
  const normalized = String(monthStr).toLowerCase().trim();
  const yearMatch = normalized.match(/\d{4}/);
  const year = yearMatch ? Number(yearMatch[0]) : 0;

  const monthMap = {
    jan: 1, janeiro: 1,
    fev: 2, fevereiro: 2,
    mar: 3, março: 3, marco: 3,
    abr: 4, abril: 4,
    mai: 5, maio: 5,
    jun: 6, junho: 6,
    jul: 7, julho: 7,
    ago: 8, agosto: 8,
    set: 9, setembro: 9,
    out: 10, outubro: 10,
    nov: 11, novembro: 11,
    dez: 12, dezembro: 12,
  };

  const monthKey = normalized.split('/')[0].trim();
  const monthNum = monthMap[monthKey] || 0;
  return year * 100 + monthNum;
};

export const formatTimeAgo = (createdAt) => {
  if (!createdAt) return 'agora';
  const diffSeconds = Math.floor((Date.now() - createdAt) / 1000);
  if (diffSeconds < 60) return 'agora mesmo';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `há ${diffMinutes} min`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return diffHours === 1 ? 'há 1 hora' : `há ${diffHours} horas`;
  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? 'há 1 dia' : `há ${diffDays} dias`;
};
