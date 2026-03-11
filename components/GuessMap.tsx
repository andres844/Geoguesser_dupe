'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap, Marker, StyleSpecification } from 'maplibre-gl';
import { MapPoint } from '@/lib/types';

interface GuessMapProps {
  guess: MapPoint | null;
  actual: MapPoint | null;
  reveal: boolean;
  onGuessChange: (point: MapPoint) => void;
}

const rasterStyle: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm'
    }
  ]
};

const emptyCollection: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: []
};

export function GuessMap({ guess, actual, reveal, onGuessChange }: GuessMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const guessMarkerRef = useRef<Marker | null>(null);
  const actualMarkerRef = useRef<Marker | null>(null);
  const onGuessRef = useRef(onGuessChange);
  const revealRef = useRef(reveal);

  const [mapError, setMapError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  onGuessRef.current = onGuessChange;
  revealRef.current = reveal;

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) {
      return;
    }

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: rasterStyle,
      center: [8, 18],
      zoom: 1.35,
      minZoom: 1,
      maxZoom: 12
    });

    mapRef.current = map;

    map.on('load', () => {
      setMapReady(true);

      map.addSource('guess-line', {
        type: 'geojson',
        data: emptyCollection
      });

      map.addLayer({
        id: 'guess-line-layer',
        type: 'line',
        source: 'guess-line',
        paint: {
          'line-color': '#f7b500',
          'line-width': 3,
          'line-opacity': 0.9
        }
      });
    });

    map.on('click', (event) => {
      if (revealRef.current) {
        return;
      }

      onGuessRef.current({ lat: event.lngLat.lat, lon: event.lngLat.lng });
    });

    map.on('error', () => {
      setMapError('Map tiles failed to load. Check your internet connection for OSM tiles.');
    });

    return () => {
      guessMarkerRef.current?.remove();
      actualMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapReady || !mapRef.current) {
      return;
    }

    if (!guess) {
      guessMarkerRef.current?.remove();
      guessMarkerRef.current = null;
      return;
    }

    if (!guessMarkerRef.current) {
      guessMarkerRef.current = new maplibregl.Marker({
        color: '#31c6b7'
      })
        .setLngLat([guess.lon, guess.lat])
        .addTo(mapRef.current);
      return;
    }

    guessMarkerRef.current.setLngLat([guess.lon, guess.lat]);
  }, [guess, mapReady]);

  useEffect(() => {
    if (!mapReady || !mapRef.current) {
      return;
    }

    if (!reveal || !actual) {
      actualMarkerRef.current?.remove();
      actualMarkerRef.current = null;
      return;
    }

    if (!actualMarkerRef.current) {
      actualMarkerRef.current = new maplibregl.Marker({ color: '#ff5757' })
        .setLngLat([actual.lon, actual.lat])
        .addTo(mapRef.current);
      return;
    }

    actualMarkerRef.current.setLngLat([actual.lon, actual.lat]);
  }, [actual, reveal, mapReady]);

  const lineCollection = useMemo<GeoJSON.FeatureCollection>(() => {
    if (!reveal || !guess || !actual) {
      return emptyCollection;
    }

    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: [
              [guess.lon, guess.lat],
              [actual.lon, actual.lat]
            ]
          },
          properties: {}
        }
      ]
    };
  }, [actual, guess, reveal]);

  useEffect(() => {
    if (!mapReady || !mapRef.current) {
      return;
    }

    const source = mapRef.current.getSource('guess-line') as maplibregl.GeoJSONSource | undefined;
    source?.setData(lineCollection);

    if (reveal && guess && actual) {
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend([guess.lon, guess.lat]);
      bounds.extend([actual.lon, actual.lat]);
      mapRef.current.fitBounds(bounds, { padding: 72, duration: 800, maxZoom: 7.5 });
    }
  }, [lineCollection, mapReady, reveal, guess, actual]);

  return (
    <section className="world-card map-wrap flex min-h-[360px] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-soft">Guess Map</p>
          <p className="font-display text-lg font-semibold">
            {reveal ? 'Round reveal' : 'Click map to place your guess'}
          </p>
        </div>
      </div>

      <div className="relative flex-1">
        <div ref={mapContainerRef} className="h-full min-h-[300px] w-full" />
        {!mapReady ? (
          <div className="absolute inset-0 grid place-items-center bg-black/35 text-sm text-soft">Loading map...</div>
        ) : null}

        {mapError ? (
          <div className="absolute left-3 top-3 rounded-md border border-red-400/40 bg-red-900/35 px-3 py-2 text-xs text-red-200">
            {mapError}
          </div>
        ) : null}
      </div>
    </section>
  );
}
