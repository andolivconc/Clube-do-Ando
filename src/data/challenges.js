export const DESENCALHANDO_CATEGORIES = [
  {
    id: 'esquecidos-adiados',
    title: 'Livros Esquecidos / Adiados',
    challenges: [
      { id: 1, label: 'DESAFIO 1', text: 'O mais antigo da estante' },
      { id: 2, label: 'DESAFIO 2', text: 'O que comprou e nunca abriu' },
      { id: 3, label: 'DESAFIO 3', text: 'O que começou e abandonou' },
      { id: 4, label: 'DESAFIO 4', text: 'O que está a +5 anos na estante' },
      { id: 5, label: 'DESAFIO 5', text: 'O que sempre diz "um dia eu leio"' },
      { id: 6, label: 'DESAFIO 6', text: 'O esquecido no fundo da estante' },
      { id: 7, label: 'DESAFIO 7', text: 'O que não lembra por que comprou' },
      { id: 8, label: 'DESAFIO 8', text: 'O que já pensou em doar sem ler' },
      { id: 9, label: 'DESAFIO 9', text: 'O parado desde a última arrumação' },
      { id: 10, label: 'DESAFIO 10', text: 'O que você evita conscientemente' },
    ],
  },
  {
    id: 'tempo-parado',
    title: 'Tempo Parado na Estante',
    challenges: [
      { id: 11, label: 'DESAFIO 1', text: 'O amarelado pelo tempo' },
      { id: 12, label: 'DESAFIO 2', text: 'O que já mudou de estante ou casa' },
      { id: 13, label: 'DESAFIO 3', text: 'O sobrevivente de várias limpezas' },
      { id: 14, label: 'DESAFIO 4', text: 'O que mudou de prateleira +1 vez' },
      { id: 15, label: 'DESAFIO 5', text: 'O guardado em caixa ou pilha' },
      { id: 16, label: 'DESAFIO 6', text: 'O esquecido atrás de outros' },
      { id: 17, label: 'DESAFIO 7', text: 'O comprado para "o futuro"' },
      { id: 18, label: 'DESAFIO 8', text: 'O fora da lista de prioridades' },
      { id: 19, label: 'DESAFIO 9', text: 'O que não indicaria (não leu)' },
      { id: 20, label: 'DESAFIO 10', text: 'O que virou apenas decoração' },
    ],
  },
  {
    id: 'compras-presentes',
    title: 'Compras, Presentes e Impulsos',
    challenges: [
      { id: 21, label: 'DESAFIO 1', text: 'O comprado por impulso' },
      { id: 22, label: 'DESAFIO 2', text: 'O comprado em promoção' },
      { id: 23, label: 'DESAFIO 3', text: 'O ganhado de presente' },
      { id: 24, label: 'DESAFIO 4', text: 'O comprado por indicação' },
      { id: 25, label: 'DESAFIO 5', text: 'O comprado por causa da capa' },
      { id: 26, label: 'DESAFIO 6', text: 'O comprado por causa do título' },
      { id: 27, label: 'DESAFIO 7', text: 'O comprado por causa do autor' },
      { id: 28, label: 'DESAFIO 8', text: 'O comprado por hype ou moda' },
      { id: 29, label: 'DESAFIO 9', text: 'O comprado em fase da vida' },
      { id: 30, label: 'DESAFIO 10', text: 'O comprado com outros e nunca chegou nele' },
    ],
  },
  {
    id: 'tamanho-formato-medo',
    title: 'Tamanho, Formato e Medo',
    challenges: [
      { id: 31, label: 'DESAFIO 1', text: 'O mais grosso da estante' },
      { id: 32, label: 'DESAFIO 2', text: 'O grande sempre adiado por tamanho' },
      { id: 33, label: 'DESAFIO 3', text: 'O mais fino da estante' },
      { id: 34, label: 'DESAFIO 4', text: 'O curto ignorado por "não é agora"' },
      { id: 35, label: 'DESAFIO 5', text: 'O que intimida por letras pequenas' },
      { id: 36, label: 'DESAFIO 6', text: 'O da linguagem difícil' },
      { id: 37, label: 'DESAFIO 7', text: 'O que exige muita atenção' },
      { id: 38, label: 'DESAFIO 8', text: 'O que não é para o seu momento' },
      { id: 39, label: 'DESAFIO 9', text: 'O que você teme não entender' },
      { id: 40, label: 'DESAFIO 10', text: 'O que você acha que vai demorar' },
    ],
  },
  {
    id: 'expectativa-preconceito',
    title: 'Expectativa, Preconceito e Autoengano',
    challenges: [
      { id: 41, label: 'DESAFIO 1', text: 'O que você acha que não vai gostar' },
      { id: 42, label: 'DESAFIO 2', text: 'O que você subestima' },
      { id: 43, label: 'DESAFIO 3', text: 'O que você comprou por obrigação' },
      { id: 44, label: 'DESAFIO 4', text: 'O que você associa a um tempo difícil' },
      { id: 45, label: 'DESAFIO 5', text: 'O que você sente culpa de não ter lido' },
      { id: 46, label: 'DESAFIO 6', text: 'O sempre passado na frente de outro' },
      { id: 47, label: 'DESAFIO 7', text: 'O adiado sem motivo claro' },
      { id: 48, label: 'DESAFIO 8', text: 'O que já tentou começar +1 vez' },
      { id: 49, label: 'DESAFIO 9', text: 'O deixado para quando tivesse mais tempo' },
      { id: 50, label: 'DESAFIO 10', text: 'O que acha que não combina mais com você' },
    ],
  },
];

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

// Retorna a chave da semana atual (Domingo a Sábado) para a trava do Desencalhando Estante 2027
export const getCurrentSunSatWeekKey = () => {
  const now = new Date();
  const day = now.getDay(); // 0 = Domingo, 6 = Sábado
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - day);
  return `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
};
