import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { ExternalLink } from '../components/ui';
export default function SiteInformation({ terms = false }: { terms?: boolean }) {
  return (
    <article className="policy-page">
      <Link className="text-link" to="/">
        <ArrowLeft size={17} aria-hidden="true" /> Back to portfolio
      </Link>
      <p className="eyebrow">Portfolio information / Updated 16 December 2026</p>
      <h1>{terms ? 'Website terms' : 'Privacy & cookies'}</h1>
      {terms ? (
        <>
          <p>
            This personal portfolio presents the work, skills, and learning of {siteConfig.name}. It
            is provided for professional introductions and information.
          </p>
          <h2>Projects and materials</h2>
          <p>
            Project descriptions distinguish completed work, learning samples, conceptual visuals,
            and proposed improvements. Examples do not constitute an offer of a paid service or a
            guarantee of future results.
          </p>
          <p>
            Code repositories have their own licenses. Project contributions, third-party logos,
            certificates, and linked materials remain subject to their respective owners' rights.
            Please ask before reusing portfolio text or images beyond ordinary viewing and sharing
            links.
          </p>
          <h2>External resources and availability</h2>
          <p>
            External services control their own content, access, and availability. Information may
            be updated, and some older demonstrations may be unavailable. Contact Omar if a link
            fails or you need clarification about a project.
          </p>
          <h2>Professional enquiries</h2>
          <p>
            Any project scope, payment, confidentiality, or other working arrangement must be agreed
            separately. Sending an enquiry does not create a service agreement.
          </p>
        </>
      ) : (
        <>
          <p>
            This notice explains how this portfolio uses browser storage, external services, and
            information you choose to send to {siteConfig.name}.
          </p>
          <h2>Contacting me</h2>
          <p>
            Email and phone links open your mail or calling application. Instagram and WhatsApp open
            those services, where their privacy policies apply. I use the information you send to
            respond to your enquiry. Please avoid sending sensitive documents in an initial message.
            This portfolio has no contact form, visitor account, payment system, or mailing list.
          </p>
          <h2>Browser storage and cookies</h2>
          <p>
            The portfolio remembers your language, theme, motion and recruiter-mode choices in local
            storage. It also caches public GitHub results for a short period to reduce repeated
            requests. These values stay in your browser; clearing this site's data in your browser
            settings removes them. The portfolio does not set advertising cookies or use advertising
            pixels.
          </p>
          <h2>Visitor analytics and hosting</h2>
          <p>
            Cloudflare Pages hosts the site and processes technical request information to deliver
            and protect it. Cloudflare Web Analytics measures page visits and loading performance
            without analytics cookies or cross-site visitor profiles. Analytics can be blocked by
            browser privacy tools, so counts may be incomplete.
          </p>
          <p>
            The portfolio also sends a project name when you view a project or case study and a CV
            event when you select a download. These events use no cookies, referrer, contact details
            or visitor identifiers. They count actions, including repeat visits. A click does not
            confirm a completed download. The event requests respect Do Not Track and Global Privacy
            Control.
          </p>
          <ExternalLink className="text-link" href="https://www.cloudflare.com/privacypolicy/">
            Cloudflare privacy information
          </ExternalLink>
          <h2>GitHub and optional LinkedIn videos</h2>
          <p>
            When you reach the GitHub section, this site requests a summary of Omar’s public
            activity from a Cloudflare Pages Function. It fetches public data from GitHub without
            forwarding your cookies or contact details. The browser reuses a public summary for 15
            minutes. If GitHub is unavailable, the server can show its last successful update for up
            to six hours, with the original timestamp. LinkedIn's embedded player is loaded only
            after you choose the video button. Loading it connects your browser to LinkedIn, which
            may use cookies and process information under its own policy. You can browse the
            portfolio without loading that player.
          </p>
          <div className="policy-related">
            <ExternalLink
              className="text-link"
              href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
            >
              GitHub privacy information
            </ExternalLink>
            <ExternalLink
              className="text-link"
              href="https://www.linkedin.com/legal/privacy-policy"
            >
              LinkedIn privacy information
            </ExternalLink>
          </div>
          <h2>Your choices and questions</h2>
          <p>
            You can clear local site data, block analytics using browser tools, and leave videos
            unloaded. For questions about information you sent directly, contact me using the email
            below. I retain correspondence only as needed for the enquiry, an ongoing professional
            relationship, or applicable obligations.
          </p>
        </>
      )}
      <h2>Contact</h2>
      <a className="text-link" href={`mailto:${siteConfig.email}`}>
        {siteConfig.email}
      </a>
      <div className="policy-related">
        <Link to={terms ? '/privacy' : '/terms'}>
          {terms ? 'Privacy & cookies' : 'Website terms'} <span aria-hidden="true">/</span>
        </Link>
      </div>
    </article>
  );
}
