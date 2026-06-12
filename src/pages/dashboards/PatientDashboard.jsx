import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/UI/Card';
import { Activity, Download, AlertCircle } from 'lucide-react';
import { Button } from '../../components/UI/Button';
import { Badge } from '../../components/UI/Badge';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const PatientDashboard = ({ authUser }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authUser) {
      setLoading(false);
      return;
    }

    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // Strictly filter to ONLY matches for this authenticated patient
          const myReports = data.data.filter(r => r.patientId === authUser.id);
          setReports(myReports.reverse()); // Latest first
        } else {
          setError(data.message || "Failed to load medical reports.");
        }
      })
      .catch(() => setError("Network Error connecting to the hospital database."))
      .finally(() => setLoading(false));
  }, [authUser]);

  const downloadPDF = (report) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text("MedAI Clinical Scan Report", 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
    
    let finalY = 80;
    doc.autoTable({
      startY: 40,
      head: [['Field', 'Details']],
      body: [
        ['Report ID', report.id],
        ['Patient Name', authUser?.name || 'Enrolled Patient'],
        ['Date Evaluated', report.date],
        ['AI Finding', report.aiResult],
        ['Confidence', `${report.confidence}%`],
        ['Description', report.description || '-']
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      didDrawPage: (data) => {
        finalY = data.cursor.y;
      }
    });
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text("This report is securely auto-generated using AI vision modeling.", 20, finalY + 20);

    doc.save(`MedAI_MyReport_${report.date}.pdf`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--color-primary)' }}>
          Welcome back, {authUser?.name || 'Patient'}
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
          Securely view your AI-evaluated medical reports and outcomes.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-danger)' }}>
          <AlertCircle size={20} />
          <p style={{ fontWeight: 500 }}>{error}</p>
        </div>
      )}

      <Card>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Activity color="var(--color-primary)" />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>My AI Detection Reports</h3>
        </div>
        <CardContent style={{ padding: 0 }}>
          {loading ? (
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading your medical timeline...</div>
          ) : reports.length === 0 ? (
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
               No AI detection reports have been logged to your file yet. 
             </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Date</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>AI Result</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Confidence Rating</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                      {report.date}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                      <Badge variant={report.aiResult === 'Normal' ? 'success' : 'danger'}>
                        {report.aiResult}
                      </Badge>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-main)' }}>
                      {report.confidence}%
                    </td>
                    <td style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <Button variant="outline" size="sm" onClick={() => downloadPDF(report)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Download size={14} /> Download PDF
                      </Button>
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
