import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMetadata } from '../data/pageMetadata';

export default function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const { title, description, canonical, robots } = getPageMetadata(pathname);
    document.title = title;
    for (const [name, content] of Object.entries({ description, robots })) {
      let tag = document.head.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = name;
        document.head.append(tag);
      }
      tag.content = content;
    }
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.append(link);
    }
    link.href = canonical;
  }, [pathname]);
  return null;
}
