import { useEffect, useState } from 'react';
import { api, assetUrl } from '../../api/client';
import PageBanner from '../../components/PageBanner';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

export default function Sermons() {
  useDocumentTitle('Sermons & Gallery');
  const [sermons, setSermons] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/public/sermons'), api.get('/public/gallery/albums')])
      .then(([s, a]) => {
        setSermons(s);
        setAlbums(a);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageBanner
        title="Sermons & Gallery"
        subtitle="Catch up on past messages and relive our church moments."
        image={HERO_IMAGES.sermons}
      />
      <div className="page">
        {error && <p className="error">{error}</p>}

        <h2>Sermons</h2>
        {loading ? (
          <Spinner label="Loading sermons..." />
        ) : (
          <div className="glow-container">
            {sermons.length === 0 ? (
              <EmptyState message="No sermons uploaded yet." />
            ) : (
              <ul className="card-list">
                {sermons.map((s) => (
                  <li key={s.id} className="card">
                    <div className="card-body">
                      <span className="tag">Sermon</span>
                      <strong>{s.title}</strong>
                      <div className="card-meta"><strong>Preacher:</strong> {s.preacher} &nbsp; <strong>Date:</strong> {s.sermon_date}</div>
                      {s.scripture && <div className="card-meta"><strong>Scripture:</strong> {s.scripture}</div>}
                      {s.audio_file && <audio controls src={assetUrl(s.audio_file)} style={{ width: '100%' }} />}
                      {s.video_file && <video controls src={assetUrl(s.video_file)} width="100%" />}
                      {s.notes_file && <a href={assetUrl(s.notes_file)}>Download notes</a>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <h2>Gallery</h2>
        {loading ? (
          <Spinner label="Loading gallery..." />
        ) : (
          <div className="glow-container">
            {albums.length === 0 ? (
              <EmptyState message="No gallery albums yet." />
            ) : (
              <ul className="card-list">
                {albums.map((a) => (
                  <li key={a.id} className="card">
                    {a.cover_image && <img className="card-image" src={assetUrl(a.cover_image)} alt="" />}
                    <div className="card-body">
                      <strong>{a.name}</strong>
                      {a.description && <p style={{ margin: 0, opacity: 0.85 }}>{a.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );
}
