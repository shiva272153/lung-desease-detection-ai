import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Search, Plus, Edit2, Trash2, AlertCircle, Eye, X, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const Patients = () => {
  const [showForm, setShowForm] = useState(false);
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [historyModalOpen, setHistoryModalOpen] = useState(null); // stores active patient object
  const [historyReports, setHistoryReports] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`)
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          setPatients(data.data);
          setFilteredPatients(data.data);
        } else {
          setError(data.message);
        }
      })
      .catch(err => {
        setError('Network error syncing with patients database.');
      })
      .finally(() => setLoading(false));
  }, []);

  // Handle local searching
  useEffect(() => {
    const query = searchQuery.toLowerCase();
    const updated = patients.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.id.toLowerCase().includes(query)
    );
    setFilteredPatients(updated);
  }, [searchQuery, patients]);

  const handleAddPatient = (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    const formData = new FormData(e.target);
    const newPatientData = {
      name: formData.get('name'),
      age: parseInt(formData.get('age')),
      gender: formData.get('gender')
    };
    
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPatientData)
    })
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          const freshPatients = [...patients, data.data];
          setPatients(freshPatients);
          setShowForm(false);
        } else {
          setError(data.message);
        }
      })
      .catch(err => setError('Network Error: Database unreachable.'))
      .finally(() => setSaving(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this patient? This will permanently remove their records.")) return;

    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients/${id}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setPatients(patients.filter(p => p.id !== id));
      } else {
        setError(data.message || "Failed to delete.");
      }
    })
    .catch(() => setError("Network Error connecting during deletion."));
  };

  const openHistory = (patient) => {
    setHistoryModalOpen(patient);
    setHistoryLoading(true);
    setHistoryReports([]);
    
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`)
      .then(res => res.json())
      .then(data => {
        if(data.success) {
           const specificReports = data.data.filter(r => r.patientId === patient.id);
           setHistoryReports(specificReports.reverse());
        }
      })
      .catch(err => console.error("Could not fetch reports"))
      .finally(() => setHistoryLoading(false));
  };

  const downloadPDF = (report, patientName) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text("MedAI Clinical Scan Report", 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
    
    doc.autoTable({
      startY: 40,
      head: [['Field', 'Details']],
      body: [
        ['Report ID', report.id || 'N/A'],
        ['Patient Name', patientName || report.patient || 'Unknown'],
        ['Date Uploaded', report.date],
        ['AI Finding', report.aiResult],
        ['Confidence', `${report.confidence}%`],
        ['Description', report.description || '-']
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] }
    });
    doc.save(`MedAI_Report_${patientName || 'Unknown'}.pdf`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', position: 'relative' }}>
      
      {/* HISTORY MODAL */}
      {historyModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }}>
          <Card className="animate-fade-in" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                 <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   {historyModalOpen.name}'s Medical History
                 </h3>
                 <p className="text-muted" style={{ fontSize: '0.875rem' }}>PID-{historyModalOpen.id.substring(0,6).toUpperCase()} • {historyModalOpen.age} yrs • {historyModalOpen.gender}</p>
              </div>
              <Button variant="ghost" onClick={() => setHistoryModalOpen(null)}><X size={20} /></Button>
            </div>
            <CardContent style={{ padding: '1.5rem' }}>
               <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>Past AI Diagnoses</h4>
               {historyLoading ? (
                 <p className="text-muted">Fetching timeline records...</p>
               ) : historyReports.length === 0 ? (
                 <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-muted)' }}>
                   No historical scans or reports found for this patient.
                 </div>
               ) : (
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                   {historyReports.map(report => (
                      <div key={report.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)', borderLeft: report.aiResult === 'Normal' ? '4px solid var(--color-success)' : '4px solid var(--color-danger)' }}>
                        <div>
                           <p style={{ fontWeight: 600, fontSize: '1.125rem' }}>{report.aiResult} <span style={{ fontSize: '0.875rem', fontWeight: 400, color: 'var(--color-text-muted)' }}>({report.confidence}% Match)</span></p>
                           <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{report.description}</p>
                        </div>
                        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                           <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{report.date}</p>
                           <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                             <Badge variant="neutral">{report.type}</Badge>
                             <Button variant="ghost" size="sm" onClick={() => downloadPDF(report, historyModalOpen.name)} style={{ padding: '0.25rem', color: 'var(--color-primary)' }} title="Download PDF"><Download size={16} /></Button>
                           </div>
                        </div>
                      </div>
                   ))}
                 </div>
               )}
            </CardContent>
          </Card>
        </div>
      )}


      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Patient Management</h1>
          <p className="text-muted">View and manage all registered patients.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} icon={Plus}>
          Add New Patient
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
            <h3 style={{ fontSize: '1.125rem' }}>Add New Patient</h3>
          </div>
          <CardContent style={{ padding: '1.5rem' }}>
            <form onSubmit={handleAddPatient} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label>Full Name</label>
                  <input type="text" name="name" required placeholder="Ex. John Doe" />
                </div>
                <div>
                  <label>Age</label>
                  <input type="number"name="age" required placeholder="Ex. 45" />
                </div>
                <div>
                  <label>Gender</label>
                  <select name="gender" required>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Patient'}</Button>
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
              placeholder="Search patients by name or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 1rem 0.5rem 2.5rem',
              }}
            />
          </div>
          <Button variant="outline" size="sm">Filter</Button>
        </div>
        <CardContent style={{ padding: '0' }}>
          {loading ? (
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading patients database...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>ID</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Name</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Age</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Gender</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Last Visit</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                   <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center' }}>{patients.length > 0 ? 'No patients match your search.' : 'No patients found in database.'}</td></tr>
                ) : filteredPatients.map((patient, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-primary)' }}>PID-{patient.id.substring(0, 6).toUpperCase()}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{patient.name}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{patient.age}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{patient.gender}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{patient.lastVisit}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                      <Badge variant={patient.status === 'Active' ? 'success' : 'neutral'}>{patient.status}</Badge>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <Button variant="ghost" size="sm" style={{ padding: '0.25rem' }} onClick={() => openHistory(patient)} title="View History"><Eye size={16} /></Button>
                      <Button variant="ghost" size="sm" style={{ padding: '0.25rem', color: 'var(--color-danger)' }} onClick={() => handleDelete(patient.id)} title="Delete Patient"><Trash2 size={16} /></Button>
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
