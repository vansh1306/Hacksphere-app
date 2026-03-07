import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import Dashboard from './components/Dashboard'; 
import ParticipantDashboard from './components/ParticipantDashboard';
import OrganizerDashboard from './components/OrganizerDashboard';
import './App.css';

import { auth, db } from './firebase';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

function App() {
  const [user, setUser] = useState(null);

  const AppLogic = () => {
    const navigate = useNavigate();

    // Logic for the "Get Started" button
    const handleGetStarted = () => {
      if (user) {
        navigate('/dashboard'); // If logged in, go to role selection
      } else {
        signInWithGoogle(); // If not, open Google login
      }
    };

    const handleUserAuth = async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        
        // FIX: Only redirect if the user is currently on the Home Page.
        // This allows the "Change Role" page (/dashboard) to work!
        if (window.location.pathname === '/') {
          const userRef = doc(db, "users", currentUser.uid);
          const userDoc = await getDoc(userRef);

          if (userDoc.exists() && userDoc.data().role) {
            const role = userDoc.data().role;
            if (role === 'participant') {
              navigate('/participant-dashboard');
            } else if (role === 'organizer') {
              navigate('/organizer-dashboard');
            }
          } else {
            navigate('/dashboard');
          }
        }
      } else {
        setUser(null);
      }
    };

    const handleRoleSelection = async (role) => {
      if (user) {
        const userRef = doc(db, "users", user.uid);
        
        //we save Name, Email, and UID along with the Role
        await setDoc(userRef, { 
          role: role,
          email: user.email,       // <-- Added
          name: user.displayName,  // <-- Added
          uid: user.uid            // <-- Added
        }, { merge: true });
        
        // Redirect after saving
        if (role === 'participant') {
          navigate('/participant-dashboard');
        } else if (role === 'organizer') {
          navigate('/organizer-dashboard');
        }
      }
    };

    const signInWithGoogle = async () => {
      const provider = new GoogleAuthProvider();
      try {
        await signInWithPopup(auth, provider);
      } catch (error) {
        console.error("Error signing in", error);
      }
    };

    const signOutUser = async () => {
      await signOut(auth);
      navigate('/'); 
    };

    useEffect(() => {
      const unsubscribe = onAuthStateChanged(auth, handleUserAuth);
      return () => unsubscribe();
    }, []);

    return (
      <div className="bg-gray-800 min-h-screen">
        <Navbar user={user} signInWithGoogle={signInWithGoogle} signOutUser={signOutUser} />
        <Routes>
          {/* FIX: We actully pass the function here now */}
          <Route path="/" element={<HomePage handleGetStarted={handleGetStarted} />} />
          <Route path="/dashboard" element={<Dashboard user={user} handleRoleSelection={handleRoleSelection} />} />
          <Route path="/participant-dashboard" element={<ParticipantDashboard />} />
          <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
        </Routes>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppLogic />
    </BrowserRouter>
  )
}

export default App;