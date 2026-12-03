export const DAY4_APP_URL = 'https://www.republikwkwkwk.com/';
export const DAY4_QUESTION = 'PB berapa, Pak? 🧵 Besok Jakartawa bahas apa, bikin acara apa, atau bangun apa?';
// The episode keeps the contacts supplied by its owner when Studio settings are empty.
const episodeContacts = {
  Instagram: 'https://www.instagram.com/republikwkwkwk/',
  TikTok: 'https://www.tiktok.com/@Republik.WkWkWk',
  Threads: 'https://www.threads.com/@republikwkwkwk',
  Facebook: 'Facebook · Republik Wkwkwk'
};

function contactLines(profiles) {
  return Object.entries(episodeContacts).map(([network, original]) => profiles[network] || original);
}

export function day4Caption(profiles = {}, set = 'flood') {
  return [set === 'flood' ? 'Kota sudah megah, hujan pertama malah nyeker. Yang menghalangi air ternyata papan pujian Presiden. Kalau kamu jadi warga, fasilitas apa yang wajib dibereskan dulu? #RepublikWkwkwk #Day4' : set === 'warung' ? 'Tim sambal satu centong atau satu sendok teh? 🌶️' : set === 'gandakan' ? DAY4_QUESTION : 'Kabar warga Jakartawa.', DAY4_APP_URL, ...contactLines(profiles)].join('\n');
}
