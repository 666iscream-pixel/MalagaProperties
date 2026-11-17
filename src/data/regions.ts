// Три региона по 5 районов (как в шаблоне Houzez: регион → 5 городов).
// match — как объекты из фида Inmobalia попадают в район: сначала по subarea, потом по cityname.
export interface Area {
  slug: string;
  name: string;
  image: string;
  lead: string;
  match: { cities?: string[]; subareas?: string[] };
}

export interface Region {
  slug: string;
  name: string;
  lead: string;
  areas: Area[];
}

export const regions: Region[] = [
  {
    slug: 'malaga',
    name: 'Малага',
    lead: 'Столица Коста-дель-Соль и курортные города рядом: аэропорт, море, вся инфраструктура.',
    areas: [
      {
        slug: 'malaga-centro',
        name: 'Малага',
        image: '/img/areas/malaga-centro.jpg',
        lead: 'Город с историческим центром, портом и пляжами в черте города.',
        match: { cities: ['Málaga', 'Malaga'] },
      },
      {
        slug: 'torremolinos',
        name: 'Торремолинос',
        image: '/img/areas/torremolinos.jpg',
        lead: 'Пляжи Ла-Каригуэла и Бахондильо, 10 минут до аэропорта.',
        match: { cities: ['Torremolinos'] },
      },
      {
        slug: 'benalmadena',
        name: 'Бенальмадена',
        image: '/img/areas/benalmadena.jpg',
        lead: 'Яхтенная марина, канатная дорога и спокойные жилые районы.',
        match: { cities: ['Benalmádena', 'Benalmadena'] },
      },
      {
        slug: 'fuengirola',
        name: 'Фуэнхирола',
        image: '/img/areas/fuengirola.jpg',
        lead: 'Длинная набережная, вся инфраструктура и поезд до Малаги.',
        match: { cities: ['Fuengirola'] },
      },
      {
        slug: 'rincon-de-la-victoria',
        name: 'Ринкон-де-ла-Виктория',
        image: '/img/areas/rincon-de-la-victoria.jpg',
        lead: 'Тихий семейный курорт к востоку от Малаги.',
        match: { cities: ['Rincón de la Victoria', 'Rincon de la Victoria'] },
      },
    ],
  },
  {
    slug: 'marbella',
    name: 'Марбелья',
    lead: 'Самый статусный регион побережья: виллы, гольф-поля и марины.',
    areas: [
      {
        slug: 'marbella',
        name: 'Марбелья',
        image: '/img/areas/marbella.jpg',
        lead: 'Старый город, Золотая миля и лучшие пляжи побережья.',
        match: { cities: ['Marbella'] },
      },
      {
        slug: 'puerto-banus',
        name: 'Пуэрто-Банус',
        image: '/img/areas/puerto-banus.jpg',
        lead: 'Марина с яхтами, бутики и Нуэва-Андалусия.',
        match: { subareas: ['Puerto Banús', 'Puerto Banus', 'Nueva Andalucía', 'Nueva Andalucia'] },
      },
      {
        slug: 'estepona',
        name: 'Эстепона',
        image: '/img/areas/estepona.jpg',
        lead: 'Растущий город с новостройками и набережной.',
        match: { cities: ['Estepona'] },
      },
      {
        slug: 'san-pedro-de-alcantara',
        name: 'Сан-Педро-де-Алькантара',
        image: '/img/areas/san-pedro-de-alcantara.jpg',
        lead: 'Уютный городок между Марбельей и Эстепоной.',
        match: { subareas: ['San Pedro de Alcántara', 'San Pedro de Alcantara'] },
      },
      {
        slug: 'benahavis',
        name: 'Бенаавис',
        image: '/img/areas/benahavis.jpg',
        lead: 'Горная деревня, закрытые комплексы и гольф.',
        match: { cities: ['Benahavís', 'Benahavis'] },
      },
    ],
  },
  {
    slug: 'nerja',
    name: 'Нерха',
    lead: 'Восточная часть побережья: белые деревни, бухты и более доступные цены.',
    areas: [
      {
        slug: 'nerja',
        name: 'Нерха',
        image: '/img/areas/nerja.jpg',
        lead: 'Балкон Европы, скалистые бухты и пляж Буррьяна.',
        match: { cities: ['Nerja'] },
      },
      {
        slug: 'frigiliana',
        name: 'Фрихилиана',
        image: '/img/areas/frigiliana.jpg',
        lead: 'Одна из самых красивых белых деревень Андалусии.',
        match: { cities: ['Frigiliana'] },
      },
      {
        slug: 'torrox',
        name: 'Торрокс',
        image: '/img/areas/torrox.jpg',
        lead: 'Мягкий климат круглый год и пляжи Торрокс-Коста.',
        match: { cities: ['Torrox'] },
      },
      {
        slug: 'torre-del-mar',
        name: 'Торре-дель-Мар',
        image: '/img/areas/torre-del-mar.jpg',
        lead: 'Пляжный городок с длинной набережной.',
        match: { subareas: ['Torre del Mar'] },
      },
      {
        slug: 'velez-malaga',
        name: 'Велес-Малага',
        image: '/img/areas/velez-malaga.jpg',
        lead: 'Столица Аксаркии: крепость, рынок и доступные цены.',
        match: { cities: ['Vélez-Málaga', 'Velez-Malaga'] },
      },
    ],
  },
];

export const areas = regions.flatMap((r) => r.areas.map((a) => ({ ...a, region: r })));

export function findArea(slug: string) {
  return areas.find((a) => a.slug === slug);
}
