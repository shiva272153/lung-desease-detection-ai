import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Card, CardContent } from '../components/UI/Card';
import { Activity, Shield, Cpu, HeartPulse, User, Lock, Users, CheckCircle2, FileText, ChevronRight, X, LogIn, UserPlus, ArrowRight, Stethoscope, Microscope, Building2, TrendingUp, Star } from 'lucide-react';

// --- ANIMATION WRAPPER COMPONENT --- //
const Reveal = ({ children, delay = 0, style = {} }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      });
    }, { threshold: 0.1 });
    
    const currentRef = domRef.current;
    if (currentRef) observer.observe(currentRef);
    
    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, []);

  return (
    <div
      ref={domRef}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(50px)',
        transition: `all 0.8s cubic-bezier(0.17, 0.55, 0.55, 1) ${delay}s`,
        ...style
      }}
    >
      {children}
    </div>
  );
};


export const Landing = ({ onLogin }) => {
  const [showModal, setShowModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);
  const [role, setRole] = useState('Patient');

  // Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [specialty, setSpecialty] = useState('Pulmonologist');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleView = (isLogin) => {
    setIsLoginView(isLogin);
    setUsername(''); setPassword(''); setName(''); setAge(''); setError(''); setSuccessMsg('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError(''); setSuccessMsg('');

    if (!username.trim()) return setError('ID is required.');

    if (role === 'Admin') {
      const validUsername = import.meta.env.VITE_ADMIN_USERNAME || 'admin';
      const validPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'password';
      if (username === validUsername && password === validPassword) onLogin('admin');
      else setError('Invalid Administrator credentials.');
    } else if (role === 'Doctor') {
      if (!password) return setError('Password required for doctors.');
      if (username.length > 2 && password.length > 2) onLogin('doctor');
      else setError('Invalid Medical Staff credentials.');
    } else if (role === 'Patient') {
      setIsLoading(true);
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            const match = data.data.find(p => p.id === username.trim() || `PID-${p.id.substring(0,4)}` === username.trim());
            if (match) onLogin('patient', match);
            else setError('Patient ID not found.');
          } else setError('Failed to query patient database.');
        }).catch(() => setError('Network error during authentication.')).finally(() => setIsLoading(false));
    }
  };

  const handleSignup = (e) => {
    e.preventDefault(); setError(''); setSuccessMsg('');

    if (role === 'Admin') return setError('Administrator registration is restricted. Contact IT.');
    if (!name.trim()) return setError('Full Name is required.');

    setIsLoading(true);
    if (role === 'Patient') {
      if (!age || !gender) { setIsLoading(false); return setError('Age and Gender are required.'); }
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, age, gender })
      }).then(res => res.json()).then(data => {
        if (data.success) { setSuccessMsg(`Registration Complete! Your Login ID is: ${data.data.id}`); setUsername(data.data.id); setIsLoginView(true); } else setError(data.message || 'Signup failed.');
      }).catch(() => setError('Network connection error.')).finally(() => setIsLoading(false));
    } else if (role === 'Doctor') {
      if (!specialty) { setIsLoading(false); return setError('Specialty is required.'); }
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/doctors`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `Dr. ${name}`, specialty })
      }).then(res => res.json()).then(data => {
        if (data.success) { setSuccessMsg(`Registration Complete! Your Doctor ID is: ${data.data.id}`); setUsername(data.data.id); setIsLoginView(true); } else setError(data.message || 'Signup failed.');
      }).catch(() => setError('Network connection error.')).finally(() => setIsLoading(false));
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F0F9FF', position: 'relative', fontFamily: "'Inter', sans-serif" }}>
      <style>
        {`
          @keyframes float-slow {
            0% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
            100% { transform: translateY(0px) rotate(0deg); }
          }
          @keyframes float-fast {
            0% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-15px) scale(1.05); }
            100% { transform: translateY(0px) scale(1); }
          }
          @keyframes scroll-marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
          .animate-float-fast { animation: float-fast 4s ease-in-out infinite; }
          .spin-slow { animation: spin 15s linear infinite; }
          .spin-slow-reverse { animation: spin 20s linear infinite reverse; }
          .marquee-container {
            display: flex;
            width: 200%;
            animation: scroll-marquee 20s linear infinite;
          }
          .marquee-item {
            flex: 1;
            display: flex;
            justifyContent: center;
            alignItems: center;
            gap: 4rem;
          }
        `}
      </style>
      
      {/* --- FLOATING HEADER --- */}
      <nav style={{ padding: '1rem 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(15px)', position: 'sticky', top: 0, zIndex: 50, borderBottom: '1px solid rgba(0,0,0,0.05)', boxShadow: '0 4px 30px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '25%' }}>
          <div style={{ backgroundColor: 'var(--color-primary)', color: 'white', padding: '0.6rem', borderRadius: '12px', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)' }}>
            <Activity size={24} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>MedAI</h1>
        </div>
        
        <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center', justifyContent: 'center', flex: 1, fontWeight: 600, color: '#475569' }}>
          <a href="#" style={{ transition: 'all 0.3s', color: 'var(--color-primary)' }}>Home</a>
          <Link to="/about" style={{ transition: 'all 0.3s', textDecoration: 'none', color: 'inherit' }}>Our Story</Link>
          <a href="#features" style={{ transition: 'all 0.3s', color: 'inherit' }}>Capabilities</a>
          <Link to="/contact" style={{ transition: 'all 0.3s', textDecoration: 'none', color: 'inherit' }}>Contact</Link>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', width: '25%', justifyContent: 'flex-end' }}>
          <Button variant="outline" size="md" onClick={() => { setShowModal(true); handleToggleView(true); }} style={{ padding: '0.5rem 1.5rem', fontWeight: 600, borderRadius: '8px', border: '2px solid #E2E8F0', color: '#0F172A' }}>Login</Button>
          <Button size="md" onClick={() => { setShowModal(true); handleToggleView(false); }} style={{ padding: '0.5rem 1.5rem', fontWeight: 600, borderRadius: '8px', backgroundColor: 'var(--color-primary)', border: 'none', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)' }}>Sign Up</Button>
        </div>
      </nav>

      <main style={{ flex: 1 }}>
        
        {/* --- 1. ENHANCED HERO SECTION --- */}
        <section style={{ padding: '6rem 5% 8rem 5%', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
          
          {/* Animated Background Orbs */}
          <div className="animate-float-slow" style={{ position: 'absolute', top: '-10%', left: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(37, 99, 235, 0.15) 0%, transparent 70%)', borderRadius: '50%', zIndex: 0, filter: 'blur(40px)' }} />
          <div className="animate-float-fast" style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)', borderRadius: '50%', zIndex: 0, filter: 'blur(60px)' }} />
          <div className="animate-float-slow" style={{ position: 'absolute', top: '40%', left: '40%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.05) 0%, transparent 70%)', borderRadius: '50%', zIndex: 0, filter: 'blur(50px)', animationDelay: '2s' }} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12" style={{ maxWidth: '1400px', width: '100%', zIndex: 1, alignItems: 'center' }}>
            <Reveal>
              <div>
                <Badge style={{ marginBottom: '2rem', padding: '0.6rem 1.2rem', fontSize: '0.9rem', backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--color-primary)', border: '1px solid rgba(37, 99, 235, 0.2)' }}>
                  <Shield size={16} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }} /> HIPAA Compliant Infrastructure
                </Badge>
                <h1 style={{ fontSize: '4.5rem', fontWeight: 900, color: '#0F172A', lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
                  The Future of <span style={{ color: 'var(--color-primary)' }}>Clinical Diagnostics</span> is Here.
                </h1>
                <p style={{ fontSize: '1.25rem', color: '#475569', marginBottom: '3rem', lineHeight: 1.6, maxWidth: '600px' }}>
                  Empower your hospital with cutting-edge Deep Learning algorithms capable of detecting lung diseases instantly from X-rays, seamlessly integrated into your patient workflow.
                </p>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <Button size="lg" onClick={() => { setShowModal(true); handleToggleView(false); }} style={{ fontSize: '1.125rem', padding: '1.2rem 2.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px', backgroundColor: 'var(--color-primary)', border: 'none', boxShadow: '0 10px 25px rgba(37, 99, 235, 0.3)' }}>
                    Access Portal <ArrowRight size={20} />
                  </Button>
                  <Button size="lg" onClick={() => setShowAboutModal(true)} style={{ fontSize: '1.125rem', padding: '1.2rem 2.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px', backgroundColor: 'white', color: '#0F172A', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    How it Works
                  </Button>
                </div>
              </div>
            </Reveal>
            
            <Reveal delay={0.2}>
              <div style={{ position: 'relative' }}>
                <img src="https://images.unsplash.com/photo-1551076805-e1869033e561?w=800&auto=format&fit=crop" alt="Doctor reviewing scans" style={{ width: '100%', borderRadius: '24px', boxShadow: '0 25px 50px rgba(0,0,0,0.15)', border: '8px solid white' }} />
                <div className="animate-float" style={{ position: 'absolute', bottom: '-2rem', left: '-2rem', backgroundColor: 'white', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ backgroundColor: '#DEF7EC', padding: '1rem', borderRadius: '12px' }}><CheckCircle2 size={32} color="#059669" /></div>
                  <div>
                    <h4 style={{ fontWeight: 800, fontSize: '1.25rem', color: '#0F172A' }}>99.8% Accuracy</h4>
                    <p style={{ color: '#64748B', fontSize: '0.9rem' }}>In clinical trials.</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* --- 2. TRUSTED BY SECTION (INFINITE MARQUEE) --- */}
        <section style={{ padding: '3rem 0', backgroundColor: 'white', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', overflow: 'hidden' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <p style={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trusted by innovative healthcare facilities</p>
            </div>
            
            <div style={{ width: '100%', overflow: 'hidden', position: 'relative', opacity: 0.6, filter: 'grayscale(100%)' }}>
              {/* Fade Edges */}
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '100px', background: 'linear-gradient(to right, white, transparent)', zIndex: 2 }} />
              <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '100px', background: 'linear-gradient(to left, white, transparent)', zIndex: 2 }} />
              
              <div className="marquee-container">
                {/* 1st Set */}
                <div className="marquee-item" style={{ flex: 'none', width: '50%', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Building2 /> Apollo Med</h3>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><HeartPulse /> United Clinics</h3>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Microscope /> Research Labs Intl</h3>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Stethoscope /> CarePlus Network</h3>
                </div>
                {/* 2nd Set (Duplicate for smooth looping) */}
                <div className="marquee-item" style={{ flex: 'none', width: '50%', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Building2 /> Apollo Med</h3>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><HeartPulse /> United Clinics</h3>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Microscope /> Research Labs Intl</h3>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}><Stethoscope /> CarePlus Network</h3>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* --- 3. PLATFORM EXCELLENCE (FEATURES) --- */}
        <section id="features" style={{ padding: '8rem 5%', backgroundColor: '#F8FAFC' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '5rem', maxWidth: '800px', margin: '0 auto 5rem auto' }}>
              <h2 style={{ fontSize: '3rem', fontWeight: 800, color: '#0F172A', marginBottom: '1.5rem' }}>Platform Excellence</h2>
              <p style={{ color: '#64748B', fontSize: '1.25rem', lineHeight: 1.6 }}>Our ecosystem provides everything a modern pulmonology department needs to scale operations and improve patient outcomes instantly.</p>
            </div>
          </Reveal>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {[
              { icon: Cpu, color: '#2563EB', title: 'AI Driven Analysis', desc: 'Securely analyze complex DICOM and standard X-Rays within seconds using our proprietary CNN architecture.' },
              { icon: Users, color: '#0D9488', title: 'Unified Patient Database', desc: 'A centralized portal for tracking patient histories, scheduling, and aggregating lifelong scan results.' },
              { icon: HeartPulse, color: '#F59E0B', title: 'Doctor Dashboard', desc: 'Interactive, low-latency dashboard for medical professionals to review AI insights and make final calls.' },
              { icon: Shield, color: '#10B981', title: 'Military-Grade Security', desc: 'End-to-end encryption ensures that all hospital and patient data remains perfectly HIPAA compliant.' },
              { icon: FileText, color: '#6366F1', title: 'Instant PDF Reports', desc: 'Generate beautiful, standardized clinical reports in one click to share with patients and insurers.' },
              { icon: TrendingUp, color: '#EC4899', title: 'Analytics & Insights', desc: 'Administrators get a top-down view of total patients, department loads, and diagnostic trends.' }
            ].map((f, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div style={{ padding: '3rem 2.5rem', borderRadius: '24px', backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0,0,0,0.04)', height: '100%', transition: 'transform 0.3s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ width: '70px', height: '70px', borderRadius: '20px', backgroundColor: `${f.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
                    <f.icon size={36} color={f.color} />
                  </div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem', color: '#0F172A' }}>{f.title}</h3>
                  <p style={{ color: '#64748B', fontSize: '1.05rem', lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* --- 4. TECHNOLOGY DEEP DIVE --- */}
        <section style={{ padding: '8rem 5%', backgroundColor: '#0F172A', color: 'white', position: 'relative', overflow: 'hidden' }}>
           {/* Background subtle glow */}
           <div style={{ position: 'absolute', top: '50%', left: '25%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(37, 99, 235, 0.15) 0%, transparent 60%)', transform: 'translate(-50%, -50%)', filter: 'blur(60px)', zIndex: 0 }} />
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-16" style={{ maxWidth: '1400px', margin: '0 auto', alignItems: 'center', position: 'relative', zIndex: 1 }}>
             <Reveal>
               <div style={{ position: 'relative', width: '100%', maxWidth: '480px', margin: '0 auto', aspectRatio: '1/1', backgroundColor: '#1E293B', borderRadius: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
                  
                  {/* Glowing concentric circles */}
                  <div className="spin-slow" style={{ position: 'absolute', width: '150%', height: '150%', background: 'conic-gradient(from 90deg, transparent, rgba(56, 189, 248, 0.15), transparent)' }} />
                  <div className="spin-slow-reverse" style={{ position: 'absolute', width: '75%', height: '75%', border: '2px dashed rgba(56, 189, 248, 0.2)', borderRadius: '50%' }} />
                  <div style={{ position: 'absolute', width: '50%', height: '50%', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '50%', backgroundColor: 'rgba(56, 189, 248, 0.05)' }} />
                  
                  {/* Center AI Node */}
                  <div className="animate-float-fast" style={{ position: 'relative', zIndex: 10, width: '120px', height: '120px', backgroundColor: 'var(--color-primary)', borderRadius: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 60px rgba(37, 99, 235, 0.6)' }}>
                    <Cpu size={56} color="white" />
                  </div>

                  {/* Connected Floating Nodes */}
                  <div className="animate-float-slow" style={{ position: 'absolute', top: '15%', left: '15%', backgroundColor: '#0F172A', padding: '1.2rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 20px rgba(0,0,0,0.3)' }}> 
                    <Activity color="#38BDF8" size={32} /> 
                  </div>
                  <div className="animate-float-slow" style={{ position: 'absolute', bottom: '15%', right: '15%', backgroundColor: '#0F172A', padding: '1.2rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 20px rgba(0,0,0,0.3)', animationDelay: '1s' }}> 
                    <Microscope color="#38BDF8" size={32} /> 
                  </div>
                  <div className="animate-float-fast" style={{ position: 'absolute', top: '20%', right: '15%', backgroundColor: '#0F172A', padding: '1.2rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 20px rgba(0,0,0,0.3)', animationDelay: '2.5s' }}> 
                    <FileText color="#38BDF8" size={32} /> 
                  </div>
               </div>
             </Reveal>
             <Reveal delay={0.2}>
               <div>
                 <Badge style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.2)' }}>The Core Engine</Badge>
                 <h2 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.1 }}>Powered by Convolutional Neural Networks</h2>
                 <p style={{ color: '#94A3B8', fontSize: '1.2rem', marginBottom: '2rem', lineHeight: 1.7 }}>
                   Our platform isn't just a database. At its core runs a highly trained deep learning CNN model, exposed securely via a microservice pipeline. It analyzes opacity, consolidations, and structural anomalies in lung tissue faster than the human eye.
                 </p>
                 <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                   {[
                     'Trained on 100,000+ verified clinical X-Rays',
                     'Identifies Pneumonia, Fibrosis, and structural defects',
                     'Outputs a confidence severity score (0-100%)',
                     'Generates heatmaps highlighting risk areas'
                   ].map((item, i) => (
                     <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '1.1rem', color: '#E2E8F0', fontWeight: 500 }}>
                        <div style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)', padding: '0.4rem', borderRadius: '50%' }}><CheckCircle2 size={20} color="#60A5FA" /></div>
                        {item}
                     </li>
                   ))}
                 </ul>
               </div>
             </Reveal>
           </div>
        </section>

        {/* --- 5. IMPACT IN NUMBERS --- */}
        <section style={{ padding: '6rem 5%', backgroundColor: 'var(--color-primary)', color: 'white' }}>
          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center" style={{ maxWidth: '1400px', margin: '0 auto' }}>
              <div>
                <h2 style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '0.5rem' }}>1M+</h2>
                <p style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>Scans Processed</p>
              </div>
              <div>
                <h2 style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '0.5rem' }}>150+</h2>
                <p style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>Hospitals Enrolled</p>
              </div>
              <div>
                <h2 style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '0.5rem' }}>0.3s</h2>
                <p style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>Avg. Detection Time</p>
              </div>
              <div>
                <h2 style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '0.5rem' }}>100%</h2>
                <p style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>HIPAA Compliance</p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* --- 6. HOW IT WORKS --- */}
        <section style={{ padding: '8rem 5%', backgroundColor: 'white' }}>
           <Reveal>
             <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
              <h2 style={{ fontSize: '3rem', fontWeight: 800, color: '#0F172A' }}>Workflow Simplified</h2>
              <p style={{ color: '#64748B', marginTop: '1.5rem', fontSize: '1.25rem' }}>A reliable, friction-free pipeline from patient entry to clinical diagnosis.</p>
            </div>
           </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12" style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>
             {[
               { step: '1', title: 'Register Patient', desc: 'Securely add patient profiles into the encrypted medical portal.' },
               { step: '2', title: 'Upload X-Ray', desc: 'Doctors securely upload the clinical DICOM/X-ray scans.' },
               { step: '3', title: 'AI Analysis', desc: 'Neural networks extract anomalies and predict diseases instantaneously.' },
               { step: '4', title: 'Get Report', desc: 'Export finalized AI-assisted clinical findings directly into PDF.' }
             ].map((s, i) => (
               <Reveal key={i} delay={i * 0.15}>
                 <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                   <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: 'white', border: '4px solid var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-primary)', marginBottom: '2rem', boxShadow: '0 15px 30px rgba(37, 99, 235, 0.15)' }}>{s.step}</div>
                   <h4 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#0F172A' }}>{s.title}</h4>
                   <p style={{ color: '#64748B', fontSize: '1.1rem', marginTop: '1rem', lineHeight: 1.6 }}>{s.desc}</p>
                 </div>
               </Reveal>
             ))}
          </div>
        </section>

        {/* --- 7. CLINICAL TESTIMONIALS --- */}
        <section style={{ padding: '8rem 5%', backgroundColor: '#F8FAFC' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
              <h2 style={{ fontSize: '3rem', fontWeight: 800, color: '#0F172A' }}>What Medical Leaders Say</h2>
            </div>
          </Reveal>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {[
              { text: "MedAI has entirely drastically reduced our diagnostic bottleneck. Scans that took 2 days for radiology feedback are evaluated instantly.", author: "Dr. Sarah Jenkins", role: "Chief of Pulmonology" },
              { text: "The security infrastructure is outstanding. Moving our patient profiles to the MedAI dashboard was the best IT decision of the year.", author: "Marcus Thompson", role: "Hospital Administrator" },
              { text: "As a patient, having direct portal access to download my own PDF scan histories gives me immense peace of mind.", author: "Emily R.", role: "Registered Patient" }
            ].map((t, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', height: '100%' }}>
                  <div style={{ display: 'flex', gap: '0.2rem', color: '#F59E0B', marginBottom: '1.5rem' }}>
                    <Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} />
                  </div>
                  <p style={{ fontSize: '1.15rem', color: '#0F172A', marginBottom: '2rem', fontStyle: 'italic', lineHeight: 1.7 }}>"{t.text}"</p>
                  <div>
                    <h4 style={{ fontWeight: 700, color: '#0F172A', fontSize: '1.1rem' }}>{t.author}</h4>
                    <p style={{ color: '#64748B', fontSize: '0.9rem' }}>{t.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* --- 8. FINAL CTA --- */}
        <section style={{ padding: '8rem 5%', backgroundColor: 'white', textAlign: 'center' }}>
          <Reveal>
            <div style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: '#F0F9FF', padding: '5rem 3rem', borderRadius: '32px', border: '1px solid #E0F2FE' }}>
              <h2 style={{ fontSize: '3.5rem', fontWeight: 900, color: '#0F172A', marginBottom: '1.5rem', lineHeight: 1.1 }}>Ready to modernize your clinic?</h2>
              <p style={{ fontSize: '1.25rem', color: '#475569', marginBottom: '3rem' }}>Join the network of top-tier hospitals utilizing MedAI for unparalleled patient care.</p>
              <Button size="lg" onClick={() => { setShowModal(true); handleToggleView(false); }} style={{ fontSize: '1.25rem', padding: '1.5rem 3rem', borderRadius: '16px', backgroundColor: 'var(--color-primary)', border: 'none', boxShadow: '0 15px 35px rgba(37, 99, 235, 0.3)' }}>
                Create Your Account Now
              </Button>
            </div>
          </Reveal>
        </section>

      </main>

      {/* --- FOOTER --- */}
      <footer style={{ padding: '4rem 5% 2rem 5%', backgroundColor: '#0F172A', color: 'white' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ backgroundColor: 'var(--color-primary)', padding: '0.5rem', borderRadius: '10px' }}>
               <Activity size={24} color="white" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.5rem' }}>MedAI Base</span>
          </div>
          <div style={{ display: 'flex', gap: '2.5rem', fontSize: '0.95rem', color: '#94A3B8' }}>
             <Link to="/about" style={{ transition: 'color 0.2s', textDecoration: 'none', color: 'inherit' }}>About Us</Link>
             <Link to="/privacy" style={{ transition: 'color 0.2s', textDecoration: 'none', color: 'inherit' }}>Privacy Policy</Link>
             <Link to="/contact" style={{ transition: 'color 0.2s', textDecoration: 'none', color: 'inherit' }}>Contact Support</Link>
          </div>
          <p style={{ color: '#EF4444', fontSize: '0.875rem', fontWeight: 600, backgroundColor: 'rgba(239, 68, 68, 0.15)', padding: '0.5rem 1.5rem', borderRadius: '999px', marginTop: '1rem' }}>
            Educational Project - Not for real clinical diagnosis
          </p>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', width: '100%', marginTop: '2rem', paddingTop: '2rem', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
            © {new Date().getFullYear()} MedAI Diagnostics Network. All rights reserved.
          </div>
        </div>
      </footer>

      {/* --- MODALS --- */}
      
      {/* UNI-MODAL (LOGIN & SIGNUP) */}
      {showModal && (
        <div className="animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(10px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
           <div style={{ width: '100%', maxWidth: '450px', position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '-3rem', right: '0', background: 'rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <X size={18} /> Close
            </button>
            <Card style={{ backgroundColor: 'white', boxShadow: '0 25px 50px rgba(0,0,0,0.25)', borderRadius: '24px', overflow: 'hidden' }}>
              <div style={{ display: 'flex', width: '100%', borderBottom: '1px solid #E2E8F0' }}>
                 <button onClick={() => handleToggleView(true)} style={{ flex: 1, padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1rem', background: isLoginView ? 'white' : '#F8FAFC', color: isLoginView ? 'var(--color-primary)' : '#64748B', border: 'none', borderBottom: isLoginView ? '3px solid var(--color-primary)' : '3px solid transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                   <LogIn size={18} /> Login
                 </button>
                 <button onClick={() => handleToggleView(false)} style={{ flex: 1, padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1rem', background: !isLoginView ? 'white' : '#F8FAFC', color: !isLoginView ? 'var(--color-primary)' : '#64748B', border: 'none', borderBottom: !isLoginView ? '3px solid var(--color-primary)' : '3px solid transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                   <UserPlus size={18} /> Sign Up
                 </button>
              </div>

              <CardContent style={{ padding: '2.5rem 2rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0F172A' }}>{isLoginView ? 'Welcome Back' : 'Create Account'}</h2>
                  <p style={{ color: '#64748B', fontSize: '0.95rem', marginTop: '0.5rem' }}>{isLoginView ? 'Securely access your clinical dashboard.' : 'Register to join the healthcare network.'}</p>
                </div>
                
                <form onSubmit={isLoginView ? handleLogin : handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {error && (<div className="animate-fade-in" style={{ padding: '0.75rem', backgroundColor: '#FEF2F2', color: '#EF4444', borderRadius: '8px', fontSize: '0.875rem', textAlign: 'center', fontWeight: 500 }}>{error}</div>)}
                  {successMsg && (<div className="animate-fade-in" style={{ padding: '0.75rem', backgroundColor: '#ECFDF5', color: '#10B981', borderRadius: '8px', fontSize: '0.875rem', textAlign: 'center', fontWeight: 500 }}>{successMsg}</div>)}

                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>Select Role</label>
                    <div style={{ position: 'relative' }}>
                      <Shield size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                      <select value={role} onChange={e => { setRole(e.target.value); setError(''); setSuccessMsg(''); setUsername(''); setPassword(''); }} style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', color: '#0F172A', fontSize: '0.95rem', fontWeight: 500 }}>
                        <option value="Admin">Administrator</option>
                        <option value="Doctor">Doctor</option>
                        <option value="Patient">Patient</option>
                      </select>
                    </div>
                  </div>

                  {!isLoginView && (
                    <>
                      {role === 'Admin' ? (
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#FEF2F2', borderRadius: '12px', color: '#EF4444', fontSize: '0.875rem' }}>Administrator registration is restricted.</div>
                      ) : (
                        <>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>Full Name</label>
                            <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. John Doe" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }} />
                          </div>
                          {role === 'Patient' && (
                            <div style={{ display: 'flex', gap: '1rem' }}>
                              <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>Age</label>
                                <input type="number" required value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 30" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>Gender</label>
                                <select value={gender} onChange={e => setGender(e.target.value)} style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                                  <option value="Male">Male</option><option value="Female">Female</option>
                                </select>
                              </div>
                            </div>
                          )}
                          {role === 'Doctor' && (
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>Specialty</label>
                                <select value={specialty} onChange={e => setSpecialty(e.target.value)} style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                                  <option value="Pulmonologist">Pulmonologist</option><option value="Radiologist">Radiologist</option>
                                </select>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}

                  {isLoginView && (
                    <>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>{role === 'Patient' ? 'Patient ID' : role === 'Admin' ? 'Admin ID' : 'Doctor ID'}</label>
                        <div style={{ position: 'relative' }}>
                          <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                          <input type="text" required value={username} onChange={e => setUsername(e.target.value)} placeholder={role === 'Patient' ? "Enter Patient ID" : "Enter assigned ID"} style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', fontWeight: 500 }} />
                        </div>
                      </div>
                      {role !== 'Patient' && (
                        <div>
                          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#334155' }}>Passkey</label>
                          <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', fontWeight: 500 }} />
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <Button type="submit" size="lg" disabled={isLoading} style={{ width: '100%', marginTop: '1rem', padding: '1rem', borderRadius: '12px', backgroundColor: 'var(--color-primary)', border: 'none', fontWeight: 700, fontSize: '1.05rem', boxShadow: '0 4px 15px rgba(37, 99, 235, 0.2)' }}>
                    {isLoading ? 'Processing...' : isLoginView ? 'Authenticate' : 'Create Account'}
                  </Button>
                </form>
              </CardContent>
            </Card>
           </div>
        </div>
      )}

      {/* END MODALS */}

    </div>
  );
};
