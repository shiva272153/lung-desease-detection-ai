import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Activity } from 'lucide-react';

export const About = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', color: '#0F172A', fontFamily: "'Inter', sans-serif" }}>
      <nav style={{ padding: '1.5rem 5%', display: 'flex', alignItems: 'center', backgroundColor: 'white', borderBottom: '1px solid #E2E8F0' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#64748B', textDecoration: 'none' }}>
          <ChevronLeft size={20} /> Back to Portal
        </Link>
      </nav>
      
      <main style={{ maxWidth: '800px', margin: '4rem auto', padding: '0 2rem' }}>
         <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
           <Activity size={48} color="var(--color-primary)" style={{ margin: '0 auto 1.5rem auto' }} />
           <h1 style={{ fontSize: '3rem', fontWeight: 800 }}>Our Story</h1>
           <p style={{ fontSize: '1.25rem', color: '#64748B', marginTop: '1rem' }}>The intersection of Advanced AI and Clinical Practicality.</p>
         </div>
         
         <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', lineHeight: 1.8, fontSize: '1.1rem' }}>
            <p style={{ marginBottom: '1.5rem' }}>MedAI represents a massive leap forward in automating clinical pipelines. We act as the bridge between highly convoluted deep learning networks and the everyday workflow of a busy hospital.</p>
            <p style={{ marginBottom: '1.5rem' }}>Our goal is to streamline hospital pipelines by predicting lung abnormalities directly from standard digital X-Rays using robust neural nodes. Our architecture ensures that doctors spend less time analyzing opacity patterns and more time deciding on effective treatment paths.</p>
            <p>Founded by a hybrid team of data scientists and pulmonologists, MedAI continues to set the benchmark for AI-driven clinical software globally.</p>
         </div>
      </main>
    </div>
  );
};
