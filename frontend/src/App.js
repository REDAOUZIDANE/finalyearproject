import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, ClipboardCheck, Box, Trash2, Pencil, Bell,
  AlertTriangle, Image, FileText, CheckCircle2, Package, Search, Calendar,
  PlusCircle, Printer, Download, X, Files, Sparkles, Lightbulb, TrendingUp
} from 'lucide-react';
import { articleService, aiService } from './services/api';
import './App.css';
import logoImg from './assets/logo.png';

import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const LOCATIONS = [
  'CA-14-01', 'CA13-01', 'CA-20-02', 'CA-22-02', 'CA-25-01', 'FIGARET',
  'CA-04-01', 'CA-02-02-03', 'CA-11-02', 'CA-12-02', 'DIVERS', 'SAMOE', 'CA-07-02',
  ...Array.from({ length: 5 }, (_, i) => `PA-01-E${i}`),
  ...Array.from({ length: 13 }, (_, i) => {
    const p = (i + 2).toString().padStart(2, '0');
    return Array.from({ length: 6 }, (_, e) => `PA-${p}-E${e}`);
  }).flat()
];

const CATEGORIES = ['Etiquette', 'Fourniture', 'Tissu'];
const BASE_URL = process.env.REACT_APP_API_URL || `http://${window.location.hostname}:5000`;

