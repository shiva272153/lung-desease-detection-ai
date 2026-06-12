import React, { useState, useEffect } from 'react';
import { Bell, Search, Menu, Clock, FileText, Moon, Sun } from 'lucide-react';
import { Button } from '../UI/Button';

export const Navbar = ({ toggleMenu }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check initial dark mode state
    if (document.body.classList.contains('dark-mode')) {
      setIsDarkMode(true);
    }
  }, []);

  const toggleDarkMode = () => {
    document.body.classList.toggle('dark-mode');
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    // Generate a simple dynamic list based on API polling
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments`),
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`)
    ])
    .then(async ([aptRes, repRes]) => {
      const apts = await aptRes.json();
      const reps = await repRes.json();
      
      let notifs = [];
      if(apts.success) {
        const pendingApts = apts.data.filter(a => a.status !== 'Completed');
        if (pendingApts.length > 0) notifs.push({ id: 'a1', type: 'appointment', text: `${pendingApts.length} Appointments still pending today.` });
      }
      if(reps.success) {
        const pendingReps = reps.data.filter(r => r.status === 'Pending Review');
        if (pendingReps.length > 0) notifs.push({ id: 'r1', type: 'report', text: `${pendingReps.length} AI Scans require clinical sign-off.` });
      }
      setNotifications(notifs);
    })
    .catch(() => console.log('Silently failing notification polling.'));
  }, []);

  return (
    <header style={{
      height: '70px',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1rem',
      position: 'sticky',
      top: 0,
      zIndex: 30
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
        <Button 
          variant="ghost" 
          size="sm" 
          className="md-hidden-override"
          onClick={toggleMenu}
          style={{ padding: '0.5rem', borderRadius: '50%' }}
        >
          <Menu size={20} />
        </Button>

        <div className="search-container" style={{ display: 'flex', alignItems: 'center', maxWidth: '400px', width: '100%', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--color-text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search patients, reports..." 
            style={{
              width: '100%',
              padding: '0.625rem 1rem 0.625rem 2.5rem',
              backgroundColor: 'var(--color-background)',
              border: '1px solid transparent',
              borderRadius: '9999px',
              transition: 'all 0.2s',
            }}
            onFocus={(e) => {
              e.target.style.backgroundColor = 'var(--color-surface)';
              e.target.style.borderColor = 'var(--color-primary)';
            }}
            onBlur={(e) => {
              e.target.style.backgroundColor = 'var(--color-background)';
              e.target.style.borderColor = 'transparent';
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingRight: '1rem', position: 'relative' }}>
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={toggleDarkMode}
          style={{ position: 'relative', borderRadius: '50%', padding: '0.5rem', width: '40px', height: '40px' }}
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun size={20} color="var(--color-warning)" /> : <Moon size={20} color="var(--color-text-muted)" />}
        </Button>

        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setShowNotifications(!showNotifications)}
          style={{ position: 'relative', borderRadius: '50%', padding: '0.5rem', width: '40px', height: '40px' }}
        >
          <Bell size={20} color="var(--color-text-muted)" />
          {notifications.length > 0 && (
            <span style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              width: '8px',
              height: '8px',
              backgroundColor: 'var(--color-danger)',
              borderRadius: '50%',
              border: '2px solid var(--color-surface)'
            }}></span>
          )}
        </Button>

        {showNotifications && (
          <div className="animate-fade-in" style={{
            position: 'absolute',
            top: '50px',
            right: '1rem',
            width: '320px',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            overflow: 'hidden',
            zIndex: 100
          }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-background)' }}>
              <h4 style={{ fontWeight: 600, fontSize: '0.875rem' }}>Notifications</h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {notifications.length > 0 ? notifications.map((n, idx) => (
                <div key={idx} style={{ padding: '1rem', borderBottom: idx !== notifications.length - 1 ? '1px solid var(--color-border)' : 'none', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', cursor: 'pointer', transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  {n.type === 'report' ? <FileText size={18} color="var(--color-primary)" /> : <Clock size={18} color="var(--color-warning)" />}
                  <div>
                     <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>System Alert</p>
                     <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{n.text}</p>
                  </div>
                </div>
              )) : (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  You're all caught up!
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
