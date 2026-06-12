import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  Calendar, 
  FileText,
  Activity,
  X,
  UserCog,
  UserCircle,
  UserPlus,
  LogOut
} from 'lucide-react';
import { Button } from '../UI/Button';

export const Sidebar = ({ isOpen, setIsOpen, userRole, onLogout }) => {
  let menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '' }
  ];

  if (userRole === 'admin') {
    menuItems.push({ name: 'Doctors', icon: Stethoscope, path: 'doctors' });
    menuItems.push({ name: 'Add Doctor', icon: UserPlus, path: 'add-doctor' });
    menuItems.push({ name: 'Update Doctor', icon: UserCog, path: 'update-doctor' });
    menuItems.push({ name: 'Patients', icon: Users, path: 'patients' });
  } else if (userRole === 'doctor') {
    menuItems.push({ name: 'Patients', icon: Users, path: 'patients' });
    menuItems.push({ name: 'AI Detection', icon: Activity, path: 'ai-detection' });
  }

  if (userRole !== 'patient') {
    menuItems.push({ name: 'Appointments', icon: Calendar, path: 'appointments' });
    menuItems.push({ name: 'Reports', icon: FileText, path: 'reports' });
  }

  menuItems.push({ name: 'My Profile', icon: UserCircle, path: 'profile' });

  return (
    <aside className="sidebar" style={{
      width: '260px',
      backgroundColor: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 40,
      transform: isOpen ? 'translateX(0)' : '',
      transition: 'transform 0.3s ease-in-out'
    }}>
      <div style={{
        padding: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            padding: '0.5rem',
            borderRadius: 'var(--radius-md)'
          }}>
            <Stethoscope size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.125rem', color: 'var(--color-primary)' }}>MedAI</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Hospital System</p>
          </div>
        </div>
        
        {/* Mobile close button */}
        <Button 
          variant="ghost" 
          size="sm" 
          className="md-hidden-override"
          onClick={() => setIsOpen(false)}
          style={{ padding: '0.25rem', borderRadius: '50%' }}
        >
          <X size={20} />
        </Button>
      </div>

      <nav style={{ padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: '0.5rem', letterSpacing: '0.05em', paddingLeft: '0.5rem' }}>Menu</p>
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={() => setIsOpen(false)}
            end={item.path === ''}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
              backgroundColor: isActive ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
              fontWeight: isActive ? 600 : 500,
              transition: 'all 0.2s ease',
            })}
          >
            <item.icon size={20} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img 
            src={`https://ui-avatars.com/api/?name=${userRole || 'User'}&background=0D9488&color=fff`} 
            alt="Avatar"
            style={{ width: '40px', height: '40px', borderRadius: '50%' }}
          />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, textTransform: 'capitalize' }}>{userRole}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Authenticated</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            width: '100%',
            padding: '0.625rem 1rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'transparent',
            color: 'var(--color-danger)',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontFamily: 'inherit'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
            e.currentTarget.style.borderColor = 'var(--color-danger)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
