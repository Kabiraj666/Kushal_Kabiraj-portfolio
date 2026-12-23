import { useEffect, useRef, useState } from 'react';
import { Mail, MessageSquare, Phone, MapPin, Send, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef      = useRef<HTMLDivElement>(null);
  const infoRef      = useRef<HTMLDivElement>(null);

  const [form, setForm]     = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current,
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: containerRef.current, start: 'top 85%', once: true } }
      );
      gsap.fromTo([infoRef.current, formRef.current],
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: 'power3.out',
          scrollTrigger: { trigger: containerRef.current, start: 'top 80%', once: true } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim())                        e.name    = 'Name is required';
    if (!form.email.trim())                       e.email   = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email))   e.email   = 'Enter a valid email';
    if (!form.message.trim())                     e.message = 'Message is required';
    else if (form.message.trim().length < 10)     e.message = 'Message too short (min 10 chars)';
    return e;
  };

  // ── Submit: Send message directly to Gmail via Web3Forms API ────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setErrors({});
    setSubmitError('');
    setStatus('sending');

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "0926fc8c-bcab-4e2d-8340-2df8a5d89d3b",
          name: form.name,
          email: form.email,
          replyto: form.email,
          message: form.message,
          subject: `Portfolio Contact from ${form.name}`,
          from_name: form.name,
        }),
      });

      const res = await response.json();
      if (response.ok && res.success) {
        setStatus('success');
        setForm({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
        setSubmitError(res?.message || 'Could not send message right now. Please try emailing directly.');
      }
    } catch {
      setStatus('error');
      setSubmitError('Network error while sending your message. Please try again or email directly.');
    }
  };

  const mailtoFallbackHref = `mailto:suklakabiraj2@gmail.com?subject=${encodeURIComponent(
    `Portfolio Contact from ${form.name || 'Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
  )}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const inputBase = 'relative z-20 pointer-events-auto w-full bg-[#08080c]/80 border rounded-lg px-4 py-3 text-white focus:outline-none transition-all duration-300 placeholder-[#666]';
  const inputOk   = 'border-white/10 focus:border-[#00E5FF] focus:bg-[#050505] focus:shadow-[0_0_15px_rgba(0,229,255,0.25)]';
  const inputErr  = 'border-[#FF004C]/70 focus:border-[#FF004C] bg-[#FF004C]/5 shadow-[0_0_15px_rgba(255,0,76,0.2)]';

  return (
    <div ref={containerRef} className="py-16 md:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section heading */}
        <div className="flex items-center space-x-4 mb-16">
          <MessageSquare className="w-8 h-8 text-[#00E5FF]" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System.<span className="text-gradient-accent">Contact</span>
            <span className="font-mono font-normal text-[0.82em] text-neutral-400 tracking-widest ml-1">()</span>
          </h2>
          <div className="flex-1 h-[1px] bg-gradient-to-r from-[#00E5FF]/50 to-transparent ml-4" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

          {/* ── Left: contact info ── */}
          <div ref={infoRef} className="space-y-8">
            <h3 className="text-3xl font-bold text-white mb-6">
              Let's build something <span className="text-[#FF004C]">intelligent</span>.
            </h3>
            <p className="text-[#9CA3AF] text-lg leading-relaxed glassmorphism p-6 rounded-2xl border-l-4 border-[#00E5FF]">
              Whether you are looking for an AI/ML developer, need an algorithmic problem solved, or want to
              build a high-performance web platform from scratch, I'm ready to collaborate.
            </p>

            <div className="space-y-6 mt-8">
              {[
                { icon: <Mail className="w-6 h-6" />,    label: 'EMAIL',    value: 'suklakabiraj2@gmail.com',  color: '#FF004C' },
                { icon: <Phone className="w-6 h-6" />,   label: 'PHONE',    value: '+91 8116293565',           color: '#00E5FF' },
                { icon: <MapPin className="w-6 h-6" />,  label: 'LOCATION', value: 'Andal, Dakshin Khanda 713321', color: '#8B5CF6' },
              ].map((item, i) => (
                <div key={i} className="flex items-center space-x-6 group">
                  <div
                    className="w-14 h-14 rounded-full glassmorphism border border-white/5 flex items-center justify-center transition-all duration-300"
                    style={{
                      color: item.color,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm text-[#9CA3AF] font-mono">{item.label}</div>
                    <div className="text-lg text-white group-hover:transition-colors" style={{ color: undefined }}>
                      {item.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: form ── */}
          <div ref={formRef}>
            <form
              onSubmit={handleSubmit}
              className="glassmorphism p-8 rounded-3xl cyber-card space-y-6"
              noValidate
            >
              {/* Header */}
              <div className="flex items-center space-x-2.5 mb-6">
                <div className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                <span className="text-xs font-mono text-neutral-400 tracking-[0.16em] uppercase">
                  Direct Message
                </span>
              </div>

              {/* ── Success state ── */}
              {status === 'success' && (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                  <CheckCircle className="w-14 h-14 text-emerald-400" />
                  <p className="text-xl font-bold text-white">Message Sent</p>
                  <p className="text-[#9CA3AF] text-sm leading-relaxed">
                    Thank you! Your message has been sent to <span className="text-[#00E5FF] font-mono">suklakabiraj2@gmail.com</span>.<br />
                    I will review it and get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-4 px-5 py-2 rounded-lg border border-white/15 text-white text-xs font-mono hover:border-[#00E5FF]/50 hover:bg-white/5 transition-all cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              )}

              {/* ── Honest error state with direct mailto option ── */}
              {status === 'error' && (
                <div className="p-4 rounded-xl border border-[#FF004C]/40 bg-[#FF004C]/10 text-sm text-white space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#FF004C] shrink-0 mt-0.5" />
                    <p className="text-xs leading-relaxed text-neutral-200">
                      {submitError || 'Could not deliver your message automatically.'}
                    </p>
                  </div>
                  <a
                    href={mailtoFallbackHref}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#00E5FF] hover:text-white underline transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email suklakabiraj2@gmail.com directly</span>
                  </a>
                </div>
              )}

              {/* ── Form fields ── */}
              {status !== 'success' && (
                <>
                  {/* Name + Email row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-mono text-[#9CA3AF]">NAME</label>
                      <input
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        className={`${inputBase} ${errors.name ? inputErr : inputOk}`}
                      />
                      {errors.name && (
                        <p className="text-[#FF004C] text-xs flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />{errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-mono text-[#9CA3AF]">EMAIL</label>
                      <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="your@email.com"
                        className={`${inputBase} ${errors.email ? inputErr : inputOk}`}
                      />
                      {errors.email && (
                        <p className="text-[#FF004C] text-xs flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />{errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-[#9CA3AF]">MESSAGE</label>
                    <textarea
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell me about your project..."
                      className={`${inputBase} ${errors.message ? inputErr : inputOk} resize-none`}
                    />
                    {errors.message && (
                      <p className="text-[#FF004C] text-xs flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />{errors.message}
                      </p>
                    )}
                    {/* Character count */}
                    <p className="text-right text-[10px] font-mono text-[#555]">
                      {form.message.length} chars
                    </p>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="neon-btn w-full py-4 rounded-lg font-bold flex items-center justify-center space-x-3 group text-white mt-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300"
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                      </>
                    )}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
