import React from 'react';

const Navbar = ({ currentMode, setCurrentMode, user, onLogin, onLogout }) => {
  const modes = [
    { id: 'social', label: 'Discover', icon: '🎵', description: 'Explore music' },
    { id: 'creator', label: 'Create', icon: '🎙️', description: 'Upload tracks' },
    { id: 'player', label: 'Preview', icon: '▶️', description: 'Player view' }
  ];

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="container mx-auto">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">O</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">OggPack Studio</h1>
                <p className="text-xs text-gray-500 leading-tight">Create. Share. Listen.</p>
              </div>
            </div>
            
            {/* Navigation Pills */}
            <div className="hidden md:flex bg-gray-100 rounded-xl p-1">
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setCurrentMode(mode.id)}
                  className={`relative px-4 py-2 rounded-lg flex items-center space-x-2 transition-all text-sm font-medium ${
                    currentMode === mode.id
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                  title={mode.description}
                >
                  <span className="text-base">{mode.icon}</span>
                  <span>{mode.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-3 px-3 py-2 bg-gray-50 rounded-lg">
                  <div className="avatar w-8 h-8 text-sm">
                    {user.display_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-900">{user.display_name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="btn-ghost text-sm text-gray-600 hover:text-red-600 px-3 py-2"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="btn-primary btn-lg"
              >
                Sign in
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200">
          <div className="flex justify-around py-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setCurrentMode(mode.id)}
                className={`flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
                  currentMode === mode.id
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="text-lg mb-1">{mode.icon}</span>
                <span className="text-xs font-medium">{mode.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;