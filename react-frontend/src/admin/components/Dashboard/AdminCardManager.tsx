import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faEdit, 
  faTrash, 
  faCreditCard, 
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import './AdminCardManager.css';

interface Card {
  id: string;
  title: string;
  description: string;
  originalPrice: number;
  offerPrice: number;
  isActive: boolean;
}

const AdminCardManager: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Card>>({});
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCards = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${API_CONFIG.BASE_URL}/cards`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch cards (${response.status})`);
      }

      const data = await response.json();
      setCards(data.map((c: any) => ({ ...c, id: c._id })));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load cards');
    } finally {
      if (isInitial) setInitialLoading(false);
    }
  };

  useEffect(() => { fetchCards(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(
        editingCard ? `${API_CONFIG.BASE_URL}/cards/${editingCard.id}` : `${API_CONFIG.BASE_URL}/cards`,
        {
          method: editingCard ? 'PUT' : 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to ${editingCard ? 'update' : 'create'} card`);
      }

      setShowForm(false);
      setEditingCard(null);
      setForm({});
      fetchCards();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save card');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (card: Card) => {
    setEditingCard(card);
    setForm({
      id: card.id,
      title: card.title,
      description: card.description,
      originalPrice: card.originalPrice,
      offerPrice: card.offerPrice,
      isActive: card.isActive,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this card?')) return;
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${API_CONFIG.BASE_URL}/cards/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete card');
      }

      fetchCards();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete card');
    }
  };

  const handleAddNew = () => {
    setEditingCard(null);
    setForm({});
    setShowForm(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name.includes('Price') ? Number(value) : value }));
  };

  return (
    <div className="card-mgr-page">
      <div className="card-mgr-fixed-header">
        <div className="page-header-section">
          <h2>Card Management</h2>
          <p className="page-description">Manage pricing cards displayed to users. Create, edit, and organize your service cards.</p>
        </div>
      </div>

      <div className="card-mgr-scrollable-content">
        {error && <div className="error-message">{error}</div>}

        <div className="form-section">
          <div className="section-title">
            <h3>{editingCard ? 'Edit Card' : 'Add New Card'}</h3>
          </div>

          {!showForm ? (
            <button className="submit-btn" onClick={handleAddNew}>
              <FontAwesomeIcon icon={faPlus} />
              Add New Card
            </button>
          ) : (
            <>
              <p className="page-description">
                {editingCard ? 'Update card details below.' : 'Fill in the details to create a new pricing card.'}
              </p>

              <div className="info-section">
                <h4><FontAwesomeIcon icon={faInfoCircle} /> Guidelines</h4>
                <ul>
                  <li><strong>Title:</strong> Short name for the card (e.g., "Typing Master Course")</li>
                  <li>Set original price to <strong>0</strong> to display as "Free"</li>
                  <li>Offer price is the discounted rate shown to users</li>
                </ul>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Card Title</label>
                    <input
                      name="title"
                      placeholder="Enter card title"
                      value={form.title || ''}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input
                      name="description"
                      placeholder="Short description"
                      value={form.description || ''}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Original Price (₹)</label>
                    <input
                      name="originalPrice"
                      type="number"
                      min="0"
                      placeholder="0 for Free"
                      value={form.originalPrice ?? ''}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Offer Price (₹)</label>
                    <input
                      name="offerPrice"
                      type="number"
                      min="0"
                      placeholder="0 for Free"
                      value={form.offerPrice ?? ''}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="button-group">
                  <button type="submit" className="submit-btn" disabled={submitting}>
                    <FontAwesomeIcon icon={faPlus} />
                    {submitting ? 'Saving...' : editingCard ? 'Update Card' : 'Add Card'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setEditingCard(null); setForm({}); setError(null); }}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        <div className="section-title">
          <h3>All Cards</h3>
        </div>

        {initialLoading ? (
          <div className="loading-text">Loading...</div>
        ) : cards.length === 0 ? (
          <div className="no-items-text">No cards created yet. Add your first card above.</div>
        ) : (
          cards.map(card => (
            <div key={card.id} className="item-card">
              <div className="item-details">
                <div className="item-name">
                  <FontAwesomeIcon icon={faCreditCard} style={{ color: 'var(--gov-primary)', fontSize: '16px' }} />
                  {card.title}
                </div>

                <div className="item-info">
                  <span className="label">Description:</span>
                  <span className="value">{card.description}</span>
                </div>

                <div className="item-info">
                  <span className="label">Original Price:</span>
                  <span className="value">
                    {card.originalPrice === 0
                      ? <span className="free-badge">Free</span>
                      : <span className={card.offerPrice < card.originalPrice ? 'strikethrough' : ''}>₹{card.originalPrice}</span>
                    }
                  </span>
                </div>

                <div className="item-info">
                  <span className="label">Offer Price:</span>
                  <span className="value">
                    {card.offerPrice === 0
                      ? <span className="free-badge">Free</span>
                      : <span className="offer-price">₹{card.offerPrice}</span>
                    }
                  </span>
                </div>
              </div>

              <div className="item-actions">
                <button onClick={() => handleEdit(card)} className="action-btn edit-btn">
                  <FontAwesomeIcon icon={faEdit} />
                  Edit
                </button>
                <button onClick={() => handleDelete(card.id)} className="action-btn delete-btn">
                  <FontAwesomeIcon icon={faTrash} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminCardManager;
