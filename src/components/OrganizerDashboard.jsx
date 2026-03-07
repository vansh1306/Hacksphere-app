import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, getDocs, query, where, doc, updateDoc, setDoc, onSnapshot } from "firebase/firestore";

// --- 👑 SUPER ADMIN EMAIL (Lowercase) ---
const ADMIN_EMAIL = "vanshsrivastava709@gmail.com"; 

const OrganizerDashboard = () => {
  // We start as 'loading' so no one sees anything by accident
  const [userRole, setUserRole] = useState('loading'); 
  const [debugRole, setDebugRole] = useState('Fetching...');
  const [requestStatus, setRequestStatus] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);

  const [formData, setFormData] = useState({ eventName: '', date: '', description: '', location: '', participationType: 'solo', maxTeamSize: 1 });
  const [createMessage, setCreateMessage] = useState('');
  const [myEvents, setMyEvents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [gradingScores, setGradingScores] = useState({});
  const [repoStats, setRepoStats] = useState({}); 

  // --- DEFINING FUNCTIONS AT THE TOP (To fix the bug) ---

  const fetchMyEvents = async (uid) => {
    if (!uid) return;
    try {
      console.log("Fetching events for:", uid); // Debug log
      const q = query(collection(db, "events"), where("organizerId", "==", uid));
      const querySnapshot = await getDocs(q);
      const events = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMyEvents(events);
      console.log("Found events:", events.length); // Debug log
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  const fetchPendingRequests = async () => {
    const q = query(collection(db, "users"), where("organizerRequest", "==", "pending"));
    const snapshot = await getDocs(q);
    setPendingRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  // --- USE EFFECT (Now it can safely call the functions above) ---
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        // Start the Real-Time Listener
        const userRef = doc(db, "users", user.uid);
        
        const unsubscribeSnapshot = onSnapshot(userRef, async (docSnap) => {
          const email = user.email.toLowerCase();

          // 1. SUPER ADMIN BYPASS
          if (email === ADMIN_EMAIL) {
            setUserRole('organizer');
            setDebugRole('Super Admin');
            if (!docSnap.exists() || docSnap.data().role !== 'organizer') {
                await setDoc(userRef, { email: email, role: 'organizer' }, { merge: true });
            }
            fetchPendingRequests();
            // Force fetch events for Admin
            fetchMyEvents(user.uid);
            return;
          }

          // 2. NORMAL USER CHECK
          if (docSnap.exists()) {
            const data = docSnap.data();
            setDebugRole(data.role || 'undefined'); 
            setRequestStatus(data.organizerRequest || null);

            if (data.role === 'organizer') {
              setUserRole('organizer');
              // Force fetch events for Organizer
              fetchMyEvents(user.uid);
            } else {
              setUserRole('participant'); 
            }
          } else {
            // 3. NEW USER -> CREATE AS PARTICIPANT
            setDebugRole('New User');
            await setDoc(userRef, { email: email, role: 'participant' });
            setUserRole('participant');
          }
        });

        return () => unsubscribeSnapshot();
      } else {
        setUserRole('guest');
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // --- ACTION HANDLERS ---

  const approveOrganizer = async (userId) => {
    await updateDoc(doc(db, "users", userId), { role: 'organizer', organizerRequest: 'approved' });
    alert("✅ User Promoted!");
  };

  const requestOrganizerAccess = async () => {
    const user = auth.currentUser;
    await updateDoc(doc(db, "users", user.uid), { organizerRequest: 'pending', email: user.email });
    alert("📨 Request Sent!");
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    await addDoc(collection(db, "events"), { ...formData, organizerId: user.uid, createdAt: new Date(), participants: [] });
    setCreateMessage('✅ Event Created!');
    setFormData({ eventName: '', date: '', description: '', location: '', participationType: 'solo', maxTeamSize: 1 });
    // Refresh the list immediately after creating
    fetchMyEvents(user.uid);
  };
  
  const handleTypeChange = (type) => setFormData({ ...formData, participationType: type, maxTeamSize: type === 'solo' ? 1 : 4 });

  const viewSubmissions = async (eventId) => {
    setSelectedEventId(eventId);
    setRepoStats({}); 
    const q = query(collection(db, "submissions"), where("eventId", "==", eventId));
    const subSnapshot = await getDocs(q);
    setSubmissions(subSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchGithubData = async (submissionId, url) => {
    try {
        const regex = /github\.com\/([^\/]+\/[^\/]+)/;
        const match = url.match(regex);
        if (!match) { alert("Invalid GitHub URL"); return; }
        const response = await fetch(`https://api.github.com/repos/${match[1]}`);
        if (!response.ok) throw new Error("Repo not found");
        const data = await response.json();
        setRepoStats(prev => ({ ...prev, [submissionId]: { stars: data.stargazers_count, forks: data.forks_count, language: data.language, lastUpdate: new Date(data.updated_at).toLocaleDateString() } }));
    } catch (error) { alert("Could not fetch GitHub data."); }
  };

  const handleGrade = async (submissionId) => {
    const score = gradingScores[submissionId];
    if (!score) return alert("Please enter a score");
    await updateDoc(doc(db, "submissions", submissionId), { score: parseInt(score), status: 'graded' });
    alert(`✅ Graded: ${score}/100`);
    viewSubmissions(selectedEventId);
  };

  // --- 🔒 RENDER LOGIC ---

  if (userRole === 'loading') return <div className="text-white text-center mt-20 text-xl animate-pulse">Checking Permissions...</div>;

  if (userRole !== 'organizer') {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center text-white">
        <div className="bg-gray-800 p-10 rounded-2xl border border-gray-700 shadow-2xl">
          <h1 className="text-4xl font-bold mb-4 text-red-500">🚫 Access Restricted</h1>
          <div className="bg-black bg-opacity-50 p-4 rounded mb-6 text-left inline-block">
            <p className="font-mono text-sm text-gray-400">Role: <span className="text-yellow-400">{debugRole}</span></p>
            <p className="font-mono text-sm text-gray-400">Status: <span className="text-blue-400">{requestStatus || 'No Request'}</span></p>
          </div>
          <p className="text-gray-300 mb-8 text-lg">You must be promoted to <strong>Organizer</strong> to view this dashboard.</p>
          {requestStatus === 'pending' ? (
            <div className="bg-yellow-900 text-yellow-200 px-6 py-3 rounded-full font-bold inline-block animate-pulse">⏳ Approval Pending...</div>
          ) : (
            <button onClick={requestOrganizerAccess} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full transition transform hover:scale-105">✋ Request Organizer Access</button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 text-white">
      <div className="flex justify-between items-center mb-8 bg-gray-900 p-4 rounded-lg border border-gray-700">
        <h1 className="text-3xl font-bold">Organizer Command Center</h1>
        <div className="text-right">
           <span className="block bg-green-600 px-2 py-1 rounded text-xs font-bold mb-1">ACCESS GRANTED</span>
           <span className="text-gray-500 text-xs font-mono">Role: {debugRole}</span>
           {auth.currentUser?.email.toLowerCase() === ADMIN_EMAIL && <span className="block text-red-400 text-xs font-bold mt-1">SUPER ADMIN</span>}
        </div>
      </div>

      {auth.currentUser?.email.toLowerCase() === ADMIN_EMAIL && pendingRequests.length > 0 && (
        <div className="bg-red-900 bg-opacity-20 border border-red-500 p-4 rounded-xl mb-8 animate-bounce-slow">
          <h2 className="text-xl font-bold text-red-400 mb-4">👑 Admin: {pendingRequests.length} Pending Requests</h2>
          <div className="grid gap-3">
            {pendingRequests.map(req => (
              <div key={req.id} className="bg-gray-900 p-3 rounded flex justify-between items-center border border-gray-700">
                <span className="font-mono">{req.email}</span>
                <button onClick={() => approveOrganizer(req.id)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded text-sm font-bold shadow-lg">Approve ✅</button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Event Form */}
        <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 h-fit">
          <h2 className="text-xl font-bold mb-4 text-indigo-400">Create New Hackathon</h2>
          {createMessage && <div className="bg-gray-800 p-2 rounded mb-4 text-sm">{createMessage}</div>}
          <form onSubmit={handleCreateEvent} className="space-y-4">
            <input required type="text" placeholder="Event Name" value={formData.eventName} onChange={(e) => setFormData({...formData, eventName: e.target.value})} className="w-full bg-gray-800 p-2 rounded text-white" />
            <input required type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full bg-gray-800 p-2 rounded text-white" />
            <input required type="text" placeholder="Location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full bg-gray-800 p-2 rounded text-white" />
            <div className="bg-gray-800 p-3 rounded">
              <label className="block text-sm text-gray-400 mb-2">Participation Type:</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="pType" checked={formData.participationType === 'solo'} onChange={() => handleTypeChange('solo')} /> Solo</label>
                <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="pType" checked={formData.participationType === 'team'} onChange={() => handleTypeChange('team')} /> Team</label>
              </div>
            </div>
            {formData.participationType === 'team' && (
              <div><label className="block text-sm text-gray-400 mb-1">Max Team Size</label><input type="number" min="2" max="10" value={formData.maxTeamSize} onChange={(e) => setFormData({...formData, maxTeamSize: e.target.value})} className="w-full bg-gray-800 p-2 rounded text-white" /></div>
            )}
            <textarea required placeholder="Description" rows="3" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-800 p-2 rounded text-white" ></textarea>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 font-bold py-2 rounded">Launch Event</button>
          </form>
        </div>

        {/* Manage Events */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-xl font-bold text-green-400">Manage Your Events</h2>
               {/* Added Refresh Button just in case */}
               <button onClick={() => fetchMyEvents(auth.currentUser?.uid)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded">🔄 Refresh List</button>
            </div>
            {myEvents.length === 0 ? <p className="text-gray-400 text-sm">No events found. Create one!</p> : (
              <div className="space-y-3">
                {myEvents.map(event => (
                  <div key={event.id} className="bg-gray-800 p-4 rounded flex justify-between items-center">
                    <div><h3 className="font-bold">{event.eventName}</h3><span className="text-xs bg-indigo-900 text-indigo-200 px-2 py-1 rounded ml-2">{event.participationType === 'team' ? 'Team' : 'Solo'}</span></div>
                    <button onClick={() => viewSubmissions(event.id)} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-sm">View Submissions 👉</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedEventId && (
            <div className="bg-gray-800 p-6 rounded-xl border border-indigo-500">
              <h2 className="text-xl font-bold mb-6">Judging Panel</h2>
              {submissions.length === 0 ? <p className="text-gray-400">No projects yet.</p> : (
                <div className="space-y-4">
                  {submissions.map(sub => (
                    <div key={sub.id} className="bg-gray-900 p-4 rounded border border-gray-700">
                      <div className="flex justify-between mb-2">
                        <h3 className="font-bold text-lg">{sub.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${sub.status === 'graded' ? 'bg-green-900 text-green-200' : 'bg-yellow-900 text-yellow-200'}`}>{sub.status === 'graded' ? `Score: ${sub.score}` : 'Pending'}</span>
                      </div>
                      <p className="text-sm text-gray-400 mb-1">Submitted by: {sub.userName} {sub.teamName && <span className="text-indigo-400 font-bold"> (Team: {sub.teamName})</span>}</p>
                      
                      <div className="flex gap-3 text-sm mb-4 mt-2">
                        <a href={sub.githubLink} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">🔗 GitHub</a>
                        <button onClick={() => fetchGithubData(sub.id, sub.githubLink)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-white flex items-center gap-1">🤖 Analyze Repo</button>
                      </div>

                      {repoStats[sub.id] && (
                        <div className="bg-black bg-opacity-30 p-3 rounded mb-4 text-xs grid grid-cols-2 gap-2 border border-gray-600">
                          <p>⭐ Stars: <span className="text-yellow-400 font-bold">{repoStats[sub.id].stars}</span></p>
                          <p>🍴 Forks: <span className="text-blue-400 font-bold">{repoStats[sub.id].forks}</span></p>
                          <p>💻 Lang: <span className="text-pink-400 font-bold">{repoStats[sub.id].language || 'N/A'}</span></p>
                          <p>📅 Updated: <span className="text-gray-300">{repoStats[sub.id].lastUpdate}</span></p>
                        </div>
                      )}

                      {sub.aiAnalysis && sub.aiAnalysis.total !== "N/A" && (
                        <div className="mb-4 bg-indigo-900 bg-opacity-30 border border-indigo-600 rounded p-3">
                          <h4 className="text-indigo-300 text-sm font-bold mb-2">🤖 AI Analysis Report</h4>
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs text-gray-300 text-center">
                            <div className="bg-gray-800 p-1 rounded"><p>Innovation</p><p className="font-bold text-white">{sub.aiAnalysis.innovation}/20</p></div>
                            <div className="bg-gray-800 p-1 rounded"><p>Tech</p><p className="font-bold text-white">{sub.aiAnalysis.tech}/20</p></div>
                            <div className="bg-gray-800 p-1 rounded"><p>Feasibility</p><p className="font-bold text-white">{sub.aiAnalysis.feasibility}/20</p></div>
                            <div className="bg-gray-800 p-1 rounded"><p>Design</p><p className="font-bold text-white">{sub.aiAnalysis.design}/20</p></div>
                            <div className="bg-gray-800 p-1 rounded"><p>Impact</p><p className="font-bold text-white">{sub.aiAnalysis.impact}/20</p></div>
                          </div>
                          <p className="text-xs text-indigo-200 mt-2 italic text-center">"AI Estimated Total: {sub.aiAnalysis.total}/100"</p>
                        </div>
                      )}

                      <div className="flex items-center gap-3 pt-4 border-t border-gray-800">
                        <input type="number" max="100" className="bg-gray-800 w-20 p-1 rounded text-center" placeholder="0" onChange={(e) => setGradingScores({...gradingScores, [sub.id]: e.target.value})} />
                        <button onClick={() => handleGrade(sub.id)} className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-1 rounded">Submit Score</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizerDashboard;