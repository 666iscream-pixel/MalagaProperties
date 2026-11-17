// Контакты и ссылки Malaga Community (те же, что на лендинге аренды)
export const site = {
  name: 'Malaga Community',
  phone: '+34 633 123 856',
  whatsapp: '34633123856',
  telegram: 'Alexander_Brailovskiy',
  instagram: 'https://www.instagram.com/arenda_kvartir_malaga_madrid/',
  tiktok: 'https://www.tiktok.com/@arenda_malaga_madrid',
  facebook: 'https://www.facebook.com/arenda.kvartir.malaga.provincia',
  address: 'Pl. de la Solidaridad, 12, 5ª planta, 29006 Málaga',
  mapEmbed: 'https://maps.google.com/maps?cid=3333495740030976029&output=embed&hl=ru',
  googleMaps: 'https://maps.google.com/?cid=3333495740030976029',
  // карточка Google Maps сразу на вкладке «Отзывы»
  googleReviews:
    'https://www.google.com/maps/place/MALAGA+COMMUNITY/@36.7136515,-4.435036,17z/data=!3m1!5s0xd72f75f39fddc63:0x6406f20421786547!4m8!3m7!1s0xd72f724378b3d89:0x2e42f4b6c4d3001d!8m2!3d36.7136472!4d-4.4324664!9m1!1b1!16s%2Fg%2F11wh6xyy73',
  // лендинг аренды
  rentUrl: 'https://mcomunity.netlify.app/',
};

// адрес внутри сайта с учётом подпапки, если сайт лежит не в корне
export function url(p: string) {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + p;
}

export function wa(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function tg(text: string) {
  return `https://t.me/${site.telegram}?text=${encodeURIComponent(text)}`;
}

export const tel = `tel:${site.phone.replace(/\s/g, '')}`;
