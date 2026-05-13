import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { messagesAPI } from '../services/api';
import { Send, ArrowLeft, MessageCircle, User } from 'lucide-react';

export default function Messages() {
  const { requestId } = useParams();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!requestId) {
      messagesAPI.getConversations().then(r => setConversations(r.data)).catch(() => {}).finally(() => setLoading(false));
    }
  }, [requestId]);

  useEffect(() => {
    if (requestId) {
      setLoading(true);
      messagesAPI.getMessages(requestId).then(r => setMessages(r.data)).catch(() => {}).finally(() => setLoading(false));
      const interval = setInterval(() => {
        messagesAPI.getMessages(requestId).then(r => setMessages(r.data)).catch(() => {});
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [requestId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    try {
      await messagesAPI.send({ request_id: parseInt(requestId), content: newMsg });
      setNewMsg('');
      const r = await messagesAPI.getMessages(requestId);
      setMessages(r.data);
    } catch (err) { console.error(err); }
  };

  // Conversation list
  if (!requestId) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mensajes</h1>
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <MessageCircle size={40} className="mx-auto mb-3 opacity-40" />
            <p>No tienes conversaciones aún</p>
            <p className="text-sm mt-1">Las conversaciones se crean cuando aceptas o te aceptan una solicitud</p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conv) => (
              <Link key={conv.request_id} to={`/messages/${conv.request_id}`}
                className="card p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {conv.other_user.avatar_url ? (
                    <img src={conv.other_user.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User size={18} className="text-primary-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-gray-900 text-sm">{conv.other_user.full_name}</p>
                    {conv.unread_count > 0 && (
                      <span className="w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{conv.last_message || 'Sin mensajes aún'}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Chat view
  return (
    <div className="max-w-2xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 10rem)' }}>
      <div className="flex items-center gap-3 mb-4">
        <Link to="/messages" className="p-2 rounded-xl hover:bg-gray-100"><ArrowLeft size={18} /></Link>
        <h1 className="text-lg font-bold text-gray-900">Conversación</h1>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-4">
        {loading ? (
          <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">Envía el primer mensaje</div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === user.id;
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm
                  ${isMine ? 'bg-primary-600 text-white rounded-br-md' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md'}`}>
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMine ? 'text-primary-200' : 'text-gray-400'}`}>
                    {new Date(msg.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2 pt-3 border-t border-gray-100">
        <input type="text" className="input-field flex-1" placeholder="Escribe un mensaje..."
          value={newMsg} onChange={(e) => setNewMsg(e.target.value)} />
        <button type="submit" className="btn-primary px-4"><Send size={18} /></button>
      </form>
    </div>
  );
}
