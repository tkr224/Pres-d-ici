// @ts-nocheck
'use client';
import 'leaflet/dist/leaflet.css';
import { useMapEvents, useMap, MapContainer, TileLayer, Marker } from 'react-leaflet';
import { useEffect } from 'react';
import { CENTRE } from '@/lib/store';
import L from 'leaflet';
let d = L.divIcon({
  className: '',
  html: '<span class="pin3 on"><span class="bulle"><span class="ph" style="background:#111114"></span></span><span class="pointe"></span></span>',
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});
function _Component(e) {
  let { change: change2 } = e;
  useMapEvents({
    click: (e) =>
      change2({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      }),
  });
  return null;
}
function _Component2(e) {
  let { c: c2 } = e;
  let n = useMap();
  useEffect(() => {
    if (c2) {
      n.setView([c2.lat, c2.lng], Math.max(n.getZoom(), 17));
    }
  }, [c2 == null ? undefined : c2.lat, c2 == null ? undefined : c2.lng]);
  return null;
}
function Page(e) {
  let { valeur: valeur2, change: change2 } = e;
  let u = valeur2 ?? CENTRE;
  return (
    <MapContainer
      center={[u.lat, u.lng]}
      zoom={valeur2 ? 17 : 13}
      maxZoom={20}
      zoomControl={false}
      style={{
        height: 260,
        width: '100%',
      }}
    >
      <TileLayer
        url={`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/512/{z}/{x}/{y}@2x?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}`}
        tileSize={512}
        zoomOffset={-1}
        maxZoom={20}
        attribution="© Mapbox © OpenStreetMap"
      />
      <_Component change={change2} />
      <_Component2 c={valeur2} />
      {valeur2 && (
        <Marker
          position={[valeur2.lat, valeur2.lng]}
          draggable={true}
          icon={d}
          eventHandlers={{
            dragend: (e) => {
              let t = e.target.getLatLng();
              change2({
                lat: t.lat,
                lng: t.lng,
              });
            },
          }}
        />
      )}
    </MapContainer>
  );
}
export default Page;
