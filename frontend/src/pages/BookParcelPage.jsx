import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API } from '../api';

function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');

  // load hubs for the dropdown
  useEffect(() => {
    fetch(API + '/hubs')
      .then((res) => res.json())
      .then((data) => setHubs(data.hubs || []));
  }, []);

  // DERIVED value: calculated on every render, NOT stored in state
  const w = Number(weightKg);
  const estimate = w > 0 ? Math.round((50 + 20 * w) * (serviceType === 'express' ? 1.5 : 1)) : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setTrackingId('');

    try {
      const res = await fetch(API + '/parcels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: Number(weightKg), serviceType })
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.errors ? data.errors.join(', ') : data.message);
        return;
      }
      setTrackingId(data.parcel.trackingId); // show id returned by server
    } catch (err) {
      setError('Cannot connect to server');
    }
  }

  return (
    <div className="page">
      <h2>Book a Parcel</h2>
      <form onSubmit={handleSubmit}>
        <label>Origin hub</label>
        <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)}>
          <option value="">-- select hub --</option>
          {hubs.map((hub) => (
            <option key={hub._id} value={hub._id}>
              {hub.name} ({hub.city}) {hub.isOperational ? '' : '- not operational'}
            </option>
          ))}
        </select>

        <label>Destination city</label>
        <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} />

        <label>Weight (kg)</label>
        <input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />

        <label>Service type</label>
        <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
          <option value="standard">standard</option>
          <option value="express">express</option>
        </select>

        <h3>Estimated charge: ₹{estimate}</h3>
        <button type="submit">Book Parcel</button>
      </form>

      {error && <p className="error">{error}</p>}
      {trackingId && <p className="success">Parcel booked! Tracking ID: {trackingId}</p>}
    </div>
  );
}

export default BookParcelPage;
