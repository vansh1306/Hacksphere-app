import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import HeroSection from './HeroSection';
import Benefits from './Benefits';

const HomePage = ({ handleGetStarted }) => {
  const [events, setEvents] = useState([]);
  const [leaders, setLeaders] = useState({}); // Stores top projects for each event
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventsSnapshot = await getDocs(collection(db, "events"));
        const eventsList = eventsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        const q = query(collection(db, "submissions"), where("status", "==", "graded"));
        const subSnapshot = await getDocs(q);
        const allSubmissions = subSnapshot.docs.map(doc => doc.data());

        const leadersMap = {};
        eventsList.forEach(event => {
          const eventSubs = allSubmissions.filter(sub => sub.eventId === event.id);
          eventSubs.sort((a, b) => b.score - a.score);
          leadersMap[event.id] = eventSubs.slice(0, 3);
        });

        setEvents(eventsList);
        setLeaders(leadersMap);

      } catch (error) {
        console.error("Error fetching data:", error);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  return (
    <main className="relative min-h-screen text-white">
      
      {/* BACKGROUND IMAGE */}
      <div 
        className="fixed inset-0 z-0" 
        style={{
          // 👇 Ensure this URL is correct or use url('/background.jpg')
          backgroundImage: "url('https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      ></div>
      
      {/* Optional: Very faint overlay to ensure text is readable */}
      <div className="fixed inset-0 z-0 bg-black bg-opacity-40"></div>

      {/* CONTENT WRAPPER */}
      <div className="relative z-10 pb-16">
        
        {/* --- TOP SECTION (HackSphere Title + Benefits) --- */}
        {/* 👇 UPDATED: Changed bg-gray-900/60 to bg-gray-900/20 (Much lighter!) */}
        <div className="bg-gray-900/20 backdrop-blur-sm pt-10 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <HeroSection handleGetStarted={handleGetStarted} />
                <Benefits />
            </div>
        </div>
        
        {/* --- Live Events Section --- */}
        <div className="mt-8 py-16 sm:py-24 bg-gray-900/20 backdrop-blur-sm"> 
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-12 drop-shadow-lg">
              Live Hackathon Leaderboards 🏆
            </h2>
            
            {loading && <p className="text-gray-400 animate-pulse">Loading live updates...</p>}

            {!loading && events.length === 0 && (
              <div className="bg-gray-800 bg-opacity-40 p-8 rounded-xl border border-gray-700">
                <p className="text-gray-300">No active hackathons found.</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {events.map((event) => {
                const topProjects = leaders[event.id] || [];

                return (
                  // 👇 UPDATED: Cards are now more transparent (opacity-60)
                  <div key={event.id} className="bg-gray-800 bg-opacity-60 rounded-xl overflow-hidden border border-gray-600/50 hover:border-green-500 transition duration-300 flex flex-col text-left shadow-2xl hover:shadow-green-500/20 transform hover:-translate-y-1 backdrop-blur-md">
                    
                    <div className="p-6 pb-4 border-b border-gray-700/50 bg-gray-900 bg-opacity-40">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-white line-clamp-1">{event.eventName}</h3>
                        <span className="bg-blue-900/80 text-blue-200 text-xs px-2 py-1 rounded whitespace-nowrap ml-2 border border-blue-700/50">
                          {event.date}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm line-clamp-2">{event.description}</p>
                    </div>

                    <div className="p-4 flex-grow">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">
                        Current Top Projects
                      </h4>
                      
                      {topProjects.length === 0 ? (
                        <p className="text-sm text-gray-400 italic py-2">No projects graded yet.</p>
                      ) : (
                        <ul className="space-y-3">
                          {topProjects.map((sub, index) => (
                            <li key={index} className="flex justify-between items-center bg-gray-900 bg-opacity-40 p-2 rounded border border-gray-700/50">
                              <div className="flex items-center">
                                <span className="mr-3 text-lg">
                                  {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                                </span>
                                <div>
                                  <p className="text-sm text-white font-medium">{sub.title}</p>
                                  <p className="text-xs text-gray-400">by {sub.userName}</p>
                                </div>
                              </div>
                              <span className="text-green-400 font-bold text-sm">
                                {sub.score}/100
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="p-4 border-t border-gray-700/50 bg-gray-900 bg-opacity-40">
                        <span className="text-xs text-gray-400">📍 {event.location}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default HomePage;