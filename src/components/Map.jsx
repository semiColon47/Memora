import styles from "./Map.module.css";
import { Button } from "./ui/button";
import { LocateFixed } from "lucide-react";
import ProfileCard from "./ProfileCard";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useCities } from "../Context/Context";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { useUrlPosition } from "../hooks/useUrlPosition.js";
// import { MapPin } from "lucide-react";

const customIcon = L.divIcon({
  className: styles.myMarker,
  html: '<span>🏙️</span>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export default function Map({
  profile,
  isProfileOpen,
  onProfileClose,
  refreshProfile,
}) {
  const {
    getPosition,
    position: geoLocationPosition,
    error,
    isLoading: isLoadingPosition,
  } = useGeolocation();
  const { mapLat, mapLng, hasCoords } = useUrlPosition();
  const [mapPosition, setMapPostion] = useState([27, 78]);
  const profileCardRef = useRef(null);
  const { cities } = useCities();

  useEffect(() => {
    if (hasCoords) {
      setMapPostion([mapLat, mapLng]);
    }
  }, [mapLat, mapLng, hasCoords]);

  useEffect(() => {
    if (geoLocationPosition) {
      setMapPostion(geoLocationPosition);
    }
  }, [geoLocationPosition]);

  useEffect(() => {
    // outside click listener
    if (!isProfileOpen) return;

    function handleOutsideClick(event) {
  const clickedInsideCard = profileCardRef.current?.contains(event.target);

  const clickedProfileIcon = event.target.closest("[data-profile-trigger]");

  // Account & Security is rendered through a portal.
  const clickedAccountMenu = event.target.closest("[data-account-menu]");

  if (
    !clickedInsideCard &&
    !clickedProfileIcon &&
    !clickedAccountMenu
  ) {
    onProfileClose();
  }
}

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isProfileOpen, onProfileClose]);

  return (
    <div className="relative min-w-0 flex-1 overflow-hidden rounded-2xl">
      {isProfileOpen && (
        <ProfileCard
          profile={profile}
          onClose={onProfileClose}
          cardRef={profileCardRef}
          refreshProfile={refreshProfile}
        />
      )}
      <MapContainer
        center={mapPosition}
        zoom={10}
        scrollWheelZoom={true}
        attributionControl={false}
        className="h-full w-full"
      >
        <ChangeCenter position={mapPosition} />
        <DetectClick />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapPosition && (
          <Marker position={mapPosition}
            icon={customIcon}>
            <Popup>You are here😂.</Popup>
          </Marker>
        )}
        {cities.map((city) => {
          return (
            <Marker
              position={[city.position.lat, city.position.lng]}
              key={city.id}
              icon={customIcon}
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
        variant="default"
        size="lg"
        className="absolute bottom-6 left-1/2 z-[1000] -translate-x-1/2 gap-2 rounded-full shadow-lg"
        onClick={getPosition}
        disabled={isLoadingPosition}
      >
        <LocateFixed className="size-4" />
        {isLoadingPosition ? "Locating..." : "My location"}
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
