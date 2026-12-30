import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Shield, ShieldCheck, Menu, Phone, Mail, MapPin, ChevronDown, ChevronRight,
  UserRound, Search, Car, HeartPulse, Building2, FileText, Newspaper, Users,
  ClipboardList, LockKeyhole, KeyRound, CircleHelp, Download, MessageSquare,
  Facebook, Linkedin, Youtube, Instagram, X, CheckCircle2, AlertCircle,
  LayoutDashboard, LogOut, CalendarDays, ArrowRight, BriefcaseBusiness
} from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || '';
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

async function api(path, options = {}, token = '') {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('libertyDemoToken') || '');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('libertyDemoUser') || 'null'); }
    catch { return null; }
  });
  const signIn = async (email, password) => {
    const result = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setToken(result.token); setUser(result.user);
    localStorage.setItem('libertyDemoToken', result.token);
    localStorage.setItem('libertyDemoUser', JSON.stringify(result.user));
    return result.user;
  };
  const signOut = () => {
    setToken(''); setUser(null);
    localStorage.removeItem('libertyDemoToken');
    localStorage.removeItem('libertyDemoUser');
  };
  const value = useMemo(() => ({ token, user, signIn, signOut }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const navMenus = [
  { label: 'Motor Insurance', path: '/motor-insurance', items: ['Car Insurance', 'Two Wheeler Insurance', 'Motor Claims'] },
  { label: 'Health Insurance', path: '/health-insurance', items: ['Individual Health', 'Family Health', 'Personal Accident', 'Health Claims'] },
  { label: 'Commercial Insurance', path: '/commercial-insurance', items: ['Employee Benefit Insurance', 'Engineering Insurance', 'Marine Insurance', 'Corporate Health Insurance', 'Liability Insurance', 'Property Insurance', 'Commercial Claims'] },
  { label: 'Claim Assistance', path: '/claims', items: ['Motor Claims', 'Health Claims', 'Domestic Travel Claims', 'International Travel Claims', 'Commercial Claims'] },
  { label: 'IRCTC', path: '/irctc', items: ['IRCTC Tejas Claims', 'Nominee Update', 'Odisha Claims'] },
];

function SiteHeader() {
  const { user, signOut } = useAuth();
  const [mobile, setMobile] = useState(false);
  const [openMenu, setOpenMenu] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setMobile(false); setOpenMenu(''); }, [location.pathname]);
  return <>
    <div className="alert-strip">BEWARE OF SPURIOUS CALLS AND FRAUDULENT OFFERS. NEVER SHARE OTP, PASSWORD OR PAYMENT DETAILS.</div>
    <div className="utility-bar">
      <div className="utility-left"><span><Phone size={14}/> 1800-000-0000 <small>(demo)</small></span><Link to="/grievance">Grievance Redressal</Link><Link to="/abha">My ABHA</Link></div>
      <div className="utility-right"><Link to="/media-centre">Media Centre</Link><Link to="/contact-us">✉ Write to Us</Link><Link to="/support">Customer Support</Link><span>English⌄</span></div>
    </div>
    <header className="main-header">
      <Link className="wordmark" to="/" aria-label="Liberty training demo home">
        <span className="brand-emblem"><Shield size={31}/></span>
        <span><b>Liberty</b><small>General Insurance</small></span>
      </Link>
      <button className="mobile-menu" onClick={() => setMobile(v => !v)} aria-label="Toggle navigation">{mobile ? <X/> : <Menu/>}</button>
      <nav className={mobile ? 'primary-nav mobile-open' : 'primary-nav'}>
        {navMenus.map(menu => <div className="nav-dropdown" key={menu.label}
          onMouseEnter={() => setOpenMenu(menu.label)} onMouseLeave={() => setOpenMenu('')}>
          <button className={openMenu === menu.label ? 'nav-trigger selected' : 'nav-trigger'}
            onClick={() => setOpenMenu(openMenu === menu.label ? '' : menu.label)}>
            {menu.label}<ChevronDown size={13}/>
          </button>
          {openMenu === menu.label && <div className="dropdown-panel">
            {menu.items.map(item => <Link key={item} to={menu.path} onClick={() => setOpenMenu('')}>{item}<ChevronRight size={13}/></Link>)}
          </div>}
        </div>)}
        <Link className="nav-simple" to="/become-agent">Become an Agent</Link>
        <Link className="nav-simple" to="/risk-engineering">Risk Engineering</Link>
      </nav>
      <div className="account-actions">
        {user ? <>
  <Link className="account-link" to="/dashboard">
    <LayoutDashboard size={16}/> My Account
  </Link>

  {user.role === 'admin' && (
    <Link className="account-link" to="/admin/contact-requests">
      <ClipboardList size={16}/> Contact Requests
    </Link>
  )}

  <button className="account-link" onClick={() => { signOut(); navigate('/'); }}>
    <LogOut size={15}/> Logout
  </button>
</> :
          <button className="account-link" onClick={() => navigate('/login')}><UserRound size={16}/> Login / Register</button>}
      </div>
    </header>
  </>;
}

