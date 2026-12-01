export type ChapterId = 'todos' | 'piscina' | 'jardins' | 'convivencia';

export interface PhotoItem {
  id: string;
  number: string;
  src: string;
  alt: string;
  caption: string;
  chapter: Exclude<ChapterId, 'todos'> | 'abertura' | 'fechamento';
  aspect: 'wide' | 'tall' | 'square';
}

export interface ChapterMeta {
  id: Exclude<ChapterId, 'todos'>;
  index: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
}

export interface PlanningStep {
  number: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const BRAND = {
  name: 'Espaço Xodó do Papai',
  shortName: 'Xodó do Papai',
  locationShort: 'Xerém · Duque de Caxias, RJ',
  topBarText: 'Piscina, verde e tempo para estar junto · Diárias, Temporadas e Eventos em Xerém, RJ',
  whatsappNumber: '5521967701447',
  phoneDisplay: '(21) 96770-1447',
  instagramHandle: '@xodo_do_papai',
  instagramUrl: 'https://www.instagram.com/xodo_do_papai/',
  legalName: '66.010.064 CAIQUE CARDOSO VITORINO',
  cnpj: '66.010.064/0001-81',
  address: 'Est. da Igreja Velha, 115 · Casa 2 · Vila Santa Alice · Duque de Caxias · RJ · CEP 25250-310',
  followersBadge: '+5,9 mil seguidores no Instagram',
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    'Olá! Conheci o Espaço Xodó do Papai pelo site e gostaria de consultar datas e condições.';
  const text = encodeURIComponent(message ?? defaultMsg);
  return `https://wa.me/${BRAND.whatsappNumber}?text=${text}`;
}

export const MARQUEE_ITEMS = [
  'UM DIA DE SOL',
  'GENTE QUERIDA',
  'TEMPO SEM PRESSA',
  'BOAS LEMBRANÇAS',
  'REFÚGIO EM XERÉM · RJ',
  'DIÁRIAS · TEMPORADAS · EVENTOS',
] as const;

export const PHOTOS: readonly PhotoItem[] = [
  {
    id: 'capa-nascer-do-sol',
    number: '01 / 12',
    src: './fotos/capa-nascer-do-sol-1200.webp',
    alt: 'Nascer do sol refletido na piscina do Espaço Xodó do Papai em meio às árvores',
    caption: 'Uma pergunta. Um lugar para descobrir.',
    chapter: 'abertura',
    aspect: 'tall',
  },
  {
    id: 'piscina-palmeiras',
    number: '02 / 12',
    src: './fotos/piscina-palmeiras-1200.webp',
    alt: 'Piscina azul cercada por palmeiras e jardim ensolarado no Xodó do Papai',
    caption: 'Água, sol e um convite para ficar.',
    chapter: 'piscina',
    aspect: 'wide',
  },
  {
    id: 'piscina-ampla',
    number: '03 / 12',
    src: './fotos/piscina-ampla-1200.webp',
    alt: 'Vista ampla da piscina e área externa rodeada de natureza',
    caption: 'Seu próximo dia de sol pode começar aqui.',
    chapter: 'piscina',
    aspect: 'square',
  },
  {
    id: 'piscina-jardim',
    number: '04 / 12',
    src: './fotos/piscina-jardim-1200.webp',
    alt: 'Piscina integrada ao gramado verde e paisagismo tropical',
    caption: 'O verde faz parte do cenário.',
    chapter: 'piscina',
    aspect: 'square',
  },
  {
    id: 'piscina-reflexos',
    number: '05 / 12',
    src: './fotos/piscina-reflexos-1200.webp',
    alt: 'Reflexos do céu e das palmeiras na água cristalina da piscina',
    caption: 'Um outro ângulo para se apaixonar.',
    chapter: 'piscina',
    aspect: 'wide',
  },
  {
    id: 'jardim-palmeiras',
    number: '06 / 12',
    src: './fotos/jardim-palmeiras-1200.webp',
    alt: 'Jardim arborizado com palmeiras e sombra refrescante em Xerém',
    caption: 'Um respiro entre um mergulho e outro.',
    chapter: 'jardins',
    aspect: 'wide',
  },
  {
    id: 'caminho-jardim',
    number: '07 / 12',
    src: './fotos/caminho-jardim-1200.webp',
    alt: 'Caminho entre folhagens e gramado no Espaço Xodó do Papai',
    caption: 'Caminhos que convidam a ir sem pressa.',
    chapter: 'jardins',
    aspect: 'square',
  },
  {
    id: 'jardim-detalhes',
    number: '08 / 12',
    src: './fotos/jardim-detalhes-1200.webp',
    alt: 'Detalhes naturais do paisagismo e flores do jardim',
    caption: 'Pequenos detalhes. Outra sensação.',
    chapter: 'jardins',
    aspect: 'square',
  },
  {
    id: 'sinuca',
    number: '09 / 12',
    src: './fotos/sinuca-1200.webp',
    alt: 'Mesa de sinuca com tecido vermelho em área coberta e arejada',
    caption: 'A conversa continua em volta da mesa.',
    chapter: 'convivencia',
    aspect: 'wide',
  },
  {
    id: 'sala-varanda',
    number: '10 / 12',
    src: './fotos/sala-varanda-1200.webp',
    alt: 'Sala acolhedora com sofás, cortinas claras e abertura para a varanda',
    caption: 'Um cantinho para estar junto.',
    chapter: 'convivencia',
    aspect: 'square',
  },
  {
    id: 'sala-tv',
    number: '11 / 12',
    src: './fotos/sala-tv-1200.webp',
    alt: 'Sala interna confortável com sofá, tapete, cortinas claras e TV',
    caption: 'Entre lá fora e um momento de descanso.',
    chapter: 'convivencia',
    aspect: 'square',
  },
  {
    id: 'vista-entardecer',
    number: '12 / 12',
    src: './fotos/vista-entardecer-1200.webp',
    alt: 'Vista da varanda para o jardim e a piscina sob o céu rosado do entardecer',
    caption: 'O mesmo lugar ganha outra luz.',
    chapter: 'fechamento',
    aspect: 'wide',
  },
] as const;

export const CHAPTERS: readonly ChapterMeta[] = [
  {
    id: 'piscina',
    index: '01',
    eyebrow: '01 / A VONTADE DE MERGULHAR',
    title: 'Um dia azul.',
    highlight: 'O resto pode esperar.',
    description:
      'A piscina ganha a companhia das palmeiras, dos reflexos e de muito verde. Um cenário para imaginar o seu próximo encontro.',
  },
  {
    id: 'jardins',
    index: '02',
    eyebrow: '02 / UM RESPIRO NO VERDE',
    title: 'Aqui, até o caminho',
    highlight: 'faz parte do passeio.',
    description:
      'Jardins, folhagens e outros ângulos do Xodó. Dê uma volta pelas fotos e escolha o seu cantinho favorito.',
  },
  {
    id: 'convivencia',
    index: '03',
    eyebrow: '03 / MAIS JEITOS DE ESTAR JUNTO',
    title: 'Uma partida. Uma conversa.',
    highlight: 'Sem olhar a hora.',
    description:
      'Da sinuca aos ambientes internos, a visita pelas fotos continua. Fale com a equipe para combinar os espaços e as condições do seu encontro.',
  },
] as const;

export const PLANNING_STEPS: readonly PlanningStep[] = [
  {
    number: '01',
    title: 'Escolha um período.',
    description:
      'Informe a data ou os dias que você gostaria de consultar — seja uma diária, um fim de semana ou uma celebração especial.',
  },
  {
    number: '02',
    title: 'Imagine a companhia.',
    description:
      'Conte o motivo do encontro e a estimativa de pessoas. Sua ideia ainda pode estar começando.',
  },
  {
    number: '03',
    title: 'Combine os detalhes.',
    description:
      'Consulte formatos, horários, valores e quais áreas estão incluídas na proposta personalizada para o seu grupo.',
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Como consultar uma data ou um orçamento?',
    answer:
      'Chame no WhatsApp (21) 96770-1447 e informe o período desejado, a estimativa de pessoas e o que você quer organizar. A equipe informa disponibilidade, valores e condições.',
  },
  {
    question: 'Posso consultar um período de sexta a domingo?',
    answer:
      'Sim, você pode enviar essa ideia para a equipe. Os formatos de uso, a possibilidade de pernoite, os horários e o que está incluído precisam ser combinados na proposta para o período desejado.',
  },
  {
    question: 'Como saber o que está incluído?',
    answer:
      'Conte como você pretende aproveitar o espaço. Confirme com a equipe as áreas, a estrutura e as condições de uso incluídas na sua proposta.',
  },
  {
    question: 'Como conhecer o espaço e combinar a chegada?',
    answer:
      'Fale com a equipe pelo WhatsApp ou pelo Instagram @xodo_do_papai para consultar visitas agendadas e receber as orientações de acesso até Xerém, Duque de Caxias - RJ.',
  },
] as const;
