"""Генерирует тестовый XML-фид в формате Inmobalia (data/sample-feed.xml).

Структура полей повторяет демо-фид Inmobalia (https://xml.inmobalia.com/inmoba/inmoba_demo.xml).
Фото — живые демо-фото Inmobalia и временные фото с Wikimedia Commons (public/img/props); объекты, цены и тексты выдуманы, только для прототипа.
Запуск: python scripts/make-sample-feed.py
"""

import json
import random
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POOL = json.loads((ROOT / 'scripts' / 'demo-images.json').read_text(encoding='utf-8'))
# обложки: фасады и живые фото из демо-фида Inmobalia; дальше интерьеры (локальные пути /img/props/...)
COVERS = POOL['exterior'] + POOL['inmobalia']
INTERIORS = POOL['interior']

random.seed(17)

# город/район из фида Inmobalia → координаты центра и ценовой уровень
TOWNS = [
    # (cityname, subarea, lat, lng, price_factor)
    ('Málaga', 'Centro', 36.7213, -4.4214, 1.1),
    ('Torremolinos', 'La Carihuela', 36.6206, -4.4997, 0.95),
    ('Benalmádena', 'Benalmádena Costa', 36.5989, -4.5168, 1.0),
    ('Fuengirola', 'Los Boliches', 36.5398, -4.6247, 0.95),
    ('Rincón de la Victoria', 'La Cala del Moral', 36.7167, -4.2779, 0.85),
    ('Marbella', 'Golden Mile', 36.5101, -4.8825, 2.4),
    ('Marbella', 'Puerto Banús', 36.4877, -4.9530, 2.6),
    ('Estepona', 'New Golden Mile', 36.4256, -5.1462, 1.5),
    ('Marbella', 'San Pedro de Alcántara', 36.4859, -4.9932, 1.6),
    ('Benahavís', 'La Quinta', 36.5232, -5.0459, 2.2),
    ('Nerja', 'Burriana', 36.7581, -3.8740, 1.0),
    ('Frigiliana', 'Pueblo', 36.7900, -3.8957, 0.8),
    ('Torrox', 'Torrox Costa', 36.7290, -3.9550, 0.75),
    ('Vélez-Málaga', 'Torre del Mar', 36.7406, -4.0919, 0.8),
    ('Vélez-Málaga', 'Centro', 36.7807, -4.1003, 0.65),
]

TYPES = [
    # (type_en, category, beds range, m2 range, base price per m2)
    ('Apartment', 'Apartments', (1, 3), (55, 120), 3800),
    ('Penthouse', 'Apartments', (2, 4), (90, 180), 4600),
    ('Ground Floor Apartment', 'Apartments', (1, 3), (60, 130), 3600),
    ('Town House', 'Houses', (3, 4), (130, 220), 3300),
    ('Villa', 'Houses', (3, 6), (200, 520), 4200),
    ('Studio', 'Apartments', (0, 0), (35, 50), 4000),
]
TYPE_RU = {
    'Apartment': ('Квартира', 'Apartamento'),
    'Penthouse': ('Пентхаус', 'Ático'),
    'Ground Floor Apartment': ('Квартира на первом этаже', 'Planta baja'),
    'Town House': ('Таунхаус', 'Adosado'),
    'Villa': ('Вилла', 'Villa'),
    'Studio': ('Студия', 'Estudio'),
}
OPTIONS = [
    ('Sea view', '41'), ('Mountain view', '43'), ('Pool view', '63'), ('Panoramic view', '64'),
    ('Close to sea / beach', '78'), ('Close to golf', '79'), ('Close to shops', '101'), ('Close to schools', '104'),
    ('Air conditioning', '6'), ('Fully furnished', '9'), ('Brand new', '27'), ('Excellent condition', '91'),
    ('Barbeque', '29'), ('Double glazing', '25'), ('Lift', '12'), ('Storage room', '14'),
]
GARAGE = [('Private', '1'), ('Communal', '2'), ('Carport', '6'), ('None', '0')]
GARDEN = [('Private', '3'), ('Communal', '2'), ('None', '0')]
POOL = [('Private', '3'), ('Communal', '4'), ('None', '0')]
ORIENT = ['South', 'South/West', 'East', 'West', 'North/East', 'South/East']

FEATURE_RU = {
    'Sea view': 'вид на море', 'Mountain view': 'вид на горы', 'Panoramic view': 'панорамный вид',
    'Close to sea / beach': 'рядом с пляжем', 'Close to golf': 'рядом с гольф-полем',
    'Brand new': 'новый объект', 'Fully furnished': 'с мебелью',
}


def sub(parent, tag, text=None, **attrib):
    e = ET.SubElement(parent, tag, {k: str(v) for k, v in attrib.items()})
    if text is not None:
        e.text = str(text)
    return e


def describe(t_ru, beds, m2, sub_area, city, opts):
    extras = [FEATURE_RU[o] for o in opts if o in FEATURE_RU][:3]
    bed_txt = 'студия' if beds == 0 else f'{beds} спальни' if beds < 5 else f'{beds} спален'
    lines = [
        f'{t_ru} {m2} м² в районе {sub_area}, {city}: {bed_txt}, светлые комнаты и продуманная планировка.',
        'Рядом магазины, рестораны и транспорт; до моря и центра несколько минут.',
    ]
    if extras:
        lines.append('Особенности: ' + ', '.join(extras) + '.')
    lines.append('Пример описания для прототипа — на рабочем сайте здесь будет текст из CRM, переведённый на русский.')
    return ' '.join(lines)


