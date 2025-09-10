// import MessageBox from "./components/MessageBox"
// import ChatApp from "./components/ChatApp"
import './App.css'
// import Signup from "./components/Signup"
// import Login from "./components/Login"
import { Routes,Route } from "react-router-dom"
import ProtectedRoute from "./components/ProtectedRoute"
import { ToastContainer } from 'react-toastify';  // Import ToastContainer
import 'react-toastify/dist/ReactToastify.css';
import Header from "./components/Header"
import { GoogleOAuthProvider } from "@react-oauth/google"
// import ForgotPassword from "./components/ForgotPassword"
// import ResetPassword from "./components/ResetPassword"
import React ,{ Suspense } from "react"
import { InfinitySpin } from 'react-loader-spinner';

const ForgotPassword = React.lazy(() => import('./components/ForgotPassword')); // Lazy load Login

const ResetPassword = React.lazy(()=>import ('./components/ResetPassword'));
const Signup=React.lazy(()=>import('./components/Signup'))
const Login=React.lazy(()=>import('./components/Login'))
const MessageBox=React.lazy(()=>import('./components/MessageBox'))
const ChatApp=React.lazy(()=>import('./components/ChatApp'))

function App() {
  const isAuthenticated = !!localStorage.getItem("authToken");

  const GoogleAuthWrapper = () => {
    return (
      <GoogleOAuthProvider clientId="894756339387-k1vhc1a0mfb3pu13ledl5a85o5c70ic5.apps.googleusercontent.com">
        <Login />
      </GoogleOAuthProvider>
    );
  };

  const facebookAuthWrapper=()=>{
    
  }


  return (
    <>
      <ToastContainer
        autoClose={2000}
        draggable={false}
        closeButton={false}
        draggablePercent={100}
        position="top-right"
        style={{ top: '5px' }} // Apply global styles if needed
      />

      <Routes>
        <Route path="/signup" element={
          <Suspense fallback={
            <div className="fixed top-0 left-0 w-full h-full flex justify-center items-center z-50">
            <InfinitySpin
              visible={true}
              width="150"
              color="#5A4FFF"
              ariaLabel="infinity-spin-loading"
            />
          </div>
            }>
<Signup />
          </Suspense>
          
          } />
        <Route path="/login" element={
           <Suspense fallback={  <div className="fixed top-0 left-0 w-full h-full justify-center flex items-center z-50">
            <InfinitySpin
              visible={true}
              width="150"
              color="#5A4FFF"
              ariaLabel="infinity-spin-loading"
            />
          </div>}>
          <GoogleAuthWrapper/>
              </Suspense>
      
      } />
        <Route path="/forgot-password" element={ <Suspense fallback={  <div className="fixed top-0 left-0 w-full h-full justify-center flex items-center z-50">
            <InfinitySpin
              visible={true}
              width="150"
              color="#5A4FFF"
              ariaLabel="infinity-spin-loading"
            />
          </div>}>
                <ForgotPassword />
              </Suspense>}/>
        <Route path="/reset-password" element={
          <Suspense fallback= {  <div className="fixed flex top-0 left-0 w-full h-full justify-center items-center z-50">
            <InfinitySpin
              visible={true}
              width="150"
              color="#5A4FFF"
              ariaLabel="infinity-spin-loading"
            />
          </div>}>
            <ResetPassword/>
          </Suspense>
        
        }/>
        <Route path="/" element={
          <>
            {/* <Header /> */}
            <ProtectedRoute>
              <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>

              <Suspense fallback= {  <div className="fixed flex top-0 left-0 w-full h-full justify-center items-center z-50">
            <InfinitySpin
              visible={true}
              width="150"
              color="#5A4FFF"
              ariaLabel="infinity-spin-loading"
            />
          </div>}>
          <MessageBox />
          <ChatApp />
          </Suspense>



           
              </div>
            </ProtectedRoute>
          </>
        } />
      </Routes>
    </>
  )
}

export default App
