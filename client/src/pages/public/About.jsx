import PageBanner from '../../components/PageBanner';
import BeliefIcon from '../../components/illustrations/BeliefIcon';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

export default function About() {
  useDocumentTitle('About Us');
  return (
    <>
      <PageBanner
        title="About Us"
        subtitle="Scripture, prayer, and fellowship at the heart of everything we do."
        image={HERO_IMAGES.about}
      />

      <div className="page">
        <p className="about-intro">
          The Peculiar Church is a community built on Scripture, prayer, and fellowship. We welcome
          everyone to worship, grow, and serve together.
        </p>

        <h2>Our Beliefs</h2>
        <div className="glow-container">
          <div className="belief-grid">
            <div className="belief-card" style={{ '--card-bg': `url(${HERO_IMAGES.sermons})` }}>
              <div className="belief-card-bg" />
              <div className="belief-card-body">
                <BeliefIcon name="book" />
                <strong>The Scriptures</strong>
                <p>We believe the Bible is the inspired, authoritative word of God.</p>
              </div>
            </div>
            <div className="belief-card" style={{ '--card-bg': `url(${HERO_IMAGES.events})` }}>
              <div className="belief-card-bg" />
              <div className="belief-card-body">
                <BeliefIcon name="community" />
                <strong>Community</strong>
                <p>We grow through fellowship, prayer, and serving one another.</p>
              </div>
            </div>
            <div className="belief-card" style={{ '--card-bg': `url(${HERO_IMAGES.contact})` }}>
              <div className="belief-card-bg" />
              <div className="belief-card-body">
                <BeliefIcon name="mission" />
                <strong>Mission</strong>
                <p>We are called to share the Gospel and serve our wider community.</p>
              </div>
            </div>
          </div>
        </div>

        <h2>Leadership</h2>
        <div className="glow-container">
          <p style={{ margin: 0 }}>Leadership team profiles go here — reach out via the Contact page for more information.</p>
        </div>
      </div>
    </>
  );
}
