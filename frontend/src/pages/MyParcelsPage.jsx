import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { API } from '../api';

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  // runs once when the page opens
  useEffect(() => {
    async function loadParcels() {
      try {
        const res = await fetch(API + '/parcels/my', {
          headers: { Authorization: 'Bearer ' + token }
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error('failed');

        const data = await res.json();
        setParcels(data.parcels);
      } catch (err) {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false); // runs on success AND failure
      }
    }
    loadParcels();
  }, []);

  // onCancel receives trackingId, we find the parcel to get its database _id
  async function handleCancel(trackingId) {
    const parcel = parcels.find((p) => p.trackingId === trackingId);

    const res = await fetch(API + '/parcels/' + parcel._id + '/cancel', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer ' + token }
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }
    // replace only that parcel in state (no re-fetch)
    setParcels(parcels.map((p) => (p._id === parcel._id ? data.parcel : p)));
  }

  // filtering happens at render time; full list stays in state
  const visibleParcels = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <div className="page">Loading your parcels...</div>;
  if (error) return <div className="page error">{error}</div>;

  return (
    <div className="page">
      <h2>My Parcels</h2>

      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option>All</option>
        <option>booked</option>
        <option>in-transit</option>
        <option>out-for-delivery</option>
        <option>delivered</option>
        <option>cancelled</option>
      </select>

      {visibleParcels.length === 0 && <p>No parcels found.</p>}

      {visibleParcels.map((p) => (
        <ParcelCard
          key={p._id}
          trackingId={p.trackingId}
          destinationCity={p.destinationCity}
          weightKg={p.weightKg}
          serviceType={p.serviceType}
          status={p.status}
          charge={p.charge}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}

export default MyParcelsPage;
