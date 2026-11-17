// Лёгкий список объектов для страниц, которые собираются в браузере (сравнение, избранное)
import { getProperties, formatPrice } from '../../lib/feed';

export async function GET() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const list = (await getProperties()).map((p) => ({
    ref: p.ref,
    href: `${base}/property/${p.slug}/`,
    title: p.title,
    img: p.images[0],
    images: p.images.slice(0, 12),
    desc: p.description.length > 220 ? `${p.description.slice(0, p.description.lastIndexOf(' ', 220))}…` : p.description,
    price: p.price,
    priceText: formatPrice(p.price),
    type: p.type,
    place: [p.areaName, p.regionName].filter((x, i, a) => x && a.indexOf(x) === i).join(' · '),
    beds: p.beds,
    baths: p.baths,
    built: p.built,
    plot: p.plot,
    terrace: p.terrace,
    year: p.year,
    pool: p.pool,
    garden: p.garden,
    garage: p.garage,
    features: p.features,
    community: p.community,
  }));
  return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } });
}
