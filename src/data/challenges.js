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

export const getCurrentSunSatWeekKey = () => {
  const now = new Date();
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - now.getDay());
  return `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
};
