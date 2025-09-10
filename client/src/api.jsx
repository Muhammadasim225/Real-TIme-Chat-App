import axios from "axios";
import React from 'react'

const api = axios.create({
    baseURL:'http://localhost:5000/auth'
})
export const googleAuth = async (code) => {
    return axios.get(`http://localhost:5000/auth/google?code=${code}`);
};