import { useState } from 'react';
import { Mail, Link2, Share2, MessageSquare, Send, CheckCircle, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', company: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setError('Please fill in all required fields.');
      return;
    }
    setSending(true);
    setError(null);

    // Open mailto with form data pre-filled
    const subject = encodeURIComponent(form.subject || 'SeeMe Inquiry');
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company || 'N/A'}\n\n${form.message}`
    );
    window.location.href = `mailto:hello@seeme.ai?subject=${subject}&body=${body}`;

    await new Promise((r) => setTimeout(r, 800));
    setSending(false);
    setSent(true);
  };

  const contactCards = [
    {
      icon: Mail,
      label: 'Email',
      value: 'hello@seeme.ai',
      href: 'mailto:hello@seeme.ai',
      desc: 'General inquiries and support',
    },
    {
      icon: Link2,
      label: 'GitHub',
      value: 'github.com/seeme-ai',
      href: 'https://github.com/seeme-ai',
      desc: 'Open source contributions',
    },
    {
      icon: Share2,
      label: 'LinkedIn',
      value: 'linkedin.com/company/seeme',
      href: 'https://linkedin.com/company/seeme',
      desc: 'Professional updates',
    },
    {
      icon: MessageSquare,
      label: 'Support',
      value: 'support@seeme.ai',
      href: 'mailto:support@seeme.ai',
      desc: 'Technical support tickets',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 px-6 bg-gradient-to-b from-slate-50 to-white text-center">
        <div className="max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full border border-blue-100 mb-6">
            <MessageSquare size={14} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">Get in Touch</span>
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-5 tracking-tight">Contact Us</h1>
          <p className="text-lg text-slate-500 leading-relaxed">
            Have questions about SeeMe? Interested in enterprise deployment? We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      {/* Cards */}
      <section className="py-10 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          {contactCards.map(({ icon: Icon, label, value, href, desc }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="card group text-center hover:-translate-y-2 block"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-100 transition-colors">
                <Icon size={18} className="text-blue-600" />
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</p>
              <p className="text-sm font-semibold text-slate-900 mt-1 truncate">{value}</p>
              <p className="text-xs text-slate-400 mt-1">{desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Form */}
      <section className="py-10 px-6 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Send a Message</h2>
            <p className="text-sm text-slate-400 mb-8">We typically respond within 1 business day.</p>

            {sent ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Message Sent!</h3>
                <p className="text-slate-500 text-sm">Thank you for reaching out. We&apos;ll get back to you within 1 business day.</p>
                <button
                  onClick={() => { setSent(false); setForm({ name: '', email: '', company: '', subject: '', message: '' }); }}
                  className="mt-6 btn-secondary"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" id="contact-form">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Jane Smith"
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      Email <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="jane@company.com"
                      className="input"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Company</label>
                    <input
                      id="contact-company"
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Acme Corporation"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Subject</label>
                    <select
                      id="contact-subject"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="input"
                    >
                      <option value="">Select a topic...</option>
                      <option>Enterprise Deployment</option>
                      <option>Technical Support</option>
                      <option>API Integration</option>
                      <option>Partnership</option>
                      <option>General Inquiry</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Message <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your use case, document volume, and any specific requirements..."
                    rows={5}
                    className="input resize-none"
                    required
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary text-sm px-6 py-3 w-full justify-center"
                  id="contact-submit"
                >
                  {sending ? (
                    <><Loader2 size={16} className="animate-spin" /> Sending...</>
                  ) : (
                    <><Send size={16} /> Send Message</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
