import React, { useState, useEffect } from 'react';
import FeedItem from './FeedItem';
import { social, concerts } from '../utils/api';

const SocialMode = ({ user, onJoinConcert, onShowLogin }) => {
  const [posts, setPosts] = useState([]);
  const [concertsList, setConcertsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateConcert, setShowCreateConcert] = useState(false);

  useEffect(() => {
    loadFeed();
    loadConcerts();
  }, []);

  const loadFeed = async () => {
    try {
      const response = await social.getPosts();
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadConcerts = async () => {
    try {
      const response = await concerts.getAll();
      setConcertsList(response.data.concerts);
    } catch (error) {
      console.error('Failed to load concerts:', error);
    }
  };

  const handleVote = async (postId) => {
    if (!user) {
      onShowLogin();
      return;
    }

    try {
      const response = await social.voteOnPost(postId);
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, vote_count: response.data.vote_count }
          : post
      ));
    } catch (error) {
      console.error('Vote failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="loading-spinner mx-auto mb-4"></div>
        <p>Loading feed...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Social Feed</h2>
        
        {user && (
          <div className="flex space-x-3">
            <button
              onClick={() => setShowCreatePost(true)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              📝 New Post
            </button>
            <button
              onClick={() => setShowCreateConcert(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              🎤 Host Concert
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6">
        <button
          onClick={() => setActiveTab('feed')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'feed'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          🌐 Feed
        </button>
        <button
          onClick={() => setActiveTab('concerts')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'concerts'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          🎤 Concerts
        </button>
      </div>

      {/* Feed Tab */}
      {activeTab === 'feed' && (
        <div className="space-y-6">
          {posts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg">
              <p className="text-gray-600 mb-4">No posts yet. Be the first to share!</p>
              {user && (
                <button
                  onClick={() => setShowCreatePost(true)}
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Create First Post
                </button>
              )}
            </div>
          ) : (
            posts.map((post) => (
              <FeedItem
                key={post.id}
                post={post}
                user={user}
                onVote={handleVote}
                onJoinConcert={onJoinConcert}
                onShowLogin={onShowLogin}
              />
            ))
          )}
        </div>
      )}

      {/* Concerts Tab */}
      {activeTab === 'concerts' && (
        <div className="space-y-6">
          {concertsList.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg">
              <p className="text-gray-600 mb-4">No concerts scheduled yet.</p>
              {user && (
                <button
                  onClick={() => setShowCreateConcert(true)}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Host First Concert
                </button>
              )}
            </div>
          ) : (
            concertsList.map((concert) => (
              <ConcertCard
                key={concert.id}
                concert={concert}
                onJoin={onJoinConcert}
                user={user}
                onShowLogin={onShowLogin}
              />
            ))
          )}
        </div>
      )}

      {/* Modals */}
      {showCreatePost && (
        <CreatePostModal
          user={user}
          onClose={() => setShowCreatePost(false)}
          onPostCreated={loadFeed}
        />
      )}

      {showCreateConcert && (
        <CreateConcertModal
          user={user}
          onClose={() => setShowCreateConcert(false)}
          onConcertCreated={loadConcerts}
        />
      )}
    </div>
  );
};

// Concert Card Component
function ConcertCard({ concert, onJoin, user, onShowLogin }) {
  const startTime = new Date(concert.start_time);
  const isLive = startTime <= new Date();

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold">{concert.title}</h3>
          <p className="text-gray-600">Hosted by {concert.host_display_name}</p>
          <p className="text-sm text-gray-500">
            {startTime.toLocaleDateString()} at {startTime.toLocaleTimeString()}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {isLive && (
            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full animate-pulse">
              🔴 LIVE
            </span>
          )}
          <button
            onClick={() => user ? onJoin(concert) : onShowLogin()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            {isLive ? 'Join Live' : 'Join Concert'}
          </button>
        </div>
      </div>
      
      {concert.description && (
        <p className="text-gray-700 mb-4">{concert.description}</p>
      )}
    </div>
  );
}

// Create Post Modal
function CreatePostModal({ user, onClose, onPostCreated }) {
  const [oggpacks, setOggpacks] = useState([]);
  const [selectedOggpack, setSelectedOggpack] = useState('');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // In a real app, you'd have an endpoint to get user's oggpacks
    // For now, we'll simulate it
    setOggpacks([]);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOggpack) return;

    setLoading(true);
    try {
      await social.createPost({ oggpack_id: selectedOggpack, caption });
      onPostCreated();
      onClose();
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4">Create New Post</h3>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Select OggPack
            </label>
            <select
              value={selectedOggpack}
              onChange={(e) => setSelectedOggpack(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
              required
            >
              <option value="">Choose an OggPack...</option>
              {oggpacks.map((pack) => (
                <option key={pack.id} value={pack.id}>
                  {pack.title}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Caption
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500 h-24"
              placeholder="Share your thoughts..."
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !selectedOggpack}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Create Concert Modal
function CreateConcertModal({ user, onClose, onConcertCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_time: new Date().toISOString().slice(0, 16)
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await concerts.create(formData);
      onConcertCreated();
      onClose();
    } catch (error) {
      console.error('Failed to create concert:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4">Host a Concert</h3>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Concert Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500 h-24"
              placeholder="Tell people about your concert..."
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Start Time
            </label>
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({...formData, start_time: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
              required
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Host Concert'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SocialMode;