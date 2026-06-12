import React from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { User, Activity, Edit2, Shield, Mail, Key } from 'lucide-react';
import { Badge } from '../components/UI/Badge';

export const Profile = ({ userRole, authUser }) => {
  const getRoleDisplayName = () => {
    switch (userRole) {
      case 'admin': return 'Hospital Administrator';
      case 'doctor': return 'Medical Pulmonologist';
      case 'patient': return 'Registered Patient';
      default: return 'User';
    }
  };

  const getAvatarUrl = () => {
    const name = authUser?.name || getDefaultName();
    return `https://ui-avatars.com/api/?name=${name}&background=0D9488&color=fff&size=128`;
  };

  const getDefaultName = () => {
    if (userRole === 'admin') return 'Administrator Root';
    if (userRole === 'doctor') return 'Dr. Medical Staff';
    return 'Registered User';
  };

  const getDefaultId = () => {
    if (userRole === 'admin') return 'ADM-001';
    if (userRole === 'doctor') return 'DOC-1024';
    return 'USR-000';
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div>
        <h1 style={{ marginBottom: '0.5rem' }}>Account Profile</h1>
        <p className="text-muted">Manage your personal information and system preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: Avatar and Basic Info */}
        <Card style={{ gridColumn: 'span 1' }}>
          <CardContent style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <img 
                src={getAvatarUrl()} 
                alt="Profile Avatar" 
                style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid var(--color-background)', boxShadow: 'var(--shadow-md)' }}
              />
            </div>
            
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              {authUser?.name || getDefaultName()}
            </h2>
            <p style={{ color: 'var(--color-primary)', fontWeight: 500, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
              <Shield size={16} /> {getRoleDisplayName()}
            </p>

            <Badge variant="success" style={{ marginBottom: '2rem' }}>Active Account</Badge>

            <div style={{ width: '100%', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                <span className="text-muted">System ID</span>
                <span style={{ fontWeight: 600 }}>
                  {userRole === 'patient' && authUser?.id ? `PID-${authUser.id.substring(0, 6).toUpperCase()}` : (authUser?.id || getDefaultId())}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span className="text-muted">Joined</span>
                <span style={{ fontWeight: 600 }}>Jan 2026</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Side: Details & Actions */}
        <Card style={{ gridColumn: 'span 2' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <h3 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <User size={20} color="var(--color-primary)" /> Personal Details
             </h3>
             <Button variant="outline" size="sm" icon={Edit2}>Edit Profile</Button>
          </div>
          
          <CardContent style={{ padding: '1.5rem' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginBottom: '2rem' }}>
               <div>
                 <label style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                 <p style={{ fontSize: '1rem', fontWeight: 500, marginTop: '0.25rem' }}>{authUser?.name || getDefaultName()}</p>
               </div>
               
               <div>
                 <label style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
                 <p style={{ fontSize: '1rem', fontWeight: 500, marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <Mail size={16} className="text-muted" /> 
                   {authUser?.email || `${(authUser?.name || getDefaultName()).toLowerCase().replace(/ /g, '.')}@medai.hospital`}
                 </p>
               </div>

               {userRole === 'patient' && authUser && (
                 <>
                   <div>
                     <label style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Age</label>
                     <p style={{ fontSize: '1rem', fontWeight: 500, marginTop: '0.25rem' }}>{authUser.age} Years</p>
                   </div>
                   <div>
                     <label style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Gender</label>
                     <p style={{ fontSize: '1rem', fontWeight: 500, marginTop: '0.25rem' }}>{authUser.gender}</p>
                   </div>
                 </>
               )}

               {userRole === 'doctor' && (
                 <div>
                   <label style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Specialty</label>
                   <p style={{ fontSize: '1rem', fontWeight: 500, marginTop: '0.25rem' }}>Diagnostic Pulmonology</p>
                 </div>
               )}
            </div>

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Key size={18} color="var(--color-warning)" /> Security Settings
              </h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
                For security reasons, resetting your password requires mandatory 2FA confirmation via your registered email device.
              </p>
              <Button variant="outline">Request Password Reset</Button>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
