import React, { useState } from 'react';
import { creator } from '../utils/api';

const CreatorMode = ({ user, onOggPackCreated, onShowLogin }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lyrics: '',
    credits: ''
  });
  const [file, setFile] = useState(null);
  const [cover, setCover] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">🎙️</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Share Your Music</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Join thousands of creators sharing their music with the world. Upload, convert, and distribute your tracks instantly.
          </p>
          <button
            onClick={onShowLogin}
            className="btn-primary btn-lg inline-flex items-center"
          >
            <span className="mr-2">🚀</span>
            Get Started
          </button>
        </div>
      </div>
    );
  }

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select an audio file');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formDataObj = new FormData();
      formDataObj.append('file', file);
      formDataObj.append('title', formData.title);
      formDataObj.append('description', formData.description);
      
      const metadata = {
        lyrics: formData.lyrics,
        credits: formData.credits
      };
      formDataObj.append('metadata', JSON.stringify(metadata));

      if (cover) {
        formDataObj.append('cover', cover);
      }

      const response = await creator.upload(formDataObj);
      const oggpack = response.data.oggpack;
      
      setSuccess('OggPack created successfully! Processing complete.');
      onOggPackCreated(oggpack);
      
      // Reset form
      setFormData({ title: '', description: '', lyrics: '', credits: '' });
      setFile(null);
      setCover(null);
      
    } catch (error) {
      setError(error.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Create Your OggPack</h2>
        <p className="text-xl text-gray-600 leading-relaxed">
          Upload your music and share it with the world
        </p>
      </div>
      
      {error && (
        <div className="alert alert-error mb-6">
          <div className="flex items-center">
            <span className="text-lg mr-2">⚠️</span>
            {error}
          </div>
        </div>
      )}
      
      {success && (
        <div className="alert alert-success mb-6">
          <div className="flex items-center">
            <span className="text-lg mr-2">✅</span>
            {success}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* File Upload Section */}
        <div className="card">
          <div className="card-body">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Audio</h3>
            
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                dragActive 
                  ? 'border-primary-500 bg-primary-50' 
                  : file 
                    ? 'border-green-400 bg-green-50' 
                    : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".mp3,.ogg,.wav,.m4a"
                onChange={(e) => setFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              {file ? (
                <div className="space-y-2">
                  <div className="text-3xl">🎵</div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-4xl text-gray-400">📁</div>
                  <div>
                    <p className="text-lg font-medium text-gray-900 mb-1">
                      Drop your audio file here
                    </p>
                    <p className="text-gray-500">or click to browse</p>
                  </div>
                  <p className="text-xs text-gray-400">
                    MP3, OGG, WAV, M4A up to 50MB
                  </p>
                </div>
              )}
            </div>

            {/* Cover Image Upload */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cover Image (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCover(e.target.files[0])}
                className="w-full text-sm"
              />
              {cover && (
                <p className="text-sm text-gray-500 mt-1">
                  Selected: {cover.name}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Track Information */}
        <div className="card">
          <form onSubmit={handleSubmit} className="card-body space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Track Details</h3>
            
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Track Title *
              </label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Enter your track title..."
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Tell us about your track..."
                className="h-24 resize-none"
              />
            </div>

            <div>
              <label htmlFor="lyrics" className="block text-sm font-medium text-gray-700 mb-2">
                Lyrics
              </label>
              <textarea
                id="lyrics"
                value={formData.lyrics}
                onChange={(e) => setFormData({...formData, lyrics: e.target.value})}
                placeholder="Song lyrics..."
                className="h-32 resize-none font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="credits" className="block text-sm font-medium text-gray-700 mb-2">
                Credits
              </label>
              <textarea
                id="credits"
                value={formData.credits}
                onChange={(e) => setFormData({...formData, credits: e.target.value})}
                placeholder="Producer: ...&#10;Mixed by: ...&#10;Mastered by: ..."
                className="h-24 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !file || !formData.title}
              className="w-full btn-primary btn-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="loading-spinner mr-3"></div>
                  Processing... This may take a moment
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span className="mr-2">🚀</span>
                  Create OggPack
                </div>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatorMode;