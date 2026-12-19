import { useState, useEffect } from 'react';
import { buildApiUrl } from '../services/api';

const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'];
const VIDEO_EXT = ['mp4', 'webm', 'ogg'];
const AUDIO_EXT = ['mp3', 'wav', 'aac', 'ogg', 'm4a'];
const PDF_EXT   = ['pdf'];
const TEXT_EXT  = ['txt', 'md', 'json', 'js', 'jsx', 'ts', 'tsx', 'css', 'html', 'csv', 'log', 'xml'];

const getType = (name = '') => {
  const ext = name.split('.').pop().toLowerCase();
  if (IMAGE_EXT.includes(ext)) return 'image';
  if (VIDEO_EXT.includes(ext)) return 'video';
  if (AUDIO_EXT.includes(ext)) return 'audio';
  if (PDF_EXT.includes(ext))   return 'pdf';
  if (TEXT_EXT.includes(ext))  return 'text';
  return 'other';
};

// Build authenticated preview URL using token from localStorage
const previewUrl = (fileId) => {
  const token = localStorage.getItem('token');
  return buildApiUrl(`/files/preview/${fileId}?token=${token}`);
};

const downloadUrl = (fileId) => {
  const token = localStorage.getItem('token');
  return buildApiUrl(`/files/download/${fileId}?token=${token}`);
};

const FilePreview = ({ file, onClose }) => {
  const type = getType(file.name);
  const src  = previewUrl(file.id);

  const [textContent, setTextContent] = useState('');
  const [textLoading, setTextLoading] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Load text file content if previewable text
  useEffect(() => {
    if (type === 'text') {
      setTextLoading(true);
      fetch(src)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to load text');
          return res.text();
        })
        .then((text) => setTextContent(text))
        .catch(() => setTextContent('Unable to preview content for this file.'))
        .finally(() => setTextLoading(false));
    }
  }, [src, type]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="preview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="preview-header">
          <span className="preview-title" title={file.name}>
            {file.name}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm"
              style={{ width: 'auto' }}
              title="Open raw file in a new browser tab"
            >
              ↗ Open in tab
            </a>
            <a
              href={downloadUrl(file.id)}
              className="btn btn-primary btn-sm"
              style={{ width: 'auto' }}
              download={file.name}
            >
              ⬇ Download
            </a>
            <button className="btn btn-ghost btn-sm" onClick={onClose} title="Close">
              ✕
            </button>
          </div>
        </div>

        <div className="preview-body">
          {type === 'image' && (
            <img src={src} alt={file.name} className="preview-image" />
          )}

          {type === 'video' && (
            <video controls className="preview-video" autoPlay={false}>
              <source src={src} />
              Your browser does not support video playback.
            </video>
          )}

          {type === 'audio' && (
            <div className="preview-audio-wrap">
              <div className="audio-icon">🎵</div>
              <p className="audio-name">{file.name}</p>
              <audio controls className="preview-audio">
                <source src={src} />
                Your browser does not support audio playback.
              </audio>
            </div>
          )}

          {type === 'pdf' && (
            <iframe
              src={src}
              className="preview-pdf"
              title={file.name}
            />
          )}

          {type === 'text' && (
            <div style={{ width: '100%', maxWidth: 760, margin: '0 auto' }}>
              {textLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <span className="spinner" style={{ width: 28, height: 28 }} />
                </div>
              ) : (
                <pre className="preview-text">{textContent}</pre>
              )}
            </div>
          )}

          {type === 'other' && (
            <div className="preview-unsupported">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📎</div>
              <p>Preview not available for this file type.</p>
              <a
                href={downloadUrl(file.id)}
                className="btn btn-primary"
                style={{ width: 'auto', marginTop: '1rem' }}
                download={file.name}
              >
                ⬇ Download file
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilePreview;
