import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Function to display login success message
export const loginSuccess = () => {
  toast.success('Login Successful!', {
    position: 'top-right',
    autoClose: 3000,
  });
};

// Function to display logout success message
export const logoutSuccess = () => {
  toast.success('Logout Successful!', {
    position: 'top-right',
    autoClose: 3000,
  });
};

// Function to display error messages
export const showError = (message) => {
  toast.error(message, {
    position: 'top-right',
    autoClose: 3000,
  });
};

export const showNotification = (message) => {
  toast(message, {
    position: 'top-right',
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
  });
};
