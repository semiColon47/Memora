import styles from "./Map.module.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useCities } from "../Context/Context";
import { useNavigate} from "react-router-dom";
import { useEffect, useState } from "react";
import Button from "./Button.jsx";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { useUrlPosition } from "../hooks/useUrlPosition.js";


export default function Map() {
  const {
    getPosition,
    position: geoLocationPosition,
    error,
    isLoading: isLoadingPosition,
  } = useGeolocation();
  const {mapLat, mapLng, hasCoords} = useUrlPosition();
  const [mapPosition, setMapPostion] = useState([27, 78]);
  const { cities } = useCities();

  useEffect(() => {
    console.log(mapLat, mapLng, hasCoords)
    if (hasCoords) {
      setMapPostion([mapLat, mapLng]);
    }
  }, [mapLat, mapLng, hasCoords]);

  useEffect(() => {
    if (geoLocationPosition) {
      setMapPostion(geoLocationPosition);
    }
  }, [geoLocationPosition]);
  return (
    <div className={styles.mapContainer}>
      <MapContainer
        center={mapPosition}
        zoom={10}
        scrollWheelZoom={true}
        className={styles.map}
      >
        <ChangeCenter position={mapPosition} />
        <DetectClick />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapPosition && (
          <Marker position={mapPosition}>
            <Popup>You are here😂.</Popup>
          </Marker>
        )}
        {cities.map((city) => {
          return (
            <Marker
              position={[city.position.lat, city.position.lng]}
              key={city.id}
            >
              <Popup>
                A pretty CSS3 popup. <br /> Easily customizable.
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      {error && <p>{error}</p>}
      <Button
        className={styles.getLocation}
        type="primary"
        onClick={getPosition}
      >
        {isLoadingPosition ? "Loading..." : "Get my location"}
      </Button>
    </div>
  );
}

function ChangeCenter({ position }) {
  const map = useMap();
  useEffect(() => {
    map.setView(position, 10);
  }, [map, position]);
  return null;
}

function DetectClick() {
  const navigate = useNavigate();
  useMapEvents({
    click: function (e) {
      navigate(`form?lat=${e.latlng.lat}&lng=${e.latlng.lng}`);
    },
  });
  return null;
}
