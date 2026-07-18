import { Link } from 'react-router-dom';
import { Link2, Share2, Mail, } from 'lucide-react';

const footerLinks = {
  Product: [
    { label: 'Solutions', href: '/#features' },
    { label: 'Features', href: '/#how-it-works' },
    { label: 'Documentation', href: '/documentation' },
    { label: 'Workspace', href: '/workspace' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ],
  Resources: [
    { label: 'API Reference', href: '/documentation#api' },
    { label: 'How RAG Works', href: '/documentation#rag' },
    { label: 'Best Practices', href: '/documentation#best-practices' },
    { label: 'Examples', href: '/documentation#examples' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400">
      <div className="max-w-7xl mx-auto px-6">
        {/* Main Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-16 border-b border-slate-800">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-5 group w-fit">
              <img src="/logo.png" alt="CME Logo" className="w-9 h-9 object-contain rounded-lg brightness-95 contrast-105" />
              <span className="text-lg font-bold text-white">SeeMe</span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-xs">
              Enterprise Document Intelligence Platform powered by Retrieval-Augmented Generation.
              Transform unstructured documents into actionable knowledge.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="GitHub"
              >
                <Link2 size={16} className="text-slate-300" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="LinkedIn"
              >
                <Share2 size={16} className="text-slate-300" />
              </a>
              <a
                href="mailto:hello@seeme.ai"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="Email"
              >
                <Mail size={16} className="text-slate-300" />
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-widest mb-4">
                {section}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm hover:text-slate-200 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 text-xs">
          <p>© {new Date().getFullYear()} SeeMe. All rights reserved.</p>

        </div>
      </div>
    </footer>
  );
}
