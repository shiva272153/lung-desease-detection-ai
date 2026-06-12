import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Phone, Mail, MapPin } from 'lucide-react';

export const Contact = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', color: '#0F172A', fontFamily: "'Inter', sans-serif" }}>
      <nav style={{ padding: '1.5rem 5%', display: 'flex', alignItems: 'center', backgroundColor: 'white', borderBottom: '1px solid #E2E8F0' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#64748B', textDecoration: 'none' }}>
          <ChevronLeft size={20} /> Back to Portal
        </Link>
      </nav>
      
      <main style={{ maxWidth: '800px', margin: '4rem auto', padding: '0 2rem' }}>
         <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
           <h1 style={{ fontSize: '3rem', fontWeight: 800 }}>Contact Support</h1>
           <p style={{ fontSize: '1.25rem', color: '#64748B', marginTop: '1rem' }}>We're here to help around the clock. Reach out to our dedicated teams.</p>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)' }}>
                 <div style={{ backgroundColor: '#F1F5F9', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <Phone color="var(--color-primary)" />
                 </div>
                 <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Medical Emergency</h3>
                 <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>24/7 dedicated line for clinical staff requiring immediate assistance.</p>
                 <p style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-primary)' }}>+1 (800) MED-AI24</p>
             </div>
             
             <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)' }}>
                 <div style={{ backgroundColor: '#F1F5F9', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <Mail color="#0D9488" />
                 </div>
                 <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>IT Support</h3>
                 <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>For system outages, database issues, or portal registration problems.</p>
                 <p style={{ fontWeight: 800, fontSize: '1.25rem', color: '#0D9488' }}>support@medai-net.org</p>
             </div>
         </div>
         
         <div style={{ marginTop: '2rem', backgroundColor: 'white', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
             <MapPin color="#EF4444" size={32} />
             <div>
                <h4 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Global Headquarters</h4>
                <p style={{ color: '#64748B' }}>1st Avenue, Medical Tech Park, San Francisco, CA 94105</p>
             </div>
         </div>
      </main>
    </div>
  );
};
