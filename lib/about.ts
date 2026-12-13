export type Education = { school: string; degree: string; college: string; context: string; year?: string };
export type GalleryImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  previewCrop?: { x: number; y: number; width: number; height: number };
  detail?: string;
  collection?: { name: string; url: string };
};
export type PersonalPhoto = GalleryImage & { position?: string; fit?: 'cover' | 'contain'; shortCaption?: string };

export const theGeographer: GalleryImage = {
  src: '/images/vermeer-the-geographer.jpg', width: 915, height: 1024,
  alt: 'A geographer leans over a map, dividers in hand, and looks toward a sunlit window.',
  caption: 'The Geographer',
  detail: 'Johannes Vermeer, 1669',
  collection: { name: 'Städel Museum, Frankfurt', url: 'https://sammlung.staedelmuseum.de/en/work/the-geographer' },
};

export const springBreeze: GalleryImage = {
  src: '/images/yun-shouping-spring-breeze.jpg', width: 1500, height: 1189,
  alt: 'Pink peach blossoms and willow leaves on paper, with an inscription and red seals',
  caption: 'A Spring Breeze',
  detail: 'Yun Shouping, Qing dynasty, 17th century',
  collection: { name: 'National Palace Museum, Taipei', url: 'https://digitalarchive.npm.gov.tw/Collection/Detail/4650?dep=P' },
};

