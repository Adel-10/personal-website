import { HashRouter, matchPath, useLocation } from 'react-router-dom';
import Nav from './sections/Nav.jsx';
import CoolModeZone from './components/CoolModeZone.jsx';
import RouteMetadata from './components/RouteMetadata.jsx';
import Home from './pages/Home.jsx';
import HomeEntrance from './components/intro/HomeEntrance.jsx';
import PageTransition from './components/PageTransition.jsx';

// Home is eager. Each other page loads on its first navigation.
const pages = [
  { path: '/', name: 'Home', Component: Home },
  { path: '/projects', name: 'Projects', load: () => import('./pages/Projects.jsx') },
  { path: '/skills', name: 'Skills', load: () => import('./pages/Skills.jsx') },
  { path: '/education', name: 'Education', load: () => import('./pages/Education.jsx'), waitForReady: true },
  { path: '/experience', name: 'Experience', load: () => import('./pages/Experience.jsx') },
  { path: '/contact', name: 'Contact', load: () => import('./pages/Contact.jsx') }
];

function Site() {
  const { pathname } = useLocation();
  const destination = pages.find(item => matchPath(item.path, pathname)) ?? pages[0];

  function skipToMain(event) {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (!main) return;
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  }

  return (
    <>
      <div className="ambient" aria-hidden="true" />
      <CoolModeZone />
      <PageTransition destination={destination}>
        <a className="skip-link" href="#main-content" onClick={skipToMain}>Skip to main content</a>
        <Nav />
      </PageTransition>
    </>
  );
}

// HashRouter keeps the built site working from any static path (base: './').
export default function App() {
  return (
    <HashRouter>
      <RouteMetadata />
      <HomeEntrance>
        <Site />
      </HomeEntrance>
    </HashRouter>
  );
}
