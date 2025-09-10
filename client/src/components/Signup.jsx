import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from './context/Authcontext';
import { FaUser,FaEnvelope , FaLock  } from "react-icons/fa";
import msgLogo from '../assets/images/msgLogo.png'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage,faChevronRight } from '@fortawesome/free-solid-svg-icons';
const Signup = () => {
  const navigate = useNavigate();
  const { setAuthUser } = useAuth();

  const [data, setData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    pic: null,
  });

  const handleInput = (e) => {
    const { name, value, files } = e.target;
    if (name === 'pic') {
      setData({ ...data, pic: files[0] });
    } else {
      setData({ ...data, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('password', data.password);
    formData.append('confirmPassword', data.confirmPassword);
    if (data.pic) {
      formData.append('pic', data.pic);
    }

    axios
      .post('http://localhost:5000/users/create/signup', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((resp) => {
        console.log(resp);
        localStorage.setItem('chatApp', JSON.stringify(resp));
        navigate('/login');
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center lg:bg-[#F5F7FD] p-4 sm:p-6 lg:p-10  md:bg-[#F5F7FD] sm:bg-[#F5F7FD]">
    <div className="flex flex-col space-y-3 w-full max-w-md">
      {/* Logo and Heading */}
      <div className="flex items-center space-x-2 justify-center">
        <img src={msgLogo} className="w-8 h-8" alt="messageLogo" />
        <h2 className="text-2xl font-semibold text-center">LoopTalk</h2>
      </div>
      <h1 className="text-2xl font-bold text-center">Create your account</h1>
      <p className="text-gray-500 text-center mb-6 text-sm sm:text-md">
        Start chatting with your friends and colleagues
      </p>

      {/* Signup Form */}
      <div className="bg-white rounded-xl lg:shadow-lg md:shadow-lg sm:shadow-lg  p-6 sm:p-8 w-full">
        {/* Profile Picture Upload */}
        <div className="flex justify-center mb-4">
          <label className="cursor-pointer relative">
            <div className="flex flex-col space-y-3 items-center text-[#6B7280] text-sm">
              <div className="relative flex items-center justify-center">
                {/* Outer Circle with Dashed Border */}
                <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full flex items-center justify-center border-2 border-dashed border-gray-400 hover:bg-gray-100 transition-all">
                  {data.pic ? (
                    <img
                      src={URL.createObjectURL(data.pic)}
                      alt="Profile"
                      className="rounded-full object-cover w-full h-full"
                    />
                  ) : (
                    <FontAwesomeIcon icon={faImage} className="text-gray-400 text-3xl sm:text-4xl" />
                  )}
                </div>

                {/* Small Circular Button */}
                <label htmlFor="pic" className="absolute bottom-0 right-0 transform translate-x-1 translate-y-1">
                  <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] flex items-center justify-center shadow-lg cursor-pointer">
                    <FontAwesomeIcon icon={faImage} className="text-white text-lg sm:text-xl" />
                  </div>
                  <input type="file" name="pic" id="pic" className="hidden" onChange={handleInput} />
                </label>
              </div>
              <p>Upload your profile picture</p>
            </div>
          </label>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <FaUser className="absolute left-3 top-4 text-gray-400" />
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
              onChange={handleInput}
            />
          </div>

          <div className="relative">
            <FaEnvelope className="absolute left-3 top-4 text-gray-400" />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
              onChange={handleInput}
            />
          </div>

          <div className="relative">
            <FaLock className="absolute left-3 top-4 text-gray-400" />
            <input
              type="password"
              name="password"
              placeholder="Create a Password"
              className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
              onChange={handleInput}
            />
          </div>

          <div className="relative">
            <FaLock className="absolute left-3 top-4 text-gray-400" />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              className="w-full p-3 pl-10 rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300"
              onChange={handleInput}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] text-white py-3 rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2"
          >
            Create Account
            <FontAwesomeIcon icon={faChevronRight} className="text-md" />
          </button>
        </form>

        {/* Login Link */}
        <p className="text-center text-gray-600 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#5A4FFF] font-bold hover:underline">
            Log in here
          </Link>
        </p>
      </div>

      {/* Terms and Conditions */}
      <p className="text-xs text-center text-gray-400 lg:mt-6 md:mt-6 sm:mt-6 mb-0 fixed bottom-4 left-0 right-0 mx-auto max-w-md px-4 sm:static sm:mx-0 sm:px-0">
  By signing up, you agree to our{' '}
  <span className="text-blue-500">Terms of Service</span> and{' '}
  <span className="text-blue-500">Privacy Policy</span>
</p>
    </div>
  </div>
  );
};

export default Signup;
