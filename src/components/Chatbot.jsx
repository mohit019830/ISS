import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { DashboardContext } from '../context/DashboardContext';
import { MessageSquare, X, Send, Trash2, Bot, User } from 'lucide-react';
import toast from 'react-hot-toast';

const CHAT_STORAGE_KEY = 'chatHistory';

const Chatbot = () => {
  const { issData, newsData } = useContext(DashboardContext);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [{ role: 'assistant', content: 'Hello! I am your dashboard assistant. Ask me anything about the ISS or current news.' }];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const apiKey = import.meta.env.VITE_AI_TOKEN;
      if (!apiKey || apiKey === 'your_hugging_face_token_here') {
         throw new Error("Missing AI Token");
      }

      // Build context
      const context = `
        CURRENT DASHBOARD STATE:
        ISS Latitude: ${issData.currentPosition?.lat || 'Unknown'}
        ISS Longitude: ${issData.currentPosition?.lng || 'Unknown'}
        ISS Speed: ${Math.round(issData.speed) || 'Unknown'} km/h
        Astronauts onboard: ${issData.astrosCount} (${issData.astronauts.map(a => a.name).join(', ')})
        News Headlines: ${newsData.articles.slice(0, 5).map(a => a.title).join(' | ')}
      `;

      const systemPrompt = `[INST] You are a dashboard assistant. You can ONLY answer using the provided context data below. Do not use external knowledge. If the answer is not in the context, say you don't know.\n\nContext:\n${context}\n\nUser Question: ${userMsg} [/INST]`;

      const response = await axios.post(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
        { inputs: systemPrompt, parameters: { max_new_tokens: 150, temperature: 0.1 } },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      let botReply = response.data[0].generated_text;
      // Mistral-7B-Instruct returns the full prompt + output. We need to extract just the output.
      const splitTokens = botReply.split('[/INST]');
      if (splitTokens.length > 1) {
          botReply = splitTokens[1].trim();
      }

      setMessages(prev => [...prev, { role: 'assistant', content: botReply }]);

    } catch (error) {
      console.error('Chat error:', error);
      toast.error('AI Chat failed. Please check your Hugging Face Token.');
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I am currently unable to process requests.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: 'Hello! I am your dashboard assistant. Ask me anything about the ISS or current news.' }]);
    localStorage.removeItem(CHAT_STORAGE_KEY);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl transition-transform transform ${isOpen ? 'scale-0' : 'scale-100'} z-50`}
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[350px] sm:w-[400px] h-[500px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all">
          {/* Header */}
          <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5" />
              <h3 className="font-semibold">Dashboard AI</h3>
            </div>
            <div className="flex space-x-2">
              <button onClick={clearChat} className="p-1 hover:bg-blue-700 rounded transition-colors" title="Clear Chat">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-blue-700 rounded transition-colors" title="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[80%] space-x-2 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400' : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`p-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-sm' 
                      : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-tl-sm shadow-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-2xl rounded-tl-sm shadow-sm flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ISS or News..."
                className="flex-1 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white border-none rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
