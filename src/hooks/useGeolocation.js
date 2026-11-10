import { useState } from "react";


export function useGeolocation(defaultPosition = null){
    const [position, setPosition] = useState(defaultPosition);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    function successCallBack(pos){
        setPosition([pos.coords.latitude, pos.coords.longitude])
        setIsLoading(false)    
        setError(null)
    }

    function errorCallBack(err){
        setError(err.message)
        setIsLoading(false);
    }

    function getPosition(){
        setIsLoading(true);
        setError(null)
        navigator.geolocation.getCurrentPosition(successCallBack, errorCallBack);
    }

    return {getPosition, position, isLoading, error};
}