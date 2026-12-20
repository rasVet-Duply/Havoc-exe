import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Offer, Pharmacy } from '../lib/types';
import { useFmt } from '../lib/useFmt';

const icon = (color: string) => L.divIcon({
  className: '',
  html: `<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>`,
  iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
});
const PURPLE = icon('hsl(262 62% 52%)');
const TEAL = icon('hsl(174 62% 40%)');
const GRAY = icon('hsl(240 5% 60%)');

export type MapItem = { pharmacy: Pharmacy; offer: Offer | null };

function FlyTo({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
  return null;
}

export default function PharmacyMap({ items, user, focus, onSelect, youLabel }: {
  youLabel: string;
  items: MapItem[]; user: [number, number] | null; focus: [number, number] | null; onSelect: (id: string) => void;
}) {
  const f = useFmt();
  return (
    <MapContainer center={[41.311, 69.27]} zoom={11} className="h-full w-full" scrollWheelZoom>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FlyTo center={focus} />
      {user && <CircleMarker center={user} radius={9} pathOptions={{ color: 'white', fillColor: '#2563eb', fillOpacity: 1, weight: 3 }}><Popup>{youLabel}</Popup></CircleMarker>}
      {items.filter(i => i.pharmacy.latitude != null && i.pharmacy.longitude != null).map(({ pharmacy: p, offer }) => {
        const ok = offer && !offer.stale && (offer.status === 'In stock' || offer.status === 'Low stock');
        const st = offer ? f.status(offer.status, offer.stale) : null;
        return (
          <Marker key={p.id} position={[p.latitude!, p.longitude!]} icon={offer ? (ok ? TEAL : GRAY) : PURPLE} eventHandlers={{ click: () => onSelect(p.id) }}>
            <Popup>
              <b>{p.name}</b><br />{p.address}<br />{p.openingHours}
              {st && <><br /><b>{st.label}</b> · {f.price(offer!.price)}</>}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
