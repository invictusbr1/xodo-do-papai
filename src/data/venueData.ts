const BASE = import.meta.env.BASE_URL;

export const WHATSAPP_NUMBER = '5521967701447';
export const PHONE_DISPLAY = '(21) 96770-1447';
export const INSTAGRAM_HANDLE = '@xodo_do_papai';
export const INSTAGRAM_URL = 'https://www.instagram.com/xodo_do_papai/';
export const ADDRESS_FULL =
  'Est. da Igreja Velha, 115 · Casa 2 · Vila Santa Alice · Xerém, Duque de Caxias · RJ · CEP 25250-310';

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  category: 'piscina' | 'jardins' | 'convivencia';
  categoryLabel: string;
  caption: string;
  span?: 'wide' | 'normal';
}

export const REAL_PHOTOS: GalleryPhoto[] = [
  {
    id: '01',
    src: `${BASE}fotos/piscina-ampla-1200.webp`,
    title: 'Piscina Ampla & Deck Ensolarado',
    category: 'piscina',
    categoryLabel: '01 · PISCINA',
    caption: 'Área de piscina generosa com sol o dia inteiro e vista para o verde de Xerém.',
    span: 'wide',
  },
  {
    id: '02',
    src: `${BASE}fotos/piscina-palmeiras-1200.webp`,
    title: 'Ilha Central & Palmeiras',
    category: 'piscina',
    categoryLabel: '01 · PISCINA',
    caption: 'Água cristalina com ilha paisagística e sombra natural das palmeiras.',
  },
  {
    id: '03',
    src: `${BASE}fotos/piscina-reflexos-1200.webp`,
    title: 'Reflexos da Manhã',
    category: 'piscina',
    categoryLabel: '01 · PISCINA',
    caption: 'Integração direta entre a casa principal, varanda e a área molhada.',
  },
  {
    id: '04',
    src: `${BASE}fotos/piscina-jardim-1200.webp`,
    title: 'Borda & Vegetação Tropical',
    category: 'piscina',
    categoryLabel: '01 · PISCINA',
    caption: 'Privacidade cercada por verde vivo em todos os ângulos.',
  },
  {
    id: '05',
    src: `${BASE}fotos/jardim-palmeiras-1200.webp`,
    title: 'Jardim das Palmeiras',
    category: 'jardins',
    categoryLabel: '02 · JARDINS',
    caption: 'Cenário natural perfeito para fotos, comemorações ao ar livre e descanso.',
  },
  {
    id: '06',
    src: `${BASE}fotos/caminho-jardim-1200.webp`,
    title: 'Caminho Arborizado',
    category: 'jardins',
    categoryLabel: '02 · JARDINS',
    caption: 'Espaço amplo para circular com tranquilidade com família e amigos.',
  },
  {
    id: '07',
    src: `${BASE}fotos/jardim-detalhes-1200.webp`,
    title: 'Paisagismo & Natureza',
    category: 'jardins',
    categoryLabel: '02 · JARDINS',
    caption: 'Cuidado nos detalhes em cada canteiro e folhagem do espaço.',
  },
  {
    id: '08',
    src: `${BASE}fotos/sinuca-1200.webp`,
    title: 'Área Coberta & Sinuca',
    category: 'convivencia',
    categoryLabel: '03 · CONVIVÊNCIA',
    caption: 'Mesa de sinuca oficial em área coberta para prolongar a resenha à sombra.',
    span: 'wide',
  },
  {
    id: '09',
    src: `${BASE}fotos/sala-tv-1200.webp`,
    title: 'Sala de Estar & Descanso',
    category: 'convivencia',
    categoryLabel: '03 · CONVIVÊNCIA',
    caption: 'Ambiente interno acolhedor para pausas, crianças descansarem ou reunir a família.',
  },
  {
    id: '10',
    src: `${BASE}fotos/sala-varanda-1200.webp`,
    title: 'Integração Sala & Varanda',
    category: 'convivencia',
    categoryLabel: '03 · CONVIVÊNCIA',
    caption: 'Conforto interno conectado direto à brisa da área externa.',
  },
  {
    id: '11',
    src: `${BASE}fotos/vista-entardecer-1200.webp`,
    title: 'O Entardecer na Serra',
    category: 'jardins',
    categoryLabel: '04 · ENTARDECER',
    caption: 'Quando o céu muda de cor em Xerém e o fim de tarde vira memória.',
    span: 'wide',
  },
];

export const RENTAL_FORMATS = [
  {
    id: 'diaria',
    label: 'Diária (Day-Use)',
    tag: 'MAIS PROCURADO',
    desc: 'Um dia inteiro de sol, piscina, sinuca e jardim privativo para sua família ou grupo.',
  },
  {
    id: 'fim-de-semana',
    label: 'Fim de Semana (Sex–Dom)',
    tag: 'PERNOITE',
    desc: 'Chegue na sexta, desconecte do ritmo da cidade e aproveite até domingo sem pressa.',
  },
  {
    id: 'festa-evento',
    label: 'Festa / Aniversário',
    tag: 'EVENTOS',
    desc: 'Cenário privativo para aniversários, chás, confraternizações e encontros especiais.',
  },
  {
    id: 'natal',
    label: 'Natal / Confraternização',
    tag: 'TEMPORADA',
    desc: 'Datas especiais de fim de ano para reunir a família toda em um refúgio exclusivo.',
  },
  {
    id: 'reveillon',
    label: 'Réveillon / Virada',
    tag: 'DATAS LIMITADAS',
    desc: 'Comece o ano cercado de verde, piscina e tranquilidade em Xerém.',
  },
];

export const VENUE_HIGHLIGHTS = [
  { label: 'EXCLUSIVIDADE', value: '100% Privativo', detail: 'O espaço inteiro reservado apenas para o seu grupo' },
  { label: 'LAZER', value: 'Piscina + Sinuca', detail: 'Piscina ampla com ilha de palmeiras e área coberta' },
  { label: 'LOCALIZAÇÃO', value: 'Xerém · RJ', detail: 'Acesso fácil em Vila Santa Alice, cercado pela serra' },
  { label: 'COMUNIDADE', value: '+5,9 mil', detail: 'Seguidores acompanhando cada temporada no Instagram' },
];

export const FAQS = [
  {
    q: 'O espaço é alugado de forma exclusiva para o meu grupo?',
    a: 'Sim! Em todas as modalidades (diária, fim de semana ou evento), o Espaço Xodó do Papai fica 100% privativo para você e seus convidados.',
  },
  {
    q: 'Como funciona a consulta de valores e disponibilidade?',
    a: 'Os valores variam conforme o formato escolhido (diária, fim de semana ou data comemorativa) e a quantidade de pessoas. Basta montar sua ideia no formulário acima que respondemos direto no WhatsApp com a proposta completa.',
  },
  {
    q: 'Posso visitar o espaço antes de fechar a reserva?',
    a: 'Com certeza! Agendamos visitas presenciais em Xerém pelo WhatsApp (21) 96770-1447 para você conhecer pessoalmente a piscina, os jardins e a área coberta.',
  },
  {
    q: 'Onde exatamente fica o Espaço Xodó do Papai?',
    a: 'Ficamos na Estrada da Igreja Velha, 115 · Casa 2 · Vila Santa Alice, em Xerém (Duque de Caxias – RJ), com fácil acesso e muito verde ao redor.',
  },
];
