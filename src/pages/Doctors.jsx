import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Search, Plus, Trash2, AlertCircle, Edit2, Save, X } from 'lucide-react';

export const Doctors = () => {
  const location = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  
  const [editingDocId, setEditingDocId] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: '', specialty: '' });

  // Handle URL path changes for menu bar functionality
  useEffect(() => {
    if (location.pathname.includes('/add-doctor')) {
      setShowForm(true);
      setEditingDocId(null);
    } else if (location.pathname.includes('/update-doctor')) {
      setShowForm(false);
    } else {
      setShowForm(false);
      setEditingDocId(null);
    }
  }, [location.pathname]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/doctors`)
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          setDoctors(data.data);
          setFilteredDoctors(data.data);
        } else {
          setError(data.message);
        }
      })
      .catch(() => setError('Network error syncing with doctors database.'))
      .finally(() => setLoading(false));
  }, []);

  // Searching
  useEffect(() => {
    const query = searchQuery.toLowerCase();
    const updated = doctors.filter(d => 
      d.name.toLowerCase().includes(query) || 
      d.specialty.toLowerCase().includes(query)
    );
    setFilteredDoctors(updated);
  }, [searchQuery, doctors]);

  const handleAddDoctor = (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    const formData = new FormData(e.target);
    const newDocData = {
      name: formData.get('name'),
      specialty: formData.get('specialty')
    };
    
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDocData)
    })
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          const freshDocs = [...doctors, data.data];
          setDoctors(freshDocs);
          if (!location.pathname.includes('/add-doctor')) setShowForm(false);
          e.target.reset(); // clear form
        } else {
          setError(data.message);
        }
      })
      .catch(() => setError('Network Error: Database unreachable.'))
      .finally(() => setSaving(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this doctor? This action cannot be undone.")) return;
    
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/doctors/${id}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setDoctors(doctors.filter(d => d.id !== id));
      } else {
        setError(data.message || "Failed to delete.");
      }
    })
    .catch(() => setError("Network Error."));
  };

  const handleEditClick = (doc) => {
    setEditingDocId(doc.id);
    setEditFormData({ name: doc.name, specialty: doc.specialty });
  };

  const handleUpdateDoctor = (id) => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/doctors/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editFormData)
    })
    .then(res => res.json())
    .then(data => {
      if(data.success) {
        setDoctors(doctors.map(d => d.id === id ? { ...d, ...editFormData } : d));
        setEditingDocId(null);
      } else {
        setError(data.message);
      }
    })
    .catch(() => setError('Network Error during update'));
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Medical Staff Directory</h1>
          <p className="text-muted">Manage all registered hospital doctors and specialists.</p>
        </div>
        {!location.pathname.includes('/add-doctor') && (
          <Button onClick={() => setShowForm(!showForm)} icon={Plus}>
            Register Doctor
          </Button>
        )}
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
            <h3 style={{ fontSize: '1.125rem' }}>Add New Doctor</h3>
          </div>
          <CardContent style={{ padding: '1.5rem' }}>
            <form onSubmit={handleAddDoctor} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label>Full Name</label>
                  <input type="text" name="name" required placeholder="Ex. Dr. Adam Smith" />
                </div>
                <div>
                  <label>Specialty</label>
                  <select name="specialty" required>
                    <option value="">Select Specialty</option>
                    <option value="Pulmonologist">Pulmonologist</option>
                    <option value="Radiologist">Radiologist</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Cardiologist">Cardiologist</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                {!location.pathname.includes('/add-doctor') && (
                  <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                )}
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Register Staff'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', width: '300px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search doctors by name or specialty..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 1rem 0.5rem 2.5rem',
              }}
            />
          </div>
        </div>
        <CardContent style={{ padding: '0' }}>
          {loading ? (
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading medical staff...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>ID</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Staff Name</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Specialty</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.length === 0 ? (
                   <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>{doctors.length > 0 ? 'No doctors match search.' : 'No doctors found.'}</td></tr>
                ) : filteredDoctors.map((doc, idx) => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-primary)' }}>DOC-{doc.id.substring(0, 6)}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                      {editingDocId === doc.id ? (
                        <input 
                          type="text" 
                          value={editFormData.name}
                          onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                          style={{ padding: '0.25rem' }}
                        />
                      ) : (
                        doc.name
                      )}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      {editingDocId === doc.id ? (
                        <select 
                          value={editFormData.specialty}
                          onChange={(e) => setEditFormData({...editFormData, specialty: e.target.value})}
                          style={{ padding: '0.25rem' }}
                        >
                          <option value="Pulmonologist">Pulmonologist</option>
                          <option value="Radiologist">Radiologist</option>
                          <option value="General Physician">General Physician</option>
                          <option value="Cardiologist">Cardiologist</option>
                        </select>
                      ) : (
                        doc.specialty
                      )}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                      <Badge variant={'success'}>{doc.status || 'Active'}</Badge>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      {editingDocId === doc.id ? (
                        <>
                          <Button variant="ghost" size="sm" style={{ padding: '0.25rem', color: 'var(--color-primary)' }} onClick={() => handleUpdateDoctor(doc.id)} title="Save Changes"><Save size={16} /></Button>
                          <Button variant="ghost" size="sm" style={{ padding: '0.25rem' }} onClick={() => setEditingDocId(null)} title="Cancel"><X size={16} /></Button>
                        </>
                      ) : (
                        <>
                          <Button variant="ghost" size="sm" style={{ padding: '0.25rem', color: 'var(--color-primary)' }} onClick={() => handleEditClick(doc)} title="Edit Record"><Edit2 size={16} /></Button>
                          <Button variant="ghost" size="sm" style={{ padding: '0.25rem', color: 'var(--color-danger)' }} onClick={() => handleDelete(doc.id)} title="Delete Record"><Trash2 size={16} /></Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
