import Colonnade from '../components/contact/Colonnade.jsx';
import ContactSection from '../sections/Contact.jsx';
import '../components/contact/contact.css';

export default function Contact() {
  return (
    <main id="main-content" className="contact-page" tabIndex="-1">
      <h1 className="sr-only">Contact</h1>
      <ContactSection />
      <Colonnade />
    </main>
  );
}
