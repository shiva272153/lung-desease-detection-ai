import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Calendar, Clock, User, Plus, AlertCircle, Trash2, CheckCircle2 } from 'lucide-react';

export const Appointments = () => {
  const [showForm, setShowForm] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Initial Fetch
  useEffect(() => {
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments`),
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`)
    ])
      .then(async ([aptsRes, ptsRes]) => {
        const aptsData = await aptsRes.json();
        const ptsData = await ptsRes.json();
        
        if(aptsData.success) setAppointments(aptsData.data);
        if(ptsData.success) setPatients(ptsData.data);
      })
      .catch(err => setError("Network Error connecting to the database."))
      .finally(() => setLoading(false));
  }, []);

  const handleBook = (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const formData = new FormData(e.target);
    const newApt = {
      patientId: formData.get('patientId'),
      doctor_name: formData.get('doctor_name'),
      date: formData.get('date'),
      time: formData.get('time'),
      type: formData.get('type')
    };

    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newApt)
    })
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          setAppointments([...appointments, data.data]);
          setShowForm(false);
        } else {
          setError(data.message || "Failed to book appointment.");
        }
      })
      .catch(err => setError("Network Error saving the record."))
      .finally(() => setSaving(false));
  };

  const handleCancel = (id) => {
    if (!window.confirm("Are you sure you want to cancel and delete this appointment?")) return;

    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments/${id}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setAppointments(appointments.filter(a => a.id !== id));
      } else {
        setError(data.message || "Failed to cancel.");
      }
    })
    .catch(() => setError("Network Error connecting during cancellation."));
  };

  const handleUpdateStatus = (id, newStatus) => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setAppointments(appointments.map(a => a.id === id ? { ...a, status: newStatus } : a));
      } else {
        setError(data.message || "Failed to update status.");
      }
    })
    .catch(() => setError("Network Error connecting during status update."));
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Appointments</h1>
          <p className="text-muted">Manage patient schedules and bookings.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} icon={Plus}>
          Book Appointment
        </Button>
      </div>

      {error && (
        <div className="animate-fade-in" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-danger)' }}>
          <AlertCircle size={20} />
          <p style={{ fontWeight: 500 }}>{error}</p>
        </div>
      )}

      {showForm && (
        <Card className="animate-fade-in">
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '1.125rem' }}>Book New Appointment</h3>
          </div>
          <CardContent style={{ padding: '1.5rem' }}>
            <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label>Patient Selection</label>
                  <select name="patientId" required>
                    <option value="">Select Enrolled Patient...</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} (PID-{p.id.substring(0, 6).toUpperCase()})</option>)}
                  </select>
                </div>
                <div>
                  <label>Doctor</label>
                  <select name="doctor_name" required>
                    <option value="">Select Doctor</option>
                    <option value="Dr. Adam Smith">Dr. Adam Smith (Pulmonologist)</option>
                    <option value="Dr. Emily Chen">Dr. Emily Chen (Radiologist)</option>
                  </select>
                </div>
                <div>
                  <label>Date</label>
                  <input type="date" name="date" required />
                </div>
                <div>
                  <label>Time</label>
                  <input type="time" name="time" required />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Appointment Type</label>
                  <select name="type" required>
                    <option value="">Select Type</option>
                    <option value="Consultation">Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="AI Result Review">AI Result Review</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? 'Booking...' : 'Confirm Booking'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading appointments database...</div>
        ) : appointments.length === 0 ? (
          <Card><div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No upcoming appointments scheduled.</div></Card>
        ) : appointments.map((apt, idx) => (
          <Card key={idx}>
            <CardContent style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: 'var(--color-background)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--color-danger)', fontWeight: 600 }}>
                    {new Date(apt.date).toLocaleString('default', { month: 'short' }).toUpperCase()}
                  </span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                     {new Date(apt.date).getDate()}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <h3 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {patients.find(p => p.id === apt.patientId)?.name || 'Unknown Patient'}
                    <Badge variant="primary">{apt.type}</Badge>
                    <Badge variant={apt.status === 'Completed' ? 'success' : 'neutral'}>{apt.status || 'Scheduled'}</Badge>
                  </h3>
                  <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={16} /> {apt.time}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><User size={16} /> {apt.doctor_name}</span>
                  </div>
                </div>

              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {apt.status !== 'Completed' && (
                  <Button variant="outline" size="sm" style={{ color: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => handleUpdateStatus(apt.id, 'Completed')}>
                    Complete <CheckCircle2 size={16} style={{ marginLeft: '0.25rem' }} />
                  </Button>
                )}
                <Button variant="ghost" size="sm" style={{ color: 'var(--color-danger)' }} onClick={() => handleCancel(apt.id)}>
                   <Trash2 size={18} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
