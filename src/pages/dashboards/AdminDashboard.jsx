import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/UI/Card';
import { Users, Activity, Settings, Stethoscope, FileText, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    reports: 0,
    systemStatus: 100
  });

  const [chartData, setChartData] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [ptsRes, docsRes, repsRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`),
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/doctors`),
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`)
        ]);

        const ptsData = await ptsRes.json();
        const docsData = await docsRes.json();
        const repsData = await repsRes.json();

        setStats({
          patients: ptsData.success ? ptsData.data.length : 0,
          doctors: docsData.success ? docsData.data.length : 0,
          reports: repsData.success ? repsData.data.length : 0,
          systemStatus: 100 // Mocked system health metric
        });

        if (repsData.success && repsData.data.length > 0) {
          const map = {};
          repsData.data.forEach(r => {
             const key = r.aiResult || 'Unknown';
             map[key] = (map[key] || 0) + 1;
          });
          const processedChart = Object.keys(map).map(k => ({ name: k, count: map[k] }));
          setChartData(processedChart);
        }

      } catch (err) {
        console.error("Failed fetching admin stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--color-primary)' }}>Administrator Panel</h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Manage hospital systems, users, and oversee clinical activities.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <Card>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Users size={20} /> Total Patients</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <p>Loading...</p> : <p style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.patients}</p>}
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Registered in system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Stethoscope size={20} /> Total Doctors</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <p>Loading...</p> : <p style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.doctors}</p>}
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Active Medical Staff</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FileText size={20} /> Total Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <p>Loading...</p> : <p style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.reports}</p>}
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Generated AI Docs</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={20} /> System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{stats.systemStatus}%</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>AI Processing Online</p>
          </CardContent>
        </Card>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Card style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <PieChart size={20} color="var(--color-primary)" /> AI Result Distribution
          </h3>
          <div style={{ height: '300px', width: '100%' }}>
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading Analytics...</div>
            ) : chartData.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No AI data available for charting.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '8px' }} 
                    itemStyle={{ color: 'var(--color-primary)' }} 
                  />
                  <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
