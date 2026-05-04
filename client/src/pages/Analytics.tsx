import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, Link2, Clock3, Globe2, Activity } from 'lucide-react';
import { linkAPI, clickAPI } from '../utils/api';
import './Analytics.css';

interface LinkData {
  _id: string;
  shortUrl: string;
  originalUrl: string;
  customAlias?: string;
  clickCount: number;
  createdAt: string;
}

interface ClickEvent {
  _id: string;
  linkId: string;
  userAgent: string;
  ipAddress?: string;
  createdAt: string;
}

function Analytics() {
  const { linkId } = useParams<{ linkId: string }>();
  const navigate = useNavigate();
  const [link, setLink] = useState<LinkData | null>(null);
  const [clicks, setClicks] = useState<ClickEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalClicks, setTotalClicks] = useState(0);

  const shortLink = useMemo(
    () => (link ? link.customAlias || link.shortUrl : ''),
    [link]
  );

  const browserCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    clicks.forEach((click) => {
      const ua = click.userAgent || '';
      let browser = 'Other';

      if (/Edg\//i.test(ua)) browser = 'Edge';
      else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = 'Opera';
      else if (/Firefox\//i.test(ua)) browser = 'Firefox';
      else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
      else if (/Chrome\//i.test(ua)) browser = 'Chrome';

      counts[browser] = (counts[browser] || 0) + 1;
    });

    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [clicks]);

  const platformCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    clicks.forEach((click) => {
      const ua = click.userAgent || '';
      let platform = 'Other';

      if (/Android/i.test(ua)) platform = 'Android';
      else if (/iPhone|iPad|iPod/i.test(ua)) platform = 'iOS';
      else if (/Win/i.test(ua)) platform = 'Windows';
      else if (/Mac/i.test(ua)) platform = 'macOS';
      else if (/Linux/i.test(ua)) platform = 'Linux';

      counts[platform] = (counts[platform] || 0) + 1;
    });

    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [clicks]);

  const uniqueIps = useMemo(() => {
    return new Set(clicks.map((click) => click.ipAddress || 'unknown')).size;
  }, [clicks]);

  const latestClickDate = useMemo(() => {
    if (!clicks.length) return 'No clicks yet';
    return new Date(clicks[0].createdAt).toLocaleString();
  }, [clicks]);

  useEffect(() => {
    if (!linkId) return;

    const fetchData = async () => {
      setLoading(true);
      setError('');

      try {
        const [linksResponse, statsResponse] = await Promise.all([
          linkAPI.getLinks(),
          clickAPI.getStats(linkId),
        ]);

        const foundLink = linksResponse.data.links.find((item: LinkData) => item._id === linkId);
        setLink(foundLink || null);
        setClicks(statsResponse.data.clicks || []);
        setTotalClicks(statsResponse.data.pagination?.total ?? statsResponse.data.clicks?.length ?? 0);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Unable to load analytics data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [linkId]);

  const renderStatCard = (title: string, value: string | number, icon: ReactNode) => (
    <div className="stat-card">
      <div className="stat-card-icon">{icon}</div>
      <div>
        <p>{title}</p>
        <h3>{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="analytics-page">
      <nav className="analytics-navbar">
        <div className="nav-container">
          <div className="logo">
            <Link2 className="logo-icon" />
            <span>URLShorter</span>
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="analytics-container">
        <div className="analytics-header">
          <h1>Link Analytics</h1>
          <p>Track how your link is performing with click history and audience insights.</p>
        </div>

        {error && <div className="message error-message">{error}</div>}

        <div className="analytics-summary">
          <div className="link-summary-card">
            <div className="link-summary-head">
              <span>Tracked link</span>
              <div className="link-label">Live</div>
            </div>
            <h2>{shortLink || 'Link details unavailable'}</h2>
            {link && (
              <>
                <p>{link.originalUrl}</p>
                <div className="link-meta">
                  <span>Created: {new Date(link.createdAt).toLocaleDateString()}</span>
                  <span>Clicks: {totalClicks}</span>
                </div>
              </>
            )}
          </div>

          <div className="stats-grid">
            {renderStatCard('Total Clicks', totalClicks, <BarChart3 size={22} />)}
            {renderStatCard('Unique Visitors', uniqueIps, <Globe2 size={22} />)}
            {renderStatCard('Top Browser', browserCounts[0]?.[0] || 'Unknown', <Activity size={22} />)}
            {renderStatCard('Latest Click', latestClickDate, <Clock3 size={22} />)}
          </div>
        </div>

        <div className="analytics-details">
          <div className="analytics-panel">
            <h3>Top Browsers</h3>
            <ul>
              {browserCounts.length ? (
                browserCounts.map(([browser, count]) => (
                  <li key={browser}>
                    <span>{browser}</span>
                    <strong>{count}</strong>
                  </li>
                ))
              ) : (
                <li className="empty-item">No click events recorded yet.</li>
              )}
            </ul>
          </div>

          <div className="analytics-panel">
            <h3>Top Platforms</h3>
            <ul>
              {platformCounts.length ? (
                platformCounts.map(([platform, count]) => (
                  <li key={platform}>
                    <span>{platform}</span>
                    <strong>{count}</strong>
                  </li>
                ))
              ) : (
                <li className="empty-item">No click events recorded yet.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="click-history-section">
          <div className="section-header">
            <div>
              <h2>Recent Click Activity</h2>
              <p>Showing the latest click records for this short link.</p>
            </div>
            <button onClick={() => window.location.reload()} className="btn btn-primary">
              Refresh
            </button>
          </div>

          <div className="click-table">
            <div className="table-header">
              <span>Date</span>
              <span>IP Address</span>
              <span>Browser</span>
              <span>Platform</span>
            </div>
            {loading ? (
              <div className="table-empty">Loading click activity...</div>
            ) : clicks.length ? (
              clicks.map((click) => {
                const ua = click.userAgent || '';
                const browser = /Edg\//i.test(ua)
                  ? 'Edge'
                  : /OPR\//i.test(ua) || /Opera/i.test(ua)
                  ? 'Opera'
                  : /Firefox\//i.test(ua)
                  ? 'Firefox'
                  : /Safari\//i.test(ua) && !/Chrome\//i.test(ua)
                  ? 'Safari'
                  : /Chrome\//i.test(ua)
                  ? 'Chrome'
                  : 'Other';
                const platform = /Android/i.test(ua)
                  ? 'Android'
                  : /iPhone|iPad|iPod/i.test(ua)
                  ? 'iOS'
                  : /Win/i.test(ua)
                  ? 'Windows'
                  : /Mac/i.test(ua)
                  ? 'macOS'
                  : /Linux/i.test(ua)
                  ? 'Linux'
                  : 'Other';

                return (
                  <div key={click._id} className="table-row">
                    <span>{new Date(click.createdAt).toLocaleString()}</span>
                    <span>{click.ipAddress || 'Unknown'}</span>
                    <span>{browser}</span>
                    <span>{platform}</span>
                  </div>
                );
              })
            ) : (
              <div className="table-empty">No clicks recorded for this link yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
