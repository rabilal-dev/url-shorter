import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { linkAPI } from '../utils/api';
import { Link2, Copy, Trash2, BarChart3, LogOut } from 'lucide-react';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import './Dashboard.css';

interface Link {
  _id: string;
  shortUrl: string;
  originalUrl: string;
  customAlias?: string;
  clickCount: number;
  createdAt: string;
}

function Dashboard() {
  const [links, setLinks] = useState<Link[]>([]);
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteTargetUrl, setDeleteTargetUrl] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const response = await linkAPI.getLinks();
      setLinks(response.data.links);
    } catch (err: any) {
      console.error('Failed to fetch links:', err);
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await linkAPI.createLink({
        originalUrl,
        shortUrl: customAlias || undefined,
      });
      setOriginalUrl('');
      setCustomAlias('');
      setSuccess('Link created successfully!');
      fetchLinks();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create link');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLink = (id: string) => {
    const link = links.find(l => l._id === id);
    if (link) {
      setDeleteTargetId(id);
      setDeleteTargetUrl(link.customAlias || link.shortUrl);
      setDeleteModalOpen(true);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      await linkAPI.deleteLink(deleteTargetId);
      setSuccess('Link deleted successfully!');
      setDeleteModalOpen(false);
      setDeleteTargetId(null);
      setDeleteTargetUrl('');
      fetchLinks();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete link');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setSuccess('URL copied to clipboard!');
    setTimeout(() => setSuccess(''), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <nav className="dashboard-navbar">
        <div className="nav-container">
          <div className="logo">
            <img src="/logo.svg" alt="logo"/>
          </div>
          <button onClick={handleLogout} className="btn btn-logout">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </nav>

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        title="Delete Short Link"
        message="Are you sure you want to delete"
        itemName={deleteTargetUrl}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setDeleteTargetId(null);
          setDeleteTargetUrl('');
        }}
        isLoading={isDeleting}
      />

      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1>Your Dashboard</h1>
            <p>Create, manage, and track your short links</p>
          </div>
        </div>

        {error && <div className="message error-message">{error}</div>}
        {success && <div className="message success-message">{success}</div>}

        <div className="create-link-section">
          <h2>Create New Short Link</h2>
          <form onSubmit={handleCreateLink}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="originalUrl">Original URL *</label>
                <input
                  id="originalUrl"
                  type="url"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  required
                  placeholder="https://example.com/very/long/url"
                />
              </div>
              <div className="form-group">
                <label htmlFor="customAlias">Custom Alias (Optional)</label>
                <input
                  id="customAlias"
                  type="text"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  placeholder="my-link"
                />
              </div>
              <div className="form-group">
                <input type="submit" value={loading ? 'Creating...' : 'Create Link'} disabled={loading} className="btn btn-primary">
                </input>
              </div>
            </div>
          </form>
        </div>

        <div className="links-section">
          <h2>Your Links ({links.length})</h2>
          {links.length === 0 ? (
            <div className="empty-state">
              <Link2 size={48} />
              <p>No links yet. Create your first short link above!</p>
            </div>
          ) : (
            <div className="links-table">
              <div className="table-header">
                <div className="col-short">Short URL</div>
                <div className="col-original">Original URL</div>
                <div className="col-clicks">Clicks</div>
                <div className="col-created">Created</div>
                <div className="col-actions">Actions</div>
              </div>
              {links.map((link) => (
                <div key={link._id} className="table-row">
                  <div className="col-short">
                    <a href={`${link.customAlias || link.shortUrl}`} target="_blank" rel="noopener noreferrer" className="short-url">
                      {link.customAlias || link.shortUrl}
                    </a>
                  </div>
                  <div className="col-original">
                    <span className="original-url" title={link.originalUrl}>
                      {link.originalUrl}
                    </span>
                  </div>
                  <div className="col-clicks">{link.clickCount}</div>
                  <div className="col-created">{new Date(link.createdAt).toLocaleDateString()}</div>
                  <div className="col-actions">
                    <button
                      onClick={() => handleCopyUrl(`${link.customAlias || link.shortUrl}`)}
                      className="btn-icon"
                      title="Copy URL"
                    >
                      <Copy size={18} />
                    </button>
                    <button
                      onClick={() => navigate(`/analytics/${link._id}`)}
                      className="btn-icon"
                      title="View Analytics"
                    >
                      <BarChart3 size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteLink(link._id)}
                      className="btn-icon delete"
                      title="Delete Link"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