function PageBanner({ title, crumb = title, subtitle = '' }) {
  return <section className="page-banner">
    <div className="banner-skyline"></div>
    <div className="banner-inner"><div className="breadcrumb"><Link to="/">Home</Link><span>/</span><span>{crumb}</span></div>
      <h1>{title}</h1>{subtitle && <p>{subtitle}</p>}
      <div className="banner-illustration" aria-hidden="true"><span>♧</span><span>♙</span><span>▤</span><span>♧</span><span>♙</span></div>
    </div>
  </section>;
}

function Footer() {
  const columns = [
    { title: 'Our Products', links: ['Employee Benefit Insurance','Engineering Insurance','Group Health Insurance','Health Insurance','Liabilities Insurance','Marine Insurance','Miscellaneous','Private Car Package Policy','Two Wheeler Package Policy'] },
    { title: 'Customer Support', links: ['FAQs','Grievance Redressal','Download Forms','Customer Feedback','Customer Reviews','Customer Testimonials','Risk Engineering','Videos','Self Service'] },
    { title: 'Claims', links: ['Motor Claims','Commercial Claims','Policyholder’s Unclaimed Amount','Health Claims','TP Claims – Nodal Officer Details'] },
    { title: 'Partners', links: ['Partner Portal','Individual Agents','Corporate Agents','Our Agent List','IRDA Exam Information'] }
  ];
  return <footer className="site-footer">
    <div className="footer-about"><Link className="wordmark footer-wordmark" to="/"><span className="brand-emblem"><Shield size={28}/></span><span><b>Liberty</b><small>General Insurance</small></span></Link>
      <p>Educational insurance portal built to practise full-stack development and DevOps workflows. This is not the official insurer website.</p>
      <div className="socials"><a href="#facebook" aria-label="Facebook"><Facebook/></a><a href="#linkedin" aria-label="LinkedIn"><Linkedin/></a><a href="#youtube" aria-label="YouTube"><Youtube/></a><a href="#instagram" aria-label="Instagram"><Instagram/></a></div>
    </div>
    {columns.map(col => <div className="footer-col" key={col.title}><h4>{col.title}</h4>{col.links.map(link => <Link key={link} to={link.includes('Claim') ? '/claims' : link.includes('Health') ? '/health-insurance' : link.includes('Agent') ? '/become-agent' : '/support'}>{link}</Link>)}</div>)}
    <div className="footer-bottom"><span>© 2026 Liberty Insurance Training Demo. Unofficial educational project.</span><div><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms & Conditions</Link><Link to="/contact-us">Contact Us</Link></div></div>
  </footer>;
}

function Toast({ message, kind = 'success', close }) {
  if (!message) return null;
  return <div className={`toast toast-${kind}`} role="status">{kind === 'error' ? <AlertCircle size={17}/> : <CheckCircle2 size={17}/>}<span>{message}</span><button onClick={close}><X size={15}/></button></div>;
}

function AppShell({ children }) {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    const handler = e => { setToast({ message: e.detail.message, kind: e.detail.kind || 'success' }); };
    window.addEventListener('demo-toast', handler);
    return () => window.removeEventListener('demo-toast', handler);
  }, []);
  return <><div className="training-notice">TRAINING DEMO ONLY · NOT AFFILIATED WITH LIBERTY GENERAL INSURANCE · USE SAMPLE DATA ONLY</div><SiteHeader/>{children}<Footer/><Toast message={toast?.message} kind={toast?.kind} close={() => setToast(null)}/></>;
}
const notify = (message, kind='success') => window.dispatchEvent(new CustomEvent('demo-toast', { detail: { message, kind } }));

