import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="page">
      <h1>Siden finnes ikke</h1>
      <p>Adressen peker ikke på noe innhold her. Bruk menyen, søket (Ctrl K) eller gå til <Link to="/">oversikten</Link>.</p>
    </div>
  );
}
