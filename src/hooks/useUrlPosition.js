import { useSearchParams } from "react-router-dom"
export function useUrlPosition() {

    const [searchParams] = useSearchParams();
    const mapLat = Number(searchParams.get("lat")??28);
    const mapLng = Number(searchParams.get("lng")??72);
    const hasCoords = searchParams.has("lat") && searchParams.has("lng")
    
    return {mapLat, mapLng, hasCoords}; 
}
