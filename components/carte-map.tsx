// @ts-nocheck
'use client';
import 'leaflet/dist/leaflet.css';
import { createPathComponent, createElementObject, extendContext } from '@react-leaflet/core';
import L from 'leaflet';
import { TileLayer, useMap, useMapEvents, Marker, MapContainer } from 'react-leaflet';
import { useEffect, useState, useMemo } from 'react';
import { majEtat, localiser, useEtat, CENTRE } from '@/lib/store';
let _Component3 = createPathComponent(
  function ({ center: center2, children: children2, ...n }, r) {
    let l = new L.Circle(center2, n);
    return createElementObject(
      l,
      extendContext(r, {
        overlayContainer: l,
      }),
    );
  },
  function (e, t, n) {
    if (t.center !== n.center) {
      e.setLatLng(t.center);
    }
    if (t.radius != null && t.radius !== n.radius) {
      e.setRadius(t.radius);
    }
  },
);
let h = {
  plan: ['streets-v12', 'dark-v11'],
  clair: ['light-v11', 'dark-v11'],
  satellite: ['satellite-streets-v12', 'satellite-streets-v12'],
};
function _Component(e) {
  let { sombre: sombre2, style: style2 } = e;
  let a = h[style2][+!!sombre2];
  return (
    <TileLayer
      url={`https://api.mapbox.com/styles/v1/mapbox/${a}/tiles/512/{z}/{x}/{y}@2x?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}`}
      tileSize={512}
      zoomOffset={-1}
      maxZoom={20}
      attribution={'© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © OpenStreetMap'}
      key={a}
    />
  );
}
function _Component4(e) {
  let { precision: precision2, centrer: centrer2 } = e;
  let r = useMap();
  useEffect(() => {
    if (!navigator.geolocation) {
      return;
    }
    let e = centrer2;
    let l = navigator.geolocation.watchPosition(
      (n) => {
        let l = {
          lat: n.coords.latitude,
          lng: n.coords.longitude,
        };
        majEtat((e) => {
          e.ici = l;
        });
        precision2(n.coords.accuracy);
        if (e) {
          e = false;
          r.flyTo([l.lat, l.lng], Math.max(r.getZoom(), 15), {
            duration: 0.8,
          });
        }
      },
      () => {},
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 20000,
      },
    );
    return () => navigator.geolocation.clearWatch(l);
  }, [r]);
  return null;
}
let b = 'w-11 h-11 rounded-full bg-surface border border-ligne shadow-lg flex items-center justify-center text-encre';
function _Component2(e) {
  let { style: style2, setStyle: setStyle2 } = e;
  let l = useMap();
  let [etat1, setEtat1] = useState(false);
  let [etat2, setEtat2] = useState(false);
  let u = (e) => {
    e.stopPropagation();
    L.DomEvent.stopPropagation(e);
  };
  return (
    <div onClick={u} onDoubleClick={u} className="absolute right-3 top-[150px] lg:top-4 z-[500] flex flex-col gap-2 items-end">
      <button aria-label="Type de carte" aria-expanded={etat2} onClick={() => setEtat2(!etat2)} className={b}>
        <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
          <path d="M230.91 172a8 8 0 0 1-2.91 10.91l-96 56a8 8 0 0 1-8.06 0l-96-56A8 8 0 0 1 36 169.09l92 53.65 92-53.65a8 8 0 0 1 10.91 2.91ZM220 121.09l-92 53.65-92-53.65a8 8 0 0 0-8 13.82l96 56a8 8 0 0 0 8.06 0l96-56a8 8 0 1 0-8.06-13.82ZM24 80a8 8 0 0 1 4-6.91l96-56a8 8 0 0 1 8.06 0l96 56a8 8 0 0 1 0 13.82l-96 56a8 8 0 0 1-8.06 0l-96-56A8 8 0 0 1 24 80Zm23.88 0L128 126.74 208.12 80 128 33.26Z" />
        </svg>
      </button>
      {etat2 && (
        <div className="p-1.5 rounded-2xl bg-surface border border-ligne shadow-lg flex flex-col gap-1 sheet-in">
          {['plan', 'clair', 'satellite'].map((e) => (
            <button
              aria-pressed={style2 === e}
              onClick={() => {
                setStyle2(e);
                setEtat2(false);
              }}
              className={`h-9 px-3 rounded-xl text-sm font-bold text-left ${style2 === e ? 'bg-encre text-fond' : ''}`}
              key={e}
            >
              {e === 'plan' ? 'Plan' : e === 'clair' ? 'Épuré' : 'Satellite'}
            </button>
          ))}
        </div>
      )}
      <button
        aria-label="Me localiser"
        onClick={async () => {
          setEtat1(true);
          let e = await localiser();
          setEtat1(false);
          if (e) {
            l.flyTo([e.lat, e.lng], 16, {
              duration: 0.8,
            });
          }
        }}
        className={`${b} ${etat1 ? 'animate-pulse' : ''}`}
      >
        <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
          <path
            d="M229.33 98.21 53.41 33l-.16-.05A16 16 0 0 0 32.9 53.25a1 1 0 0 0 .05.16l65.26 175.92A15.77 15.77 0 0 0 113.28 240h.3a15.77 15.77 0 0 0 15-11.29l23.56-76.56 76.56-23.56a16 16 0 0 0 .62-30.38Zm-82.2 39.15a8 8 0 0 0-5.3 5.3L113.37 236l-.06-.17L48 48l188 65.28.17.06Z"
            transform="scale(-1 1) translate(-256 0)"
          />
        </svg>
      </button>
      <div className="hidden lg:flex flex-col rounded-full bg-surface border border-ligne shadow-lg overflow-hidden">
        <button aria-label="Zoomer" onClick={() => l.zoomIn()} className="w-11 h-11 text-xl font-bold">
          +
        </button>
        <span className="h-px bg-ligne" />
        <button aria-label="Dézoomer" onClick={() => l.zoomOut()} className="w-11 h-11 text-xl font-bold">
          −
        </button>
      </div>
    </div>
  );
}
function _Component6(e) {
  let { c: c2 } = e;
  let n = useMap();
  useEffect(() => {
    n.flyTo(c2, Math.max(n.getZoom(), 15), {
      duration: 0.6,
    });
  }, [c2[0], c2[1], n]);
  return null;
}
let k = (e) => e.replace(/[<>&"']/g, '');
function _Component5(e) {
  let { places: places2, choisi: choisi2, onChoix: onChoix2, ouverts: ouverts2 } = e;
  let c = useMap();
  let [etat1, setEtat1] = useState(c.getZoom());
  let [, d] = useState(0);
  useMapEvents({
    zoomend: () => setEtat1(c.getZoom()),
    moveend: () => d((e) => e + 1),
  });
  let p = useMemo(() => {
    if (etat1 >= 16) {
      return places2.map((e) => [e]);
    }
    let e = new Map();
    places2.forEach((t) => {
      let n = c.project([t.lat, t.lng], etat1);
      let r = `${Math.floor(n.x / 64)}:${Math.floor(n.y / 64)}`;
      e.set(r, [...(e.get(r) || []), t]);
    });
    return [...e.values()];
  }, [places2, etat1, c]);
  return (
    <>
      {p.map((e) => {
        if (e.length > 1 && !e.some((e) => e.id === choisi2)) {
          let t = e.reduce((e, t) => e + t.lat, 0) / e.length;
          let n = e.reduce((e, t) => e + t.lng, 0) / e.length;
          return (
            <Marker
              position={[t, n]}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
                  c.flyTo([t, n], Math.min(etat1 + 2, 18), {
                    duration: 0.5,
                  });
                },
              }}
              icon={L.divIcon({
                className: '',
                html: `<span class="grappe">${e.length}</span>`,
                iconSize: [44, 44],
                iconAnchor: [22, 22],
              })}
              key={e.map((e) => e.id).join()}
            />
          );
        }
        return e.map((e) => {
          let t;
          let a = e.id === choisi2;
          let c = e.services.length ? Math.min(...e.services.map((e) => e.prix)) : 0;
          let s = e.photos[0]
            ? `background-image:url('${k((t = e.photos[0]) ? (t.startsWith('data:') || t.startsWith('http') ? t : `/img/${t}.jpg`) : '')}')`
            : '';
          let u = `<span class="pin3 ${a ? 'on' : ''}"><span class="bulle"><span class="ph" style="${s}"></span>${ouverts2.has(e.id) ? '<i></i>' : ''}</span><span class="pointe"></span>${c || a ? `<span class="etq">${a ? `<em>${k(e.nom)}</em>` : ''}${c ? `<b>${c >= 1000 ? `${Math.round(c / 1000)}k` : String(c)}</b>` : ''}</span>` : ''}</span>`;
          return (
            <Marker
              position={[e.lat, e.lng]}
              zIndexOffset={!!a * 1000}
              eventHandlers={{
                click: (t) => {
                  var n;
                  if ((n = t.originalEvent) != null) {
                    n.stopPropagation();
                  }
                  L.DomEvent.stopPropagation(t);
                  if (onChoix2 != null) {
                    onChoix2(e.id);
                  }
                },
              }}
              icon={L.divIcon({
                className: '',
                html: u,
                iconSize: [0, 0],
                iconAnchor: [0, 0],
              })}
              key={e.id}
            />
          );
        });
      })}
    </>
  );
}
function Page(e) {
  let {
    pros: pros2,
    choisi: choisi2,
    onChoix: onChoix2,
    interactive: interactive2 = true,
    hauteur: hauteur2 = '100%',
    ouverts: ouverts2 = new Set(),
  } = e;
  let u = useEtat();
  let [etat1, setEtat1] = useState(0);
  let [etat2, setEtat2] = useState(() => {
    try {
      return localStorage.getItem('presdici:style-carte') || 'plan';
    } catch (e) {
      return 'plan';
    }
  });
  let C = typeof document != 'undefined' && document.documentElement.classList.contains('dark');
  let z = L.divIcon({
    className: '',
    html: '<span class="moi"></span>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
  let I = pros2.filter((e) => e.lat != null && e.lng != null);
  let E = I.find((e) => e.id === choisi2);
  let N = E ? [E.lat, E.lng] : u.ici ? [u.ici.lat, u.ici.lng] : [CENTRE.lat, CENTRE.lng];
  return (
    <MapContainer
      center={N}
      zoom={15}
      maxZoom={19}
      zoomControl={false}
      attributionControl={interactive2}
      dragging={interactive2}
      scrollWheelZoom={interactive2}
      doubleClickZoom={interactive2}
      touchZoom={interactive2}
      style={{
        height: hauteur2,
        width: '100%',
      }}
    >
      <_Component sombre={C} style={interactive2 ? etat2 : 'plan'} />
      {interactive2 && (
        <_Component2
          style={etat2}
          setStyle={(e) => {
            setEtat2(e);
            try {
              localStorage.setItem('presdici:style-carte', e);
            } catch (e) {}
          }}
        />
      )}
      {u.ici && etat1 > 0 && etat1 < 2000 && (
        <_Component3
          center={[u.ici.lat, u.ici.lng]}
          radius={etat1}
          pathOptions={{
            color: '#3B82F6',
            weight: 1,
            fillColor: '#3B82F6',
            fillOpacity: 0.12,
          }}
          interactive={false}
        />
      )}
      {u.ici && <Marker position={[u.ici.lat, u.ici.lng]} icon={z} interactive={false} zIndexOffset={-100} />}
      {interactive2 && <_Component4 precision={setEtat1} centrer={!E} />}
      <_Component5 places={I} choisi={choisi2} onChoix={onChoix2} ouverts={ouverts2} />
      {E && interactive2 && <_Component6 c={[E.lat, E.lng]} />}
    </MapContainer>
  );
}
export default Page;
