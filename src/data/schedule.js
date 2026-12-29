export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const JAN_2027_START_WEEKDAY = 5;
export const JAN_2027_DAYS = 31;

export const MONTHS_2027 = [
  { name: 'Janeiro 2027', monthIndex: 0, days: 31, startWeekday: 5 },
  { name: 'Fevereiro 2027', monthIndex: 1, days: 28, startWeekday: 1 },
  { name: 'Março 2027', monthIndex: 2, days: 31, startWeekday: 1 },
  { name: 'Abril 2027', monthIndex: 3, days: 30, startWeekday: 4 },
  { name: 'Maio 2027', monthIndex: 4, days: 31, startWeekday: 6 },
  { name: 'Junho 2027', monthIndex: 5, days: 30, startWeekday: 2 },
  { name: 'Julho 2027', monthIndex: 6, days: 31, startWeekday: 4 },
  { name: 'Agosto 2027', monthIndex: 7, days: 31, startWeekday: 0 },
  { name: 'Setembro 2027', monthIndex: 8, days: 30, startWeekday: 3 },
  { name: 'Outubro 2027', monthIndex: 9, days: 31, startWeekday: 5 },
  { name: 'Novembro 2027', monthIndex: 10, days: 30, startWeekday: 1 },
  { name: 'Dezembro 2027', monthIndex: 11, days: 31, startWeekday: 3 },
];

export const getVisibleMonths2027 = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  if (year < 2027 || (year === 2027 && month <= 2)) {
    return MONTHS_2027.slice(0, 3);
  }
  if (year > 2027) {
    return MONTHS_2027.slice(9, 12);
  }
  return MONTHS_2027.slice(month - 2, month + 1);
};

export const SCHEDULE_JAN_2027 = {
  4: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  5: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  6: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  7: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  8: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  9: [
    {
      title: 'Encontro Clube Entre Linhas',
      time: '09/01 • Presencial Aracaju/SE',
      type: 'evento',
      imageUrl: '/capa-um-romance-atipico.jpg',
    },
  ],
  10: [
    {
      title: 'Sprints exclusivos do Catarse',
      time: '10/01 • Google Meet',
      type: 'evento',
      imageUrl: '/evento-sprints-catarse.jpg',
    },
  ],
  11: [
    {
      title: 'Dia da raspadinha dos poderes',
      time: '11/01 • Twitch e Kick',
      type: 'evento',
      imageUrl: '/evento-raspadinha.jpg',
    },
  ],
  12: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  13: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  14: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  15: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  16: [
    {
      title: 'SabadANDO em Live',
      time: '16/01 • Twitch e Kick',
      type: 'evento',
      imageUrl: '/evento-sabadando.jpg',
    },
  ],
  18: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  19: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  20: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  21: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  22: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  25: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  26: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  27: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  28: [
    {
      title: 'Roda de Conversa: DesencalhANDO Estante',
      time: '28/01 • Google Meet',
      type: 'evento',
      imageUrl: '/evento-desencalhando.jpg',
    },
  ],
  29: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  30: [
    {
      title: 'Discussão: Ecos da Floresta',
      time: '30/01 • 17h Escariz & 21h Meet',
      type: 'evento',
      imageUrl: '/capa-ecos-da-floresta.jpg',
    },
  ],
};
