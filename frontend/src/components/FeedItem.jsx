import React, { useState } from 'react';
import { social } from '../utils/api';

const FeedItem = ({ post, user, onVote, onJoinConcert, onShowLogin }) => {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  const audioUrl = `http://localhost:5000/${post.file_path}`;
  const coverUrl = post.cover_path ? `http://localhost:5000/${post.cover_path}` : null;

  const loadComments = async () => {
    if (comments.length > 0) return; // Already loaded
    
    setLoadingComments(true);
    try {
      const response = await social.getComments(post.id);
      setComments(response.data.comments);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleShowComments = () => {
    if (!showComments) {
      loadComments();
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    if (!user) {
      onShowLogin();
      return;
    }

    try {
      const response = await social.createComment(post.id, newComment);
      setComments(response.data.comments);
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const metadata = post.metadata_json ? JSON.parse(post.metadata_json) : {};

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center mb-4">
        <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
          {post.display_name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 className="font-semibold">{post.display_name}</h3>
          <p className="text-sm text-gray-500">
            {new Date(post.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Caption */}
      {post.caption && (
        <p className="text-gray-800 mb-4">{post.caption}</p>
      )}

      {/* Track Info */}
      <div className="flex items-start space-x-4 mb-4">
        {/* Cover Art */}
        <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
          {coverUrl ? (
            <img 
              src={coverUrl} 
              alt={post.oggpack_title}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            '🎵'
          )}
        </div>

        {/* Track Details */}
        <div className="flex-1">
          <h4 className="font-semibold text-lg">{post.oggpack_title}</h4>
          <div className="mt-2">
            <audio 
              controls 
              className="w-full audio-player"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            >
              <source src={audioUrl} type="audio/ogg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t pt-4">
        <div className="flex items-center space-x-6">
          <button
            onClick={() => onVote(post.id)}
            className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors"
          >
            <span>👍</span>
            <span>{post.vote_count} upvotes</span>
          </button>

          <button
            onClick={handleShowComments}
            className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors"
          >
            <span>💬</span>
            <span>{post.comment_count} comments</span>
          </button>

          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors"
          >
            <span>📝</span>
            <span>Metadata</span>
          </button>
        </div>

        {/* Concert Button (if this is a concert post) */}
        {post.is_concert && (
          <button
            onClick={() => user ? onJoinConcert(post.concert) : onShowLogin()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2"
          >
            <span>🎤</span>
            <span>Join Concert</span>
          </button>
        )}
      </div>

      {/* Metadata Panel */}
      {showMetadata && (
        <div className="mt-4 border-t pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metadata.lyrics && (
              <div>
                <h5 className="font-semibold mb-2 text-gray-800">Lyrics</h5>
                <div className="bg-gray-50 rounded p-3 text-sm">
                  <pre className="whitespace-pre-wrap font-mono text-gray-700">
                    {metadata.lyrics}
                  </pre>
                </div>
              </div>
            )}
            
            {metadata.credits && (
              <div>
                <h5 className="font-semibold mb-2 text-gray-800">Credits</h5>
                <div className="bg-gray-50 rounded p-3 text-sm">
                  <pre className="whitespace-pre-wrap text-gray-700">
                    {metadata.credits}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 border-t pt-4">
          <h5 className="font-semibold mb-3">Comments</h5>
          
          {/* Add Comment Form */}
          {user ? (
            <form onSubmit={handleAddComment} className="mb-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:border-primary-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Post
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-4 text-center">
              <button
                onClick={onShowLogin}
                className="text-primary-600 hover:text-primary-700"
              >
                Login to comment
              </button>
            </div>
          )}

          {/* Comments List */}
          {loadingComments ? (
            <div className="text-center py-4">
              <div className="loading-spinner mx-auto"></div>
            </div>
          ) : comments.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No comments yet</p>
          ) : (
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm font-semibold">
                    {comment.display_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-semibold text-sm">{comment.display_name}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-800">{comment.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeedItem;