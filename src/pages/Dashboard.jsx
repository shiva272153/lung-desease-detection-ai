import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Users, FileText, UserPlus, Activity, AlertCircle, Download } from 'lucide-react';
import { Badge } from '../components/UI/Badge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from '../components/UI/Button';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const Dashboard = () => {
  const [stats, setStats] = useState({ patients: 0, reports: 0, appointments: 0 });
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Graph Mock Processing (Will process real db distributions conceptually)
  const [chartData] = useState([
    { name: 'Jan', reports: 4 },
    { name: 'Feb', reports: 7 },
    { name: 'Mar', reports: 5 },
    { name: 'Apr', reports: 12 },
    { name: 'May', reports: 18 },
    { name: 'Jun', reports: 14 },
    { name: 'Jul', reports: 22 },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientsRes, reportsRes, aptsRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`),
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`),
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/appointments`)
        ]);

        const patientsData = await patientsRes.json();
        const reportsData = await reportsRes.json();
        const aptsData = await aptsRes.json();

        if (patientsData.success && reportsData.success && aptsData.success) {
          setStats({
            patients: patientsData.data.length,
            reports: reportsData.data.length,
            appointments: aptsData.data.length
          });
          setRecentReports(reportsData.data.slice(-4).reverse());
        } else {
          setError(patientsData.message || reportsData.message || "Failed to load data");
        }
      } catch (err) {
        setError("Network Error: Could not reach the server or database.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
        ['Report ID', report.id || 'N/A'],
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

  const statCards = [
    { title: 'Total Patients', value: stats.patients, icon: Users, color: 'var(--color-primary)' },
    { title: 'Reports Generated', value: stats.reports, icon: FileText, color: 'var(--color-secondary)' },
    { title: 'Active Appointments', value: stats.appointments, icon: UserPlus, color: 'var(--color-warning)' },
    { title: 'System Status', value: error ? 'Offline' : 'Online', icon: Activity, color: error ? 'var(--color-danger)' : 'var(--color-success)' },
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ marginBottom: '0.5rem' }}>Dashboard Overview</h1>
        <p className="text-muted">Welcome back, Dr. Administrator. Here is what's happening today.</p>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-danger)' }}>
          <AlertCircle size={20} />
          <p style={{ fontWeight: 500 }}>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <Card key={idx}>
            <CardContent style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ 
                backgroundColor: `${stat.color}15`, 
                color: stat.color, 
                padding: '1rem', 
                borderRadius: 'var(--radius-lg)' 
              }}>
                <stat.icon size={24} />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>{stat.title}</p>
                <h2 style={{ fontSize: '1.5rem', marginTop: '0.25rem' }}>
                  {loading ? '...' : stat.value}
                </h2>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '1.125rem' }}>AI Processing Load (7 Months)</h3>
          </div>
          <CardContent style={{ padding: '1.5rem', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--color-primary)', fontWeight: 500 }}
                />
                <Area type="monotone" dataKey="reports" stroke="var(--color-primary)" fillOpacity={1} fill="url(#colorReports)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div style={{ gridColumn: 'span 3' }}>
          <Card style={{ height: '100%' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.125rem' }}>Recent AI Detections</h3>
              <Badge variant="primary">View All Database</Badge>
            </div>
            <CardContent style={{ padding: '0' }}>
              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading records...</div>
              ) : recentReports.length === 0 ? (
                 <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No reports generated yet.</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                      <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Patient</th>
                      <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Date</th>
                      <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>AI Finding</th>
                      <th style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>Confidence</th>
                      <th style={{ padding: '1rem 1.5rem', fontWeight: 500, textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentReports.map((row, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)', '&:last-child': { border: 0 } }}>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{row.patient}</td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{row.date}</td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                          <Badge variant={row.aiResult === 'Normal' ? 'success' : 'danger'}>{row.aiResult}</Badge>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{row.confidence}%</td>
                        <td style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                           <Button variant="ghost" size="sm" onClick={() => downloadPDF(row)} style={{ padding: '0.25rem', color: 'var(--color-primary)' }} title="Download PDF"><Download size={16} /></Button>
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
    </div>
  );
};
