import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/UI/Card';
import { Calendar, Stethoscope, FileText, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/UI/Button';
import { Badge } from '../../components/UI/Badge';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const DoctorDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [reports, setReports] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`),
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`),
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments`)
    ])
    .then(async ([ptsRes, repsRes, aptsRes]) => {
      const ptsData = await ptsRes.json();
      const repsData = await repsRes.json();
      const aptsData = await aptsRes.json();
      
      if(ptsData.success) {
        // Get the 3 most recently created patients (assuming id sorting roughly implies recency or reversing)
        setPatients(ptsData.data.reverse().slice(0, 3));
      }
      if(repsData.success) {
        setReports(repsData.data.reverse().slice(0, 3));
      }
      if(aptsData.success) {
        // filter active ones
        setAppointments(aptsData.data.filter(a => a.status !== 'Completed'));
      }
    })
    .catch(err => console.error("Could not fetch dashboard logic", err))
    .finally(() => setLoading(false));
  }, []);

  const downloadPDF = (report) => {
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
        ['Report ID', report.id],
        ['Patient Name', report.patient || 'Unknown'],
        ['Date Uploaded', report.date],
        ['AI Finding', report.aiResult],
        ['Confidence', `${report.confidence}%`],
        ['Description', report.description || '-']
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] }
    });
    doc.save(`MedAI_Report_${report.patient || 'Unknown'}.pdf`);
  };

  const pendingReviews = reports.filter(r => r.status === 'Pending Review').length;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--color-primary)' }}>Doctor Workspace</h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Quickly access AI predictions, patients, and upcoming appointments.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <Card>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={20} /> Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
             {loading ? <p>Loading...</p> : <p style={{ fontSize: '2rem', fontWeight: 700 }}>{appointments.length}</p>}
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Appointments Remaining</p>
            <Link to="appointments"><Button variant="outline" size="sm" style={{ marginTop: '1rem' }}>View Schedule</Button></Link>
          </CardContent>
        </Card>
        
        <Card style={{ border: '1px solid var(--color-primary)' }}>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}><Stethoscope size={20} /> AI Pulmonary Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Initiate an immediate X-Ray evaluation.</p>
            <Link to="ai-detection"><Button size="sm">Start Detection</Button></Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FileText size={20} /> Pending Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <p>Loading...</p> : <p style={{ fontSize: '2rem', fontWeight: 700 }}>{pendingReviews}</p>}
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>AI Reports awaiting sign-off</p>
          </CardContent>
        </Card>
      </div>

      {/* RECENT ACTIVITY */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
        
        <Card>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Recent Patients</h3>
          </div>
          <CardContent style={{ padding: 0 }}>
             {loading ? <div style={{ padding: '1.5rem' }}>Loading recent patients...</div> : patients.length === 0 ? <div style={{ padding: '1.5rem', color: 'var(--color-text-muted)' }}>No patients found.</div> : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <tbody>
                    {patients.map((p, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', fontWeight: 500 }}>{p.name}</td>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Age: {p.age}</td>
                        <td style={{ padding: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                           <Badge variant={p.status === 'Active' ? 'success' : 'neutral'}>{p.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             )}
          </CardContent>
        </Card>

        <Card>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Recent AI Reports</h3>
          </div>
          <CardContent style={{ padding: 0 }}>
             {loading ? <div style={{ padding: '1.5rem' }}>Loading recent reports...</div> : reports.length === 0 ? <div style={{ padding: '1.5rem', color: 'var(--color-text-muted)' }}>No reports found.</div> : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <tbody>
                    {reports.map((r, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', fontWeight: 600 }}>{r.patient}</td>
                        <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                          <Badge variant={r.aiResult === 'Normal' ? 'success' : 'danger'}>{r.aiResult}</Badge>
                        </td>
                        <td style={{ padding: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                           <Button variant="ghost" size="sm" onClick={() => downloadPDF(r)} style={{ padding: '0.25rem', color: 'var(--color-primary)' }} title="Download PDF"><Download size={16} /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
