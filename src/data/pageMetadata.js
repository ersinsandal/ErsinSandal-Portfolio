import { projectsData } from './projectsData';

export const siteUrl = 'https://ersinsandal.com';
const pages = {
  '/': ['Ersin Sandal | Mühendislik ve Teknoloji Ekosistemi', 'Bilgisayar mühendisi Ersin Sandal’ın Envision Station ekosistemi, projeleri, kariyer yolculuğu ve medyada yer aldığı haberler.'],
  '/hakkimda': ['Hakkımda | Ersin Sandal', 'Bilgisayar mühendisi Ersin Sandal’ın yaşamı, vizyonu ve Envision Station teknoloji, medya ve topluluk ekosistemi.'],
  '/deneyim': ['Kariyer ve Eğitim | Ersin Sandal', 'Ersin Sandal’ın profesyonel kariyeri, eğitimi, liderlik görevleri ve topluluk yönetimi deneyimleri.'],
  '/projeler': ['Projeler ve Vizyon | Ersin Sandal', 'Envision Station ekosistemindeki yazılım projeleri, teknoloji girişimleri, araştırmalar ve sosyal etki platformları.'],
  '/uzmanlik': ['Uzmanlık Alanları | Ersin Sandal', 'Ersin Sandal’ın mühendislik, yazılım, ürün stratejisi, girişimcilik, dijital medya ve topluluk yönetimi alanındaki yetkinlikleri.'],
  '/medya': ['Medya ve Başarılar | Ersin Sandal', 'Ersin Sandal’ın medyada yer aldığı haberler, öne çıkan başarıları, lisansları ve sertifikaları.'],
  '/iletisim': ['İletişim | Ersin Sandal', 'Teknoloji projeleri, girişimler, iş birlikleri ve medya çalışmaları için Ersin Sandal ile iletişime geçin.'],
};

export const prerenderPaths = [...Object.keys(pages), ...projectsData.map(project => `/projeler/${project.id}`)];

export function getPageMetadata(pathname) {
  let path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/projeler/lucklick') path = '/projeler/luckylick';
  const project = projectsData.find(item => path === `/projeler/${item.id}`);
  const [title, description] = project
    ? [`${project.title} | Ersin Sandal`, project.shortDesc]
    : pages[path] || ['Sayfa Bulunamadı | Ersin Sandal', 'Aradığınız sayfa bulunamadı.'];
  return { title, description, canonical: `${siteUrl}${path === '/' ? '/' : path}`, robots: project || pages[path] ? 'index, follow' : 'noindex, follow' };
}
