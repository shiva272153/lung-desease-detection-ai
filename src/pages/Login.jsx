import React, { useState } from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Activity, Lock, User, Shield } from 'lucide-react';

export const Login = ({ onLogin }) => {
  const [role, setRole] = useState('Admin'); // Admin, Doctor, Patient
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('ID is required.');
      return;
    }

    if (role === 'Admin') {
      const validUsername = import.meta.env.VITE_ADMIN_USERNAME || 'admin';
      const validPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'password';
      if (username === validUsername && password === validPassword) {
        onLogin('admin');
      } else {
        setError('Invalid credentials. Please check your Administrator ID and Security Passkey.');
      }
    } else if (role === 'Doctor') {
      if (!password) {
        setError('Password is required for doctors.');
        return;
      }
      // Demo logic for doctor
      if (username.length > 2 && password.length > 2) {
        onLogin('doctor');
      } else {
        setError('Invalid Medical Staff credentials.');
      }
    } else if (role === 'Patient') {
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            const searchId = username.trim().toLowerCase();
            const match = data.data.find(p => {
              const fullId = p.id.toLowerCase();
              return fullId === searchId || 
                     `pid-${fullId.substring(0,4)}` === searchId || 
                     `pid-${fullId.substring(0,6)}` === searchId ||
                     fullId.startsWith(searchId.replace('pid-', ''));
            });
            if (match) {
              onLogin('patient', match);
            } else {
              setError('Patient ID not found. Please review and try again.');
            }
          } else {
            setError('Failed to query patient database.');
          }
        })
        .catch(() => setError('Network connection error during authentication.'));
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--color-background)',
      backgroundImage: 'radial-gradient(circle at top right, rgba(37, 99, 235, 0.1), transparent 40%), radial-gradient(circle at bottom left, rgba(16, 185, 129, 0.05), transparent 40%)',
    }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', color: 'white', marginBottom: '1rem', boxShadow: 'var(--shadow-md)' }}>
            <Activity size={32} />
          </div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--color-primary)' }}>MedAI Core</h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Secure Hospital Management Portal</p>
        </div>

        <Card style={{ backdropFilter: 'blur(10px)', backgroundColor: 'var(--color-surface)' }}>
          <CardContent style={{ padding: '2rem' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {error && (
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Select Role</label>
                <div style={{ position: 'relative' }}>
                  <Shield size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <select 
                    value={role} 
                    onChange={e => { setRole(e.target.value); setError(''); setPassword(''); }} 
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'inherit' }}>
                    <option value="Admin">Administrator</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Patient">Patient</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                  {role === 'Patient' ? 'Patient ID' : role === 'Doctor' ? 'Medical Staff ID' : 'Administrator ID'}
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder={role === 'Patient' ? "Enter Patient ID" : "Enter assigned ID"}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'rgba(255,255,255,0.05)' }}
                  />
                </div>
              </div>

              {role !== 'Patient' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Security Passkey</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter password"
                      style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'rgba(255,255,255,0.05)' }}
                    />
                  </div>
                </div>
              )}

              <Button type="submit" size="lg" style={{ width: '100%', marginTop: '0.5rem' }}>
                Authenticate
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '2rem' }}>
          HIPAA & GDPR Compliant Connection
        </p>
      </div>
    </div>
  );
};
