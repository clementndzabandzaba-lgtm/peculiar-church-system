import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import { api, uploadFile, assetUrl } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function Gallery() {
  useDocumentTitle('Gallery');
  const { token } = useAuth();
  const confirm = useConfirm();
  const [albums, setAlbums] = useState([]);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [media, setMedia] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaCaption, setMediaCaption] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const activeAlbumIdRef = useRef(null);

  async function loadAlbums() {
    try {
      setAlbums(await api.get('/gallery/albums', token));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlbums();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadMedia(albumId) {
    setMediaLoading(true);
    try {
      const data = await api.get(`/gallery/albums/${albumId}/media`, token);
      if (activeAlbumIdRef.current !== albumId) return; // a different album has been opened since
      setMedia(data);
    } catch (err) {
      if (activeAlbumIdRef.current !== albumId) return;
      setError(err.message);
    } finally {
      if (activeAlbumIdRef.current === albumId) setMediaLoading(false);
    }
  }

  function openAlbum(album) {
    activeAlbumIdRef.current = album.id;
    setActiveAlbum(album);
    loadMedia(album.id);
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, token);
      setForm((prev) => ({ ...prev, cover_image: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function createAlbum(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/gallery/albums', form, token);
      setForm({});
      loadAlbums();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeAlbum(id) {
    if (!(await confirm('Delete this album and all its media? This action cannot be undone.'))) return;
    try {
      await api.del(`/gallery/albums/${id}`, token);
      if (activeAlbum?.id === id) setActiveAlbum(null);
      loadAlbums();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMediaUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !activeAlbum) return;
    setUploadingMedia(true);
    setError('');
    try {
      const url = await uploadFile(file, token);
      const media_type = file.type.startsWith('video') ? 'Video' : 'Photo';
      await api.post('/gallery/media', { album_id: activeAlbum.id, file_path: url, media_type, caption: mediaCaption }, token);
      setMediaCaption('');
      loadMedia(activeAlbum.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  }

  async function removeMedia(id) {
    if (!(await confirm('Delete this media item? This action cannot be undone.'))) return;
    try {
      await api.del(`/gallery/media/${id}`, token);
      loadMedia(activeAlbum.id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>Gallery Albums</h1>
      {error && <p className="error">{error}</p>}

      <form className="grid-form admin-form-card" onSubmit={createAlbum}>
        <label>Album Name
          <input required value={form.name || ''} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        </label>
        <label>Description
          <textarea value={form.description || ''} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
        </label>
        <label>Cover Image
          <input type="file" accept="image/*" onChange={handleCoverUpload} />
          {uploading && <small>Uploading...</small>}
          {form.cover_image && !uploading && <small>Uploaded: {form.cover_image.split('/').pop()}</small>}
        </label>
        <button type="submit" disabled={uploading}>Add Album</button>
      </form>

      {loading ? (
        <Spinner label="Loading albums..." />
      ) : (
        <>
          <ul className="card-list">
            {albums.map((a) => (
              <li className="card" key={a.id}>
                {a.cover_image && <img src={assetUrl(a.cover_image)} alt="" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 6, marginBottom: '0.5rem' }} />}
                <strong>{a.name}</strong>
                {a.description && <p>{a.description}</p>}
                <div className="inline-form">
                  <button className="btn-ghost" onClick={() => openAlbum(a)}>Manage Media</button>
                  <button className="btn-danger" onClick={() => removeAlbum(a.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          {albums.length === 0 && <EmptyState message="No albums yet." />}
        </>
      )}

      {activeAlbum && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2>Media in "{activeAlbum.name}"</h2>
          <div className="inline-form">
            <input type="file" accept="image/*,video/*" onChange={handleMediaUpload} disabled={uploadingMedia} />
            <input placeholder="Caption (optional)" value={mediaCaption} onChange={(e) => setMediaCaption(e.target.value)} />
          </div>
          {uploadingMedia && <p className="hint">Uploading...</p>}
          {mediaLoading ? (
            <Spinner label="Loading media..." />
          ) : (
            <>
              <div className="tile-grid">
                {media.map((m) => (
                  <div key={m.id} className="tile">
                    {m.media_type === 'Video' ? (
                      <video src={assetUrl(m.file_path)} controls style={{ width: '100%' }} />
                    ) : (
                      <img src={assetUrl(m.file_path)} alt={m.caption || ''} style={{ width: '100%', borderRadius: 6 }} />
                    )}
                    {m.caption && <div className="tile-label">{m.caption}</div>}
                    <button className="btn-danger" onClick={() => removeMedia(m.id)}>Delete</button>
                  </div>
                ))}
              </div>
              {media.length === 0 && <EmptyState message="No media in this album yet." />}
            </>
          )}
        </div>
      )}
    </div>
  );
}
