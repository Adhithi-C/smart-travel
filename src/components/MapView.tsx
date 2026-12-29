import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KOZHIKODE_DESTINATIONS } from '../data/destinations';
import { KOZHIKODE_FOOD_DISCOVERIES } from '../data/foodDiscoveries';
import { KOZHIKODE_SHOPPING_VENUES } from '../data/shopping';
import { formatINR } from '../services/itineraryService';
import { Destination, ItineraryPlan } from '../types/travel';

interface MapViewProps {
  focusedTargetId: string | null;
  itinerary: ItineraryPlan | null;
  onAddDestinationToDayOne: (destinationId: string) => void;
  onNavigateToItinerary: () => void;
}

type MapFilter =
  | 'all'
  | 'itinerary'
  | Destination['category']
  | 'Food & Cafés'
  | 'Shopping & Malls';

interface MapPoint {
  key: string;
  name: string;
  subtitle: string;
  categoryLabel: string;
  description: string;
  metaLine: string;
  coordinates: [number, number];
  isDestination: boolean;
  destinationId?: string;
}

const KOZHIKODE_CENTER: [number, number] = [11.2588, 75.7804];

function createPinIcon(label: string, isHighlighted: boolean): L.DivIcon {
  const bg = isHighlighted ? '#A84A28' : '#143D2B';
  return L.divIcon({
    className: 'smart-travel-pin',
    html: `<div style="
      width: 28px;
      height: 28px;
      border-radius: 9999px;
      background: ${bg};
      color: #FAF7F2;
      border: 2px solid #FAF7F2;
      box-shadow: 0 4px 10px rgba(20, 61, 43, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 600;
    ">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export function MapView({
  focusedTargetId,
  itinerary,
  onAddDestinationToDayOne,
  onNavigateToItinerary,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByKeyRef = useRef<Map<string, L.Marker>>(new Map());

  const initialFilter: MapFilter = focusedTargetId?.startsWith('food:')
    ? 'Food & Cafés'
    : focusedTargetId?.startsWith('shop:')
      ? 'Shopping & Malls'
      : 'all';

  const [filter, setFilter] = useState<MapFilter>(initialFilter);
  const [selectedKey, setSelectedKey] = useState<string | null>(focusedTargetId);
  const [addedFeedback, setAddedFeedback] = useState<string>('');

  useEffect(() => {
    if (!focusedTargetId) return;
    if (focusedTargetId.startsWith('food:')) {
      setFilter('Food & Cafés');
    } else if (focusedTargetId.startsWith('shop:')) {
      setFilter('Shopping & Malls');
    }
    setSelectedKey(focusedTargetId);
  }, [focusedTargetId]);

  const itineraryStopIds = useMemo(() => {
    const ids = new Set<string>();
    itinerary?.days.forEach((day) => {
      day.stops.forEach((stop) => ids.add(stop.destinationId));
    });
    return ids;
  }, [itinerary]);

  const allPoints: MapPoint[] = useMemo(() => {
    const destPoints: MapPoint[] = KOZHIKODE_DESTINATIONS.map((d) => ({
      key: d.id,
      name: d.name,
      subtitle: d.area,
      categoryLabel: d.category,
      description: d.summary,
      metaLine:
        d.verifiedEntryFeeINR === 0
          ? `${d.visitDurationHours}h · Free entry`
          : d.verifiedEntryFeeINR !== null
            ? `${d.visitDurationHours}h · Entry ${formatINR(d.verifiedEntryFeeINR)}`
            : `${d.visitDurationHours}h · Fee confirm locally`,
      coordinates: d.coordinates,
      isDestination: true,
      destinationId: d.id,
    }));

    const foodPoints: MapPoint[] = KOZHIKODE_FOOD_DISCOVERIES.map((f) => ({
      key: `food:${f.id}`,
      name: f.name,
      subtitle: f.neighborhood,
      categoryLabel: f.category,
      description: `${f.specialities.slice(0, 3).join(', ')}. ${f.openingHours}`,
      metaLine: f.indicativePriceRangeINR,
      coordinates: f.coordinates,
      isDestination: false,
    }));

    const shopPoints: MapPoint[] = KOZHIKODE_SHOPPING_VENUES.map((s) => ({
      key: `shop:${s.id}`,
      name: s.name,
      subtitle: s.location,
      categoryLabel: s.type,
      description: s.summary,
      metaLine: `${s.operationalStatus} · ${s.openingHours}`,
      coordinates: s.coordinates,
      isDestination: false,
    }));

    return [...destPoints, ...foodPoints, ...shopPoints];
  }, []);

  const filteredPoints = useMemo(() => {
    if (filter === 'all') {
      return allPoints.filter((p) => p.isDestination);
    }
    if (filter === 'itinerary') {
      return allPoints.filter((p) => p.destinationId && itineraryStopIds.has(p.destinationId));
    }
    if (filter === 'Food & Cafés') {
      return allPoints.filter((p) => p.key.startsWith('food:'));
    }
    if (filter === 'Shopping & Malls') {
      return allPoints.filter((p) => p.key.startsWith('shop:'));
    }
    return allPoints.filter((p) => p.isDestination && p.categoryLabel === filter);
  }, [allPoints, filter, itineraryStopIds]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: KOZHIKODE_CENTER,
      zoom: 11,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      markerByKeyRef.current.clear();
    };
  }, []);

  // Sync markers with filtered points
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerByKeyRef.current.clear();

    filteredPoints.forEach((pt, index) => {
      const isFocused = pt.key === selectedKey;
      const inItinerary = Boolean(pt.destinationId && itineraryStopIds.has(pt.destinationId));
      const marker = L.marker(pt.coordinates, {
        icon: createPinIcon(String(index + 1), isFocused || inItinerary),
      });

      const popupHtml = `
        <div style="min-width: 210px; max-width: 260px; font-family: 'Plus Jakarta Sans', sans-serif;">
          <div style="font-size: 11px; color: #A84A28; font-weight: 600; margin-bottom: 2px;">${pt.categoryLabel} · ${pt.subtitle}</div>
          <div style="font-family: 'Fraunces', serif; font-size: 15px; color: #1C1917; font-weight: 600; margin-bottom: 6px;">${pt.name}</div>
          <div style="font-size: 12px; color: #57534E; line-height: 1.45; margin-bottom: 8px;">${pt.description}</div>
          <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #143D2B;">
            ${pt.metaLine}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        setSelectedKey(pt.key);
      });

      marker.addTo(layer);
      markerByKeyRef.current.set(pt.key, marker);
    });

    if (filteredPoints.length > 0 && !selectedKey) {
      const bounds = L.latLngBounds(filteredPoints.map((p) => p.coordinates));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    }
  }, [filteredPoints, itineraryStopIds, selectedKey]);

  // Focus selected marker
  useEffect(() => {
    if (!selectedKey) return;
    const map = mapInstanceRef.current;
    const marker = markerByKeyRef.current.get(selectedKey);
    const pt = allPoints.find((p) => p.key === selectedKey);
    if (map && pt) {
      map.flyTo(pt.coordinates, 14, { duration: 0.6 });
      if (marker) {
        marker.openPopup();
      }
    }
  }, [allPoints, selectedKey]);

  const activePoint =
    allPoints.find((p) => p.key === selectedKey) ?? filteredPoints[0] ?? null;

  const filterButtons: Array<{ key: MapFilter; label: string }> = [
    { key: 'all', label: 'All Attractions' },
    { key: 'itinerary', label: 'My Itinerary' },
    { key: 'Beaches & Coast', label: 'Beaches' },
    { key: 'Nature & Hills', label: 'Nature & Hills' },
    { key: 'Heritage & Museums', label: 'Heritage' },
    { key: 'Food & Cafés', label: 'Food & Cafés' },
    { key: 'Shopping & Malls', label: 'Malls & Shopping' },
  ];

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="border-b border-[#E4DDD1] pb-5 flex flex-col gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
            Leaflet &amp; OpenStreetMap · Kozhikode District
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917] mt-1">
            Interactive Kozhikode Map
          </h1>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F3EEE5] p-1.5 rounded-md border border-[#E4DDD1] w-fit">
          {filterButtons.map((btn) => {
            const active = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => {
                  setFilter(btn.key);
                  setSelectedKey(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#143D2B] text-[#FAF7F2]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {addedFeedback && (
        <div
          role="status"
          className="rounded-md border border-[#143D2B]/30 bg-[#F3EEE5] px-4 py-2.5 text-xs sm:text-sm text-[#143D2B] flex items-center justify-between gap-4"
        >
          <span>{addedFeedback}</span>
          <button
            type="button"
            onClick={onNavigateToItinerary}
            className="font-medium underline cursor-pointer"
          >
            View Itinerary
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left List Panel */}
        <div className="lg:col-span-4 space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {filteredPoints.length === 0 ? (
            <div className="bg-[#F3EEE5] rounded-lg border border-[#E4DDD1] p-6 text-sm text-[#57534E]">
              {filter === 'itinerary'
                ? 'No itinerary stops saved yet. Switch to "All Attractions" or plan an itinerary first.'
                : 'No locations match this filter.'}
            </div>
          ) : (
            filteredPoints.map((pt, idx) => {
              const isSelected = activePoint?.key === pt.key;
              const inItinerary = Boolean(
                pt.destinationId && itineraryStopIds.has(pt.destinationId)
              );

              return (
                <div
                  key={pt.key}
                  className={`rounded-lg border p-4 transition-colors ${
                    isSelected
                      ? 'bg-[#F3EEE5] border-[#143D2B]'
                      : 'bg-[#FAF7F2] border-[#E4DDD1] hover:border-[#C7BDA9]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedKey(pt.key)}
                    className="w-full text-left space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
                      <span>
                        {String(idx + 1).padStart(2, '0')} · {pt.categoryLabel}
                      </span>
                      {inItinerary && (
                        <span className="text-[#143D2B] font-medium">In Itinerary</span>
                      )}
                    </div>
                    <h2 className="font-serif text-lg text-[#1C1917]">{pt.name}</h2>
                    <p className="text-xs text-[#57534E]">{pt.subtitle}</p>
                  </button>

                  <div className="pt-3 mt-3 border-t border-[#E4DDD1] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#57534E] truncate">
                      {pt.metaLine}
                    </span>

                    {pt.isDestination && pt.destinationId && (
                      <>
                        {inItinerary ? (
                          <button
                            type="button"
                            onClick={onNavigateToItinerary}
                            className="text-xs font-medium text-[#143D2B] hover:underline shrink-0 cursor-pointer"
                          >
                            Open Itinerary
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onAddDestinationToDayOne(pt.destinationId!);
                              setAddedFeedback(`Added ${pt.name} to Day 1 of your itinerary.`);
                            }}
                            className="text-xs font-medium text-[#A84A28] hover:underline shrink-0 cursor-pointer"
                          >
                            + Add to Day 1
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Interactive Leaflet Map */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div
            ref={mapContainerRef}
            className="w-full h-[420px] lg:h-[540px] rounded-lg border border-[#E4DDD1] overflow-hidden"
            aria-label="Interactive OpenStreetMap of Kozhikode destinations, food spots, and malls"
          />

          {activePoint && (
            <div className="bg-[#F3EEE5]/70 rounded-lg border border-[#E4DDD1] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#57534E]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A84A28] shrink-0" />
                <span>
                  <strong className="text-[#1C1917]">{activePoint.name}</strong> ·{' '}
                  <span className="font-mono tabular-nums">
                    {activePoint.coordinates[0].toFixed(4)}° N,{' '}
                    {activePoint.coordinates[1].toFixed(4)}° E
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const map = mapInstanceRef.current;
                  if (map) {
                    map.flyTo(KOZHIKODE_CENTER, 11, { duration: 0.6 });
                    setSelectedKey(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#143D2B] hover:underline self-start sm:self-auto cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Reset Kozhikode View</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
