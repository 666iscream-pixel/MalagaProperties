// Каталог из XML-фида Inmobalia.
// Источник: INMOBALIA_FEED_URL (ссылка из CRM: Setup → Website Feed), иначе тестовый data/sample-feed.xml.
// Фид читается при сборке; на рабочем сайте сборка будет перезапускаться по расписанию (раз в час),
// поэтому новые объекты появляются, а проданные исчезают сами.
import { readFile } from 'node:fs/promises';
import { XMLParser } from 'fast-xml-parser';
import { areas } from '../data/regions';

export interface Property {
  ref: string;
  slug: string;
  title: string;
  description: string;
  type: string;
  typeKey: string;
  category: string;
  city: string;
  subarea: string;
  areaSlug: string | null;
  areaName: string;
  regionSlug: string | null;
  regionName: string;
  price: number;
  beds: number;
  baths: number;
  built: number;
  plot: number;
  terrace: number;
  year: number | null;
  orientation: string;
  community: number;
  ibi: number;
  garage: string;
  garden: string;
  pool: string;
  features: string[];
  images: string[];
  lat: number | null;
  lng: number | null;
  isNew: boolean;
  isExclusive: boolean;
  isFeatured: boolean;
  isLuxury: boolean;
  updated: string;
  created: string;
  tour: string | null;
  video: string | null;
  files: { name: string; url: string }[];
}

const TYPE_RU: Record<string, string> = {
  Apartment: 'Квартира',
  Penthouse: 'Пентхаус',
  'Ground Floor Apartment': 'Квартира на первом этаже',
  'Town House': 'Таунхаус',
  'Semi-Detached House': 'Дом на две семьи',
  Villa: 'Вилла',
  Studio: 'Студия',
  Duplex: 'Дуплекс',
  Plot: 'Участок',
};

const FEATURE_RU: Record<string, string> = {
  'Sea view': 'Вид на море',
  'Mountain view': 'Вид на горы',
  'Pool view': 'Вид на бассейн',
  'Panoramic view': 'Панорамный вид',
  'Golf view': 'Вид на гольф-поле',
  'Garden view': 'Вид на сад',
  'Close to sea / beach': 'Рядом с пляжем',
  'Close to golf': 'Рядом с гольф-полем',
  'Close to shops': 'Рядом магазины',
  'Close to schools': 'Рядом школы',
  'Close to town': 'Рядом центр',
  'Air conditioning': 'Кондиционер',
  'Fully furnished': 'С мебелью',
  'Brand new': 'Новый объект',
  'Excellent condition': 'Отличное состояние',
  'Good condition': 'Хорошее состояние',
  Barbeque: 'Барбекю',
  'Double glazing': 'Двойные стеклопакеты',
  Lift: 'Лифт',
  'Storage room': 'Кладовая',
  'Front line beach': 'Первая линия пляжа',
  'Front line golf': 'Первая линия гольфа',
};

const AMENITY_RU: Record<string, string> = {
  Private: 'частный',
  Communal: 'общий',
  Carport: 'навес',
  None: '',
};

const ORIENT_RU: Record<string, string> = {
  North: 'Север', South: 'Юг', East: 'Восток', West: 'Запад',
  'North/East': 'Северо-восток', 'North/West': 'Северо-запад', 'South/East': 'Юго-восток', 'South/West': 'Юго-запад',
};

export const typeLabel = (t: string) => TYPE_RU[t] ?? t;

