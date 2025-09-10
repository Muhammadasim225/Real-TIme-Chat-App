import { useContext } from "react";
import { createContext } from "react";
import { useState , useEffect} from "react";
 // Import jwt-decode if you want to decode the JWT
import {jwtDecode} from 'jwt-decode'


export const Authcontext=createContext();

export const useAuth=()=>{
    return useContext(Authcontext);
}

export const AuthcontextProvider=({children})=>{
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUser, setAuthUser] = useState(() => {
    const token = localStorage.getItem('chatApp');
    // Check if token is valid
    if (token) {
      try {
        const parsedToken = JSON.parse(token);
        // If parsing is successful, set authentication to true
        setIsAuthenticated(true);
        return parsedToken;
         // If chatApp is an object (authUser), parse it
      } catch (error) {
        console.error("Failed to parse chatApp:", error);
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    if (authUser) {
      // Store authUser in localStorage
      localStorage.setItem('chatApp', JSON.stringify(authUser));
    } else {
      // Only remove if explicitly null
      localStorage.removeItem('chatApp');
    }
  }, [authUser]);

    return <Authcontext.Provider value={{isAuthenticated, setIsAuthenticated,authUser,setAuthUser}}>
        {children}
    </Authcontext.Provider>

}