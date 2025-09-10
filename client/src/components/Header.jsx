import React from 'react';

const Header = () => {
    return (
        <div className="flex justify-between items-center p-4 bg-gray-800 text-white w-full fixed">
            <div className="flex items-center">
                <input type="text" placeholder="Search..." className="p-2 rounded bg-gray-700 text-white" />
            </div>
            <div className="flex items-center">
                <img src="profile-photo-url" alt="Profile" className="w-10 h-10 rounded-full" style={{ position: 'sticky', top: 0 }} />
                <div className="flex items-center ml-4">
                    <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                    <span>Online</span>
                </div>
                <div className="ml-4">User Name</div>
            </div>
        </div>
    );
};

export default Header;