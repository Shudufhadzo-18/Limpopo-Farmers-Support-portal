import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css"; 
import { FARMER_STATUS_COLOR, LIMPOPO_CENTER, type LocatedFarmer } from "../../utils/geo";
import { humanize } from "../../utils/format";


function buildPopup(farmer: LocatedFarmer): HTMLElement {
  const root = document.createElement("div");
  const line = (text: string, bold = false) => {
    const el = document.createElement(bold ? "strong" : "div");
    el.textContent = text;
    return el;
  };
  root.append(
    line(farmer.fullName, true),
    line(farmer.registrationNumber),
    line(`${farmer.districtName}, ${farmer.ward}`),
    line(`${farmer.farmSizeHectares} ha · ${humanize(farmer.status)}`),
    line(farmer.produce.length ? farmer.produce.map((p) => p.name).join(", ") : "No produce recorded")
  );
  return root;
}

export default function FarmMap({ farmers }: { farmers: LocatedFarmer[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current).setView(LIMPOPO_CENTER, 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;


    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const points: L.LatLngTuple[] = [];

    farmers.forEach((farmer) => {
      const point: L.LatLngTuple = [farmer.latitude, farmer.longitude];
      
      L.circleMarker(point, {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: FARMER_STATUS_COLOR[farmer.status],
        fillOpacity: 0.9,
      })
        .bindPopup(buildPopup(farmer))
        .addTo(layer);
      points.push(point);
    });

    if (points.length > 0) map.fitBounds(points, { padding: [40, 40], maxZoom: 13 });
  }, [farmers]);

  return <div ref={containerRef} className="map-box" />;
}