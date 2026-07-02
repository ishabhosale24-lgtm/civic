import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';

const STATUS_COLORS = {
  pending: '#D98E04',
  acknowledged: '#3D5170',
  in_progress: '#1B2A4A',
  resolved: '#3F6B4C',
  rejected: '#B0492B',
};

export default function ComplaintMap({ points }) {
  if (!points || points.length === 0) {
    return <p className="text-civic-navy/50 text-sm">No location data yet.</p>;
  }

  const center = [points[0].lat, points[0].lng];

  return (
    <MapContainer center={center} zoom={12} style={{ height: '420px', width: '100%', borderRadius: '8px' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p, i) => (
        <CircleMarker
          key={i}
          center={[p.lat, p.lng]}
          radius={7}
          pathOptions={{
            color: STATUS_COLORS[p.status] || '#3D5170',
            fillColor: STATUS_COLORS[p.status] || '#3D5170',
            fillOpacity: 0.6,
          }}
        >
          <Popup>
            <span className="capitalize">{p.category.replace('_', ' ')}</span> — {p.status.replace('_', ' ')}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
