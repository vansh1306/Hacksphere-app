import React from 'react';

// FIX: Receive the function
const HeroSection = ({ handleGetStarted }) => {
  return (
    <div className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto py-20 px-4 text-center">
        <h1 className="text-5xl font-extrabold">
          HackSphere: Where Ideas Become Reality.
        </h1>
        <p className="mt-4 text-lg text-gray-400">
          The all-in-one platform to organize, participate in, and conquer your next hackathon.
        </p>
        <div className="mt-8">
          {/* FIX: Attach the function to onClick */}
          <button 
            onClick={handleGetStarted}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
          >
            Get Started for Free
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;