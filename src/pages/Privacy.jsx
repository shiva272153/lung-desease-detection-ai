import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ShieldCheck } from 'lucide-react';

export const Privacy = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', color: '#0F172A', fontFamily: "'Inter', sans-serif" }}>
      <nav style={{ padding: '1.5rem 5%', display: 'flex', alignItems: 'center', backgroundColor: 'white', borderBottom: '1px solid #E2E8F0' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#64748B', textDecoration: 'none' }}>
          <ChevronLeft size={20} /> Back to Portal
        </Link>
      </nav>
      
      <main style={{ maxWidth: '800px', margin: '4rem auto', padding: '0 2rem' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '3rem' }}>
           <div style={{ backgroundColor: '#ECFDF5', padding: '1rem', borderRadius: '16px' }}>
              <ShieldCheck size={40} color="#10B981" />
           </div>
           <div>
             <h1 style={{ fontSize: '3rem', fontWeight: 800 }}>Privacy Policy</h1>
             <p style={{ fontSize: '1.1rem', color: '#64748B', marginTop: '0.5rem' }}>Effective Date: January 1, 2026</p>
           </div>
         </div>
         
         <div style={{ backgroundColor: 'white', padding: '3.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', lineHeight: 1.8, fontSize: '1.05rem', color: '#475569' }}>
            <h3 style={{ color: '#0F172A', fontWeight: 800, fontSize: '1.5rem', marginBottom: '1rem' }}>1. Data Collection & HIPAA Compliance</h3>
            <p style={{ marginBottom: '2.5rem' }}>All clinical datasets, including X-Rays and personal diagnostics uploaded onto MedAI, are securely encrypted and process dynamically without third-party intervention. We strictly adhere to HIPAA compliance protocols for handling protected health information (PHI).</p>
            
            <h3 style={{ color: '#0F172A', fontWeight: 800, fontSize: '1.5rem', marginBottom: '1rem' }}>2. Use of AI in Medical Context</h3>
            <p style={{ marginBottom: '2.5rem' }}>The Convolutional Neural Networks employed for lung disease detection operate as clinical assistance layers. They are explicitly designed to assist registered medical doctors and do not legally replace professional human decision-making and final diagnostics.</p>

            <h3 style={{ color: '#0F172A', fontWeight: 800, fontSize: '1.5rem', marginBottom: '1rem' }}>3. Data Retention</h3>
            <p style={{ marginBottom: '2.5rem' }}>User records and patient scan reports are kept within active server allocations until deleted entirely by an Administrator or the specific Doctor assigned to the case. Database purges occur automatically off schedule for temporary tokens.</p>

            <h3 style={{ color: '#0F172A', fontWeight: 800, fontSize: '1.5rem', marginBottom: '1rem' }}>4. Consent</h3>
            <p>By registering on the platform via the Patient or Staff interface, you implicitly consent to our secure data parsing architectures as detailed under the international healthcare provisions of 2025.</p>
         </div>
      </main>
    </div>
  );
};
