import React, { useState, useRef, useEffect } from 'react';
import api from '../../utils/api';
import { Send, Bot, User, Phone, CheckCheck } from 'lucide-react';

const Chatbot = () => {
  const [contacts, setContacts] = useState([
    { id: '1', name: 'Alice Johnson', phone: '+15551112222', unread: false },
    { id: '2', name: 'Bob Smith', phone: '+15553334444', unread: false },
    { id: '3', name: 'Simulated Sandbox User', phone: '+15550009999', unread: false },
  ]);

  const [activeContactId, setActiveContactId] = useState('3');
  const [chatHistories, setChatHistories] = useState({
    '1': [
      { id: 'm1', text: 'Hi! What time are you open tomorrow?', sender: 'customer', time: '10:05 AM' },
      { id: 'm2', text: '📅 We are open from 9:00 AM to 5:00 PM tomorrow. Would you like to schedule an appointment?', sender: 'bot', time: '10:05 AM' },
    ],
    '2': [
      { id: 'm3', text: 'Do you offer teeth whitening?', sender: 'customer', time: 'Yesterday' },
      { id: 'm4', text: '🦷 Yes, we offer professional in-office whitening treatments (Zoom whitening) and customized take-home whitening kits.', sender: 'bot', time: 'Yesterday' },
    ],
    '3': [
      { id: 'm5', text: 'Hello! I am testing the BizBot simulator sandbox.', sender: 'customer', time: 'Just now' },
      { id: 'm6', text: '🤖 Welcome to the sandbox! Send me any question, or reply with "book" or "status 65c1a..." to test custom automation hooks.', sender: 'bot', time: 'Just now' },
    ],
  });

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const activeContact = contacts.find(c => c.id === activeContactId);
  const activeMessages = chatHistories[activeContactId] || [];

  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsgText = inputText;
    setInputText('');

    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage = {
      id: Math.random().toString(),
      text: userMsgText,
      sender: 'customer',
      time: timeString
    };

    // Add user message immediately to the active chat history
    setChatHistories(prev => ({
      ...prev,
      [activeContactId]: [...(prev[activeContactId] || []), userMessage]
    }));

    // Trigger bot typing indicator
    setIsTyping(true);

    try {
      const response = await api.post('/whatsapp/simulate', {
        messageText: userMsgText,
        customerPhone: activeContact.phone
      });

      const botReply = response.data.reply;
      const botMessage = {
        id: Math.random().toString(),
        text: botReply,
        sender: 'bot',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      // Append bot response
      setChatHistories(prev => ({
        ...prev,
        [activeContactId]: [...(prev[activeContactId] || []), botMessage]
      }));

    } catch (err) {
      console.error('Simulation response failed:', err);
      const errorMessage = {
        id: Math.random().toString(),
        text: '❌ Simulation gateway failed. Please verify the backend service is running.',
        sender: 'bot',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistories(prev => ({
        ...prev,
        [activeContactId]: [...(prev[activeContactId] || []), errorMessage]
      }));
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col animate-in fade-in duration-200">
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">WhatsApp Sandbox Simulator</h2>
        <p className="text-gray-400 text-sm mt-1">Test your AI assistant webhook rules and custom FAQs in a private, live-chat simulator.</p>
      </div>

      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden flex shadow-2xl">
        {/* Left Pane: Contacts List */}
        <div className="w-80 border-r border-gray-800 flex flex-col bg-gray-900/60 shrink-0">
          <div className="p-4 border-b border-gray-800 bg-gray-950/40">
            <span className="text-[10px] text-whatsapp uppercase tracking-wider font-extrabold">Active Simulator Clients</span>
            <p className="text-xs text-gray-500 mt-0.5">Click to switch client profiles</p>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-gray-805">
            {contacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => setActiveContactId(contact.id)}
                className={`w-full p-4 text-left flex items-center space-x-3 transition outline-none ${
                  contact.id === activeContactId 
                    ? 'bg-gray-800/80 border-l-4 border-whatsapp pl-3' 
                    : 'hover:bg-gray-800/40 border-l-4 border-transparent'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 shrink-0 border border-gray-700">
                  <User className="w-5 h-5" />
                </div>
                <div className="truncate flex-1">
                  <h4 className="text-sm font-bold text-gray-200 truncate">{contact.name}</h4>
                  <p className="text-xs text-gray-500 font-semibold tracking-tighter">{contact.phone}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Pane: WhatsApp Chat Area */}
        <div className="flex-1 flex flex-col bg-[#0b141a]">
          {/* Chat canvas header */}
          <div className="bg-[#1f2c34] px-6 py-3 flex items-center justify-between border-b border-gray-800">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#111b21] flex items-center justify-center text-whatsapp border border-gray-850">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-100">{activeContact?.name}</h3>
                <span className="text-[10px] text-whatsapp font-bold uppercase tracking-wider flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-whatsapp animate-pulse mr-1"></span>
                  <span>simulated customer</span>
                </span>
              </div>
            </div>
            <div className="text-xs text-gray-400 flex items-center space-x-1.5 bg-gray-950/40 border border-gray-800 px-3 py-1 rounded-lg">
              <Bot className="w-4 h-4 text-whatsapp" />
              <span>BizBot Listening</span>
            </div>
          </div>

          {/* Messages body */}
          <div className="flex-1 whatsapp-chat-bg p-6 overflow-y-auto space-y-4">
            {activeMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] px-4 py-3 rounded-2xl shadow relative group text-sm leading-relaxed ${
                    msg.sender === 'customer'
                      ? 'bg-whatsapp-bubbleSelf text-white rounded-tr-none'
                      : 'bg-whatsapp-bubbleOther text-gray-200 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <div className="flex items-center justify-end space-x-1 mt-1 text-[10px] text-gray-400 font-semibold select-none">
                    <span>{msg.time}</span>
                    {msg.sender === 'customer' && <CheckCheck className="w-3.5 h-3.5 text-sky-400" />}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-whatsapp-bubbleOther text-gray-200 px-4 py-3.5 rounded-2xl rounded-tl-none shadow flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 bg-whatsapp rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-whatsapp rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-whatsapp rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Form input footer */}
          <form onSubmit={handleSend} className="bg-[#1f2c34] p-4 flex items-center space-x-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type simulated WhatsApp message..."
              disabled={isTyping}
              className="bg-[#2a3942] border-none text-sm text-gray-200 placeholder-gray-500 rounded-xl px-4 py-3 flex-1 outline-none focus:ring-1 focus:ring-whatsapp disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 p-3 rounded-xl transition flex items-center justify-center shrink-0 disabled:opacity-50"
              aria-label="Send Message"
            >
              <Send className="w-5 h-5 stroke-[2.5]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
