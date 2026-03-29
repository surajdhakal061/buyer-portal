import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { propertiesApi, favouritesApi } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [properties, setProperties] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [favouriteIds, setFavouriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('properties');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [propsRes, favsRes] = await Promise.all([
        propertiesApi.getAll(),
        favouritesApi.getAll(),
      ]);
      const propertiesData = propsRes.data?.properties || [];
      const favouritesData = favsRes.data?.favourites || [];

      setProperties(propertiesData);
      setFavourites(favouritesData);

      // Build set of favourite IDs
      const ids = new Set(favouritesData.map((p) => p.id));
      setFavouriteIds(ids);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavourite = async (propertyId) => {
    try {
      if (favouriteIds.has(propertyId)) {
        await favouritesApi.remove(propertyId);
        setFavourites(favourites.filter((f) => f.id !== propertyId));
        setFavouriteIds((prev) => {
          const next = new Set(prev);
          next.delete(propertyId);
          return next;
        });
        showMessage('Property removed from favorites');
      } else {
        await favouritesApi.add(propertyId);
        const property = properties.find((p) => p.id === propertyId);
        if (property) {
          setFavourites([...favourites, property]);
          setFavouriteIds((prev) => new Set(prev).add(propertyId));
        }
        showMessage('Property added to favorites');
      }
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to update favorites', true);
    }
  };

  const showMessage = (text, isError = false) => {
    setMessage({ text, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Real Estate Portal</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <span className="user-role">({user?.role})</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {message && (
        <div className={`message ${message.isError ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      <nav className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'properties' ? 'active' : ''}`}
          onClick={() => setActiveTab('properties')}
        >
          All Properties
        </button>
        <button
          className={`tab ${activeTab === 'favourites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favourites')}
        >
          My Favorites ({favourites.length})
        </button>
      </nav>

      <main className="dashboard-content">
        {(activeTab === 'properties' ? properties : favourites).length === 0 ? (
          <div className="empty-state">
            <p>
              {activeTab === 'favourites'
                ? 'No favorites yet. Start adding properties!'
                : 'No properties available.'}
            </p>
          </div>
        ) : (
          <div className="properties-grid">
            {(activeTab === 'properties' ? properties : favourites).map((property) => (
              <div key={property.id} className="property-card">
                <img
                  src={property.imageUrl}
                  alt={property.title}
                  className="property-image"
                />
                <div className="property-content">
                  <h3>{property.title}</h3>
                  <p className="property-address">{property.address || property.location}</p>
                  <p className="property-price">
                    ${property.price.toLocaleString()}
                  </p>
                  {property.bedrooms || property.bathrooms ? (
                    <div className="property-details">
                      <span>{property.bedrooms || 0} bed</span>
                      <span>{property.bathrooms || 0} bath</span>
                    </div>
                  ) : null}
                  {property.description ? (
                    <p className="property-description">{property.description}</p>
                  ) : null}
                  <button
                    className={`fav-btn ${favouriteIds.has(property.id) ? 'favourited' : ''}`}
                    onClick={() => toggleFavourite(property.id)}
                  >
                    {favouriteIds.has(property.id) ? '♥ Saved' : '♡ Save'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}