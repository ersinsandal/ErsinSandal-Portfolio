import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppContent } from './App';
export { getPageMetadata, getSocialMetadata, getStructuredData, prerenderPaths, siteUrl } from './data/pageMetadata';

export function render(path) {
  return renderToString(<StrictMode><StaticRouter location={path}><AppContent /></StaticRouter></StrictMode>);
}
