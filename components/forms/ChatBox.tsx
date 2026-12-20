'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function ChatBox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage.content }),
    });

    if (!res.ok) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'No se pudo obtener respuesta.' },
      ]);
      setLoading(false);
      return;
    }

    const data = await res.json();
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: data.reply },
    ]);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col h-[600px]">
      <div className="flex-1 overflow-y-auto flex flex-col gap-4 mb-4">
        {messages.length === 0 && (
          <p className="text-gray-400 text-sm">
            Pregúntame sobre tus gastos, suscripciones u objetivos de ahorro 💬
          </p>
        )}

        {messages.map((msg, i) => (
                    <div
            key={i}
            className={`max-w-[80%] px-4 py-2 rounded-xl text-sm ${
              msg.role === 'user'
                ? 'bg-[#0F3D2E] text-white self-end'
                : 'bg-gray-100 text-gray-800 self-start prose prose-sm'
            }`}
          >
            {msg.role === 'assistant' ? (
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            ) : (
              msg.content
            )}
          </div>
        ))}

        {loading && (
          <div className="bg-gray-100 text-gray-500 text-sm px-4 py-2 rounded-xl self-start">
            Escribiendo...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu pregunta..."
          className="flex-1 border rounded-lg px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#0F3D2E] text-white rounded-lg px-4 py-2"
        >
          Enviar
        </button>
      </form>
    </div>
  );
}