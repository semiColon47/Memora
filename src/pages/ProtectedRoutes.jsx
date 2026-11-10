import { useEffect } from "react";
import { useAuth } from "../Context/FakeAuthContext";
import { useNavigate } from "react-router-dom";

export default function ProtectedRoutes({children}){
    const {isAuthenticated} = useAuth();
    const navigate = useNavigate();
    useEffect(()=>{
        if(!isAuthenticated){
            navigate("/");
        }
    },[isAuthenticated, navigate])
    if(isAuthenticated){
        return children;
    }
    return null;
}