// Education and photo contexts are owner-confirmed. Display framing preserves the original files.
export const education: Education = { school: 'Jilin University', degree: 'Bachelor’s degree', college: 'School of Software', context: 'A member of China’s Project 985 university initiative.' };
export const profilePhoto: PersonalPhoto = { src: '/images/personal/current-office.jpg', alt: 'Yidan outside her current office in Munich', caption: 'Outside my current office · Munich', shortCaption: 'Working in Munich', width: 960, height: 1280, position: '50% 34%' };
export const heroPhoto: PersonalPhoto = { src: '/images/personal/garden-portrait-seated.png', alt: 'Yidan seated in a wicker chair, wearing a pink checked cardigan against a softly blurred garden background', caption: 'Yidan Shao', width: 1672, height: 941, previewCrop: { x: 800, y: 0, width: 752, height: 940 } };
export const contactPhoto: PersonalPhoto = { src: '/images/personal/contact-portrait.jpg', alt: 'Yidan wearing a pale blue shirt and a pink mask, making a peace sign beside the water', caption: 'Beside the water', width: 960, height: 1280, fit: 'contain' };
export const catPhoto: PersonalPhoto = { src: '/images/personal/with-my-cat.jpg', alt: 'Yidan in a pale purple floral top holding her tabby cat outdoors in China', caption: 'With my cat in China. Once I’m settled in Germany, I hope to bring my cat over.', width: 960, height: 1280, fit: 'contain' };
export const aiCommunityPhoto: PersonalPhoto = { src: '/images/personal/ai-community-event.jpg', alt: 'Black OpenAI DevDay Exchange Community Event tote bags with OpenAI and Codex stickers and a bag of coffee', caption: 'In-person AI events: OpenAI DevDay Exchange Community Event', width: 2880, height: 3840, fit: 'contain' };
export const footballPhoto: PersonalPhoto = { src: '/images/personal/football-afternoon.jpg', alt: 'Yidan wearing a football shirt in a boat, with autumn trees behind her', caption: 'A football shirt and an afternoon on the water', shortCaption: 'An afternoon on the water', width: 960, height: 1280, position: '50% 45%' };
export const laptopPhoto: PersonalPhoto = { src: '/images/personal/laptop-portrait.jpg', alt: 'Yidan absorbed in coding on a sticker-covered laptop at a round table', caption: 'I love coding. Once I get into it, everything else fades into the background.', width: 853, height: 1280, fit: 'contain' };
export const apronPhoto: PersonalPhoto = { src: '/images/personal/apron-portrait.jpg', alt: 'Yidan wearing a red-and-black patterned shirt and a grey apron indoors', caption: 'In an apron', width: 960, height: 1280, fit: 'contain' };
export const bladePhoto: PersonalPhoto = { src: '/images/personal/long-blade-portrait.jpg', alt: 'Yidan holding a long-handled curved blade behind a red wooden stand', caption: 'A very tall blade', width: 960, height: 1280, fit: 'contain' };
export const waterfallPhoto: PersonalPhoto = { src: '/images/personal/waterfall-portrait.jpg', alt: 'Yidan in a light checked dress beside turquoise water, small waterfalls and green foliage', caption: 'By the waterfalls', width: 960, height: 1280, fit: 'contain' };
export const stoneWallPhoto: PersonalPhoto = { src: '/images/personal/stone-wall-portrait.jpg', alt: 'Yidan in a red-and-white checked outfit beside a wooden railing, with stone walls and flags behind her', caption: 'By the stone walls', width: 960, height: 1280, fit: 'contain' };
export const outdoorPhotos: PersonalPhoto[] = [
  { src: '/images/personal/snowy-lake.jpg', alt: 'Yidan at a table beside a lake, with snow-covered hills behind her', caption: 'I love Munich beer, especially during a hiking break.', width: 1280, height: 960, fit: 'contain', previewCrop: { x: 420, y: 0, width: 720, height: 960 } },
  { src: '/images/personal/snowy-trail.jpg', alt: 'Yidan holding a plush toy on a sunny, snowy hillside near Tegernsee', caption: 'Hiking in Tegernsee', width: 960, height: 1280, fit: 'contain' },
  { src: '/images/personal/evening-portrait.jpg', alt: 'Yidan beside illuminated stone arches at night', caption: 'After dark', width: 960, height: 1280, fit: 'contain' },
  { src: '/images/personal/snowy-river.jpg', alt: 'Yidan with braided hair beside a river surrounded by snow in Allgäu', caption: 'Hiking in Allgäu', width: 960, height: 1280, fit: 'contain' },
];
export const museumPhotos: PersonalPhoto[] = [
  { src: '/images/personal/museum-hall.jpg', alt: 'Yidan seen from behind at Kumu Art Museum in Tallinn, wearing pink and carrying a turquoise tote bag', caption: 'Kumu Art Museum, Tallinn — a Tenet filming location', detail: 'My tote bag reads “WAY TO CINEMAS”.', width: 1280, height: 720, fit: 'contain', previewCrop: { x: 640, y: 0, width: 540, height: 720 } },
  { src: '/images/personal/brussels-royal-museums.jpg', alt: 'Yidan looking at The Death of Marat at the Royal Museums of Fine Arts of Belgium in Brussels', caption: 'Royal Museums of Fine Arts of Belgium, Brussels', detail: 'Jacques-Louis David, The Death of Marat', width: 960, height: 1280, fit: 'contain' },
];
export const travelPhotos: PersonalPhoto[] = [
  { src: '/images/personal/rome-portrait.jpg', alt: 'Yidan in a green floral dress holding a plush toy in front of a columned stone building in Rome', caption: 'Rome, waiting to see the Pope', width: 959, height: 1280, fit: 'contain' },
  { src: '/images/personal/prague-kafka-bookshop.jpg', alt: 'Yidan in a pale pink jacket reading a book beside wooden bookshelves at the Kafka bookshop in Prague', caption: 'Kafka bookshop · Prague', shortCaption: 'Kafka bookshop, Prague', width: 960, height: 1280, fit: 'contain' },
];
export const personalPhotos: PersonalPhoto[] = [
  { src: '/images/personal/graduation-portrait-redacted.jpg', alt: 'Graduation portrait at Jilin University', caption: 'Graduation day · Jilin University', shortCaption: 'Jilin University', width: 1280, height: 960, position: '65% 50%', previewCrop: { x: 360, y: 0, width: 720, height: 960 } },
  { src: '/images/personal/graduation-classmates-redacted.jpg', alt: 'Graduation celebration with classmates', caption: 'Graduation with classmates', shortCaption: 'With classmates', width: 1280, height: 960, position: '40% 60%', previewCrop: { x: 160, y: 0, width: 720, height: 960 } },
  profilePhoto,
];
export const kilimanjaroPhotos: PersonalPhoto[] = [
  { src: '/images/personal/kilimanjaro-summit.jpg', alt: 'Yidan at the Uhuru Peak summit sign on Mount Kilimanjaro', caption: 'Uhuru Peak · Mount Kilimanjaro · 5,895 m', shortCaption: 'At the summit · 5,895 m', width: 2880, height: 3840, fit: 'contain' },
  { src: '/images/personal/tanzania-school-visit.jpg', alt: 'Yidan visiting a school after climbing Kilimanjaro, with students and donated supplies', caption: 'A school visit after the climb · Tanzania', shortCaption: 'Visiting a school after the climb', width: 960, height: 1280, fit: 'contain' },
];
export const workPhotos: Record<string, PersonalPhoto> = {
  fingard: { src: '/images/personal/fingard-team.jpg', alt: 'Fingard colleagues in an outdoor group photo', caption: 'With the Fingard team', width: 1280, height: 960, fit: 'contain' },
};
export const cityPhotos: Record<string, PersonalPhoto> = {
  sungrow: { src: '/images/personal/allianz-matchday.jpg', alt: 'Watching football at Allianz Arena in Munich', caption: 'Match day · Allianz Arena', shortCaption: 'Allianz Arena', width: 959, height: 1280, position: '63% 35%' },
  berlin: { src: '/images/personal/berlinale-red-carpet.jpg', alt: 'Yidan on the red carpet in front of the blue Berlinale festival backdrop', caption: 'At a Berlinale premiere · Berlin', shortCaption: 'Berlinale', width: 959, height: 1280, previewCrop: { x: 200, y: 320, width: 720, height: 960 } },
  longshine: { src: '/images/personal/west-lake-portrait.jpg', alt: 'Yidan beside West Lake in Hangzhou', caption: 'By West Lake · Hangzhou', width: 1280, height: 1280, fit: 'contain', previewCrop: { x: 160, y: 0, width: 960, height: 1280 } },
  fingard: { src: '/images/personal/xixi-wetland.jpg', alt: 'Water, a stone bridge and buildings reflected beneath a blue sky at Xixi Wetland', caption: 'Xixi Wetland · Hangzhou', width: 2880, height: 3840, fit: 'contain' },
};

export const coursework: string[] = ['Data Structures & Algorithms', 'Operating Systems', 'Databases', 'Computer Networks', 'Software Engineering'];
