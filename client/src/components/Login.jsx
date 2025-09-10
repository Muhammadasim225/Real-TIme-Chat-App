import React, {Suspense, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import { useAuth } from './context/Authcontext'; 
import { loginSuccess } from './notification/Toastify';
import { FaEnvelope, FaLock, FaGoogle, FaFacebook, FaGithub } from "react-icons/fa";
import msgLogo from '../assets/images/msgLogo.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { useGoogleLogin } from "@react-oauth/google";
import { googleAuth } from '../api';
import FacebookLogin from '@greatsumini/react-facebook-login';

const Login = () => {
    // const [showSignup, setShowSignup] = useState(false);

    // const handleSignupClick = () => {
    //     setShowSignup(true); // Trigger lazy loading of the Login component
    //   };

    const { setAuthUser, setIsAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [data, setData] = useState({
        email: '',
        password: '',
    });

    // Handle the token when the user is redirected back from GitHub
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');

        if (token) {
            // Save the token to localStorage
            localStorage.setItem('authToken', token);

            // Fetch user details using the token (optional)
            axios.get('http://localhost:5000/auth/me', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then((response) => {
                const user = response.data.user;
                setAuthUser(user);
                localStorage.setItem('chatApp', JSON.stringify(user));
                setIsAuthenticated(true);
                loginSuccess();
            })
            .catch((error) => {
                console.error("Failed to fetch user details:", error);
            });
        }
    }, [navigate, setAuthUser, setIsAuthenticated]);

    const handleInput = (e) => {
        setData({ ...data, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post('http://localhost:5000/users/create/login', data)
            .then((resp) => {
                const token = resp.data.token;
                const userData = resp.data.klae;

                if (token) {
                    localStorage.setItem('authToken', token);
                    setAuthUser(userData);
                    localStorage.setItem('chatApp', JSON.stringify(userData));
                    setIsAuthenticated(true);
                    navigate('/');
                    loginSuccess();
                } else {
                    console.error("No token found in response");
                }
            })
            .catch((err) => {
                console.log(err);
            });
    };

    const responseGoogle = async (authResult) => {
        if (authResult['code']) {
            try {
                const result = await googleAuth(authResult['code']);
                if (result.data.token) {
                    localStorage.setItem('authToken', result.data.token);
                    setAuthUser(result.data.user);
                    localStorage.setItem('chatApp', JSON.stringify(result.data.user));
                    setIsAuthenticated(true);
                    navigate('/');
                    loginSuccess();
                }
            } catch (error) {
                console.error("Google Authentication Failed:", error);
            }
        }
    };

    const googleLogin = useGoogleLogin({
        onSuccess: responseGoogle,
        onError: (error) => {
            console.error("Google Login Failed:", error);
        },
        flow: 'auth-code',
    });

    const facebookLogin = async (response) => {
        if (response.accessToken) {
            try {
                const res1 = await axios.post(
                    "http://localhost:5000/auth/facebook",
                    { accessToken: response.accessToken },
                    {
                        headers: { "Content-Type": "application/json" },
                        withCredentials: true,
                    }
                );

                if (res1.data.user) {
                    localStorage.setItem("authToken", res1.data.token);
                    setAuthUser(res1.data.user);
                    localStorage.setItem("chatApp", JSON.stringify(res1.data.user));
                    setIsAuthenticated(true);
                    navigate('/');
                    loginSuccess();
                } else {
                    console.error("No user found in response");
                }
            } catch (error) {
                console.error("Facebook Login Failed:", error);
            }
        } else {
            console.error("No accessToken received from Facebook");
        }
    };

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
    
        if (token) {
            localStorage.setItem('authToken', token);
    
            axios.get('http://localhost:5000/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then((response) => {
                const user = response.data.user;
                setAuthUser(user);
                localStorage.setItem('chatApp', JSON.stringify(user));
                setIsAuthenticated(true);
                loginSuccess();
                navigate('/');
            })
            .catch((error) => {
                console.error("Failed to fetch user details:", error);
            });
        }
    }, [navigate, setAuthUser, setIsAuthenticated]);

    const handleGithubLogin = () => {
        const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
        const redirectUri = "http://localhost:5000/auth/github/callback";
    
        if (!clientId) {
            console.error("GitHub Client ID is missing. Check your .env file.");
            return;
        }
    
        window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`;
    };

    return (
        <div className="flex justify-center items-center min-h-screen relative lg:bg-[#F5F7FD]  sm:bg-white bg-white md:bg-white">
        <div className="absolute inset-0 lg:bg-gradient-to-t lg:from-purple-300 lg:to-white lg:opacity-20  sm:bg-white h-full md:bg-white  "></div>
        <div className="lg:rounded-lg md:rounded-lg sm:w-full sm:rounded-none sm:h-full sm:flex sm:flex-col sm:justify-center sm:items-center bg-white lg:shadow-lg sm:shadow-none md:shadow-none rounded-2xl lg:p-8 md:p-8 sm:p-8 p-6 lg:w-96 z-10 w-full px-10 md:h-full ">
            <div className="flex items-center space-x-2 mb-4 lg:mb-2 justify-center">
                <img src={msgLogo} className="sm:w-12 sm:h-12 w-8 h-8 lg:w-8 lg:h-8" alt="messageLogo" />
                <h2 className="sm:text-4xl text-2xl md:text-4xl lg:text-xl font-semibold text-center">LoopTalk</h2>
            </div>
            <h2 className="lg:text-xl  sm:text-3xl md:text-4xl text-2xl font-bold text-center text-gray-800 mb-1">Welcome Back!</h2>
            <p className="text-gray-500 text-center lg:mb-6 md:mb-6 sm:mb-6 mb-6 lg:text-md sm:text-md text-xs sm:text-lg md:text-xl lg:text-sm ">Sign in to continue chatting</p>
    
            <form onSubmit={handleSubmit} className="w-full sm:w-11/12 lg:w-full">
                <div className="mb-4 relative">
                    <FaEnvelope className="absolute left-3 sm:left-4 lg:left-3 top-4 sm:top-6 lg:top-4 text-gray-400 sm:text-xl lg:text-lg md:text-2xl" />
                    <input
                        type="email"
                        placeholder="Enter your email"
                        className="w-full p-3 sm:p-5 lg:p-3 pl-10 sm:pl-12 lg:pl-10 sm:text-xl lg:text-base rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300 text-sm md:text-2xl md:pl-14"
                        name="email"
                        onChange={handleInput}
                    />
                </div>
                <div className="mb-4 relative">
                    <FaLock className="absolute left-3 sm:left-4 lg:left-3 top-4 sm:top-6 lg:top-4 text-gray-400 sm:text-xl lg:text-lg md:text-2xl" />
                    <input
                        type="password"
                        placeholder="Enter your password"
                        className="w-full p-3 sm:p-5 lg:p-3 pl-10 sm:pl-12 lg:pl-10 sm:text-xl lg:text-base rounded-lg focus:ring-2 outline-none focus:ring-[#5A4FFF] border border-gray-300 text-sm md:text-2xl md:pl-14"
                        name="password"
                        onChange={handleInput}
                    />
                </div>
                <div className="text-right mb-4">
                    <Link to="/forgot-password" className="text-[#5A4FFF] text-sm hover:underline sm:text-xl lg:text-sm">Forgot password?</Link>
                </div>
                <button className="w-full bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] text-white py-3 rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-0 sm:py-5 sm:text-2xl lg:py-3 lg:text-base">
                    Sign In
                    <FontAwesomeIcon icon={faChevronRight} className="text-xs relative left-3 sm:left-7 lg:left-3 text-md sm:text-xl lg:text-xs sm:top-0.5" />
                </button>
            </form>
    
            <div className="flex items-center my-4 sm:w-11/12  lg:w-full">
                <hr className="flex-grow border-gray-300" />
                <span className="px-2 text-gray-400 sm:text-2xl lg:text-sm">OR</span>
                <hr className="flex-grow border-gray-300" />
            </div>
    
            <div className="flex justify-center space-x-4 sm:space-x-6 sm:w-11/12 lg:w-full lg:space-x-3">
                <button className="lg:p-3 p-3 sm:p-5 border border-gray-300 rounded-lg hover:bg-gray-100" onClick={googleLogin}>
                    <FaGoogle className="text-gray-600 sm:text-[27px] lg:text-[18px]" />
                </button>
                <FacebookLogin
                    appId={import.meta.env.VITE_FB_APP_ID}
                    onSuccess={facebookLogin}
                    onFail={(error) => console.error("Facebook Login Failed:", error)}
                    render={({ onClick }) => (
                        <button className="lg:p-3 p-3 sm:p-5 border border-gray-300 rounded-lg hover:bg-gray-100" onClick={onClick}>
                            <FaFacebook className="text-gray-600 sm:text-3xl lg:text-xl" />
                        </button>
                    )}
                />
                <button className="lg:p-3 p-3 sm:p-5 border border-gray-300 rounded-lg hover:bg-gray-100" onClick={handleGithubLogin}>
                    <FaGithub className="text-gray-600 sm:text-3xl lg:text-xl" />
                </button>
            </div>
    
            <p className="text-center text-gray-500 text-sm mt-4 sm:text-2xl sm:mt-8 lg:text-sm lg:mt-4">
                Don’t have an account? <Link to="/signup" className="text-[#5A4FFF] hover:underline">Sign up</Link>
              
            </p>
        </div>
    </div>
    );
};

export default Login;