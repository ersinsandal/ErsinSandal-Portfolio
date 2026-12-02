import { Link } from 'react-router-dom';

export default function NotFound() {
  return <div className="container page-spacing not-found-container">
    <h1>Sayfa Bulunamadı</h1>
    <p>Aradığınız sayfa mevcut değil veya adresi değişmiş olabilir.</p>
    <Link to="/projeler" className="btn-primary">Projelere Dön</Link>
  </div>;
}
