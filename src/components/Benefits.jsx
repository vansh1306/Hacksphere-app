import React from 'react';

const Benefits = () => {
  return (
    <div className="bg-gray-800 py-20">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12">

        {/* For Participants Column */}
        <div className="bg-gray-900 p-8 rounded-xl">
          <h2 className="text-3xl font-bold text-white">For Participants</h2>
          <p className="mt-2 text-indigo-400">Find Your Team. Build Your Vision.</p>
          <ul className="mt-6 space-y-4 text-gray-300">
            <li>✅ Discover exciting hackathons.</li>
            <li>✅ Ensure proper judging and grading.</li>
            <li>✅ Showcase your projects and win prizes.</li>
          </ul>
        </div>

        {/* For Organizers Column */}
        <div className="bg-gray-900 p-8 rounded-xl">
          <h2 className="text-3xl font-bold text-white">For Organizers</h2>
          <p className="mt-2 text-green-400">Host an Event, Effortlessly.</p>
          <ul className="mt-6 space-y-4 text-gray-300">
            <li>✅ Set up your hackathon in minutes.</li>
            <li>✅ Streamline submissions and judging.</li>
            <li>✅ Engage your community with a live hub.</li>
          </ul>
        </div>

      </div>
    </div>
  );
};

export default Benefits;