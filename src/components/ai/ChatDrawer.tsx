import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertCircle, RefreshCw, Send, X } from "lucide-react";
import { useAIChat } from "@/hooks/useAIChat";
import { presetQuestions } from "@/data/buildings";
import { getCurrentTopicKey } from "@/lib/demoStorage";
import type { AIPersonaId } from "@/lib/aiClient";

interface ChatDrawerProps {
  onClose: () => void;
  buildingId?: string;
  /** 服务端人格 id（四阶段场景对应白居易不同年龄）。 */
  persona?: AIPersonaId;
}

export default function ChatDrawer({ onClose, buildingId, persona }: ChatDrawerProps) {
  const [input, setInput] = useState("");
  const { messages, isLoading, isSlow, agentTrace, error, sendMessage, retryLastMessage, cancelRequest } = useAIChat({ persona });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [currentTopic, setCurrentTopic] = useState<string | null>(() => {
    if (buildingId) {
      return sessionStorage.getItem(getCurrentTopicKey(buildingId));
    }
    return null;
  });

  useEffect(() => {
    const handleTopicChange = (event: CustomEvent) => {
      setCurrentTopic(event.detail.topic);
      if (buildingId) {
        sessionStorage.setItem(getCurrentTopicKey(buildingId), event.detail.topic);
      }
    };

    window.addEventListener('buildingTopicChange', handleTopicChange as EventListener);
    return () => {
      window.removeEventListener('buildingTopicChange', handleTopicChange as EventListener);
    };
  }, [buildingId]);


  const getPresets = () => {
    if (currentTopic && buildingId === 'minju') {
      const topicKey = `${buildingId}-${currentTopic}`;
      return presetQuestions[topicKey] || presetQuestions[buildingId] || [];
    }

    if (currentTopic && buildingId === 'zhaidi') {
      const topicKey = `${buildingId}-${currentTopic}`;
      return presetQuestions[topicKey] || presetQuestions[buildingId] || [];
    }
    return buildingId ? presetQuestions[buildingId] || [] : [
      "唐代建筑有什么特点?",
      "白居易住过哪些地方?",
      "什么是斗拱结构?",
    ];
  };

  const presets = getPresets();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim());
    setInput("");
  };

  const handleClose = () => {
    cancelRequest();
    onClose();
  };

  return (
    <>
      {/* 遮罩层 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[140] bg-tang-black/40"
        onClick={handleClose}
      />

      {/* 抽屉主体 */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed right-0 top-0 bottom-0 z-[150] w-full max-w-md bg-tang-white shadow-2xl flex flex-col"
      >
        {/* 顶部栏 */}
        <div className="p-4 border-b border-tang-ochre/30 flex items-center justify-between">
          <h3 className="font-serif text-tang-red text-lg">
            {buildingId === 'minju' && '与弱冠乐天对话'}
            {buildingId === 'guanshi' && '与不惑乐天对话'}
            {buildingId === 'zhaidi' && '与知命乐天对话'}
            {buildingId === 'yuanlin' && '与花甲乐天对话'}
            {!buildingId && '与「乐天」对话'}
          </h3>
          <button onClick={handleClose} className="p-1 text-tang-black/50 hover:text-tang-red transition-colors" aria-label="关闭 AI 问答">
            <X size={20} />
          </button>
        </div>

        {/* 聊天内容 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-tang-ochre font-serif mb-4">我是「乐天」,唐代建筑讲解员</p>
              <p className="text-sm text-tang-black/50 font-sans mb-6">请问有什么想了解的?</p>
              <div className="space-y-2">
                {presets.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    className="block w-full text-left text-sm font-sans px-4 py-2 border border-tang-ochre/30 rounded-lg hover:bg-tang-ochre/10 transition-colors text-tang-black/70"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((msg, i) => {
            const isStreamingTail = isLoading
              && msg.role === "assistant"
              && i === messages.length - 1;
            return (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 text-sm font-sans whitespace-pre-wrap ${msg.role === "user"
                      ? "bg-tang-red text-tang-white"
                      : "bg-tang-ochre/10 text-tang-black/80 border border-tang-ochre/20"
                    }`}
                >
                  {msg.content}
                  {isStreamingTail && (
                    <span className="ml-0.5 inline-block animate-pulse text-tang-red">▍</span>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && agentTrace && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-full border border-tang-ochre/30 bg-tang-ochre/10 px-3 py-1.5 text-xs text-tang-black/70">
                <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-tang-red" aria-hidden="true" />
                <span>
                  乐天{agentTrace.label}
                  {agentTrace.argument ? `「${agentTrace.argument}」` : ""}…
                </span>
              </div>
            </div>
          )}

          {isLoading && !agentTrace && !(messages.length > 0 && messages[messages.length - 1].role === "assistant") && (
            <div className="flex justify-start">
              <div className="bg-tang-ochre/10 rounded-lg px-4 py-2 text-sm text-tang-black/50 border border-tang-ochre/20">
                {isSlow ? "响应较慢，仍在等待真实模型..." : "思考中..."}
              </div>
            </div>
          )}
          {error && !isLoading && (
            <div className="rounded-lg border border-tang-red/30 bg-tang-red/5 p-4" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-tang-red" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-sm font-semibold text-tang-red">{error.title}</p>
                  <p className="mt-1 text-xs text-tang-black/65">{error.message}</p>
                  <p className="mt-3 rounded bg-white/70 px-3 py-2 text-xs text-tang-black/70">
                    原问题：{error.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => void retryLastMessage()}
                    className="mt-3 inline-flex items-center gap-2 rounded bg-tang-red px-3 py-2 text-xs text-white transition-colors hover:bg-tang-red/90"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    重新提问
                  </button>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 提问入口 */}
        <div className="p-4 border-t border-tang-ochre/30">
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
              aria-label="发送问题"
              className="px-4 py-2 bg-tang-red text-tang-white rounded-lg hover:bg-tang-red/90 disabled:opacity-50 transition-all"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}
