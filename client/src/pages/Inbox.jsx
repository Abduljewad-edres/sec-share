import { useState, useEffect } from 'react';
import api from '../services/api';
import FilePreview from '../components/FilePreview';

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

const formatSize = (b = 0) =>
  b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`;

const FILE_ICONS = {
  pdf: '📄', doc: '📝', docx: '📝', xls: '📊', xlsx: '📊',
  png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', svg: '🖼️',
  mp4: '🎬', mp3: '🎵', m4a: '🎵', zip: '🗜️', rar: '🗜️',
  txt: '📄', md: '📝', json: '📋', default: '📎',
};
const getIcon = (name = '') =>
  FILE_ICONS[name.split('.').pop().toLowerCase()] || FILE_ICONS.default;

const Inbox = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewItem, setPreviewItem] = useState(null);

  // Track which files have been downloaded in this browser
  const [downloadedIds, setDownloadedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('sec_downloaded_shares');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const downloadUrl = (id) => {
    const token = localStorage.getItem('token');
    return `/api/files/download/${id}?token=${token}`;
  };

  useEffect(() => {
    fetchInbox();
  }, []);

  const fetchInbox = async () => {
    try {
      const res = await api.get('/share/inbox');
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  };

  const markItemSeen = async (shareId) => {
    try {
      await api.patch(`/share/${shareId}/seen`);
      setItems((prev) =>
        prev.map((i) => (i.share_id === shareId ? { ...i, seen: 1 } : i))
      );
    } catch {}
  };

  // Open / Preview what was sent
  const handleOpen = async (item) => {
    if (!item.seen) {
      await markItemSeen(item.share_id);
    }
    setPreviewItem({ id: item.file_id, name: item.name });
  };

  // Download the file, mark as "Downloaded", then immediately open it
  const handleDownloadAndOpen = async (item) => {
    if (!item.seen) {
      await markItemSeen(item.share_id);
    }

    // 1. Trigger browser download
    const link = document.createElement('a');
    link.href = downloadUrl(item.file_id);
    link.setAttribute('download', item.name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 2. Mark state as Downloaded
    setDownloadedIds((prev) => {
      const next = new Set(prev).add(item.share_id);
      try {
        localStorage.setItem('sec_downloaded_shares', JSON.stringify([...next]));
      } catch {}
      return next;
    });

    // 3. Immediately open the downloaded file in the preview modal
    setPreviewItem({ id: item.file_id, name: item.name });
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>📬 Shared with me</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>
            Files other users have shared with you. Click Open to preview or Download to save to your device.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>Nothing here yet. When someone shares a file with you, it will appear here.</p>
        </div>
      ) : (
        <div className="file-table">
          <div className="file-table-head" style={{ gridTemplateColumns: '1.4fr 1fr auto auto' }}>
            <span>File</span>
            <span>From</span>
            <span>Date</span>
            <span style={{ textAlign: 'right' }}>Actions</span>
          </div>

          {items.map((item) => {
            const isDownloaded = downloadedIds.has(item.share_id);

            return (
              <div
                key={item.share_id}
                className={`file-row${!item.seen ? ' file-row-unread' : ''}`}
                style={{ gridTemplateColumns: '1.4fr 1fr auto auto' }}
              >
                {/* File info */}
                <div className="file-info">
                  <div className="file-icon">{getIcon(item.name)}</div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      className="file-name"
                      style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}
                      onClick={() => handleOpen(item)}
                      title="Click to open and preview"
                    >
                      {!item.seen && <span className="unread-dot" title="Unread" />}
                      <span>{item.name}</span>
                      {isDownloaded && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            background: 'rgba(34, 197, 94, 0.15)',
                            color: '#4ade80',
                            border: '1px solid rgba(34, 197, 94, 0.35)',
                            fontWeight: '600',
                          }}
                        >
                          Downloaded
                        </span>
                      )}
                    </div>
                    {item.size ? (
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                        {formatSize(item.size)}
                      </div>
                    ) : null}
                    {item.message && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '2px', fontStyle: 'italic' }}>
                        "{item.message}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Sender */}
                <span className="file-size" style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                  {item.shared_by_email}
                </span>

                {/* Date */}
                <span className="file-date">{formatDate(item.shared_at)}</span>

                {/* Actions: Open place + Download button that changes to Downloaded and opens preview */}
                <div className="file-actions" style={{ display: 'flex', gap: '0.45rem', justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleOpen(item)}
                    title="Open and preview what was sent"
                    style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    📂 Open
                  </button>

                  <button
                    className={`btn btn-sm ${isDownloaded ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => handleDownloadAndOpen(item)}
                    style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    title={
                      isDownloaded
                        ? 'File already downloaded — click to download again and open'
                        : 'Download file to device and open preview'
                    }
                  >
                    {isDownloaded ? '✓ Downloaded' : '⬇ Download'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Place to open / preview what was sent */}
      {previewItem && (
        <FilePreview file={previewItem} onClose={() => setPreviewItem(null)} />
      )}
    </div>
  );
};

export default Inbox;
