import { gym } from '../gym-info';

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <strong>{gym.name}</strong>
        <p>{gym.address}</p>
      </div>
      <div>
        <p>{gym.phone}</p>
        <p>{gym.email}</p>
      </div>
      <p className="footer-small">
        © {new Date().getFullYear()} {gym.name}. CS499 project.
      </p>
    </footer>
  );
}
