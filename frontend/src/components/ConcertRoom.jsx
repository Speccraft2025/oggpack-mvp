import React, { useState, useEffect, useRef } from 'react';
import { concerts } from '../utils/api';

const ConcertRoom = ({ concert, user, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [reactions, setReactions] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    connectWebSocket();
    loadExistingChats();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connectWebSocket = () => {
    const token = localStorage.getItem('token');
    const wsUrl = `ws://localhost:5000/api/concerts/${concert.id}/ws?token=${token}`;
    
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      setIsConnected(true);
      console.log('Connected to concert room');
    };

    wsRef.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      handleWebSocketMessage(message);
    };

    wsRef.current.onclose = () => {
      setIsConnected(false);
      console.log('Disconnected from concert room');
    };

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  };

  const handleWebSocketMessage = (message) => {
    const { type, payload } = message;

    switch (type) {
      case 'user_joined':
        setParticipants(prev => {
          const existing = prev.find(p => p.userId === payload.userId);
          if (existing) return prev;
          return [...prev, payload];
        });
        setMessages(prev => [...prev, {
          type: 'system',
          content: `${payload.displayName} joined the concert`,
          timestamp: payload.timestamp
        }]);
        break;

      case 'chat':
        setMessages(prev => [...prev, {
          type: 'chat',
          id: payload.id,
          userId: payload.userId,
          displayName: payload.displayName,
          content: payload.message,
          timestamp: payload.timestamp
        }]);
        break;

      case 'reaction':
        setReactions(prev => ({
          ...prev,
          [payload.reaction_type]: (prev[payload.reaction_type] || 0) + 1
        }));
        setMessages(prev => [...prev, {
          type: 'reaction',
          content: `${payload.displayName} reacted with ${payload.reaction_type}`,
          timestamp: payload.timestamp
        }]);
        break;
    }
  };

  const loadExistingChats = async () => {
    try {
      const response = await concerts.getChats(concert.id);
      const existingChats = response.data.chats.map(chat => ({
        type: 'chat',
        id: chat.id,
        userId: chat.user_id,
        displayName: chat.display_name,
        content: chat.message,
        timestamp: chat.created_at
      }));
      setMessages(existingChats);
    } catch (error) {
      console.error('Failed to load existing chats:', error);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !isConnected) return;

    const message = {
      type: 'chat',
      payload: {
        message: newMessage
      }
    };

    wsRef.current.send(JSON.stringify(message));
    setNewMessage('');
  };

  const sendReaction = (reactionType) => {
    if (!isConnected) return;

    const message = {
      type: 'reaction',
      payload: {
        reaction_type: reactionType
      }
    };

    wsRef.current.send(JSON.stringify(message));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const reactionButtons = [
    { emoji: '🔥', name: 'fire' },
    { emoji: '❤️', name: 'love' },
    { emoji: '👏', name: 'clap' },
    { emoji: '🎵', name: 'music' },
    { emoji: '🚀', name: 'rocket' },
    { emoji: '✨', name: 'sparkles' }
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-purple-800 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={onBack}
              className="text-white hover:text-purple-200"
            >
              ← Back
            </button>
            <div>
              <h1 className="text-2xl font-bold">{concert.title}</h1>
              <p className="text-purple-200">
                Hosted by {concert.host_display_name}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${isConnected ? 'text-green-300' : 'text-red-300'}`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
              <span className="text-sm">{isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
            <div className="text-sm">
              👥 {participants.length} participants
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-screen">
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Audio Player Area */}
          <div className="bg-gray-800 p-6">
            <div className="max-w-2xl mx-auto">
              <h3 className="text-lg font-semibold mb-4 text-center">Now Playing</h3>
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-purple-600 rounded-lg flex items-center justify-center text-2xl">
                    🎵
                  </div>
                  <div>
                    <h4 className="font-semibold">Concert Audio</h4>
                    <p className="text-gray-400 text-sm">Live Performance</p>
                  </div>
                </div>
                
                {/* Mock audio player */}
                <div className="w-full bg-gray-600 rounded-full h-2 mb-4">
                  <div className="bg-purple-500 h-2 rounded-full w-1/3"></div>
                </div>
                
                <div className="flex justify-center space-x-4">
                  <button className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center hover:bg-purple-700">
                    ⏮️
                  </button>
                  <button className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center hover:bg-purple-700">
                    ⏸️
                  </button>
                  <button className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center hover:bg-purple-700">
                    ⏭️
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Reactions Bar */}
          <div className="bg-gray-800 p-4 border-t border-gray-700">
            <div className="flex justify-center space-x-6">
              {reactionButtons.map((reaction) => (
                <button
                  key={reaction.name}
                  onClick={() => sendReaction(reaction.name)}
                  className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <span className="text-2xl">{reaction.emoji}</span>
                  <span className="text-xs text-gray-400">
                    {reactions[reaction.name] || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-700">
            <h3 className="font-semibold">Live Chat</h3>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message, index) => (
              <div key={message.id || index}>
                {message.type === 'system' ? (
                  <div className="text-center text-gray-500 text-sm italic">
                    {message.content}
                  </div>
                ) : message.type === 'reaction' ? (
                  <div className="text-center text-purple-300 text-sm">
                    {message.content}
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-xs">
                        {message.displayName?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-purple-300">
                        {message.displayName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="ml-8 text-sm text-gray-200">
                      {message.content}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-700">
            <form onSubmit={sendMessage} className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-purple-500"
                disabled={!isConnected}
              />
              <button
                type="submit"
                disabled={!isConnected || !newMessage.trim()}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConcertRoom;