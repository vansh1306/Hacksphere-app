// This component now receives the 'user' and 'handleRoleSelection' function
const Dashboard = ({ user, handleRoleSelection }) => {
    return (
      <div className="text-white text-center py-20">
        {/* Show a personalized welcome message if the user object is available */}
        <h1 className="text-4xl font-bold">Welcome, {user ? user.displayName : 'Guest'}!</h1>
        <p className="mt-4 text-gray-400">To continue, please select your primary role for HackSphere.</p>
        <div className="mt-8 flex justify-center gap-8">
          <button
            onClick={() => handleRoleSelection('participant')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
          >
            I am a Participant
          </button>
          <button
            onClick={() => handleRoleSelection('organizer')}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
          >
            I am an Organizer
          </button>
        </div>
      </div>
    );
  };
  
  export default Dashboard;