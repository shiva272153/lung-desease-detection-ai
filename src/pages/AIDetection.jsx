import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { UploadCloud, CheckCircle, AlertTriangle, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const AIDetection = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/patients`)
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          setPatients(data.data);
        }
      })
      .catch(err => console.error("Could not load patients list"));
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setResult(null);
      setError('');
      setSaveSuccess(false);
    }
  };

  const handleAnalyze = () => {
    if (!selectedFile) return;
    
    setIsAnalyzing(true);
    setError('');
    
    const formData = new FormData();
    formData.append('image', selectedFile);

    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/predict`, {
      method: 'POST',
      body: formData,
    })
      .then(res => res.json())
      .then(data => {
        setIsAnalyzing(false);
        if(data.success) {
          setResult(data.data);
        } else {
          setError(data.message || "Failed to analyze scan.");
        }
      })
      .catch(err => {
        setError('Network Error: Ensure the background server or ML model is active.');
        setIsAnalyzing(false);
      });
  };

  const handleSaveToRecord = () => {
    if (!result) return;
    if (!selectedPatientId) {
      setError("Please select a patient folder to save this report.");
      return;
    }

    setIsSaving(true);
    setError('');
    
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: selectedPatientId,
        aiResult: result.condition,
        confidence: result.confidence,
        description: result.description,
        type: 'X-Ray / Scan Analysis'
      })
    })
      .then(res => res.json())
      .then(data => {
        setIsSaving(false);
        if(data.success) {
          setSaveSuccess(true);
        } else {
          setError(data.message || "Failed to save record");
        }
      })
      .catch(err => {
        setError("Network error: Could not save report to database.");
        setIsSaving(false);
      });
  };

  const handleExportPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text("MedAI Active Scan Report", 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
    
    // Find patient name safely
    const patientObj = patients.find(p => p.id === selectedPatientId) || { name: 'Unknown Target' };

    let finalY = 80;
    doc.autoTable({
      startY: 40,
      head: [['Field', 'Details']],
      body: [
        ['Patient Reference Name', patientObj.name],
        ['Patient Folder ID', selectedPatientId || 'Guest Analysis'],
        ['File Checked', selectedFile?.name || 'Unknown Reference'],
        ['Date Uploaded', new Date().toLocaleDateString()],
        ['AI Core Finding', result.condition],
        ['AI Confidence Level', `${result.confidence}%`],
        ['Detailed Engine Description', result.description],
        ['Recommended Pulmonology Action', result.recommendedAction]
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

    doc.save(`MedAI_ScanResult_${result.condition}.pdf`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ marginBottom: '0.5rem' }}>AI Lung Disease Detection</h1>
        <p className="text-muted">Upload an X-Ray or CT scan for instant AI-powered analysis.</p>
      </div>

      {error && (
        <div className="animate-fade-in" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-danger)' }}>
          <AlertCircle size={20} />
          <p style={{ fontWeight: 500 }}>{error}</p>
        </div>
      )}

      {saveSuccess && (
        <div className="animate-fade-in" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--color-success)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-success)' }}>
          <CheckCircle size={20} />
          <p style={{ fontWeight: 500 }}>Report successfully saved to patient record!</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Upload Section */}
        <Card>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '1.125rem' }}>Scan Upload</h3>
          </div>
          <CardContent style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            <div 
              style={{ 
                border: '2px dashed var(--color-border)', 
                borderRadius: 'var(--radius-lg)', 
                padding: '3rem 2rem',
                textAlign: 'center',
                backgroundColor: 'var(--color-background)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem',
                cursor: 'pointer',
                transition: 'border-color 0.2s',
                borderColor: selectedFile ? 'var(--color-primary)' : 'var(--color-border)'
              }}
              onClick={() => document.getElementById('xray-upload').click()}
            >
              <input 
                type="file" 
                id="xray-upload" 
                accept="image/*" 
                style={{ display: 'none' }} 
                onChange={handleFileChange}
              />
              
              {selectedFile ? (
                <>
                  <div style={{ color: 'var(--color-primary)', backgroundColor: 'rgba(37,99,235,0.1)', padding: '1rem', borderRadius: '50%' }}>
                    <ImageIcon size={32} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{selectedFile.name}</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ color: 'var(--color-text-muted)', backgroundColor: 'var(--color-surface)', padding: '1rem', borderRadius: '50%', boxShadow: 'var(--shadow-sm)' }}>
                    <UploadCloud size={32} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Click to upload or drag and drop</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                      DICOM, JPEG, or PNG (Max 15MB)
                    </p>
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label>Select Patient Folder</label>
              <select value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)} required>
                <option value="">Select Patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (PID-{p.id.substring(0, 4)})</option>
                ))}
              </select>
            </div>

            <Button 
              size="lg" 
              style={{ width: '100%' }} 
              disabled={!selectedFile || isAnalyzing}
              onClick={handleAnalyze}
            >
              {isAnalyzing ? (
                <><Loader2 className="animate-spin" size={20} /> Analyzing Scan...</>
              ) : (
                'Run AI Analysis'
              )}
            </Button>

          </CardContent>
        </Card>

        {/* Results Section */}
        <Card className={result ? 'animate-fade-in' : ''} style={{ opacity: (!result && !isAnalyzing) ? 0.6 : 1 }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.125rem' }}>Detection Results</h3>
            {result && <Badge variant="success">Analysis Complete</Badge>}
          </div>
          <CardContent style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
            
            {!result && !isAnalyzing && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                <ImageIcon size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                <p>Upload a scan and run analysis to view results here.</p>
              </div>
            )}

            {isAnalyzing && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: 'var(--color-primary)' }}>
                <style>
                  {`
                    @keyframes spin { 100% { transform: rotate(360deg); } }
                    .animate-spin { animation: spin 1s linear infinite; }
                    .pulse-text { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
                    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
                  `}
                </style>
                <Loader2 className="animate-spin" size={48} />
                <p className="pulse-text" style={{ fontWeight: 500 }}>AI deep neural network processing...</p>
              </div>
            )}

            {result && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                <div style={{ padding: '1.5rem', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-danger)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Primary Finding</p>
                    <Badge variant="danger">High Confidence</Badge>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <AlertTriangle color="var(--color-danger)" size={28} />
                    <div>
                      <h2 style={{ fontSize: '1.5rem', color: 'var(--color-danger)' }}>{result.condition}</h2>
                      <p style={{ fontWeight: 600 }}>Confidence: {result.confidence}%</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Clinical Description</h4>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: '1.6' }}>{result.description}</p>
                </div>

                <div>
                  <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Recommended Actions</h4>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', color: 'var(--color-text-main)', fontSize: '0.875rem', lineHeight: '1.6' }}>
                    <li>{result.recommendedAction}</li>
                  </ul>
                </div>
                
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '1rem' }}>
                   <Button variant="outline" style={{ flex: 1 }} onClick={handleExportPDF}>Export PDF</Button>
                   <Button 
                    style={{ flex: 1 }} 
                    icon={isSaving ? Loader2 : CheckCircle}
                    onClick={handleSaveToRecord}
                    disabled={isSaving || saveSuccess}
                  >
                    {saveSuccess ? 'Saved' : isSaving ? 'Saving...' : 'Save to Record'}
                  </Button>
                </div>

              </div>
            )}

          </CardContent>
        </Card>

      </div>
    </div>
  );
};
