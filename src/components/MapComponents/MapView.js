import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import React, { useRef } from "react";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";
import L from "leaflet";
// Fix default marker icons in React
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
// const customIcon = L.icon({
//   iconUrl: "./images/blue_marker.png",
//   iconAnchor: [15, 40],
// });
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Renders pickup/drop markers and route polyline on the map.
const MapView = ({ pickup, drop, route }) => {
  const mapRef = useRef();
  // console.log("MapView pickup:", pickup);

  if (!pickup) return <p>Loading map...</p>;
  return (
    <MapContainer
      center={pickup}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      ref={mapRef}
      scrollWheelZoom={true}
    >
      {/* <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution="&copy; OpenStreetMap contributors &copy; CARTO"
      /> */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {/* <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      /> */}

      {/* {pickup && <Marker position={pickup} icon={customIcon} />}
      {drop && <Marker position={drop} icon={customIcon} />} */}
      {pickup && <Marker position={pickup} />}
      {drop && <Marker position={drop} />}
      {route?.length > 0 && <Polyline positions={route} />}
    </MapContainer>
  );
};

export default MapView;
