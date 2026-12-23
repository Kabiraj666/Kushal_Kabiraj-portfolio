import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  User,
  ArrowRight,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Folder,
  FileText,
  Mail,
  Code2,
  Mic,
  MicOff,
} from 'lucide-react';
import { processUserQuery } from '../utils/aiBrain';
import { useScrollLock } from '../utils/useScrollLock';
import type { ChatContext, AIResponse, AIAction, AIIntentCategory } from '../utils/aiBrain';
import type { ProjectData } from '../data/portfolioData';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  category?: AIIntentCategory;
  actions?: AIAction[];
  followUps?: string[];
  timestamp: string;
}

interface AIAssistantProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectProject?: (project: ProjectData) => void;
  onOpenResume?: () => void;
}

const STORAGE_KEY = 'kai_portfolio_session_v1';

const DEFAULT_WELCOME: Message = {
  id: 'welcome',
  sender: 'ai',
  category: 'GUIDE',
  text: "Hello — I'm **K A I**, a guide to **Kushal Kabiraj's** engineering portfolio (B.Tech CSE, AI & ML, 3rd Year at AEC).\n\nAsk about his **4 deployed projects**, compare them, test an internship **role match**, explore **CS / AI concepts with code**, or give quick commands like `open resume` or `copy email`.",
  actions: [
    { label: 'Explore Projects', targetId: '#projects', actionType: 'scroll', icon: 'project' },
    { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
    { label: 'Contact Kushal', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
  ],
  followUps: [
    'Compare Chess and NeuroGuess',
    'Is he a fit for a Java & DSA intern?',
    'Explain Binary Search with code',
    'What is his strongest skill?',
  ],
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

const BASE_QUICK_PROMPTS = [
  'Show all projects',
  'Compare Chess and NeuroGuess',
  'Fit for Java & DSA intern?',
  'Explain Binary Search',
  'Explain rPPG',
  'Strongest skill?',
  'Open resume',
  'Copy email',
];

function renderInline(text: string): React.ReactNode {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\$[^$]+\$)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white tracking-tight">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic text-neutral-200">
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="font-mono text-[11.5px] px-1.5 py-0.5 rounded bg-black/60 text-[#00E5FF] border border-[#00E5FF]/25 mx-0.5">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('$') && part.endsWith('$')) {
      return (
        <span key={i} className="font-mono text-[11.5px] text-[#FF4D7E] bg-[#FF004C]/10 px-1.5 py-0.5 rounded border border-[#FF004C]/25 mx-0.5">
          {part.slice(1, -1).replace(/\\log/g, 'log').replace(/\^2/g, '²')}
        </span>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#00E5FF] underline decoration-[#00E5FF]/50 hover:text-white hover:decoration-white transition-colors font-medium"
        >
          {linkMatch[1]}
        </a>
      );
    }

    return part;
  });
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-2 rounded-xl overflow-hidden border border-white/10 bg-[#050508]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.04] border-b border-white/[0.06] text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-[#00E5FF] transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11.5px] leading-relaxed font-mono text-neutral-200 custom-scrollbar">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function FormattedMessage({ content }: { content: string }) {
  const segments: Array<{ type: 'text' | 'code'; content: string; lang?: string }> = [];
  const codeBlockRegex = /```([a-zA-Z0-9+#-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: content.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'code', lang: match[1], content: match[2].trimEnd() });
    lastIndex = codeBlockRegex.lastIndex;
  }
  if (lastIndex < content.length) {
    segments.push({ type: 'text', content: content.slice(lastIndex) });
  }

  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed">
      {segments.map((seg, sIdx) => {
        if (seg.type === 'code') {
          return <CodeBlock key={sIdx} lang={seg.lang ?? 'code'} code={seg.content} />;
        }

        const lines = seg.content.split('\n');
        return lines.map((line, idx) => {
          const key = `${sIdx}-${idx}`;
          const trimmed = line.trim();
          if (!trimmed) return <div key={key} className="h-1" />;

          if (trimmed.startsWith('### ')) {
            return (
              <h4 key={key} className="text-[13px] font-bold text-[#00E5FF] tracking-wide border-b border-white/10 pb-1 mt-1.5 font-mono">
                {renderInline(trimmed.slice(4))}
              </h4>
            );
          }

          if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            const bulletText = trimmed.replace(/^[•\-*]\s*/, '');
            return (
              <div key={key} className="flex items-start space-x-2 pl-0.5 text-[#d4d4d8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] mt-[7px] shrink-0" />
                <div className="flex-1">{renderInline(bulletText)}</div>
              </div>
            );
          }

          const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
          if (numMatch) {
            return (
              <div key={key} className="flex items-start space-x-2 pl-0.5 text-[#d4d4d8]">
                <span className="font-mono text-[10px] font-bold text-[#00E5FF] bg-[#00E5FF]/12 px-1.5 py-0.5 rounded border border-[#00E5FF]/25 shrink-0 mt-0.5">
                  {numMatch[1]}
                </span>
                <div className="flex-1">{renderInline(numMatch[2])}</div>
              </div>
            );
          }

          return (
            <p key={key} className="text-[#d4d4d8]">
              {renderInline(line)}
            </p>
          );
        });
      })}
    </div>
  );
}

const getSpeechRecognition = (): (new () => any) | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, any>;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

export default function AIAssistant({
  isOpen: controlledIsOpen,
  onOpenChange,
  onSelectProject,
  onOpenResume,
}: AIAssistantProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = controlledIsOpen ?? internalIsOpen;
  const setIsOpen = useCallback(
    (open: boolean) => {
      setInternalIsOpen(open);
      onOpenChange?.(open);
    },
    [onOpenChange]
  );

  useScrollLock(isOpen);

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          return parsed.messages;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [DEFAULT_WELCOME];
  });

  const [chatContext, setChatContext] = useState<ChatContext>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.context) return parsed.context;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [inputQuery, setInputQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedActionKey, setCopiedActionKey] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(() => Boolean(getSpeechRecognition()));

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const streamTimerRef = useRef<number | null>(null);

  // Persist conversation cleanly for the current browser session
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, context: chatContext }));
    } catch {
      // ignore quota/privacy mode errors
    }
  }, [messages, chatContext]);

  // Global keyboard shortcut: Ctrl/Cmd + J toggles K A I; Esc closes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setIsOpen(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setIsOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isOpen, isListening]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearTimeout(streamTimerRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const handleQuery = useCallback(
    (queryText: string) => {
      const cleaned = queryText.trim();
      if (!cleaned) return;

      const userMsg: Message = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: cleaned,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputQuery('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      setIsTyping(true);

      const result: AIResponse = processUserQuery(cleaned, chatContext);
      setChatContext(result.updatedContext);

      if (streamTimerRef.current) window.clearTimeout(streamTimerRef.current);
      streamTimerRef.current = window.setTimeout(() => {
        setIsTyping(false);
        const aiMsg: Message = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          category: result.category,
          text: result.text,
          actions: result.actions,
          followUps: result.followUps,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      }, 220);
    },
    [chatContext]
  );

  const handleVoiceToggle = () => {
    const SpeechRec = getSpeechRecognition();
    if (!SpeechRec) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInputQuery(transcript);
          handleQuery(transcript);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleAction = (action: AIAction, key: string) => {
    if (!action) return;

    if (action.actionType === 'copy_text' && action.copyValue) {
      navigator.clipboard?.writeText(action.copyValue);
      setCopiedActionKey(key);
      setTimeout(() => setCopiedActionKey(null), 1800);
      return;
    }

    if (action.actionType === 'open_url' && action.url) {
      window.open(action.url, '_blank', 'noopener,noreferrer');
      return;
    }

    if (action.actionType === 'open_project' && action.projectData && onSelectProject) {
      setIsOpen(false);
      onSelectProject(action.projectData);
      return;
    }

    if (action.actionType === 'open_resume' && onOpenResume) {
      setIsOpen(false);
      onOpenResume();
      return;
    }

    if (action.actionType === 'scroll' && action.targetId) {
      setIsOpen(false);
      setTimeout(() => {
        const lenis = (window as any).lenis;
        if (lenis) {
          lenis.scrollTo(action.targetId, { offset: -30, duration: 1.0 });
        } else {
          document.querySelector(action.targetId!)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleClearChat = () => {
    if (streamTimerRef.current) window.clearTimeout(streamTimerRef.current);
    setIsTyping(false);
    setChatContext({});
    const resetMsg: Message = {
      ...DEFAULT_WELCOME,
      id: `welcome-${Date.now()}`,
      text: 'Conversation cleared. Ask about projects, role fit, CS/AI concepts, or quick portfolio actions.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([resetMsg]);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputQuery(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery(inputQuery);
    }
  };

  const renderActionIcon = (icon?: AIAction['icon'], isCopied?: boolean) => {
    if (isCopied) return <Check className="w-3.5 h-3.5 text-emerald-400" />;
    switch (icon) {
      case 'external':
        return <ExternalLink className="w-3.5 h-3.5 text-[#00E5FF]" />;
      case 'project':
        return <Folder className="w-3.5 h-3.5 text-[#00E5FF]" />;
      case 'resume':
        return <FileText className="w-3.5 h-3.5 text-[#00E5FF]" />;
      case 'contact':
        return <Mail className="w-3.5 h-3.5 text-[#00E5FF]" />;
      case 'code':
        return <Code2 className="w-3.5 h-3.5 text-[#00E5FF]" />;
      case 'copy':
        return <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />;
      default:
        return <ArrowRight className="w-3.5 h-3.5 text-[#00E5FF]" />;
    }
  };

  const latestAiMsgId = [...messages].reverse().find((m) => m.sender === 'ai')?.id;

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open K A I Assistant"
          className="relative group px-4 py-3.5 rounded-full bg-[#0a0a10]/95 backdrop-blur-md border border-white/15 hover:border-[#00E5FF]/55 text-white shadow-[0_12px_36px_rgba(0,0,0,0.75)] hover:shadow-[0_12px_36px_rgba(0,229,255,0.2)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center justify-center"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2.5 hidden md:inline-block" />
          <Bot className="w-5 h-5 text-[#00E5FF]" />
          <span className="hidden md:inline-block ml-2 font-mono text-xs font-semibold tracking-widest text-white">
            K A I
          </span>
        </button>
      </div>

      {/* K A I Assistant Drawer */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:justify-end sm:p-5 bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[480px] h-[90vh] sm:h-[680px] bg-[#08080c] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden relative"
          >
            {/* Header */}
            <div className="p-4 px-5 bg-[#0c0c12] border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="p-2 rounded-xl bg-white/[0.04] border border-white/10">
                    <Bot className="w-5 h-5 text-[#00E5FF]" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0c0c12]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm flex items-center space-x-2">
                    <span className="tracking-wider">K A I</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                      Online
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#9CA3AF] font-mono">
                    Context-aware portfolio &amp; CS engine
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Reset Conversation"
                  aria-label="Reset conversation"
                  className="p-2 rounded-lg text-[#888] hover:text-[#FF004C] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close K A I"
                  className="p-2 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Prompt Bar */}
            <div className="p-2.5 bg-[#06060a] border-b border-white/[0.06] overflow-x-auto flex space-x-2 no-scrollbar shrink-0">
              {BASE_QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuery(prompt)}
                  className="px-3 py-1.5 rounded-full text-[11px] font-mono bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]/50 hover:bg-[#00E5FF]/[0.08] hover:text-[#00E5FF] whitespace-nowrap transition-colors cursor-pointer text-neutral-300"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div
              data-lenis-prevent
              className="flex-1 p-4 overflow-y-auto space-y-4 overscroll-contain custom-scrollbar"
            >
              {messages.map((msg) => {
                const isLatestAi = msg.sender === 'ai' && msg.id === latestAiMsgId;
                return (
                  <div key={msg.id} className="space-y-2">
                    <div className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[90%] rounded-2xl p-4 text-sm leading-relaxed relative group ${
                          msg.sender === 'user'
                            ? 'bg-[#00E5FF]/[0.12] border border-[#00E5FF]/35 text-white rounded-br-sm'
                            : 'bg-[#101016] border border-white/10 text-[#d4d4d8] rounded-bl-sm'
                        }`}
                      >
                        {/* Bubble Header */}
                        <div className="flex items-center justify-between mb-2 text-[10.5px] font-mono border-b border-white/[0.06] pb-1.5">
                          <div className="flex items-center space-x-1.5">
                            {msg.sender === 'user' ? (
                              <User className="w-3 h-3 text-[#00E5FF]" />
                            ) : (
                              <Sparkles className="w-3 h-3 text-[#00E5FF]" />
                            )}
                            <span className="text-white font-semibold tracking-wide">
                              {msg.sender === 'user' ? 'You' : 'K A I'}
                            </span>
                            {msg.category && msg.sender === 'ai' && (
                              <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-neutral-300 text-[9px] tracking-wider">
                                {msg.category}
                              </span>
                            )}
                            <span className="text-neutral-500">· {msg.timestamp}</span>
                          </div>

                          {msg.sender === 'ai' && (
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              title="Copy response"
                              aria-label="Copy response"
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>

                        {/* Formatted Body + Code Blocks */}
                        <FormattedMessage content={msg.text} />

                        {/* Action Buttons */}
                        {msg.actions && msg.actions.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex flex-wrap gap-2">
                            {msg.actions.map((act, aIdx) => {
                              const actionKey = `${msg.id}-${aIdx}`;
                              const isCopied = copiedActionKey === actionKey;
                              return (
                                <button
                                  key={actionKey}
                                  type="button"
                                  onClick={() => handleAction(act, actionKey)}
                                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#00E5FF]/[0.08] border border-[#00E5FF]/30 text-[#00E5FF] font-mono text-[11.5px] font-medium hover:bg-[#00E5FF]/20 hover:border-[#00E5FF]/60 transition-colors cursor-pointer"
                                >
                                  <span>{isCopied ? 'Copied!' : act.label}</span>
                                  {renderActionIcon(act.icon, isCopied)}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Dynamic Contextual Follow-Up Chips (Latest K A I Message) */}
                    {isLatestAi && msg.followUps && msg.followUps.length > 0 && !isTyping && (
                      <div className="flex flex-wrap gap-1.5 pl-1">
                        {msg.followUps.map((fu, fIdx) => (
                          <button
                            key={fIdx}
                            type="button"
                            onClick={() => handleQuery(fu)}
                            className="px-2.5 py-1 rounded-full text-[11px] font-mono text-neutral-400 border border-white/[0.08] hover:border-[#00E5FF]/40 hover:text-white bg-white/[0.02] transition-colors cursor-pointer"
                          >
                            + {fu}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-[#101016] border border-white/10 px-4 py-3 rounded-2xl text-xs text-neutral-300 font-mono flex items-center space-x-2.5">
                    <span className="flex space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-bounce [animation-delay:-0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-bounce [animation-delay:-0.1s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-bounce" />
                    </span>
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuery(inputQuery);
              }}
              className="p-3 bg-[#0c0c12] border-t border-white/10 flex items-end space-x-2 shrink-0"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={inputQuery}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? 'Listening...' : 'Ask about projects, role fit, or CS...'}
                className="flex-1 min-h-[42px] max-h-[120px] leading-[22px] bg-[#060609] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#00E5FF]/60 resize-none no-scrollbar"
              />
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  title={isListening ? 'Stop listening' : 'Voice input'}
                  aria-label={isListening ? 'Stop listening' : 'Voice input'}
                  className={`h-[42px] w-[42px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
                    isListening
                      ? 'bg-[#FF004C]/20 border-[#FF004C] text-[#FF004C]'
                      : 'bg-white/[0.04] border-white/10 text-neutral-300 hover:border-[#00E5FF]/50 hover:text-[#00E5FF]'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
              <button
                type="submit"
                disabled={!inputQuery.trim()}
                aria-label="Send message"
                className="h-[42px] w-[42px] flex items-center justify-center rounded-xl bg-[#00E5FF] text-black font-bold disabled:opacity-35 hover:brightness-110 transition-all cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
