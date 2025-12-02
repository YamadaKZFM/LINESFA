import React, { useState, useEffect, useRef } from 'react';
import { Send, Menu, ArrowLeft, MoreHorizontal, User } from 'lucide-react';
import { sendMessageToGemini } from './services/geminiService';
import { CrmCards } from './components/CrmCards';
import { RichMenu } from './components/RichMenu';
import { Message, Sender, MessageType, CrmData } from './types';
import { MOCK_CRM_DATA, LINE_BG, LINE_GREEN } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'こんにちは！SalesCRM Botです。今日の営業活動をサポートします。',
      sender: Sender.BOT,
      timestamp: new Date(),
      type: MessageType.TEXT
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: Sender.USER,
      timestamp: new Date(),
      type: MessageType.TEXT
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate Network/Processing Delay
    // Also check for "keywords" that trigger the CRM Card demo
    const lowerInput = inputText.toLowerCase();
    const isRequestingData = lowerInput.includes('顧客') || lowerInput.includes('商談') || lowerInput.includes('status') || lowerInput.includes('customer');

    if (isRequestingData) {
        // Wait a bit, then show "Retrieving..." then show card
        setTimeout(() => {
             const loadingMsg: Message = {
                id: Date.now().toString() + '-load',
                text: '顧客情報を検索しています...',
                sender: Sender.BOT,
                timestamp: new Date(),
                type: MessageType.TEXT
            };
            setMessages(prev => [...prev, loadingMsg]);

            setTimeout(() => {
                 const cardMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    text: '検索結果が見つかりました:',
                    sender: Sender.BOT,
                    timestamp: new Date(),
                    type: MessageType.CRM_CARD,
                    crmData: MOCK_CRM_DATA
                };
                setMessages(prev => [...prev, cardMsg]);
                setIsTyping(false);
            }, 1000);
        }, 600);
        return;
    }

    // Default Gemini Chat
    try {
      const responseText = await sendMessageToGemini(inputText);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: Sender.BOT,
        timestamp: new Date(),
        type: MessageType.TEXT
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleRichMenuAction = (action: string) => {
    // Simulate user tapping a button by sending a hidden message or just triggering the bot
    let promptText = "";
    switch(action) {
        case 'customer_list': promptText = "顧客リストを見せて"; break;
        case 'opportunity': promptText = "商談の進捗はどうですか？"; break;
        case 'activity': promptText = "最近の活動記録"; break;
        case 'report': promptText = "今月のレポート"; break;
        case 'settings': promptText = "設定"; break;
    }
    
    if (promptText) {
        // Add user message visually to make it look like they tapped sending text
        const userMsg: Message = {
            id: Date.now().toString(),
            text: promptText,
            sender: Sender.USER,
            timestamp: new Date(),
            type: MessageType.TEXT
        };
        setMessages(prev => [...prev, userMsg]);
        setIsTyping(true);

        // Mock response for demo immediately for specific actions
        if (action === 'customer_list' || action === 'opportunity') {
             setTimeout(() => {
                const cardMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    text: 'こちらが最新の状況です。',
                    sender: Sender.BOT,
                    timestamp: new Date(),
                    type: MessageType.CRM_CARD,
                    crmData: MOCK_CRM_DATA
                };
                setMessages(prev => [...prev, cardMsg]);
                setIsTyping(false);
            }, 1000);
        } else {
            // Let Gemini handle generic ones
             sendMessageToGemini(promptText).then(res => {
                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    text: res,
                    sender: Sender.BOT,
                    timestamp: new Date(),
                    type: MessageType.TEXT
                }]);
                setIsTyping(false);
             });
        }
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#333]">
      {/* Mobile Device Container */}
      <div className="w-full max-w-[400px] h-[90vh] md:h-[800px] bg-white flex flex-col relative overflow-hidden shadow-2xl md:rounded-[40px]">
        
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-md z-10 p-4 pt-8 md:pt-6 border-b border-gray-100 flex items-center justify-between sticky top-0">
            <button className="p-2 text-gray-800"><ArrowLeft size={24} /></button>
            <div className="flex items-center space-x-2">
                 {/* Bot Status Icon */}
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <h1 className="font-bold text-gray-800 text-lg">SalesCRM Bot</h1>
            </div>
            <div className="flex space-x-4 text-gray-800">
                <button><Menu size={24} /></button>
            </div>
        </header>

        {/* Chat Area */}
        <main 
            className="flex-1 overflow-y-auto p-4 space-y-4"
            style={{ backgroundColor: LINE_BG }}
        >
          {/* Date Separator */}
          <div className="flex justify-center my-4">
            <span className="bg-black/20 text-white text-[10px] px-3 py-1 rounded-full">今日</span>
          </div>

          {messages.map((msg, index) => {
             const isBot = msg.sender === Sender.BOT;
             const showAvatar = isBot && (index === 0 || messages[index - 1].sender === Sender.USER);

             return (
                 <div key={msg.id} className={`flex w-full mb-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
                    {/* Avatar for Bot */}
                    {isBot && (
                        <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center mr-2 border border-gray-200 overflow-hidden flex-shrink-0 ${!showAvatar ? 'opacity-0' : ''}`}>
                             <div className="bg-green-100 w-full h-full flex items-center justify-center">
                                 <div className="text-green-600 font-bold text-xs">CRM</div>
                             </div>
                        </div>
                    )}

                    <div className={`flex flex-col max-w-[85%] ${isBot ? 'items-start' : 'items-end'}`}>
                         
                         {/* Name for Bot */}
                         {isBot && showAvatar && <span className="text-xs text-gray-600 mb-1 ml-1">SalesCRM Bot</span>}

                         <div className="flex items-end group">
                            {/* Timestamp Left for User */}
                            {!isBot && <span className="text-[10px] text-gray-200 mr-2 mb-1">{formatTime(msg.timestamp)}</span>}

                            {msg.type === MessageType.CRM_CARD && msg.crmData ? (
                                <CrmCards data={msg.crmData} />
                            ) : (
                                <div 
                                    className={`relative px-3 py-2 text-sm rounded-2xl shadow-sm leading-relaxed whitespace-pre-wrap ${
                                        isBot 
                                        ? 'bg-white text-gray-800 rounded-tl-none' 
                                        : 'bg-[#06C755] text-white rounded-tr-none'
                                    }`}
                                >
                                    {msg.text}
                                </div>
                            )}

                            {/* Timestamp Right for Bot */}
                            {isBot && <span className="text-[10px] text-gray-600 ml-2 mb-1">{formatTime(msg.timestamp)}</span>}
                         </div>
                    </div>
                 </div>
             );
          })}
          
          {isTyping && (
             <div className="flex w-full justify-start mb-2">
                 <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mr-2 border border-gray-200 flex-shrink-0">
                     <div className="bg-green-100 w-full h-full flex items-center justify-center text-[10px] font-bold text-green-600">CRM</div>
                 </div>
                 <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center space-x-1">
                     <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></div>
                     <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></div>
                     <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></div>
                 </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        {/* Bottom Section */}
        <div className="bg-white z-20">
            {/* Input Bar (Only visible if menu allows or is collapsed, but in LINE rich menu usually persists below input. Let's stack them.) */}
            <div className="flex items-center p-2 bg-gray-100 border-t border-gray-200">
                <button className="p-2 text-gray-500 hover:text-gray-700">
                    <MoreHorizontal size={24} />
                </button>
                <div className="flex-1 mx-2">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="メッセージを入力"
                        className="w-full py-2 px-4 rounded-full border border-gray-300 focus:outline-none focus:border-green-500 text-sm"
                    />
                </div>
                <button 
                    onClick={handleSend}
                    disabled={!inputText.trim() || isTyping}
                    className={`p-2 rounded-full transition-colors ${inputText.trim() ? 'text-[#06C755]' : 'text-gray-400'}`}
                >
                    <Send size={24} />
                </button>
            </div>

            {/* Rich Menu */}
            <RichMenu 
                onAction={handleRichMenuAction} 
                isOpen={isMenuOpen} 
                onToggle={() => setIsMenuOpen(!isMenuOpen)} 
            />
        </div>
        
        {/* iOS Home Indicator Mock */}
        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1/3 h-1 bg-gray-300 rounded-full opacity-50 pointer-events-none"></div>

      </div>
    </div>
  );
};

export default App;
