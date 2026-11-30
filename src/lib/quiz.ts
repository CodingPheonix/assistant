import type { DestinationEntry } from '@/types/quiz';

export const DESTINATIONS: DestinationEntry[] = [
  {
    id: 'dal_lake_srinagar',
    name: 'Dal Lake, Srinagar',
    region: 'Jammu & Kashmir',
    category: 'hill_areas',
    file: 'dal_lake_srinagar.webp',
    searchQuery: 'Dal Lake Srinagar Kashmir famous shikara floating gardens',
    fallbackClue:
      'Known as the Jewel in the Crown of Kashmir, this urban lake is famous for wooden shikaras and floating gardens.',
    fallbackFact:
      'Dal Lake features vibrant floating vegetable markets and centuries-old houseboats.',
  },
  {
    id: 'gulmarg',
    name: 'Gulmarg',
    region: 'Jammu & Kashmir',
    category: 'hill_areas',
    file: 'gulmarg.webp',
    searchQuery: 'Gulmarg Kashmir gondola ski resort Pir Panjal',
    fallbackClue:
      'Meaning "Meadow of Flowers," this Himalayan ski destination is home to one of the highest cable cars in the world.',
    fallbackFact:
      'The Gulmarg Gondola reaches nearly 4,000 meters up Mount Apharwat in the Pir Panjal range.',
  },
  {
    id: 'kufri',
    name: 'Kufri',
    region: 'Himachal Pradesh',
    category: 'hill_areas',
    file: 'horse_riding_kufri.webp',
    searchQuery: 'Kufri Shimla Himachal Pradesh horse riding Mahasu Peak',
    fallbackClue:
      'Just uphill from Shimla, visitors ride horses up steep forest trails to reach Mahasu Peak here.',
    fallbackFact:
      'Kufri gets its name from "Kufr," meaning lake in the local Himachal dialect.',
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling',
    region: 'West Bengal',
    category: 'hill_areas',
    file: 'mall_market_darjeeling.webp',
    searchQuery: 'Darjeeling Mall Road Chowrasta West Bengal tea Kanchenjunga',
    fallbackClue:
      'Famous for its heritage mountain railway, aromatic tea estates, and the bustling Chowrasta promenade shown here.',
    fallbackFact:
      'Darjeeling’s Mall Road (Chowrasta) is a vehicle-free ridge overlooking Kanchenjunga.',
  },
  {
    id: 'meghalaya',
    name: 'Meghalaya',
    region: 'Northeast India',
    category: 'hill_areas',
    file: 'meghalaya.webp',
    searchQuery: 'Meghalaya living root bridges Cherrapunji Mawlynnong waterfalls',
    fallbackClue:
      'Literally meaning "Abode of Clouds," this misty northeastern hill state is famous for living root bridges and dramatic canyons.',
    fallbackFact:
      'Meghalaya receives some of the highest rainfall on Earth and hosts bio-engineered living root bridges.',
  },
  {
    id: 'pangong_lake_leh',
    name: 'Pangong Lake, Leh',
    region: 'Ladakh',
    category: 'hill_areas',
    file: 'pangong_lake_leh.webp',
    searchQuery: 'Pangong Tso Leh Ladakh high altitude brackish lake',
    fallbackClue:
      'Sitting at over 4,200 meters in the Himalayas, this high-altitude endorheic lake shifts between shades of cobalt and turquoise.',
    fallbackFact:
      'Pangong Tso stretches roughly 134 km across the India–Tibet border and freezes completely in winter.',
  },
  {
    id: 'badrinath',
    name: 'Badrinath Temple',
    region: 'Uttarakhand',
    category: 'jotirlingas',
    file: 'badrinath_temple.webp',
    searchQuery: 'Badrinath Temple Uttarakhand Alaknanda Char Dham',
    fallbackClue:
      'Resting between the Nar and Narayana mountain ranges along the Alaknanda River, this colorful Char Dham shrine sits in Uttarakhand.',
    fallbackFact:
      'Badrinath Temple is dedicated to Lord Vishnu and closes for six months every winter due to heavy snow.',
  },
  {
    id: 'bhimashankar',
    name: 'Bhimashankar Temple',
    region: 'Maharashtra',
    category: 'jotirlingas',
    file: 'bhimashankar_temple.webp',
    searchQuery: 'Bhimashankar Jyotirlinga Maharashtra Sahyadri Bhima river',
    fallbackClue:
      'Tucked deep inside the Sahyadri hills and wildlife sanctuary of Maharashtra, this shrine marks the source of the Bhima River.',
    fallbackFact:
      'Bhimashankar is built in the Nagara architectural style and sits amid lush Western Ghats forests.',
  },
  {
    id: 'grishneshwar',
    name: 'Grishneshwar Temple',
    region: 'Maharashtra',
    category: 'jotirlingas',
    file: 'grisheshwar_temple.webp',
    searchQuery: 'Grishneshwar Jyotirlinga Ellora Caves Maharashtra',
    fallbackClue:
      'Located just a short walk from the UNESCO-listed Ellora Caves, this red basalt shrine is the 12th Jyotirlinga.',
    fallbackFact:
      'Grishneshwar Temple was reconstructed in the 18th century by Queen Ahilyabai Holkar.',
  },
  {
    id: 'kashi_vishwanath',
    name: 'Kashi Vishwanath Temple',
    region: 'Varanasi, Uttar Pradesh',
    category: 'jotirlingas',
    file: 'kashi_vishwanath_temple.webp',
    searchQuery: 'Kashi Vishwanath Temple Varanasi Ganga golden spire',
    fallbackClue:
      'Standing on the western bank of the sacred Ganga in Varanasi, this revered shrine is crowned with gold-plated spires.',
    fallbackFact:
      'Kashi Vishwanath sits in one of the oldest continuously inhabited cities in the world.',
  },
  {
    id: 'kedarnath',
    name: 'Kedarnath Temple',
    region: 'Uttarakhand',
    category: 'jotirlingas',
    file: 'kedarnath_temple.webp',
    searchQuery: 'Kedarnath Temple Uttarakhand Mandakini Himalayas',
    fallbackClue:
      'Perched at 3,583 meters near the Chorabari Glacier beside the Mandakini River, this stone temple stands amid snow-capped peaks.',
    fallbackFact:
      'Built with massive interlocking stone slabs, Kedarnath survived the devastating 2013 Himalayan floods.',
  },
  {
    id: 'mahakaleshwar',
    name: 'Mahakaleshwar Temple',
    region: 'Ujjain, Madhya Pradesh',
    category: 'jotirlingas',
    file: 'mahakaleshwar_temple.webp',
    searchQuery: 'Mahakaleshwar Jyotirlinga Ujjain Shipra Bhasma Aarti',
    fallbackClue:
      'Located beside the Shipra River in Ujjain, this is the only south-facing (Dakshinamurti) Jyotirlinga, famous for its Bhasma Aarti.',
    fallbackFact:
      'Its idol is revered as Swayambhu, believed to derive power directly from within itself.',
  },
  {
    id: 'mallikarjuna',
    name: 'Mallikarjuna Temple',
    region: 'Srisailam, Andhra Pradesh',
    category: 'jotirlingas',
    file: 'malikarjuna_temple.webp',
    searchQuery: 'Mallikarjuna Jyotirlinga Srisailam Nallamala Krishna river',
    fallbackClue:
      'Set atop the Nallamala Hills overlooking the Krishna River in Andhra Pradesh, it is both a Jyotirlinga and a Shakti Peetha.',
    fallbackFact:
      'Srisailam is one of the few sacred sites in India revered simultaneously as a Jyotirlinga and a Shakti Peetha.',
  },
  {
    id: 'nageshwar',
    name: 'Nageshwar Temple',
    region: 'Dwarka, Gujarat',
    category: 'jotirlingas',
    file: 'nageshwar_temple.webp',
    searchQuery: 'Nageshwar Jyotirlinga Dwarka Gujarat giant Shiva statue',
    fallbackClue:
      'Positioned along the Saurashtra coast near Dwarka, this shrine features a towering 25-meter seated statue in its courtyard.',
    fallbackFact:
      'Nageshwar symbolizes protection from all forms of poison and negativity.',
  },
  {
    id: 'omkareshwar',
    name: 'Omkareshwar Temple',
    region: 'Madhya Pradesh',
    category: 'jotirlingas',
    file: 'omkareshwar_temple.webp',
    searchQuery: 'Omkareshwar Jyotirlinga Narmada river Om shaped island',
    fallbackClue:
      'Built on an island naturally shaped like the sacred "Om" symbol in the Narmada River, this shrine sits in Madhya Pradesh.',
    fallbackFact:
      'Mandhata Island is formed by the split channels of the Narmada River.',
  },
  {
    id: 'rameshwaram',
    name: 'Ramanathaswamy Temple',
    region: 'Rameswaram, Tamil Nadu',
    category: 'jotirlingas',
    file: 'rameshwar_temple.webp',
    searchQuery: 'Ramanathaswamy Temple Rameswaram longest corridor Tamil Nadu',
    fallbackClue:
      'Located on Pamban Island in Tamil Nadu, this coastal Dravidian temple is renowned for having the longest pillared corridor in the world.',
    fallbackFact:
      'Its ornate outer corridor stretches over 1,200 meters lined with sculpted granite pillars.',
  },
  {
    id: 'somnath',
    name: 'Somnath Temple',
    region: 'Veraval, Gujarat',
    category: 'jotirlingas',
    file: 'somnath_temple.webp',
    searchQuery: 'Somnath Temple Gujarat Arabian Sea first Jyotirlinga',
    fallbackClue:
      'Overlooking the Arabian Sea on the western coast of Gujarat, this Chaulukya-style sandstone shrine is revered as the first Jyotirlinga.',
    fallbackFact:
      'The arrow pillar (Baan Stambh) in the courtyard points directly to the South Pole with no land in between.',
  },
  {
    id: 'trimbakeshwar',
    name: 'Trimbakeshwar Temple',
    region: 'Nashik, Maharashtra',
    category: 'jotirlingas',
    file: 'trimbakeshwar_temple.webp',
    searchQuery: 'Trimbakeshwar Jyotirlinga Nashik Godavari Brahmagiri',
    fallbackClue:
      'At the foothills of Brahmagiri Hill near Nashik, this black-stone shrine marks the origin of the Godavari River.',
    fallbackFact:
      'Its unique lingam features three faces representing Brahma, Vishnu, and Mahesh.',
  },
];

export function isValidAssetPath(category: string, file: string): boolean {
  return DESTINATIONS.some((d) => d.category === category && d.file === file);
}
