// colour for each status badge
const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

// Presentational component: only shows data. It never calls the API.
function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="card">
      <h3>
        {trackingId} {serviceType === 'express' && <span className="express">EXPRESS</span>}
      </h3>
      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>Service: {serviceType}</p>
      <p>Charge: ₹{charge}</p>
      <span className="pill" style={{ background: statusColors[status] }}>{status}</span>
      {status === 'booked' && <button onClick={() => onCancel(trackingId)}>Cancel</button>}
    </div>
  );
}

export default ParcelCard;
