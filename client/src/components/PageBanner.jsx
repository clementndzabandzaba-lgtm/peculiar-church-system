import RosetteMotif from './illustrations/RosetteMotif';

const OVERLAY = 'linear-gradient(135deg, rgba(10,37,64,0.85) 0%, rgba(13,59,92,0.72) 60%, rgba(30,136,199,0.5) 100%)';

export default function PageBanner({ title, subtitle, image }) {
  const style = image
    ? { backgroundImage: `${OVERLAY}, url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : undefined;

  return (
    <div className="page-banner" style={style}>
      <RosetteMotif size={360} className="banner-motif" />
      <div className="page-banner-content">
        <h1>{title}</h1>
        <div className="hero-rule" />
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}