function HomePage() {
  const cards = [
    { title:'Employee Benefit Insurance', icon:Users, desc:'Sample group and employee benefit insurance information.' },
    { title:'Engineering Insurance', icon:Building2, desc:'Illustrative engineering and project risk protection.' },
    { title:'Group Health Insurance', icon:HeartPulse, desc:'Explore a sample group health insurance journey.' },
    { title:'Health Insurance', icon:HeartPulse, desc:'Sample health products and customer support.' },
    { title:'Liabilities Insurance', icon:ShieldCheck, desc:'Learn about liability insurance categories.' },
    { title:'Marine Insurance', icon:BriefcaseBusiness, desc:'Illustrative marine insurance information.' }
  ];
  return <>
    <section className="home-hero">
      <div className="hero-copy"><span className="kicker">LIBERTY GENERAL INSURANCE · TRAINING DEMO</span><h1>By your side in<br/><em>turbulent times.</em></h1><p>Explore motor, health and commercial insurance journeys in a realistic full-stack training portal.</p>
        <div className="hero-buttons"><Link className="btn-orange" to="/motor-insurance">Explore Products <ArrowRight size={17}/></Link><Link className="btn-outline" to="/claims">Claim Assistance</Link></div>
      </div>
      <div className="hero-art"><div className="hero-circle"></div><div className="hero-building building-one"></div><div className="hero-building building-two"></div><div className="hero-shield"><ShieldCheck size={78}/><b>Protection<br/>you can explore</b></div><div className="hero-ground"></div></div>
    </section>
    <div className="home-shortcuts"><Link to="/login"><UserRound/>Customer Login</Link><Link to="/register"><Users/>New User Registration</Link><Link to="/claims"><FileText/>Claim Assistance</Link><Link to="/contact-us"><Mail/>Write to Us</Link></div>
    <section className="content-section"><div className="section-heading"><div><span className="kicker">OUR PRODUCTS</span><h2>Insurance solutions</h2></div><Link to="/commercial-insurance">View all products <ChevronRight size={16}/></Link></div>
      <div className="product-grid">{cards.map((card,i)=><article className="product-tile" key={card.title}><div className="tile-icon"><card.icon size={26}/></div><h3>{card.title}</h3><p>{card.desc}</p><Link to={i===3?'/health-insurance':i===0||i===1||i===2||i===4||i===5?'/commercial-insurance':'/motor-insurance'}>Know More <ChevronRight size={15}/></Link></article>)}</div>
    </section>
    <section className="media-promo"><div><span className="kicker">MEDIA CENTRE</span><h2>Company updates & resources</h2><p>Explore the company profile, leadership profile, press releases and media resources.</p><Link className="btn-dark" to="/media-centre">Know More</Link></div><div className="promo-article"><Newspaper size={31}/><h3>Articles</h3><p>Sample articles about insurance and customer awareness.</p><Link to="/media-centre">Read articles <ChevronRight size={14}/></Link></div></section>
    <section className="content-section contact-promo"><div><span className="kicker">WE ARE HERE TO HELP</span><h2>Need assistance?</h2><p>Our demo support centre helps you explore contact and grievance workflows.</p></div><Link className="btn-orange" to="/contact-us">Contact Us <ArrowRight size={16}/></Link></section>
  </>;
}

function LoginPage() {
  const { signIn } = useAuth(); const navigate = useNavigate();
  const [form,setForm] = useState({email:'customer@demo.local',password:'DemoCustomer@123'});
  const [busy,setBusy] = useState(false);
  const submit = async e => { e.preventDefault(); setBusy(true); try { await signIn(form.email,form.password); notify('Login successful.'); navigate('/dashboard'); } catch(err) { notify(err.message,'error'); } finally { setBusy(false); } };
  return <><PageBanner title="Customer Login" crumb="Login"/><main className="auth-wrap"><form className="auth-card" onSubmit={submit}><div className="auth-symbol"><LockKeyhole size={30}/></div><h2>Customer Login</h2><p>Sign in to access your training dashboard.</p><label>Email ID<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><div className="auth-links"><Link to="/forgot-password">Forgot Password?</Link><Link to="/forgot-username">Forgot Username?</Link></div><button className="btn-orange full" disabled={busy}>{busy?'Signing in…':'Log In'}</button><div className="auth-register">New user? <Link to="/register">Register here</Link></div><div className="demo-credentials"><b>Demo accounts</b><span>Customer: customer@demo.local / DemoCustomer@123</span><span>Admin: admin@demo.local / DemoAdmin@123</span></div></form></main></>;
}

