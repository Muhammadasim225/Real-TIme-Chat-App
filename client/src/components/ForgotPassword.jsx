import React from 'react'
import msgLogo from '../assets/images/msgLogo.png';
import { FaEnvelope , FaLock } from "react-icons/fa";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const ForgotPassword = () => {



    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
  
    const handleForgotPassword = async (e) => {
        e.preventDefault(); // Prevent page reload
    
        try {
            const response = await axios.post("http://localhost:5000/auth/forgot-password", { email });
    
            // ✅ Show SweetAlert Pop-up on Success
            Swal.fire({
                title: "Reset Link Sent!",
                text: "Check your email for the password reset link.",
                icon: "success",
                confirmButtonText: "OK",
            });
    
        } catch (error) {
            // ❌ Show Error Pop-up if request fails
            Swal.fire({
                title: "Error",
                text: error.response?.data?.message || "Something went wrong!",
                icon: "error",
                confirmButtonText: "Try Again",
            });
        }
    };
    

  return (
  <div className="flex justify-center items-center min-h-screen relative lg:bg-[#F5F7FD] md:bg-[#F5F7FD] sm:bg-[#F5F7FD] bg-white">
            <div className="absolute inset-0 lg:bg-gradient-to-t lg:from-purple-300 lg:to-white lg:opacity-20 md:bg-gradient-to-t md:from-purple-300 md:to-white md:opacity-20 sm:bg-gradient-to-t sm:from-purple-300 sm:to-white sm::opacity-20 h-full"></div>
            <div className="bg-white lg:shadow-lg md:shadow-lg sm:shadow-lg rounded-2xl lg:p-8 md:p-8 sm:p-8 p-6 w-96 z-10">
                 <div className="flex items-center space-x-2 mb-4 justify-center">
                        <img src={msgLogo} className="w-8 h-8" alt="messageLogo" />
                        <h2 className="text-2xl font-semibold text-center">LoopTalk</h2>
                      </div>
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-3">Forgot Your Password?</h2>
                <p className="text-gray-500 text-center mb-6 text-sm">Enter your email address and we will send you instructions to reset your password.</p>

                <form>
                    <div className="mb-4 relative">
                        <FaEnvelope className="absolute left-3 top-4 text-gray-400" />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
                            name="email"
                            // onChange={handleInput}
                        />
                    </div>
                  
                    <button 
    type="submit" onClick={handleForgotPassword}
    className="w-full bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] text-white py-3 rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-0"
>
    Continue
    <FontAwesomeIcon icon={faChevronRight} className="text-xs relative left-3 text-md" />
</button>
                </form>
                {message && <p>{message}</p>}
                <p className="text-center text-gray-500 text-sm mt-4">
                    <Link to="/login" className="text-[#5A4FFF] font-bold ">Back</Link>
                </p>
            </div>
        </div>  )
}

export default ForgotPassword