def main():
    root = ET.Element('properties')
    n = 0
    for ti, (city, sub_area, lat, lng, factor) in enumerate(TOWNS):
        count = 4 if factor >= 1.5 else 3
        for k in range(count):
            n += 1
            ttype, cat, (b0, b1), (m0, m1), ppm = random.choice(TYPES if factor >= 1.4 else TYPES[:4] + [TYPES[5]])
            beds = random.randint(b0, b1)
            m2 = random.randint(m0, m1)
            price = int(round(m2 * ppm * factor * random.uniform(0.85, 1.15), -4))
            ref = f'MC-{1000 + n}'
            p = sub(root, 'property')
            sub(p, 'reference', ref)
            sub(p, 'client_ref_num', ref)
            sub(p, 'dt_create_date', f'2026-{random.randint(6, 11):02d}-{random.randint(1, 28):02d}')
            sub(p, 'dt_last_updated', f'2026-11-{random.randint(1, 16):02d} 10:00:00')
            sub(p, 'is_new_property', int(random.random() < 0.25))
            sub(p, 'is_exclusive', int(random.random() < 0.2))
            sub(p, 'is_featured', int(random.random() < 0.3))
            sub(p, 'is_luxury', int(price > 1_200_000))
            sub(p, 'is_for_sale', 1)
            sub(p, 'is_sold', 0)
            sub(p, 'is_for_rent', 0)
            sub(p, 'propertytype', ttype, id=TYPES.index(next(t for t in TYPES if t[0] == ttype)) + 1)
            sub(p, 'propertycategory', cat)
            sub(p, 'country', 'Spain', id=6)
            sub(p, 'province', 'Malaga', id=7)
            sub(p, 'cityname', city, id=100 + ti)
            sub(p, 'subarea', sub_area, id=700 + ti)
            sub(p, 'postcode', '29' + str(random.randint(100, 799)))
            sub(p, 'community', random.choice([60, 90, 120, 150, 220, 300]) * 1.0)
            sub(p, 'ibi', random.randint(300, 2500) * 1.0)
            sub(p, 'tr_orientation', random.choice(ORIENT))
            sub(p, 'mts_build', float(m2))
            sub(p, 'mts_plot', float(random.randint(300, 1500)) if cat == 'Houses' else 0.0)
            sub(p, 'mts_terrace', float(random.randint(8, 80)))
            sub(p, 'nr_bedrooms', beds)
            sub(p, 'nr_bathrooms', max(1, beds - random.randint(0, 1)))
            g = random.choice(GARAGE)
            sub(p, 'tr_garage', g[0], id=g[1])
            gd = random.choice(GARDEN if cat == 'Houses' else GARDEN[1:])
            sub(p, 'tr_garden', gd[0], id=gd[1])
            pl = random.choice(POOL)
            sub(p, 'tr_pool', pl[0], id=pl[1])
            sub(p, 'dt_construction_year', random.randint(1975, 2025))
            sub(p, 'selling_price_eur', price)
            sub(p, 'selling_price', price, currency='eur')
            imgs = sub(p, 'images')
            pics = [COVERS[n % len(COVERS)]] + random.sample(INTERIORS, random.randint(5, 9))
            for j, u in enumerate(pics):
                sub(imgs, 'image', f'{ref}_{j + 1}.jpg', url=u)
            sub(p, 'latitude', round(lat + random.uniform(-0.012, 0.012), 6))
            sub(p, 'longitude', round(lng + random.uniform(-0.015, 0.015), 6))
            sub(p, 'agency_id', 10)
            opts = random.sample(OPTIONS, random.randint(4, 9))
            o = sub(p, 'options')
            for name, oid in opts:
                sub(o, 'option', name, type=oid)
            t_ru, t_es = TYPE_RU[ttype]
            d = sub(p, 'descriptions')
            sub(d, 'short_description', f'{ttype} for sale in {sub_area}, {city}', lang='en')
            sub(d, 'long_description', f'{ttype} for sale in {sub_area}, {city}. Sample text for the prototype.', lang='en')
            sub(d, 'short_description', f'{t_es} en venta en {sub_area}, {city}', lang='es')
            sub(d, 'long_description', f'{t_es} en venta en {sub_area}, {city}. Texto de ejemplo.', lang='es')
            # русский текст на рабочем сайте появится через автоперевод; здесь — сразу, для превью
            sub(d, 'short_description', f'{t_ru} в продаже, {sub_area}, {city}', lang='ru')
            sub(d, 'long_description', describe(t_ru, beds, m2, sub_area, city, [x[0] for x in opts]), lang='ru')
            if random.random() < 0.3:
                links = sub(p, 'links')
                sub(links, 'link', 'Виртуальный тур', lang='all', type='virtualtour', url='https://www.inmobalia.com/')
    ET.indent(root)
    out = ROOT / 'data' / 'sample-feed.xml'
    ET.ElementTree(root).write(out, encoding='utf-8', xml_declaration=True)
    print(f'{n} объектов → {out}')


if __name__ == '__main__':
    main()
