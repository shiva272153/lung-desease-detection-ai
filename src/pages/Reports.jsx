import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { FileText, Download, Eye, Search, AlertCircle, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const Reports = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`)
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          const rev = data.data.reverse();
          setReports(rev);
          setFilteredReports(rev);
        } else {
          setError(data.message || "Failed to retrieve reports from cluster.");
        }
      })
      .catch(err => {
        setError('Lost active connection to the core database pipeline.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports/${id}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setReports(reports.filter(r => r.id !== id));
      } else {
        setError(data.message || "Failed to delete.");
      }
    })
    .catch(() => setError("Network Error."));
  };

  // Searching & Filtering handler
  useEffect(() => {
    let result = reports;
    if (filterType !== 'All') {
      if(filterType === 'Issues') result = result.filter(r => r.aiResult !== 'Normal');
      if(filterType === 'Normal') result = result.filter(r => r.aiResult === 'Normal');
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(r => 
        (r.patient && r.patient.toLowerCase().includes(q)) || 
        r.id.toLowerCase().includes(q) ||
        r.aiResult.toLowerCase().includes(q)
      );
    }
    setFilteredReports(result);
  }, [searchQuery, filterType, reports]);

  const downloadPDF = (report) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235); // primary color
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
        ['Patient Name', report.patient || 'Unknown'],
        ['Date Uploaded', report.date],
        ['Type of Scan', report.type],
        ['AI Finding', report.aiResult],
        ['AI Confidence Level', `${report.confidence}%`],
        ['Detailed Description', report.description || 'No additional insights natively found.']
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      didDrawPage: (data) => {
        finalY = data.cursor.y;
      }
    });
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text("This report is securely auto-generated using AI vision modeling. Review with a licensed pulmonologist.", 20, finalY + 20);

    doc.save(`MedAI_Report_${report.patient || 'Unknown'}.pdf`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ marginBottom: '0.5rem' }}>Medical Reports</h1>
        <p className="text-muted">Access, filter, and export generated diagnosis summaries as PDF printouts.</p>
      </div>

      {error && (
        <div className="animate-fade-in" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-danger)' }}>
          <AlertCircle size={20} />
          <p style={{ fontWeight: 500 }}>{error}</p>
        </div>
      )}

      <Card>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', width: '300px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search reports or symptoms..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '0.5rem 1rem 0.5rem 2.5rem', width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <select style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)' }} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
               <option value="All">All Results</option>
               <option value="Issues">Flagged Issues Only</option>
               <option value="Normal">Normal Scans</option>
            </select>
          </div>
        </div>
        <CardContent style={{ padding: '0' }}>
          {loading ? (
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Synchronizing remote report repository...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Report ID</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Patient</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Date</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Type</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>AI Result</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 500, textAlign: 'right' }}>Export</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.length === 0 ? (
                  <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center' }}>No reports match your filters.</td></tr>
                ) : filteredReports.map((report, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FileText size={16} color="var(--color-primary)" /> {report.id.substring(0,8)}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{report.patient}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{report.date}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{report.type}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                      <Badge variant={report.aiResult === 'Normal' ? 'success' : report.aiResult.includes('Detected') || report.aiResult !== 'Normal' ? 'danger' : 'neutral'}>
                        {report.aiResult}
                      </Badge>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{report.status}</td>
                    <td style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <Button variant="ghost" size="sm" onClick={() => downloadPDF(report)} style={{ padding: '0.25rem', color: 'var(--color-primary)' }} title="Download PDF"><Download size={16} /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(report.id)} style={{ padding: '0.25rem', color: 'var(--color-danger)' }} title="Delete Report"><Trash2 size={16} /></Button>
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
