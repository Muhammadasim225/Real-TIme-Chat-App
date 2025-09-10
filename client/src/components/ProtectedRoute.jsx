import { Navigate } from "react-router-dom";
import { useAuth } from "./context/Authcontext";
import { useEffect } from "react";

const ProtectedRoute = ({children }) => {
  const {setAuthUser,isAuthenticated,authUser}=useAuth();
  const token = localStorage.getItem("authToken");
  const abc = localStorage.getItem("chatApp");
  console.log("This is abc",abc);


  console.log("Now the authUser is ",authUser);

  console.log('Is Authenticated:', isAuthenticated);
  useEffect(() => {
    if (!abc) {
      console.error("Not authenticated");
      localStorage.removeItem("authToken");
      localStorage.removeItem("chatApp");
    }
  }, [abc]); 
  
  useEffect(() => {
    if (!token) {
      console.error("No token found");
      localStorage.removeItem("chatApp"); // Remove 'chatApp' correctly
    }
  }, [token]);// This will run only when token or isAuthenticated changes

  if (!token || !isAuthenticated) {
    return <Navigate to="/login" />;
  }


  return children;

};

export default ProtectedRoute;
