import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="screen-center">
      <div className="panel small-panel">
        <h2>Halaman tidak ditemukan</h2>
        <p className="muted">Rute yang Anda tuju tidak tersedia.</p>
        <Link to="/login" className="link-btn">Kembali ke Login</Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