const asArray = <T,>(v: T | T[] | undefined): T[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const num = (v: unknown) => {
  const n = Number(typeof v === 'object' && v !== null ? (v as Record<string, unknown>)['#text'] : v);
  return Number.isFinite(n) ? n : 0;
};
const text = (v: unknown): string =>
  typeof v === 'object' && v !== null ? String((v as Record<string, unknown>)['#text'] ?? '') : v == null ? '' : String(v);

function pickLang(list: unknown, langs = ['ru', 'en', 'es']) {
  const items = asArray(list as Record<string, unknown>[]);
  for (const l of langs) {
    const hit = items.find((i) => i?.['@_lang'] === l && text(i).trim());
    if (hit) return text(hit).trim();
  }
  return items.map(text).find((s) => s.trim()) ?? '';
}

function assignArea(city: string, subarea: string) {
  const bySub = areas.find((a) => a.match.subareas?.some((s) => s.toLowerCase() === subarea.toLowerCase()));
  if (bySub) return bySub;
  return areas.find((a) => a.match.cities?.some((c) => c.toLowerCase() === city.toLowerCase())) ?? null;
}

async function loadXml() {
  const remote = import.meta.env.INMOBALIA_FEED_URL || process.env.INMOBALIA_FEED_URL;
  if (remote) {
    const res = await fetch(remote);
    if (!res.ok) throw new Error(`Фид Inmobalia недоступен: ${res.status}`);
    return res.text();
  }
  return readFile(new URL('../../data/sample-feed.xml', import.meta.url), 'utf-8');
}

let cache: Property[] | null = null;

export async function getProperties(): Promise<Property[]> {
  if (cache) return cache;
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', parseTagValue: false });
  const doc = parser.parse(await loadXml());
  const raw = asArray(doc?.properties?.property) as Record<string, any>[];

  const list = raw
    .filter((p) => text(p.is_for_sale) === '1' && text(p.is_sold) !== '1')
    .map((p): Property => {
      const ref = text(p.reference);
      const city = text(p.cityname);
      const subarea = text(p.subarea);
      const area = assignArea(city, subarea);
      const typeKey = text(p.propertytype);
      const descs = p.descriptions ?? {};
      const options = asArray(p.options?.option).map(text);
      const links = asArray(p.links?.link) as Record<string, any>[];
      const htmls = asArray(p.htmls?.html) as Record<string, any>[];
      const files = asArray(p.files?.file) as Record<string, any>[];
      const video = htmls.find((h) => h['@_type'] === 'video');
      const videoSrc = video ? (text(video.html_code).match(/src="([^"]+)"/)?.[1] ?? null) : null;
      const lat = num(p.latitude);
      const lng = num(p.longitude);
      return {
        ref,
        slug: ref.toLowerCase(),
        title: pickLang(descs.short_description) || `${typeLabel(typeKey)} в ${city}`,
        description: pickLang(descs.long_description),
        type: typeLabel(typeKey),
        typeKey,
        category: text(p.propertycategory),
        city,
        subarea,
        areaSlug: area?.slug ?? null,
        areaName: area?.name ?? city,
        regionSlug: area?.region.slug ?? null,
        regionName: area?.region.name ?? '',
        price: num(p.selling_price_eur) || num(p.selling_price),
        beds: num(p.nr_bedrooms),
        baths: num(p.nr_bathrooms),
        built: num(p.mts_build),
        plot: num(p.mts_plot),
        terrace: num(p.mts_terrace),
        year: num(p.dt_construction_year) || null,
        orientation: ORIENT_RU[text(p.tr_orientation)] ?? text(p.tr_orientation),
        community: num(p.community),
        ibi: num(p.ibi),
        garage: AMENITY_RU[text(p.tr_garage)] ?? text(p.tr_garage),
        garden: AMENITY_RU[text(p.tr_garden)] ?? text(p.tr_garden),
        pool: AMENITY_RU[text(p.tr_pool)] ?? text(p.tr_pool),
        features: options.map((o) => FEATURE_RU[o] ?? o),
        // в тестовом фиде часть фото лежит на сайте (/img/...), учитываем подпапку превью
        images: asArray(p.images?.image)
          .map((i: any) => i['@_url'] as string)
          .filter(Boolean)
          .map((u) => (u.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + u : u)),
        lat: lat || null,
        lng: lng || null,
        isNew: text(p.is_new_property) === '1',
        isExclusive: text(p.is_exclusive) === '1',
        isFeatured: text(p.is_featured) === '1',
        isLuxury: text(p.is_luxury) === '1',
        updated: text(p.dt_last_updated),
        created: text(p.dt_create_date),
        tour: links.find((l) => l['@_type'] === 'virtualtour')?.['@_url'] ?? null,
        video: videoSrc,
        files: files.map((f) => ({ name: text(f), url: f['@_url'] })).filter((f) => f.url),
      };
    })
    .filter((p) => p.price > 0 && p.images.length > 0);

  cache = list;
  return list;
}

export function objects(n: number) {
  const m10 = n % 10, m100 = n % 100;
  const w = m10 === 1 && m100 !== 11 ? 'объект' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'объекта' : 'объектов';
  return `${n} ${w}`;
}

export const formatPrice = (n: number) => `${new Intl.NumberFormat('ru-RU').format(n)} €`;

// упрощённые «похожие»: тот же район или регион, близкая цена и тип
export function similarTo(p: Property, all: Property[], n = 3) {
  return all
    .filter((x) => x.ref !== p.ref)
    .map((x) => {
      let score = 0;
      if (x.areaSlug && x.areaSlug === p.areaSlug) score += 3;
      else if (x.regionSlug && x.regionSlug === p.regionSlug) score += 1.5;
      if (x.category === p.category) score += 1;
      score -= Math.abs(Math.log(x.price / p.price));
      return { x, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.x);
}
