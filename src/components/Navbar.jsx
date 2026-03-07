import React from 'react';
// 1. Import 'Link' from react-router-dom
import { Link } from 'react-router-dom';

const Navbar = ({ user, signInWithGoogle, signOutUser }) => {
  return (
    <nav className="bg-gray-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <h1 className="text-2xl font-bold">HackSphere</h1>
          
          {user ? (
            <div className="flex items-center space-x-6">
              <span className="font-semibold">Welcome, {user.displayName}!</span>
              {/* 2. Add a link to the dashboard for changing roles */}
              <Link to="/dashboard" className="text-sm text-gray-400 hover:text-white">
                Change Role
              </Link>
              <button 
                onClick={signOutUser} 
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"
              >
                Logout
              </button>
            </div>
          ) : (
            <button 
              onClick={signInWithGoogle} 
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              Login with Google
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;