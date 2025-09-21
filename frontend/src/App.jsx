import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CreatorMode from './components/CreatorMode';
import PlayerPreview from './components/PlayerPreview';
import SocialMode from './components/SocialMode';
import ConcertRoom from './components/ConcertRoom';
import { auth } from './utils/api';

function App() {
  const [currentMode, setCurrentMode] = useState('social');
  const [user, setUser] = useState(null);
  const [currentOggPack, setCurrentOggPack] = useState(null);
  const [currentConcert, setCurrentConcert] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const response = await auth.login(credentials);
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      setShowLogin(false);
    } catch (error) {
      throw error;
    }
  };

  const handleRegister = async (userData) => {
    try {
      const response = await auth.register(userData);
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      setShowLogin(false);
    } catch (error) {
      throw error;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentMode('social');
  };

  const handleOggPackCreated = (oggpack) => {
    setCurrentOggPack(oggpack);
    setCurrentMode('player');
  };

  const handleJoinConcert = (concert) => {
    setCurrentConcert(concert);
    setCurrentMode('concert');
  };

  if (currentMode === 'concert' && currentConcert) {
    return (
      <ConcertRoom 
        concert={currentConcert} 
        user={user}
        onBack={() => {
          setCurrentConcert(null);
          setCurrentMode('social');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar 
        currentMode={currentMode}
        setCurrentMode={setCurrentMode}
        user={user}
        onLogin={() => setShowLogin(true)}
        onLogout={handleLogout}
      />
      
      <main className="container mx-auto px-4 py-8">
        {currentMode === 'creator' && (
          <CreatorMode 
            user={user}
            onOggPackCreated={handleOggPackCreated}
            onShowLogin={() => setShowLogin(true)}
          />
        )}
        
        {currentMode === 'player' && (
          <PlayerPreview 
            oggpack={currentOggPack}
            user={user}
          />
        )}
        
        {currentMode === 'social' && (
          <SocialMode 
            user={user}
            onJoinConcert={handleJoinConcert}
            onShowLogin={() => setShowLogin(true)}
          />
        )}
      </main>

      {showLogin && (
        <LoginModal
          onLogin={handleLogin}
          onRegister={handleRegister}
          onClose={() => setShowLogin(false)}
        />
      )}
    </div>
  );
}

// Login Modal Component
function LoginModal({ onLogin, onRegister, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    display_name: '',
    role: 'creator'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await onLogin({ username: formData.username, password: formData.password });
      } else {
        await onRegister(formData);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold mb-6">
          {isLogin ? 'Login' : 'Register'}
        </h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Username
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
              required
            />
          </div>

          {!isLogin && (
            <>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  value={formData.display_name}
                  onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
                >
                  <option value="creator">Creator</option>
                  <option value="listener">Listener</option>
                </select>
              </div>
            </>
          )}

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary-600 hover:text-primary-700 text-sm"
            >
              {isLogin ? 'Need an account?' : 'Already have an account?'}
            </button>
            
            <div>
              <button
                type="button"
                onClick={onClose}
                className="mr-3 px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? 'Loading...' : (isLogin ? 'Login' : 'Register')}
              </button>
            </div>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Test accounts:</p>
          <div className="text-xs text-gray-500 space-y-1">
            <div>Creator: creator1 / password123</div>
            <div>Listener: listener1 / password123</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;