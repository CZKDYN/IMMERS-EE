import { ArrowUpRight, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Logo() {
  return <Link className="brand" to="/" aria-label="ImmersEE home">
    <span className="brand-mark"><Zap size={24} fill="currentColor" strokeWidth={1.6} aria-hidden="true" /></span>
    <span>Immers<span>EE</span></span>
  </Link>
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="container footer-content">
      <div><Logo /><p>Experience Electrical Engineering.</p></div>
      <nav aria-label="Footer">
        <Link to="/about">About</Link>
        <Link to="/about#educational-scope">Educational scope</Link>
        <Link to="/glossary">Glossary</Link>
        <Link to="/support">Support ImmersEE</Link>
        <Link to="/feedback">Feedback</Link>
        <a href="https://github.com/CZKDYN/IMMERS-EE">GitHub <ArrowUpRight size={14} /></a>
      </nav>
    </div>
  </footer>
}
