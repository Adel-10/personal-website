import { ArrowUpRight, Mail } from 'lucide-react';

const links = [
  {
    label: 'Email',
    value: 'adelaziz1311@gmail.com',
    href: 'mailto:adelaziz1311@gmail.com',
    icon: <Mail />
  },
  {
    label: 'GitHub',
    value: 'Adel-10',
    href: 'https://github.com/Adel-10',
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M9 21.6v-3.5c-3.9 1.2-4-1.9-5.5-2.5M15 21.6v-3.9c0-1.1-.3-1.8-1-2.4 3.5-.4 7-1.6 7-6.4 0-1.3-.5-2.5-1.5-3.4.2-.9.2-2.1-.3-3.5-1 0-2.9.9-4 1.7a13 13 0 0 0-6.4 0C7.7 2.9 5.8 2 4.8 2c-.5 1.4-.5 2.6-.3 3.5C3.5 6.4 3 7.6 3 8.9c0 4.8 3.5 6 7 6.4-.7.6-1 1.3-1 2.4v1" />
      </svg>
    )
  },
  {
    label: 'LinkedIn',
    value: 'Adel Mithaiwala',
    href: 'https://www.linkedin.com/in/adel-mithaiwala-a1b938278/',
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="4.5" cy="4.5" r="2" />
        <path d="M2.7 9.5h3.6V21H2.7zM10 9.5h3.5v1.6a4 4 0 0 1 3.7-1.9c3 0 4.1 2 4.1 5V21h-3.6v-6.1c0-1.5-.4-2.5-1.9-2.5s-2.2 1.1-2.2 2.6v6H10z" />
      </svg>
    )
  }
];

export default function ContactSection() {
  return (
    <section id="contact" className="contact-links">
      {links.map(({ href, label, value, icon }) => (
        <a key={label} href={href} {...(href.startsWith('https:') && {
          target: '_blank', rel: 'noopener noreferrer'
        })}>
          <span className="contact-icon" aria-hidden="true">{icon}</span>
          <span>
            <span className="contact-label">{label}</span>
            {value}
          </span>
          <ArrowUpRight className="contact-arrow" aria-hidden="true" />
        </a>
      ))}
    </section>
  );
}