function RegisterPage() {
  const [form,setForm] = useState({firstName:'',lastName:'',email:'',username:'',password:'',confirmPassword:'',terms:false});
  const [otp,setOtp] = useState(''); const [sent,setSent] = useState(false); const [busy,setBusy] = useState(false);
  const update = e => setForm({...form,[e.target.name]:e.target.type==='checkbox'?e.target.checked:e.target.value});
  const sendOtp = async () => {
    if(!form.email || !form.username || !form.firstName || !form.lastName || !form.password) return notify('Complete all required fields first.','error');
    if(form.password!==form.confirmPassword) return notify('Passwords do not match.','error');
    if(!form.terms) return notify('Please accept the demo terms and conditions.','error');
    try { const r=await api('/api/auth/register/request-otp',{method:'POST',body:JSON.stringify(form)}); setSent(true); notify(`Demo OTP: ${r.demoOtp}. This is not sent by SMS.`); }
    catch(e){notify(e.message,'error');}
  };
  const register = async e => { e.preventDefault(); setBusy(true); try { await api('/api/auth/register',{method:'POST',body:JSON.stringify({...form,otp})}); notify('Demo account created. You can now log in.'); window.location.href='/login'; } catch(e){notify(e.message,'error');} finally{setBusy(false);} };
  return <><PageBanner title="User Registration" crumb="Register" subtitle="Create a training account"/><main className="register-wrap"><div className="register-tabs"><span className="tab-active"><Users size={16}/> Register</span><Link to="/forgot-password"><KeyRound size={16}/> Forgot Password</Link><Link to="/forgot-username"><UserRound size={16}/> Forgot Username</Link></div>
    <form className="register-card" onSubmit={register}><div className="form-grid">
      <label>Title<select><option>Mr.</option><option>Ms.</option><option>Mrs.</option><option>Dr.</option></select></label>
      <label>First Name *<input name="firstName" required value={form.firstName} onChange={update} placeholder="First Name"/></label>
      <label>Last Name *<input name="lastName" required value={form.lastName} onChange={update} placeholder="Last Name"/></label>
      <label>Email ID *<input name="email" type="email" required value={form.email} onChange={update} placeholder="example@email.com"/></label>
      <label>Username *<input name="username" required value={form.username} onChange={update} placeholder="Choose username"/></label>
      <label>Password *<input name="password" type="password" minLength="8" required value={form.password} onChange={update} placeholder="At least 8 characters"/></label>
      <label>Confirm Password *<input name="confirmPassword" type="password" required value={form.confirmPassword} onChange={update} placeholder="Confirm password"/></label>
    </div>
    <div className="terms-panel"><label className="terms-check"><input type="checkbox" name="terms" checked={form.terms} onChange={update}/> I have read and agree to the Terms & Conditions *</label><div className="terms-scroll">This is a training-only registration form. Use fictional details and do not submit real customer, policy, identity, banking or health information. Account data is stored in your local training database. This demo does not create a real insurance account or provide insurance services.</div></div>
    <div className="otp-row"><button type="button" className="btn-orange" onClick={sendOtp}>Send Demo OTP</button><label>OTP *<input value={otp} onChange={e=>setOtp(e.target.value)} placeholder="Enter demo OTP" disabled={!sent}/></label></div>
    <button className="btn-orange submit-register" disabled={!sent||busy}>{busy?'Creating account…':'Create Account'}</button>
    <p className="form-footnote">* Required fields. OTP is simulated and shown in the application notification for learning only.</p></form></main></>;
}

function ForgotPasswordPage() {
  const [email,setEmail]=useState(''); const [otp,setOtp]=useState(''); const [password,setPassword]=useState(''); const [step,setStep]=useState(1);
  const requestOtp=async e=>{e.preventDefault();try{const r=await api('/api/auth/password/request-reset',{method:'POST',body:JSON.stringify({email})});setStep(2);notify(`Demo OTP: ${r.demoOtp}`);}catch(err){notify(err.message,'error');}};
  const reset=async e=>{e.preventDefault();try{await api('/api/auth/password/reset',{method:'POST',body:JSON.stringify({email,otp,newPassword:password})});notify('Demo password updated.');window.location.href='/login';}catch(err){notify(err.message,'error');}};
  return <><PageBanner title="Forgot Password" crumb="Forgot Password"/><main className="auth-wrap"><form className="auth-card" onSubmit={step===1?requestOtp:reset}><div className="auth-symbol"><KeyRound/></div><h2>Reset Password</h2><p>Use your demo account email to continue.</p><label>Email ID<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>{step===2&&<><label>Demo OTP<input required value={otp} onChange={e=>setOtp(e.target.value)}/></label><label>New Password<input type="password" minLength="8" required value={password} onChange={e=>setPassword(e.target.value)}/></label></>}<button className="btn-orange full">{step===1?'Send Demo OTP':'Reset Password'}</button><div className="auth-links"><Link to="/login">Back to Login</Link><Link to="/forgot-username">Forgot Username?</Link></div></form></main></>;
}

function ForgotUsernamePage() {
  const [email,setEmail]=useState(''); const [result,setResult]=useState('');
  const submit=async e=>{e.preventDefault();try{const r=await api('/api/auth/forgot-username',{method:'POST',body:JSON.stringify({email})});setResult(r.username||'No demo username found.');}catch(err){notify(err.message,'error');}};
  return <><PageBanner title="Forgot Username" crumb="Forgot Username"/><main className="auth-wrap"><form className="auth-card" onSubmit={submit}><div className="auth-symbol"><UserRound/></div><h2>Recover Username</h2><p>Enter the email used for your demo account.</p><label>Email ID<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button className="btn-orange full">Find Username</button>{result&&<div className="success-result">Demo username: <b>{result}</b></div>}<div className="auth-register"><Link to="/login">Back to Login</Link></div></form></main></>;
}

