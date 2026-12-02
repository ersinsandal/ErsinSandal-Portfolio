import { projectsData } from './projectsData';
import portrait from '../assets/esportre.jpg';

export const siteUrl = 'https://ersinsandal.com';
export const socialImage = `${siteUrl}${portrait}`;
const pages = {
  '/': ['Ersin Sandal | Mühendislik ve Teknoloji Ekosistemi', 'Bilgisayar mühendisi Ersin Sandal’ın Envision Station ekosistemi, projeleri, kariyer yolculuğu ve medyadaki tüm haberleri.'],
  '/hakkimda': ['Hakkımda | Ersin Sandal', 'Bilgisayar mühendisi Ersin Sandal’ın yaşamı, vizyonu ve Envision Station teknoloji, medya ve topluluk ekosistemi.'],
  '/deneyim': ['Kariyer ve Eğitim | Ersin Sandal', 'Ersin Sandal’ın profesyonel kariyeri, eğitimi, liderlik görevleri ve topluluk yönetimi deneyimleri.'],
  '/deneyim/egitim': ['Eğitim | Ersin Sandal', 'Ersin Sandal’ın bilgisayar mühendisliği eğitimi, üniversiteleri ve öğrenim hayatı.'],
  '/deneyim/liderlik': ['Liderlik ve Topluluk | Ersin Sandal', 'Ersin Sandal’ın topluluk kuruculuğu, gönüllülük, organizasyon ve liderlik deneyimleri.'],
  '/projeler': ['Projeler ve Vizyon | Ersin Sandal', 'Envision Station ekosistemindeki yazılım projeleri, teknoloji girişimleri, araştırmalar ve sosyal etki platformları.'],
  '/uzmanlik': ['Uzmanlık Alanları | Ersin Sandal', 'Ersin Sandal’ın mühendislik, yazılım, ürün stratejisi, girişimcilik, dijital medya ve topluluk yönetimi alanındaki yetkinlikleri.'],
  '/medya': ['Medya ve Başarılar | Ersin Sandal', 'Ersin Sandal’ın medyada yer aldığı haberler, öne çıkan başarıları, lisansları ve sertifikaları.'],
  '/medya/basarilar': ['Başarılar | Ersin Sandal', 'Ersin Sandal’ın yazılım, girişimcilik, topluluk ve medya alanlarındaki öne çıkan çalışmaları ve başarıları.'],
  '/medya/sertifikalar': ['Lisans ve Sertifikalar | Ersin Sandal', 'Ersin Sandal’ın yazılım, tasarım, proje yönetimi, akademik yazım ve dijital medya eğitim sertifikaları.'],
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
  return { title, description, canonical: `${siteUrl}${path === '/' ? '/' : path}`, robots: project || pages[path] ? 'index, follow, max-image-preview:large' : 'noindex, follow' };
}

export function getSocialMetadata(pathname) {
  const { title, description, canonical } = getPageMetadata(pathname);
  return {
    'og:site_name': 'Ersin Sandal', 'og:locale': 'tr_TR', 'og:type': 'website',
    'og:title': title, 'og:description': description, 'og:url': canonical,
    'og:image': socialImage, 'og:image:alt': 'Ersin Sandal',
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': socialImage, 'twitter:image:alt': 'Ersin Sandal',
  };
}

export function getStructuredData(pathname) {
  const { title, description, canonical } = getPageMetadata(pathname);
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const profile = canonical === `${siteUrl}/` || canonical === `${siteUrl}/hakkimda`;
  const graph = [
    { '@type': 'Person', '@id': personId, name: 'Ersin Sandal', url: `${siteUrl}/`, image: socialImage,
      jobTitle: 'Bilgisayar Mühendisi', description: 'Bilgisayar mühendisi, teknoloji girişimcisi ve medya yöneticisi.',
      sameAs: ['https://linkedin.com/in/ersinsandal', 'https://github.com/ersinsandal', 'https://instagram.com/ersinsandal'] },
    { '@type': 'WebSite', '@id': websiteId, url: `${siteUrl}/`, name: 'Ersin Sandal', alternateName: 'ersinsandal.com',
      inLanguage: 'tr-TR', publisher: { '@id': personId } },
    { '@type': profile ? 'ProfilePage' : 'WebPage', '@id': `${canonical}#webpage`, url: canonical,
      name: title, description, inLanguage: 'tr-TR', isPartOf: { '@id': websiteId },
      ...(profile ? { mainEntity: { '@id': personId } } : { author: { '@id': personId } }) },
  ];
  if (canonical !== `${siteUrl}/`) {
    const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${siteUrl}/` }];
    if (canonical.includes('/projeler/')) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Projeler', item: `${siteUrl}/projeler` });
    if (canonical.includes('/deneyim/')) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Kariyer ve Eğitim', item: `${siteUrl}/deneyim` });
    if (canonical.includes('/medya/')) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Medya ve Başarılar', item: `${siteUrl}/medya` });
    crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: title.replace(' | Ersin Sandal', ''), item: canonical });
    graph.push({ '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`, itemListElement: crumbs });
    graph[2].breadcrumb = { '@id': `${canonical}#breadcrumb` };
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
