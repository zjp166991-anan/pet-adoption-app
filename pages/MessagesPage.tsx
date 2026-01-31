import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services';
import { Message } from '../types';

export const MessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const data = await api.getMessages();
      // Sort by date ascending for chat view
      const sorted = data.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      setMessages(sorted);
      
      // Mark unread as read (filter messages sent by others that are unread)
      data.filter(m => !m.read && m.sender_id !== 'user').forEach(m => api.markMessageRead(m.id));
    } catch (err) {
      setError('无法加载消息');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      await api.sendMessage(newMessage);
      setNewMessage('');
      await fetchMessages();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  if (loading && messages.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#fff9f4] dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff812d]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff9f4] dark:bg-slate-900 flex flex-col">
      <div className="bg-white dark:bg-slate-800 shadow-sm p-4 sticky top-0 z-10 flex items-center gap-4">
        <button onClick={() => window.history.back()} className="text-gray-500 hover:text-[#ff812d]">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold text-[#8b4513] dark:text-orange-100">消息中心</h1>
      </div>

      <div className="flex-1 p-4 overflow-y-auto max-w-3xl mx-auto w-full pb-24">
        <div className="space-y-6">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 mt-20">
              <span className="material-symbols-outlined text-6xl mb-4 text-gray-300">chat_bubble_outline</span>
              <p>暂无消息</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_id === 'user';
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                    isMe 
                      ? 'bg-[#ff812d] text-white rounded-tr-none' 
                      : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-700'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className={`text-xs mt-2 ${isMe ? 'text-orange-100' : 'text-gray-400'}`}>
                      {new Date(msg.created_at).toLocaleString('zh-CN', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-4 border-t border-gray-100 dark:border-gray-700 sticky bottom-0 w-full">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-4">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="输入消息..."
            className="flex-1 px-6 py-3 bg-gray-50 dark:bg-slate-700 border-none rounded-full focus:ring-2 focus:ring-[#ff812d] outline-none transition-all dark:text-white"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="bg-[#ff812d] text-white p-3 rounded-full hover:bg-[#e66a1b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-orange-500/20"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
