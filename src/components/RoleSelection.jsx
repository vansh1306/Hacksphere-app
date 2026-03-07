// We now accept a function called handleRoleSelection as a "prop"
const RoleSelection = ({ handleRoleSelection }) => {
    return (
      <div className="text-white text-center py-20">
        <h1 className="text-4xl font-bold">Choose Your Role</h1>
        <p className="mt-4 text-gray-400">Are you here to compete or to organize?</p>
        <div className="mt-8 flex justify-center gap-8">
          {/* The onClick handler calls the function with the chosen role */}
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
  
  export default RoleSelection;