import React, { useState } from 'react';

const PlayerPreview = ({ oggpack, user }) => {
  const [showMetadata, setShowMetadata] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  if (!oggpack) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">▶️</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Player Preview</h2>
          <p className="text-gray-600 mb-8">
            No OggPack selected. Create one in Creator Mode first to see how it will appear to listeners.
          </p>
          <button
            onClick={() => window.location.hash = '#creator'}
            className="btn-primary btn-lg"
          >
            Create Your First Track
          </button>
        </div>
      </div>
    );
  }

  const metadata = oggpack.metadata || {};
  const audioUrl = `http://localhost:5001/${oggpack.file_path}`;
  const coverUrl = oggpack.cover_path ? `http://localhost:5001/${oggpack.cover_path}` : null;

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Player Preview</h2>
        <p className="text-xl text-gray-600">
          See how your track will appear to listeners
        </p>
      </div>
      
      <div className="card max-w-4xl mx-auto overflow-hidden">
        <div className="grid lg:grid-cols-5 gap-0">
          {/* Album Art */}
          <div className="lg:col-span-2 aspect-square relative overflow-hidden bg-gradient-to-br from-primary-400 to-primary-600">
            {coverUrl ? (
              <img 
                src={coverUrl} 
                alt={oggpack.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">🎵</div>
                  <p className="font-medium opacity-90">No Cover Art</p>
                </div>
              </div>
            )}
            
            {/* Play Button Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all flex items-center justify-center">
              <button 
                className={`w-16 h-16 rounded-full bg-white bg-opacity-90 hover:bg-opacity-100 flex items-center justify-center transition-all transform hover:scale-110 ${isPlaying ? 'animate-pulse' : ''}`}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                <span className="text-2xl text-gray-800 ml-1">
                  {isPlaying ? '⏸️' : '▶️'}
                </span>
              </button>
            </div>
          </div>

          {/* Track Info & Controls */}
          <div className="lg:col-span-3 p-8">
            <div className="h-full flex flex-col">
              {/* Track Details */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">
                  {oggpack.title}
                </h1>
                <p className="text-lg text-gray-600 leading-relaxed">
                  {oggpack.description || 'No description provided'}
                </p>
              </div>
              
              {/* Audio Player */}
              <div className="mb-6">
                <div className="bg-gray-50 rounded-xl p-4 border">
                  <audio 
                    controls 
                    className="w-full audio-player"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                  >
                    <source src={audioUrl} type="audio/ogg" />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>

              {/* Stats Preview */}
              <div className="flex items-center justify-between py-4 border-t border-b border-gray-200 mb-6">
                <div className="flex items-center space-x-6">
                  <button className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors group">
                    <span className="text-lg group-hover:scale-110 transition-transform">👍</span>
                    <span className="font-medium">42 upvotes</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors group">
                    <span className="text-lg group-hover:scale-110 transition-transform">💬</span>
                    <span className="font-medium">8 comments</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors group">
                    <span className="text-lg group-hover:scale-110 transition-transform">🔗</span>
                    <span className="font-medium">Share</span>
                  </button>
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>👁️</span>
                  <span>Preview Mode</span>
                </div>
              </div>

              {/* Metadata Toggle */}
              <div className="mt-auto">
                <button
                  onClick={() => setShowMetadata(!showMetadata)}
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <span>{showMetadata ? '🔼' : '🔽'}</span>
                  <span>{showMetadata ? 'Hide' : 'Show'} Metadata</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Metadata Panel */}
        {showMetadata && (
          <div className="border-t border-gray-200 bg-gray-50">
            <div className="p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Track Information</h3>
              
              {(metadata.lyrics || metadata.credits) ? (
                <div className="grid md:grid-cols-2 gap-8">
                  {metadata.lyrics && (
                    <div>
                      <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                        <span className="mr-2">🎤</span>
                        Lyrics
                      </h4>
                      <div className="bg-white rounded-lg p-4 border">
                        <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono leading-relaxed">
                          {metadata.lyrics}
                        </pre>
                      </div>
                    </div>
                  )}
                  
                  {metadata.credits && (
                    <div>
                      <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                        <span className="mr-2">🏆</span>
                        Credits
                      </h4>
                      <div className="bg-white rounded-lg p-4 border">
                        <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                          {metadata.credits}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-4xl mb-4">📝</div>
                  <p className="text-gray-500">No additional metadata provided</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4 mt-8">
        <button
          onClick={() => window.location.hash = '#social'}
          className="btn-primary btn-lg"
        >
          <span className="mr-2">📢</span>
          Share to Feed
        </button>
        <button
          onClick={() => window.location.hash = '#creator'}
          className="btn-secondary btn-lg"
        >
          <span className="mr-2">🔄</span>
          Create Another
        </button>
      </div>
    </div>
  );
};

export default PlayerPreview;