import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { linkAPI, clickAPI } from '../utils/api';
import { Link2, Users, BarChart3, LogOut, Eye, Trash2 } from 'lucide-react';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import './AdminDashboard.css';

interface Link {
  _id: string;
  shortUrl: string;
  originalUrl: string;
  customAlias?: string;
  clicks: number;
  createdAt: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
}

interface Stats {
  totalLinks: number;
  totalClicks: number;
  topLinks: Link[];
}

function AdminDashboard() {
  const [links, setLinks] = useState<Link[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteTargetUrl, setDeleteTargetUrl] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [linksRes, statsRes] = await Promise.all([
        linkAPI.getLinks(),
        clickAPI.getAllStats(),
      ]);
      setLinks(linksRes.data);
      setStats(statsRes.data);
    } catch (err: any) {
      console.error('Failed to fetch data:', err);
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
      setDeleteModalOpen(false);
      setDeleteTargetId(null);
      setDeleteTargetUrl('');
      fetchData();
    } catch (err: any) {
      console.error('Failed to delete link:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const filteredLinks = filter === 'all' ? links : links.sort((a, b) => b.clicks - a.clicks).slice(0, 10);

  return (
    <div className="admin-dashboard">
      <nav className="dashboard-navbar">
        <div className="nav-container">
          <div className="logo">
            <Link2 className="logo-icon" />
            <span>URLShorter Admin</span>
          </div>
          <button onClick={handleLogout} className="btn btn-logout">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </nav>

      <div className="admin-container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Manage all links and view platform statistics</p>
        </div>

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

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <Link2 />
                </div>
                <div className="stat-content">
                  <h3>Total Links</h3>
                  <p className="stat-value">{stats?.totalLinks || 0}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <BarChart3 />
                </div>
                <div className="stat-content">
                  <h3>Total Clicks</h3>
                  <p className="stat-value">{stats?.totalClicks || 0}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Users />
                </div>
                <div className="stat-content">
                  <h3>Active Users</h3>
                  <p className="stat-value">
                    {new Set(links.map(l => l.userId._id)).size}
                  </p>
                </div>
              </div>
            </div>

            <div className="links-section">
              <div className="section-header">
                <h2>All Links</h2>
                <div className="filter-buttons">
                  <button 
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                  >
                    All Links
                  </button>
                  <button 
                    className={`filter-btn ${filter === 'top' ? 'active' : ''}`}
                    onClick={() => setFilter('top')}
                  >
                    Top 10
                  </button>
                </div>
              </div>

              {filteredLinks.length === 0 ? (
                <div className="empty-state">
                  <Link2 size={48} />
                  <p>No links found</p>
                </div>
              ) : (
                <div className="links-table">
                  <div className="table-header">
                    <div className="col-short">Short URL</div>
                    <div className="col-original">Original URL</div>
                    <div className="col-user">User</div>
                    <div className="col-clicks">Clicks</div>
                    <div className="col-created">Created</div>
                    <div className="col-actions">Actions</div>
                  </div>
                  {filteredLinks.map((link) => (
                    <div key={link._id} className="table-row">
                      <div className="col-short">
                        <a href={`/${link.customAlias || link.shortUrl}`} target="_blank" rel="noopener noreferrer" className="short-url">
                          {link.customAlias || link.shortUrl}
                        </a>
                      </div>
                      <div className="col-original">
                        <span className="original-url" title={link.originalUrl}>
                          {link.originalUrl}
                        </span>
                      </div>
                      <div className="col-user">
                        <div className="user-info">
                          <p className="user-name">{link.userId.name}</p>
                          <p className="user-email">{link.userId.email}</p>
                        </div>
                      </div>
                      <div className="col-clicks">{link.clicks}</div>
                      <div className="col-created">{new Date(link.createdAt).toLocaleDateString()}</div>
                      <div className="col-actions">
                        <button 
                          className="btn-icon"
                          title="View Details"
                        >
                          <Eye size={18} />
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

            {stats?.topLinks && stats.topLinks.length > 0 && (
              <div className="top-links-section">
                <h2>Top Performing Links</h2>
                <div className="top-links-grid">
                  {stats.topLinks.slice(0, 5).map((link, idx) => (
                    <div key={link._id} className="top-link-card">
                      <div className="rank">#{idx + 1}</div>
                      <h4>{link.customAlias || link.shortUrl}</h4>
                      <p className="url-preview">{link.originalUrl}</p>
                      <p className="clicks-count">{link.clicks} clicks</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
