import { Link } from 'react-router-dom'
import { ABOUT } from '../data/content'
import { IMAGES } from '../config/assets'
import SEO from '../components/seo/SEO'
import { buildBreadcrumbsSchema, buildFAQSchema, buildOrganizationSchema } from '../utils/seo'
import './About.css'

export default function About() {
  const aboutSchema = [
    buildOrganizationSchema(),
    buildBreadcrumbsSchema([
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ]),
    buildFAQSchema(ABOUT.faqs),
  ]

  return (
    <div>
      <SEO
        title="About Arees Perfumes | Hikma Exports Chennai"
        description="Arees Perfumes and Dahab are the retail fragrance brands of Hikma Exports, with Hikma Perfumes as the wholesale and export identity from Chennai."
        canonical="/about"
        schema={aboutSchema}
      />
      <div className="page-heading">
        <p className="eyebrow">{ABOUT.eyebrow}</p>
        <h1>{ABOUT.title}</h1>
      </div>

      <div className="container about-content">
        <section className="about-block">
          <img
            className="about-image"
            src={IMAGES.aboutImage}
            srcSet={`${IMAGES.aboutImageMobile} 800w, ${IMAGES.aboutImage} 1152w`}
            sizes="(max-width: 799px) 92vw, 560px"
            width={1152}
            height={864}
            alt="Arees Perfumes and Dahab craft showcase featuring Arees 1kg Oud Kuwait 1st oil canister, Arees Hawas 12ml Luxury Perfume, Arees Sandal 8ml roll-on attar, Dahab Ameer al Oudh 6ml roll-on, and Arees Ameer al Oudh Bakhoor with oud chips and amber resin"
            loading="eager"
            decoding="async"
          />
          <div className="about-text">
            <h2>{ABOUT.story.heading}</h2>
            {ABOUT.story.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="about-hikma">
          <h2>{ABOUT.hikma.heading}</h2>
          {ABOUT.hikma.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="about-hikma-link">
            <Link to="/wholesale">Learn more about our wholesale and export supply →</Link>
          </p>
        </section>

        <section className="about-hikma">
          <h2>{ABOUT.relationship.heading}</h2>
          {ABOUT.relationship.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="about-hikma-link">
            <Link to="/brand/arees">Arees Perfumes</Link>
            {' · '}
            <Link to="/brand/dahab">Dahab</Link>
            {' · '}
            <Link to="/hikma-exports">Hikma Exports — Chennai Fragrance Exporter</Link>
            {' · '}
            <Link to="/wholesale">Wholesale supply</Link>
          </p>
        </section>

        <section className="about-values">
          {ABOUT.values.map((value) => (
            <div key={value.title}>
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </div>
          ))}
        </section>

        <section className="about-faq" aria-labelledby="hikma-faq-heading">
          <h2 id="hikma-faq-heading">Hikma Perfumes FAQs</h2>
          <div className="about-faq-grid">
            {ABOUT.faqs.map((faq) => (
              <article key={faq.question} className="about-faq-item">
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