// --- Dashboard Component (DASHBOARD) ---
const Dashboard = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  const fetchArticles = useCallback(async () => {
    try {
      const res = await articleService.getAll();
      setArticles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
    aiService.getRecommendations().then(res => setRecommendations(res.data)).catch(console.error);
  }, [fetchArticles]);

  const stats = {
    totalItems: articles.length,
    totalQuantity: articles.reduce((sum, a) => sum + (a.quantity || 0) + (a.retouche_quantity || 0), 0),
    good: articles.reduce((sum, a) => sum + (a.quantity || 0), 0),
    retouche: articles.reduce((sum, a) => sum + (a.retouche_quantity || 0), 0),
    criticalItems: articles.filter(a => (a.quantity || 0) <= (a.threshold || 10)),
    warningItems: articles.filter(a => (a.quantity || 0) > (a.threshold || 10) && (a.quantity || 0) <= (a.threshold || 10) * 1.5),
  };

  const chartData = [
    { name: 'Bon Stock', value: stats.good, color: 'var(--success)' },
    { name: 'Retouche', value: stats.retouche, color: 'var(--warning)' },
  ];

  const categoryData = articles.reduce((acc, a) => {
    const existing = acc.find(item => item.name === a.category);
    if (existing) {
      existing.value += (a.quantity || 0);
    } else {
      acc.push({ name: a.category || 'Non classé', value: (a.quantity || 0) });
    }
    return acc;
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cet article ?')) {
      try {
        await articleService.delete(id);
        fetchArticles();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
      <div className="animate-spin" style={{ width: '40px', height: '40px', border: '4px solid #e2e8f0', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
    </div>
  );

  return (
    <div style={{ paddingBottom: '40px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de Bord</h1>
          <p style={{ color: 'var(--text-muted)' }}>Aperçu global de votre entrepôt DOUNITEX</p>
        </div>
      </div>

      {stats.criticalItems.length > 0 && (
        <div className="alert-banner">
          <h3 style={{ color: 'var(--danger)', marginBottom: '12px', fontSize: '14px', fontWeight: 700 }}>
            STOCK CRITIQUE ({stats.criticalItems.length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '8px' }}>
            {stats.criticalItems.map(a => (
              <div key={a.id} className="alert-item" style={{ borderLeft: '3px solid var(--danger)' }}>
                <span style={{ fontWeight: 600 }}>{a.code}</span>
                <span className="stock-tag" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                  {a.quantity} / {a.threshold}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.warningItems.length > 0 && (
        <div className="alert-banner">
          <h3 style={{ color: 'var(--warning)', marginBottom: '12px', fontSize: '14px', fontWeight: 700 }}>
            STOCK BAS - ATTENTION ({stats.warningItems.length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '8px' }}>
            {stats.warningItems.map(a => (
              <div key={a.id} className="alert-item" style={{ borderLeft: '3px solid var(--warning)' }}>
                <span style={{ fontWeight: 600 }}>{a.code}</span>
                <span className="stock-tag" style={{ background: '#fef3c7', color: '#92400e' }}>
                  {a.quantity} / {a.threshold}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Articles (SKUs)</span>
          <span className="stat-value">{stats.totalItems}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Quantité Totale</span>
          <span className="stat-value" style={{ color: 'var(--primary)' }}>
            {stats.totalQuantity.toLocaleString()}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Valeur Retouche</span>
          <span className="stat-value" style={{ color: 'var(--warning)' }}>{stats.retouche}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: '24px', marginBottom: '40px' }}>
        <div className="stat-card" style={{ height: '380px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Répartition Qualité</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="45%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={8}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card" style={{ height: '380px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Stock par Catégorie</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={categoryData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="value" fill="var(--primary)" radius={[6, 6, 0, 0]} barSize={40}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'var(--primary)' : 'var(--primary-light)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Dounitex AI Advisor */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ marginBottom: '20px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={22} color="#8b5cf6" /> Dounitex AI Advisor
          <span style={{ fontSize: '10px', background: '#ede9fe', color: '#7c3aed', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>IA ACTIVE</span>
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {recommendations.length > 0 ? (
            recommendations.map((rec, i) => (
              <div key={i} className="stat-card" style={{
                borderLeft: `4px solid ${rec.type === 'warning' ? '#f59e0b' : rec.type === 'alert' ? '#ef4444' : '#6366f1'}`,
                background: 'linear-gradient(to right, #ffffff, #fafafa)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.05 }}>
                  <Sparkles size={100} color="#6366f1" />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: rec.type === 'warning' ? '#fef3c7' : rec.type === 'alert' ? '#fee2e2' : '#e0e7ff',
                    color: rec.type === 'warning' ? '#d97706' : rec.type === 'alert' ? '#dc2626' : '#4f46e5',
                    flexShrink: 0
                  }}>
                    {rec.type === 'warning' ? <TrendingUp size={20} /> : <Lightbulb size={20} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{rec.title}</div>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{rec.message}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="stat-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              L'IA analyse vos données... Revenez plus tard pour des recommandations.
            </div>
          )}
        </div>
      </div>

      {/* Recent Visuals & Docs */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ marginBottom: '20px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Files size={22} color="var(--primary)" /> Documentation & Visuels Récents
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {articles
            .filter(a => a.image_url || a.invoice_url)
            .sort((a, b) => b.id - a.id)
            .slice(0, 4)
            .map(a => (
              <div key={a.id} className="stat-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--primary-dark)' }}>{a.name}</div>
                  <div style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{a.code}</div>
                </div>
                <div style={{ display: 'flex', gap: '10px', height: '100px' }}>
                  {a.image_url ? (
                    <img src={`${BASE_URL}${a.image_url}`} alt="" style={{ width: '100px', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} />
                  ) : (
                    <div style={{ width: '100px', height: '100%', borderRadius: '8px', border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
                      <Image size={24} />
                    </div>
                  )}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
                    {a.invoice_url ? (
                      <a href={`${BASE_URL}${a.invoice_url}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                        <FileText size={16} /> Facture
                      </a>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#cbd5e1' }}>
                        <FileText size={16} /> Pas de facture
                      </span>
                    )}
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      <Calendar size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                      {a.invoice_date || 'Pas de date'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          {articles.filter(a => a.image_url || a.invoice_url).length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '12px', color: 'var(--text-muted)' }}>
              Aucune documentation disponible pour le moment.
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package size={22} color="var(--primary)" /> Dernières Activités
        </h2>
      </div>
      <div className="inventory-grid">
        {articles.slice(-4).reverse().map(article => (
          <div key={article.id} className="article-card">
            <div className="article-info">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="article-code">{article.code}</div>
                  <div className="article-name" style={{ fontSize: '16px' }}>{article.name}</div>
                </div>
                <button
                  onClick={() => handleDelete(article.id)}
                  style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="article-stock">
                <span className="stock-tag stock-good">
                  <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%' }}></div>
                  {article.quantity}
                </span>
                <span className="stock-tag stock-retouche">
                  <div style={{ width: '8px', height: '8px', background: 'var(--warning)', borderRadius: '50%' }}></div>
                  {article.retouche_quantity}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Movements Component (ENTRÉE / SORTIE) ---
const Movements = () => {
  const [articles, setArticles] = useState([]);
  const [selectedArticleId, setSelectedArticleId] = useState('');
  const [searchCode, setSearchCode] = useState('');
  const [type, setType] = useState('IN');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState(null);
  const codeInputRef = useRef(null);
  const qtyInputRef = useRef(null);

  useEffect(() => {
    articleService.getAll().then(res => setArticles(res.data));
    if (codeInputRef.current) codeInputRef.current.focus();
  }, []);

  const selectedArticle = articles.find(a => a.id === parseInt(selectedArticleId)) ||
    articles.find(a => a.code === searchCode);

  const initialStock = selectedArticle ? selectedArticle.quantity : 0;
  const qtyNum = parseFloat(quantity) || 0;
  const nextStock = type === 'IN' ? initialStock + qtyNum : initialStock - qtyNum;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const articleId = selectedArticle ? selectedArticle.id : null;
    if (!articleId) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner un article valide.' });
      return;
    }
    try {
      await articleService.addMovement(articleId, { type, quantity, reason });
      setMessage({ type: 'success', text: 'Mouvement enregistré avec succès !' });
      setQuantity('');
      setReason('');
      setSearchCode('');
      setSelectedArticleId('');
      // Refresh articles to get updated stock
      articleService.getAll().then(res => setArticles(res.data));
      if (codeInputRef.current) codeInputRef.current.focus();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Une erreur est survenue.' });
    }
  };

  const handleCodeSearch = (code) => {
    setSearchCode(code);

    // Smart Scanning: REF*QTY
    if (code.includes('*')) {
      const [ref, qty] = code.split('*');
      const found = articles.find(a => a.code === ref);
      if (found) {
        setSelectedArticleId(found.id.toString());
        setQuantity(qty || 1);
        setSearchCode(ref); // Clean up the code field to just the ref
        if (qty) {
          // If QTY was present, we might want to auto-submit or just focus the submit button
          // For now, let's just focus the quantity field so user can verify
        }
        setTimeout(() => {
          if (qtyInputRef.current) qtyInputRef.current.focus();
        }, 50);
        return;
      }
    }

    const found = articles.find(a => a.code === code);
    if (found) {
      setSelectedArticleId(found.id.toString());
      setQuantity(1); // Default to 1 for ultra-fast entry
      setTimeout(() => {
        if (qtyInputRef.current) qtyInputRef.current.focus();
      }, 50);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Entrées / Sorties</h1>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Référence Article (Code)</label>
            <input
              ref={codeInputRef}
              type="text"
              className="form-input"
              placeholder="Saisir ou coller le code..."
              value={searchCode}
              onChange={e => handleCodeSearch(e.target.value)}
              required
            />
            {selectedArticle && (
              <div style={{ marginTop: '8px', fontSize: '14px', color: 'var(--primary)', fontWeight: 600, display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <span>Article : {selectedArticle.name}</span>
                {selectedArticle.location && <span style={{ color: '#6366f1' }}>Emplacement : {selectedArticle.location}</span>}
                <span style={{ color: 'var(--text-muted)' }}>| Stock Actuel : {selectedArticle.quantity}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Type de Mouvement</label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                className={`btn ${type === 'IN' ? 'btn-primary' : ''}`}
                style={{ flex: 1, background: type === 'IN' ? '' : '#f1f5f9', color: type === 'IN' ? '' : '#64748b' }}
                onClick={() => setType('IN')}
              >
                ENTRÉE (+)
              </button>
              <button
                type="button"
                className={`btn ${type === 'OUT' ? 'btn-danger' : ''}`}
                style={{
                  flex: 1,
                  background: type === 'OUT' ? 'var(--danger)' : '#f1f5f9',
                  color: type === 'OUT' ? 'white' : '#64748b',
                  borderColor: type === 'OUT' ? 'var(--danger)' : ''
                }}
                onClick={() => setType('OUT')}
              >
                SORTIE (-)
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Quantité</label>
            <input
              ref={qtyInputRef}
              type="number"
              className="form-input"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              required
            />
          </div>

          {selectedArticle && (
            <div style={{ marginBottom: '20px' }}>
              <div className="calc-preview">
                <div>
                  <span className="form-label" style={{ marginBottom: 0 }}>Impact Stock:</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                    {initialStock} {type === 'IN' ? '+' : '-'} {qtyNum}
                  </span>
                </div>
                <div className="calc-result" style={{ color: nextStock < 0 ? 'var(--danger)' : 'var(--primary)' }}>
                  {nextStock}
                </div>
              </div>
              {type === 'OUT' && nextStock <= (selectedArticle.threshold || 10) && (
                <div style={{ marginTop: '8px', padding: '8px', background: '#fee2e2', color: '#b91c1c', borderRadius: '4px', fontSize: '13px', fontWeight: 600, border: '1px solid #fecaca' }}>
                  Attention : Le stock tombera sous le seuil d'alerte ({selectedArticle.threshold}) !
                </div>
              )}
              {type === 'OUT' && nextStock > (selectedArticle.threshold || 10) && nextStock <= (selectedArticle.threshold || 10) * 1.5 && (
                <div style={{ marginTop: '8px', padding: '8px', background: '#fffbeb', color: '#92400e', borderRadius: '4px', fontSize: '13px', fontWeight: 600, border: '1px solid #fef3c7' }}>
                  Note : Le stock devient faible (Proche du seuil).
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Raison / Commentaire</label>
            <input
              type="text"
              className="form-input"
              value={reason}
              onChange={e => setReason(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary">Enregistrer Mouvement</button>

          {message && (
            <div style={{ marginTop: '20px', color: message.type === 'success' ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
              {message.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

// --- Articles Management Component ---
const ArticlesManagement = () => {
  const EMPTY = { code: '', name: '', category: '', quantity: 0, threshold: 10, location: '', supplier: '', remarks: '', invoice_date: '' };

  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [formData, setFormData] = useState(EMPTY);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [invoicePreview, setInvoicePreview] = useState(null);
  const [dragPhoto, setDragPhoto] = useState(false);
  const [dragInv, setDragInv] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingInvoice, setUploadingInvoice] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(false);

  const addToast = useCallback((text, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, text, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try { const r = await articleService.getAll(); setArticles(r.data); }
    catch { addToast('Erreur chargement', 'error'); }
    setLoading(false);
  }, [addToast]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  const openNew = () => {
    setEditingId(null); setSavedId(null); setFormData(EMPTY);
    setPhotoPreview(null); setInvoicePreview(null); setShowModal(true);
  };
  const openEdit = (a) => {
    setEditingId(a.id); setSavedId(a.id);
    setFormData({ code: a.code || '', name: a.name || '', category: a.category || '', quantity: a.quantity || 0, threshold: a.threshold || 10, location: a.location || '', supplier: a.supplier || '', remarks: a.remarks || '', invoice_date: a.invoice_date || '' });
    setPhotoPreview(a.image_url ? `${BASE_URL}${a.image_url}` : null);
    setInvoicePreview(a.invoice_url ? `${BASE_URL}${a.invoice_url}` : null);
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); fetchArticles(); };

  const handleInput = e => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      let id;
      if (editingId) {
        await articleService.update(editingId, formData);
        id = editingId; addToast('Article mis à jour ✓');
      } else {
        const r = await articleService.create(formData);
        id = r.data.id; addToast('Article créé ✓');
      }
      setSavedId(id); setEditingId(id); fetchArticles();
    } catch (err) { addToast(err.response?.data?.error || 'Erreur enregistrement', 'error'); }
  };

  const doUpload = async (file, type, setUploading, setPreview) => {
    if (!file || !savedId) { addToast("Sauvegardez d'abord l'article", 'error'); return; }
    const fd = new FormData(); fd.append('file', file);
    setUploading(true);
    try {
      await fetch(`${BASE_URL}/api/upload/${savedId}/${type}`, { method: 'POST', body: fd });
      setPreview(URL.createObjectURL(file));
      addToast(type === 'image' ? 'Photo ajoutée ✓' : 'Facture ajoutée ✓');
      fetchArticles();
    } catch { addToast('Erreur upload', 'error'); }
    setUploading(false);
  };

  const onDrop = (e, type) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0]; if (!file) return;
    if (type === 'image') { setDragPhoto(false); doUpload(file, 'image', setUploadingPhoto, setPhotoPreview); }
    else { setDragInv(false); doUpload(file, 'invoice', setUploadingInvoice, setInvoicePreview); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Supprimer cet article ?')) return;
    try { await articleService.delete(id); addToast('Article supprimé'); fetchArticles(); }
    catch { addToast('Erreur suppression', 'error'); }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Supprimer ${selectedIds.length} articles ?`)) return;
    try { await articleService.bulkDelete(selectedIds); addToast(`${selectedIds.length} supprimés`); setSelectedIds([]); fetchArticles(); }
    catch { addToast('Erreur suppression groupée', 'error'); }
  };

  const handleImportCSV = e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      const lines = ev.target.result.split('\n');
      const data = lines.slice(1).filter(l => l.trim()).map(line => {
        const v = line.split(',');
        return { code: v[0]?.trim(), name: v[1]?.trim(), category: v[2]?.trim(), quantity: v[3]?.trim() || 0, threshold: v[4]?.trim() || 10, location: v[5]?.trim(), supplier: v[6]?.trim(), remarks: v[7]?.trim() };
      });
      try { await articleService.importArticles(data); addToast(`Import: ${data.length} articles`); fetchArticles(); }
      catch { addToast('Erreur import', 'error'); }
    };
    reader.readAsText(file);
  };

  const toggleSelect = id => setSelectedIds(p => p.includes(id) ? p.filter(i => i !== id) : [...p, id]);
  const toggleAll = () => setSelectedIds(selectedIds.length === filtered.length ? [] : filtered.map(a => a.id));

  const badgeClass = a => a.quantity === 0 ? 'badge badge-crit' : a.quantity <= a.threshold ? 'badge badge-low' : 'badge badge-ok';

  const cats = [...new Set(articles.map(a => a.category).filter(Boolean))];
  const filtered = articles.filter(a => {
    const q = search.toLowerCase();
    const ok = !q || [a.name, a.code, a.supplier].some(s => s?.toLowerCase().includes(q));
    return ok && (!filterCat || a.category === filterCat);
  });

  return (
    <div>
      {/* Toasts */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{t.type === 'success' ? <CheckCircle2 size={18} /> : <X size={18} />}</span>{t.text}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Gestion des Articles</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            {filtered.length} article{filtered.length !== 1 ? 's' : ''}{articles.length !== filtered.length ? ` sur ${articles.length}` : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew} style={{ padding: '10px 20px', fontSize: '14px' }}>
          ＋ Nouvel Article
        </button>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ maxWidth: '320px' }}>
          <span className="search-icon"><Search size={18} /></span>
          <input placeholder="Rechercher nom, code, fournisseur…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-input" style={{ width: '160px' }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">Toutes catégories</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {selectedIds.length > 0 && (
            <button className="btn" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={handleBulkDelete}>
              <Trash2 size={16} /> Supprimer ({selectedIds.length})
            </button>
          )}
          <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Download size={16} /> Importer CSV<input type="file" accept=".csv" onChange={handleImportCSV} style={{ display: 'none' }} />
          </label>
          <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => window.print()}>
            <Printer size={16} /> PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Chargement…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: '#f1f5f9', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
                <Package size={42} />
              </div>
            </div>
            <div style={{ fontWeight: 600 }}>Aucun article trouvé</div>
            <div style={{ fontSize: '13px', marginTop: '4px' }}>{search ? 'Essayez un autre terme de recherche' : 'Cliquez sur "+ Nouvel Article" pour commencer'}</div>
          </div>
        ) : (
          <table className="art-table">
            <thead><tr>
              <th style={{ width: 40 }}><input type="checkbox" checked={selectedIds.length === filtered.length && filtered.length > 0} onChange={toggleAll} /></th>
              <th>Photo</th><th>Code</th><th>Nom</th><th>Catégorie</th>
              <th>Stock</th><th>Emplacement</th><th>Date</th><th>Facture</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map((a, i) => (
                <tr key={a.id} className={`art-row${selectedIds.includes(a.id) ? ' selected' : ''}`} style={{ animationDelay: `${i * 25}ms` }}>
                  <td><input type="checkbox" checked={selectedIds.includes(a.id)} onChange={() => toggleSelect(a.id)} /></td>
                  <td>
                    {a.image_url
                      ? <img src={`${BASE_URL}${a.image_url}`} alt="" className="photo-thumb" />
                      : <div className="photo-empty"><Package size={20} color="#cbd5e1" /></div>}
                  </td>
                  <td><code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>{a.code}</code></td>
                  <td style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>{a.name}</td>
                  <td><span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{a.category}</span></td>
                  <td>
                    <span className={badgeClass(a)}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }}></span>
                      {a.quantity}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>/ {a.threshold}</span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{a.location || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{a.invoice_date || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    {a.invoice_url
                      ? <a href={`${BASE_URL}${a.invoice_url}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', display: 'inline-flex' }} title="Voir facture"><FileText size={20} /></a>
                      : <span style={{ opacity: .25 }}>—</span>}
                  </td>
                  <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <button onClick={() => openEdit(a)} title="Modifier"
                      style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '5px', borderRadius: 6 }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDelete(a.id)} title="Supprimer"
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '5px', borderRadius: 6, marginLeft: 4 }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'} onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="modal-box">
            <div className="modal-header">
              <span className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {editingId ? <Pencil size={18} /> : <PlusCircle size={18} />}
                {editingId ? 'Modifier l\'Article' : 'Nouvel Article'}
              </span>
              <button className="modal-close" onClick={closeModal}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              <div className="form-group">
                <label className="form-label">Code (Optionnel)</label>
                <input type="text" name="code" className="form-input" placeholder="Généré auto si vide" value={formData.code} onChange={handleInput} />
              </div>
              <div className="form-group">
                <label className="form-label">Nom / Désignation *</label>
                <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInput} required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Catégorie *</label>
                <input type="text" name="category" className="form-input" placeholder="ex: Etiquette, Tissu…" list="cat-list2" value={formData.category} onChange={handleInput} required />
                <datalist id="cat-list2">{CATEGORIES.map(c => <option key={c} value={c} />)}</datalist>
              </div>
              <div className="form-group">
                <label className="form-label">Date d'Achat / Réception</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="date" name="invoice_date" className="form-input" style={{ paddingLeft: '38px' }} value={formData.invoice_date} onChange={handleInput} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Stock Initial</label>
                <input type="number" name="quantity" className="form-input" value={formData.quantity} onChange={handleInput} />
              </div>
              <div className="form-group">
                <label className="form-label">Seuil d'Alerte</label>
                <input type="number" name="threshold" className="form-input" value={formData.threshold} onChange={handleInput} />
              </div>
              <div className="form-group">
                <label className="form-label">Emplacement</label>
                <input type="text" name="location" className="form-input" placeholder="ex: PA-01-E0" list="loc-list2" value={formData.location} onChange={handleInput} />
                <datalist id="loc-list2">{LOCATIONS.map(l => <option key={l} value={l} />)}</datalist>
              </div>
              <div className="form-group">
                <label className="form-label">Fournisseur</label>
                <input type="text" name="supplier" className="form-input" value={formData.supplier} onChange={handleInput} />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Remarques</label>
                <input type="text" name="remarks" className="form-input" value={formData.remarks} onChange={handleInput} />
              </div>
              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {editingId ? <Pencil size={18} /> : <CheckCircle2 size={18} />}
                  {editingId ? 'Enregistrer les modifications' : 'Créer l\'Article'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={closeModal} style={{ padding: '11px 20px' }}>Annuler</button>
              </div>
            </form>

            {savedId ? (
              <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="form-label" style={{ marginBottom: 8 }}>Photo de l'article</label>
                  <label className={`upload-zone${dragPhoto ? ' drag' : ''}`}
                    onDragOver={e => { e.preventDefault(); setDragPhoto(true); }} onDragLeave={() => setDragPhoto(false)}
                    onDrop={e => onDrop(e, 'image')} style={{ cursor: 'pointer' }}>
                    {photoPreview
                      ? <img src={photoPreview} alt="preview" style={{ maxHeight: 80, borderRadius: 6 }} />
                      : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}><div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}><Image size={28} /></div>{uploadingPhoto ? 'Envoi…' : 'Glisser ou cliquer'}</div>}
                    <input type="file" accept="image/*" style={{ display: 'none' }} disabled={uploadingPhoto}
                      onChange={e => { const f = e.target.files[0]; if (f) doUpload(f, 'image', setUploadingPhoto, setPhotoPreview); }} />
                  </label>
                </div>
                <div>
                  <label className="form-label" style={{ marginBottom: 8 }}>Facture (PDF / Image)</label>
                  <label className={`upload-zone${dragInv ? ' drag' : ''}`}
                    onDragOver={e => { e.preventDefault(); setDragInv(true); }} onDragLeave={() => setDragInv(false)}
                    onDrop={e => onDrop(e, 'invoice')} style={{ cursor: 'pointer' }}>
                    {invoicePreview
                      ? <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13 }}><div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}><FileText size={28} /></div>Facture enregistrée —{' '}<a href={invoicePreview} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>Voir</a></div>
                      : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}><div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}><FileText size={28} /></div>{uploadingInvoice ? 'Envoi…' : 'Glisser ou cliquer'}</div>}
                    <input type="file" accept="image/*,.pdf" style={{ display: 'none' }} disabled={uploadingInvoice}
                      onChange={e => { const f = e.target.files[0]; if (f) doUpload(f, 'invoice', setUploadingInvoice, setInvoicePreview); }} />
                  </label>
                </div>
              </div>
            ) : (
              <p style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <AlertTriangle size={14} /> Créez d'abord l'article pour ajouter une photo et une facture
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const QualityControl = () => {
  const [articles, setArticles] = useState([]);
  const [searchCode, setSearchCode] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState('');
  const [totalProduced, setTotalProduced] = useState(0);
  const [retouche, setRetouche] = useState(0);
  const [message, setMessage] = useState(null);
  const codeInputRef = useRef(null);
  const totalInputRef = useRef(null);

  const goodQuantity = totalProduced - retouche;

  useEffect(() => {
    articleService.getAll().then(res => setArticles(res.data));
    if (codeInputRef.current) codeInputRef.current.focus();
  }, []);

  const selectedArticle = articles.find(a => a.id === parseInt(selectedArticleId)) ||
    articles.find(a => a.code === searchCode);

  const handleCodeSearch = (code) => {
    setSearchCode(code);

    // Smart Scanning: REF*QTY
    if (code.includes('*')) {
      const [ref, qty] = code.split('*');
      const found = articles.find(a => a.code === ref);
      if (found) {
        setSelectedArticleId(found.id.toString());
        setTotalProduced(qty || 1);
        setSearchCode(ref);
        setTimeout(() => {
          if (totalInputRef.current) totalInputRef.current.focus();
        }, 50);
        return;
      }
    }

    const found = articles.find(a => a.code === code);
    if (found) {
      setSelectedArticleId(found.id.toString());
      setTotalProduced(1); // Pre-fill 1 for speed
      setTimeout(() => {
        if (totalInputRef.current) totalInputRef.current.focus();
      }, 50);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedArticle) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner un article valide.' });
      return;
    }
    if (goodQuantity < 0) {
      setMessage({ type: 'error', text: 'Calcul invalide : les retouches dépassent le total.' });
      return;
    }

    try {
      if (goodQuantity > 0) {
        await articleService.addMovement(selectedArticle.id, {
          type: 'IN',
          quantity: goodQuantity,
          reason: 'Production conforme'
        });
      }

      if (retouche > 0) {
        await articleService.addMovement(selectedArticle.id, { type: 'IN', quantity: retouche, reason: 'Production - vers retouche' });
        await articleService.addMovement(selectedArticle.id, { type: 'RETOUCHE', quantity: retouche, reason: 'Production QC' });
      }

      setMessage({ type: 'success', text: `Production validée : ${goodQuantity} bons, ${retouche} retouches.` });
      setTotalProduced(0);
      setRetouche(0);
      setSearchCode('');
      setSelectedArticleId('');
      articleService.getAll().then(res => setArticles(res.data));
      if (codeInputRef.current) codeInputRef.current.focus();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Erreur lors de la validation.' });
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Saisie Production & Retouches</h1>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Référence Article (Code)</label>
            <input
              ref={codeInputRef}
              type="text"
              className="form-input"
              placeholder="Saisir ou coller le code..."
              value={searchCode}
              onChange={e => handleCodeSearch(e.target.value)}
              required
            />
            {selectedArticle && (
              <div style={{ marginTop: '8px', fontSize: '14px', color: 'var(--primary)', fontWeight: 600, display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <span>Article : {selectedArticle.name}</span>
                {selectedArticle.location && <span style={{ color: 'var(--primary-dark)' }}>Emplacement : {selectedArticle.location}</span>}
                <span style={{ color: 'var(--text-muted)' }}>| Stock : {selectedArticle.quantity}</span>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Total Produit</label>
              <input
                ref={totalInputRef}
                type="number"
                className="form-input"
                value={totalProduced}
                onChange={e => setTotalProduced(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Retouches</label>
              <input type="number" className="form-input" value={retouche} onChange={e => setRetouche(Number(e.target.value))} />
            </div>
          </div>

          <div className="calc-preview">
            <div>
              <span className="form-label" style={{ marginBottom: 0 }}>Calcul Automatique :</span>
              <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Bon Stock = {totalProduced} - {retouche}</span>
            </div>
            <div className="calc-result">
              + {goodQuantity}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '24px' }}>Valider la Production</button>

          {message && (
            <div style={{ marginTop: '20px', color: message.type === 'success' ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
              {message.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

// --- Sidebar View ---
const Sidebar = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <img src={logoImg} alt="DOUNITEX" />
      </div>
      <nav className="nav-links">
        <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
          <LayoutDashboard size={20} /> DASHBOARD
        </Link>
        <Link to="/articles" className={`nav-item ${isActive('/articles') ? 'active' : ''}`}>
          <Box size={20} /> ARTICLES
        </Link>
        <Link to="/movements" className={`nav-item ${isActive('/movements') ? 'active' : ''}`}>
          <ArrowLeftRight size={20} /> ENTRÉE / SORTIE
        </Link>
        <Link to="/quality" className={`nav-item ${isActive('/quality') ? 'active' : ''}`}>
          <ClipboardCheck size={20} /> QUALITÉ / PROD
        </Link>
      </nav>
    </div>
  );
};

const App = () => {
  const [criticalCount, setCriticalCount] = useState(0);

  useEffect(() => {
    articleService.getAll().then(res => {
      const critical = res.data.filter(a => (a.quantity || 0) <= (a.threshold || 10));
      setCriticalCount(critical.length);
    });
    // Refresh every minute to stay proactive
    const interval = setInterval(() => {
      articleService.getAll().then(res => {
        const critical = res.data.filter(a => (a.quantity || 0) <= (a.threshold || 10));
        setCriticalCount(critical.length);
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="main-content" style={{ position: 'relative' }}>
          {criticalCount > 0 && (
            <div style={{
              background: 'var(--danger)',
              color: 'white',
              padding: '12px 24px',
              marginBottom: '24px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.2)',
              animation: 'pulse 2s infinite'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Bell size={20} className="animate-spin" style={{ animationDuration: '3s' }} />
                <span style={{ fontWeight: 700 }}>NOTIFICATION : {criticalCount} article(s) en rupture ou stock critique !</span>
              </div>
              <Link to="/" style={{ color: 'white', fontWeight: 600, textDecoration: 'underline', fontSize: '13px' }}>Voir détails</Link>
            </div>
          )}
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/articles" element={<ArticlesManagement />} />
            <Route path="/movements" element={<Movements />} />
            <Route path="/quality" element={<QualityControl />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;