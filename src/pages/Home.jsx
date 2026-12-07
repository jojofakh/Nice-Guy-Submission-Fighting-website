import { Link } from 'react-router';
import logo from '../assets/ngsf-logo.png';
import { gym, programs } from '../gym-info';

export default function Home() {
  return (
    <div>
      <section className="hero">
        <img src={logo} alt="Nice Guy Submission Fighting logo" className="hero-logo" />
        <div>
          <p className="eyebrow">Evansville, Indiana</p>
          <h1>{gym.name}</h1>
          <p className="tagline">{gym.tagline}</p>
          <p>
            Members can check the class schedule, read gym announcements and see
            their attendance. Coaches manage everything from the admin pages.
          </p>
          <div className="button-row">
            <Link to="/login" className="button">Log in</Link>
            <Link to="/register" className="button button-outline">Create an account</Link>
          </div>
        </div>
      </section>

      <h2>Our Programs</h2>
      <div className="card-grid">
        {programs.map(program => (
          <div key={program.id} className="card">
            <h3>{program.name}</h3>
            <p>{program.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