function DashboardPage() {
  const { user,token }=useAuth(); const [data,setData]=useState({policies:[],claims:[]}); const [loading,setLoading]=useState(true);
  const [claim,setClaim]=useState({claimType:'Motor',description:''});
  useEffect(()=>{api('/api/dashboard',{},token).then(setData).catch(e=>notify(e.message,'error')).finally(()=>setLoading(false));},[token]);
  const submit=async e=>{e.preventDefault();try{await api('/api/claims',{method:'POST',body:JSON.stringify(claim)},token);setClaim({...claim,description:''});setData(await api('/api/dashboard',{},token));notify('Sample claim submitted.');}catch(e){notify(e.message,'error');}};
  if(!user)return <><PageBanner title="Customer Dashboard"/><main className="auth-wrap"><div className="auth-card"><h2>Login required</h2><Link className="btn-orange full" to="/login">Customer Login</Link></div></main></>;
  return <><PageBanner title="Customer Dashboard" crumb="My Account"/><main className="dashboard-wrap"><div className="dashboard-welcome"><div><span className="kicker">MY ACCOUNT</span><h2>Welcome, {user.name}</h2><p>View your demo policy and claim information.</p></div><span className="role-pill">{user.role}</span></div>
    <div className="dashboard-stats"><div><span>Policies</span><b>{data.policies.length}</b></div><div><span>Claims</span><b>{data.claims.length}</b></div><div><span>Account</span><b>Active</b></div></div>
    <section className="dashboard-panel"><h2>My Policies</h2>{loading?'Loading…':data.policies.length===0?'No sample policies assigned.':<div className="table-scroll"><table><thead><tr><th>Policy Number</th><th>Product</th><th>Status</th><th>Start Date</th><th>End Date</th></tr></thead><tbody>{data.policies.map(p=><tr key={p.id}><td>{p.policy_number}</td><td>{p.policy_type}</td><td><span className="status-pill">{p.status}</span></td><td>{String(p.start_date).slice(0,10)}</td><td>{String(p.end_date).slice(0,10)}</td></tr>)}</tbody></table></div>}</section>
    <div className="dashboard-two"><section className="dashboard-panel"><h2>Submit a Claim</h2><form className="stack-form" onSubmit={submit}><label>Claim Type<select value={claim.claimType} onChange={e=>setClaim({...claim,claimType:e.target.value})}><option>Motor</option><option>Health</option><option>Commercial</option></select></label><label>Claim Description<textarea required value={claim.description} onChange={e=>setClaim({...claim,description:e.target.value})} placeholder="Describe a fictional training claim"/></label><button className="btn-orange">Submit Demo Claim</button></form></section><section className="dashboard-panel"><h2>Recent Claims</h2>{data.claims.length===0?'No claims submitted yet.':data.claims.map(c=><div className="claim-row" key={c.id}><b>#{c.id} · {c.claim_type}</b><span>{c.description}</span><em>{c.status}</em></div>)}</section></div>
  </main></>;
}

function AdminContactRequestsPage() {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'admin') {
      setLoading(false);
      return;
    }

    api('/api/admin/contact-requests', {}, token)
      .then(data => setRequests(data.requests || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, user]);

  if (!user) {
    return (
      <main className="auth-wrap">
        <div className="auth-card">
          <h2>Admin Login Required</h2>
          <Link className="btn-orange full" to="/login">Login</Link>
        </div>
      </main>
    );
  }

  if (user.role !== 'admin') {
    return (
      <main className="auth-wrap">
        <div className="auth-card">
          <h2>Access Denied</h2>
          <p>Admin access is required.</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <PageBanner title="Contact Requests" crumb="Admin Dashboard" />
      <main className="content-section inner-content">
        <section className="dashboard-panel">
          <h2>Customer Contact Requests</h2>

          {loading && <p>Loading requests...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && requests.length === 0 && (
            <p>No contact requests found.</p>
          )}

          {!loading && requests.length > 0 && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Subject</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(request => (
                    <tr key={request.id}>
                      <td>{request.id}</td>
                      <td>{request.name}</td>
                      <td>{request.email}</td>
                      <td>{request.subject}</td>
                      <td>{request.message}</td>
                      <td>{request.status}</td>
                      <td>{new Date(request.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

function ProductPage({type}) {

  const config={
    motor:{title:'Motor Insurance',sub:'Choose a sample motor insurance product.',items:[['Private Car Package Policy','Illustrative coverage for a private car.'],['Two Wheeler Package Policy','Illustrative two-wheeler coverage.'],['Two Wheeler Multi Year Policy','Sample multi-year policy information.']]},
    health:{title:'Health Insurance',sub:'Explore the sample health insurance catalogue.',items:[['Liberty Health Eterna Policy','Sample individual and family health plan.'],['Liberty Health Connect Policy','Illustrative health insurance information.'],['Health Connect Supra Policy','Sample additional coverage option.'],['Individual Personal Accident Policy','Illustrative personal accident cover.'],['Janta Personal Accident Insurance Policy','Sample accident policy information.']]},
    commercial:{title:'Commercial Insurance',sub:'Sample products for business and enterprise customers.',items:[['Employee Benefit Insurance','Sample employee benefits coverage.'],['Engineering Insurance','Illustrative engineering risk coverage.'],['Marine Insurance','Sample marine cargo protection.'],['Corporate Health Insurance','Sample corporate health coverage.'],['Liability Insurance','Illustrative liability coverage.'],['Property Insurance','Sample property risk protection.'],['Miscellaneous Insurance','Other sample commercial products.']]}
  }[type];
  return <><PageBanner title={config.title} crumb={config.title} subtitle={config.sub}/><main className="content-section inner-content"><div className="product-grid">{config.items.map(([title,desc],i)=><article className="product-tile" key={title}><div className="tile-icon"><ShieldCheck/></div><h3>{title}</h3><p>{desc}</p><button className="text-action" onClick={()=>notify('Product details are sample content in this training release.')}>Know More <ChevronRight size={15}/></button></article>)}</div></main></>;
}

function ClaimsPage() {
  const categories=[['Motor Claims','Car and two-wheeler claim information.'],['Health Claims','Health claim assistance information.'],['Domestic Travel Claims','Sample domestic travel claim process.'],['International Travel Claims','Sample international travel claim process.'],['Commercial Claims','Commercial insurance claim information.']];
  return <><PageBanner title="Claim Assistance" crumb="Insurance Claim" subtitle="By your side in turbulent times"/><main className="content-section inner-content"><div className="claim-intro"><h2>How can we help you?</h2><p>Choose the claim category to view the training workflow. Sign in to submit a sample claim and track it in your dashboard.</p></div><div className="product-grid">{categories.map(([title,desc])=><article className="product-tile" key={title}><div className="tile-icon"><FileText/></div><h3>{title}</h3><p>{desc}</p><Link to="/dashboard">Continue <ChevronRight size={15}/></Link></article>)}</div><div className="help-callout"><CircleHelp/><div><b>Need help with a demo request?</b><p>Use the Contact Us form to create a sample support request.</p></div><Link className="btn-orange" to="/contact-us">Write to Us</Link></div></main></>;
}

function MediaCentrePage() {
  const tabs=['Company Profile','CEO Profile','Press Release','Press Coverage','Media Contact','Media Kit'];
  const [active,setActive]=useState(tabs[0]);
  const content={
    'Company Profile':'This training project recreates a company profile section for learning purposes. Add approved company facts and content here when building your own non-production demonstration.',
    'CEO Profile':'Sample leadership profile content belongs here. Do not publish fabricated leadership biographies as real company information.',
    'Press Release':'A list of sample press releases, dates and article summaries can be displayed in this section.',
    'Press Coverage':'This section can list external media coverage links once verified and approved.',
    'Media Contact':'Demo media contact: media@demo.local. This address is not a real insurer contact.',
    'Media Kit':'Add approved brand assets, company fact sheets and downloadable media resources here.'
  };
  return <><PageBanner title="Media Centre" crumb="Media Centre"/><main className="media-page"><div className="media-tabs">{tabs.map((t,i)=><button className={active===t?'active':''} onClick={()=>setActive(t)} key={t}>{[<Newspaper/>,<Users/>,<FileText/>,<MessageSquare/>,<Mail/>,<Download/>][i]}{t}</button>)}</div><h2>{active}</h2><div className="media-content"><div className="media-seal"><ShieldCheck size={58}/></div><p>{content[active]}</p>{active==='Press Release'&&<div className="press-list"><article><b>Insurance awareness demo initiative</b><span>Sample release · 2026</span></article><article><b>Customer service portal training update</b><span>Sample release · 2026</span></article></div>}</div></main></>;
}


function ContactPage() {
  const [form,setForm]=useState({name:'',email:'',subject:'',message:''});
  const [callback,setCallback]=useState({existingCustomer:'false',name:'',email:'',mobile:'',product:'Motor Insurance',preferredTime:'Morning',consent:false});
  const [branches,setBranches]=useState([]);
  const [city,setCity]=useState('Mumbai');
  const [branchQuery,setBranchQuery]=useState('');
  const [busy,setBusy]=useState(false);
  const loadBranches=async()=>{try{const q=new URLSearchParams({city,q:branchQuery});const r=await api(`/api/branches?${q}`);setBranches(r.branches||[]);}catch(e){notify(e.message,'error');}};
  useEffect(()=>{loadBranches();},[city]);
  const submit=async e=>{e.preventDefault();setBusy(true);try{const r=await api('/api/contact',{method:'POST',body:JSON.stringify(form)});notify(r.message);setForm({name:'',email:'',subject:'',message:''});}catch(e){notify(e.message,'error');}finally{setBusy(false);}};
  const submitCallback=async e=>{e.preventDefault();setBusy(true);try{const r=await api('/api/callback',{method:'POST',body:JSON.stringify({...callback,existingCustomer:callback.existingCustomer==='true'})});notify(r.message);setCallback({existingCustomer:'false',name:'',email:'',mobile:'',product:'Motor Insurance',preferredTime:'Morning',consent:false});}catch(e){notify(e.message,'error');}finally{setBusy(false);}};
  return <>
    <PageBanner title="Contact Us" crumb="Contact Us" subtitle="You need not go too far to find us. We're always by your side."/>
    <main className="contact-page contact-page-expanded">
      <div className="contact-details">
        <span className="kicker">LIBERTY GENERAL INSURANCE · TRAINING PORTAL</span>
        <h2>Get in touch</h2>
        <p>Use this page to practise customer support, branch search and callback request workflows. Contact forms store sample data in your training database only.</p>
        <div><MapPin/><section><b>Office address (reference)</b><span>Unit 1501 & 1502, 15th Floor, Tower 2, One International Center, Senapati Bapat Marg, Prabhadevi, Mumbai – 400013, Maharashtra.</span></section></div>
        <div><Phone/><section><b>Call us (reference)</b><span>1800-266-5844 · Boardline: 022 6700 1313</span></section></div>
        <div><Mail/><section><b>Send us email (reference)</b><span>care@libertyinsurance.in</span><span>Senior citizens: seniorcitizen@libertyinsurance.in</span></section></div>
        <div className="branch-placeholder"><MapPin size={24}/><b>Branch Locator</b><p>Search the sample branch directory by city or postal code. The entries are fictional training data and are not official branch locations.</p>
          <div className="branch-search">
            <select value={city} onChange={e=>setCity(e.target.value)}><option>Mumbai</option><option>Pune</option><option>Aurangabad</option><option>Ahmedabad</option><option>Bengaluru</option><option>Chennai</option><option>Hyderabad</option><option>New Delhi</option></select>
            <input value={branchQuery} onChange={e=>setBranchQuery(e.target.value)} placeholder="Search area or PIN code"/>
            <button className="btn-dark" type="button" onClick={loadBranches}>Search Branch</button>
          </div>
          <div className="branch-results">{branches.map(b=><article key={b.id}><b>{b.name}</b><span>{b.address} · {b.pincode}</span><small>{b.phone}</small></article>)}{branches.length===0&&<p>No sample branch found. Try another city or search term.</p>}</div>
        </div>
      </div>
      <div className="contact-right-column">
        <form className="contact-form" onSubmit={submit}>
          <h2>Write to Us</h2><p>Submit a sample customer service request.</p>
          <label>Name *<input required maxLength="120" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>
          <label>Email ID *<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@example.com"/></label>
          <label>Subject *<select required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}><option value="">Select subject</option><option>Policy enquiry</option><option>Motor claim support</option><option>Health claim support</option><option>Commercial insurance</option><option>Website feedback</option><option>Other service request</option></select></label>
          <label>Message *<textarea required minLength="5" maxLength="2000" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Enter your message (sample data only)"/></label>
          <button className="btn-orange" disabled={busy}>{busy?'Submitting…':'Submit Request'}</button>
        </form>
        <form className="contact-form callback-form" onSubmit={submitCallback}>
          <h2>Request a Call Back</h2><p>Have us call back — simulated only, no real call is placed.</p>
          <label>Existing customer? *<select value={callback.existingCustomer} onChange={e=>setCallback({...callback,existingCustomer:e.target.value})}><option value="false">No</option><option value="true">Yes</option></select></label>
          <label>Your Name *<input required value={callback.name} onChange={e=>setCallback({...callback,name:e.target.value})}/></label>
          <label>Email Address *<input type="email" required value={callback.email} onChange={e=>setCallback({...callback,email:e.target.value})}/></label>
          <label>Mobile Number *<input type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength="10" required value={callback.mobile} onChange={e=>setCallback({...callback,mobile:e.target.value})} placeholder="10-digit mobile number"/></label>
          <label>Select Product *<select value={callback.product} onChange={e=>setCallback({...callback,product:e.target.value})}><option>Motor Insurance</option><option>Health Insurance</option><option>Commercial Insurance</option><option>Travel Insurance</option><option>Other</option></select></label>
          <label>Preferred Time<select value={callback.preferredTime} onChange={e=>setCallback({...callback,preferredTime:e.target.value})}><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
          <label className="consent-row"><input type="checkbox" checked={callback.consent} onChange={e=>setCallback({...callback,consent:e.target.checked})}/> I agree to be contacted for this training demo request.</label>
          <button className="btn-orange" disabled={busy}>Submit Callback Request</button>
        </form>
      </div>
    </main>
    <section className="contact-bottom-links"><Link to="/claims">Claim Assistance</Link><Link to="/track-claim">Track Your Claim</Link><Link to="/faq">FAQs</Link><Link to="/feedback">Customer Feedback</Link></section>
  </>;
}


function TrackClaimPage() {
  const {token,user}=useAuth();
  const [claimId,setClaimId]=useState('');
  const [claim,setClaim]=useState(null);
  const [busy,setBusy]=useState(false);
  const search=async e=>{e.preventDefault();if(!user){notify('Please login to track your demo claim.','error');return;}setBusy(true);try{const r=await api(`/api/claims/track/${encodeURIComponent(claimId)}`,{},token);setClaim(r.claim);}catch(err){setClaim(null);notify(err.message,'error');}finally{setBusy(false);}};
  return <><PageBanner title="Track Your Claim" crumb="Claim Assistance" subtitle="Track a sample claim linked to your demo account."/><main className="auth-wrap"><form className="auth-card" onSubmit={search}><div className="auth-symbol"><ClipboardList/></div><h2>Claim Status</h2><p>Login is required. Use the claim ID shown in your dashboard.</p><label>Claim Number<input required type="number" min="1" value={claimId} onChange={e=>setClaimId(e.target.value)} placeholder="e.g. 1"/></label><button className="btn-orange full" disabled={busy}>{busy?'Searching…':'Track Claim'}</button>{claim&&<div className="claim-track-result"><b>Claim #{claim.id} · {claim.claim_type}</b><span>Status: {claim.status}</span><small>{claim.description}</small></div>}</form></main></>;
}

function FaqPage() {
  const [faqs,setFaqs]=useState([]);
  const [open,setOpen]=useState(-1);
  useEffect(()=>{api('/api/faqs').then(r=>setFaqs(r.faqs||[])).catch(e=>notify(e.message,'error'));},[]);
  return <><PageBanner title="Frequently Asked Questions" crumb="Customer Support"/><main className="content-section inner-content faq-page"><span className="kicker">CUSTOMER SUPPORT</span><h2>How can we help?</h2>{faqs.map((f,i)=><article className="faq-item" key={f.question}><button onClick={()=>setOpen(open===i?-1:i)}>{f.question}<ChevronDown/></button>{open===i&&<p>{f.answer}</p>}<small>{f.category}</small></article>)}</main></>;
}

function FeedbackPage() {
  const [form,setForm]=useState({name:'',email:'',category:'Website',rating:'5',comments:''});
  const submit=async e=>{e.preventDefault();try{const r=await api('/api/feedback',{method:'POST',body:JSON.stringify({...form,rating:Number(form.rating)})});notify(r.message);setForm({name:'',email:'',category:'Website',rating:'5',comments:''});}catch(err){notify(err.message,'error');}};
  return <><PageBanner title="Customer Feedback" crumb="Customer Support"/><main className="auth-wrap"><form className="auth-card" onSubmit={submit}><h2>Share Your Feedback</h2><label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Website</option><option>Motor Insurance</option><option>Health Insurance</option><option>Claims</option><option>Customer Support</option></select></label><label>Rating<select value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Poor</option><option value="1">1 - Very Poor</option></select></label><label>Comments<textarea required minLength="5" value={form.comments} onChange={e=>setForm({...form,comments:e.target.value})}/></label><button className="btn-orange full">Submit Feedback</button></form></main></>;
}

function DownloadsPage() {
  const docs=['Motor Claim Form','Health Claim Form','Customer Grievance Form','Policy Change Request'];
  return <><PageBanner title="Download Forms" crumb="Customer Support"/><main className="content-section inner-content"><div className="product-grid">{docs.map((d,i)=><article className="product-tile" key={d}><div className="tile-icon"><Download/></div><h3>{d}</h3><p>Sample form placeholder for the insurance training repository.</p><button className="text-action" onClick={()=>notify('Add your approved PDF form to public/forms to enable download.')}>Download Form <ChevronRight/></button></article>)}</div></main></>;
}


function SimpleInfoPage({title}) {
  return <><PageBanner title={title} crumb={title}/><main className="content-section inner-content"><div className="info-card"><CircleHelp/><h2>{title}</h2><p>This page is included as a navigation placeholder for the training application. Add the detailed workflow and API integration in a later module.</p><Link className="btn-orange" to="/contact-us">Contact Support</Link></div></main></>;
}

function ScrollToTop() { const {pathname}=useLocation(); useEffect(()=>window.scrollTo(0,0),[pathname]); return null; }

function App() {
  return <BrowserRouter><AuthProvider><ScrollToTop/><AppShell><Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<RegisterPage/>}/>
    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
    <Route path="/forgot-username" element={<ForgotUsernamePage/>}/>
    <Route path="/dashboard" element={<DashboardPage/>}/>
    <Route path="/admin/contact-requests" element={<AdminContactRequestsPage/>}/>
    <Route path="/motor-insurance" element={<ProductPage type="motor"/>}/>
    <Route path="/health-insurance" element={<ProductPage type="health"/>}/>
    <Route path="/commercial-insurance" element={<ProductPage type="commercial"/>}/>
    <Route path="/claims" element={<ClaimsPage/>}/>
    <Route path="/media-centre" element={<MediaCentrePage/>}/>
    <Route path="/contact-us" element={<ContactPage/>}/>
    <Route path="/track-claim" element={<TrackClaimPage/>}/>
    <Route path="/faq" element={<FaqPage/>}/>
    <Route path="/feedback" element={<FeedbackPage/>}/>
    <Route path="/downloads" element={<DownloadsPage/>}/>
    {['irctc','become-agent','risk-engineering','support','grievance','abha','privacy','terms'].map(p=><Route key={p} path={`/${p}`} element={<SimpleInfoPage title={p.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase())}/>}/>)}
    <Route path="*" element={<SimpleInfoPage title="Page Not Found"/>}/>
  </Routes></AppShell></AuthProvider></BrowserRouter>;
}
createRoot(document.getElementById('root')).render(<App/>);
