import React from "react";
import msgLogo from "../assets/images/msgLogo.png";
import { FaLock } from "react-icons/fa";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useState } from "react";
import Swal from 'sweetalert2';


const ResetPassword = () => {


  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleResetPassword = async (e) => {
    e.preventDefault(); // ✅ Prevents page reload

    if (password !== confirmPassword) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Passwords do not match!",
      });
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/auth/reset-password", { token, password });

      console.log("This is reset-password", response.data);

      // ✅ Show SweetAlert & redirect only after user confirmation
      Swal.fire({
        title: "Success!",
        text: "Your password has been updated successfully.",
        icon: "success",
        confirmButtonText: "Login Now",
      }).then(() => {
        navigate("/login");
      });

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Reset Failed",
        text: error.response?.data?.message || "Something went wrong!",
      });
    }
  };


  return (
    <div className="flex justify-center items-center min-h-screen relative bg-[#F5F7FD]">
      <div className="absolute inset-0 bg-gradient-to-t from-purple-300 to-white opacity-20"></div>
      <div className="bg-white shadow-lg rounded-2xl p-8 w-96 z-10">
        <div className="flex justify-center mb-2">
          <img src={msgLogo} className="w-10 h-10" alt="messageLogo" />
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-3">
          New Credentials
        </h2>
        <p className="text-gray-500 text-center mb-6 text-sm">
          Your identity has been verified. <br />
          Set your new password
        </p>

        <form>
          <div className="mb-4 relative">
            <FaLock className="absolute left-3 top-4 text-gray-400" />
            <input
              type="password"
              placeholder="New Password"
              className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
              name="password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              // onChange={handleInput}
            />
          </div>
          <div className="mb-4 relative">
            <FaLock className="absolute left-3 top-4 text-gray-400" />
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
              name="password"
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)}
              //    onChange={handleInput}
            />
          </div>

          <button className="w-full bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] text-white py-3 rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-0" onClick={handleResetPassword}>
            Update
            <FontAwesomeIcon
              icon={faChevronRight}
              className="text-xs relative left-3 text-md"
            />
          </button>
        </form>
        {message && <p>{message}</p>}

        <p className="text-center text-gray-500 text-sm mt-4">
          <Link to="/forgot-password" className="text-[#5A4FFF] font-bold ">
            Back
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
