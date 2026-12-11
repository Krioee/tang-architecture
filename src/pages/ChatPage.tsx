import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import { useAIChat } from "@/hooks/useAIChat";
import { presetQuestions } from "@/data/buildings";

const allPresets = [
  ...presetQuestions.minju,
  ...presetQuestions.guanshi.slice(0, 2),
  ...presetQuestions.yuanlin.slice(0, 1),
];

export default function ChatPage() {
  const [input, setInput] = useState("");
  const { messages, isLoading, sendMessage } = useAIChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim());
    setInput("");
  };

  return (
    <div className="min-h-screen bg-tang-white flex flex-col">
      <PixelDirectoryStrip />
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6" style={{ minHeight: "calc(100vh - 64px)" }}>
        {/* Left - History / Presets */}
        <div className="lg:w-1/3 border-2 border-tang-ochre/30 rounded-lg p-5">
          <h2 className="text-xl font-serif text-tang-red mb-4">唐代建筑问答</h2>
          <p className="text-sm font-sans text-tang-black/60 mb-6">
            我是「乐天」,唐代建筑讲解员。您可以问我任何关于唐代建筑或白居易的问题。
          </p>
          <h3 className="text-sm font-serif text-tang-ochre mb-3">推荐问题</h3>
          <div className="space-y-2">
            {allPresets.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                disabled={isLoading}
                className="block w-full text-left text-sm font-sans px-3 py-2 border border-tang-ochre/20 rounded hover:bg-tang-ochre/10 transition-colors text-tang-black/70 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Right - Chat */}
        <div className="lg:w-2/3 border-2 border-tang-ochre/30 rounded-lg flex flex-col">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full text-tang-black/30 font-sans text-sm">
                开始对话,探索唐代建筑的奥秘...
              </div>
            )}
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[80%] rounded-lg px-4 py-3 text-sm font-sans ${msg.role === "user"
                    ? "bg-tang-red text-tang-white"
                    : "bg-tang-ochre/10 text-tang-black/80 border border-tang-ochre/20"
                  }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-tang-ochre/10 rounded-lg px-4 py-3 text-sm text-tang-black/50 border border-tang-ochre/20">
                  思考中...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-tang-ochre/20">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="请输入你的问题..."
                className="flex-1 bg-tang-white border border-tang-ochre/30 rounded-lg px-4 py-2 text-sm font-sans focus:outline-none focus:border-tang-red transition-colors"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="px-4 py-2 bg-tang-red text-tang-white rounded-lg hover:bg-tang-red/90 disabled:opacity-50 transition-all"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
