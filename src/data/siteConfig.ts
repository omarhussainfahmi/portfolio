export const siteConfig = {
  name: 'Omar Hussain Fahmi',
  title: 'Computer Information Systems Specialist',
  location: 'Jeddah, Saudi Arabia',
  email: 'omarhussainfahmi@hotmail.com',
  phone: '+966 50 041 1051',
  phoneHref: 'tel:+966500411051',
  github: 'https://github.com/omarhussainfahmi',
  linkedin: 'https://www.linkedin.com/in/omar-hussain-fahmi-830b62256',
  instagram: 'https://www.instagram.com/gorgeous.omar/',
  whatsapp: 'https://wa.me/966500411051',
  cv: 'https://omar-hussain-fahmi-portfolio.pages.dev/OmarHussainCV.pdf?v=20260929',
  available: true,
  recruiterSummary:
    'I’m a junior developer looking for a full-stack or SAP role. I work with C#, APIs, SQL, and OOP.',
  summary:
    'Junior full-stack developer in Jeddah with a background in Computer Information Systems. Explore my web applications, SAP work and engineering case studies.',
  about:
    'I’m a junior full-stack developer based in Jeddah with a degree in Computer Information Systems. I started with games and Flutter, then moved into UI/UX, full-stack development and SAP. Today I’m especially interested in how an interface handles the tricky parts of a system, like a delayed stock quote or a last-minute change to a booking.',
  roles: [
    'Full-Stack Developer',
    'SAP Fiori Developer',
    'ABAP Cloud Developer',
    'Computer Information Systems Specialist',
  ],
  languages: ['Arabic', 'English'],
};
export const nav = [
  ['Home', ''],
  ['About', 'about'],
  ['Skills', 'skills'],
  ['Experience', 'experience'],
  ['Projects', 'projects'],
  ['Case Studies', 'case-studies'],
  ['Certifications', 'certifications'],
  ['GitHub', 'github'],
  ['Blog', 'blog'],
  ['Contact', 'contact'],
] as const;
export const education = {
  degree: 'Bachelor of Computer Information Systems',
  school: 'University of Jordan',
  location: 'Amman, Jordan',
  dates: '2021 - 2025',
};
export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  url?: string;
}
export const testimonials: Testimonial[] = [];
