'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { UploadCloud, Clock, CheckCircle2, FileText, X } from 'lucide-react';
import Link from 'next/link';

export default function LspApplyPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    taxId: '',
    phone: '',
    transportMode: ['road'] as string[]
  });
  const [files, setFiles] = useState<{name: string, size: number}[]>([]);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (mode: string) => {
    setFormData(prev => ({
      ...prev,
      transportMode: prev.transportMode.includes(mode) 
        ? prev.transportMode.filter(m => m !== mode)
        : [...prev.transportMode, mode]
    }));
  };

  const handleApply = async () => {
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, role: 'lsp' }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
      } else {
        setError(data.error || 'Application failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 bg-muted/20">
        <Card className="w-full max-w-lg text-center p-10 shadow-2xl animate-in zoom-in duration-300">
          <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-12 h-12" />
          </div>
          <h1 className="text-3xl font-bold mb-3 tracking-tight">Application Received</h1>
          <p className="text-muted-foreground mb-8 text-lg">
            Your data is undergoing automated quality checks. Your dashboard will remain locked pending a physical facility and asset yard inspection by a local field agent.
          </p>
          <div className="inline-flex items-center bg-warning/20 text-warning-foreground px-4 py-2 rounded-full font-medium mb-8 border border-warning/30 shadow-sm">
            <Clock className="w-4 h-4 mr-2" />
            Status: Pending Physical Inspection
          </div>
          <Link href="/login" className="block w-full">
            <Button size="lg" fullWidth className="shadow-md">Return to Login</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-muted/20 py-12 overflow-y-auto">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center pb-6 border-b border-border bg-muted/10">
          <CardTitle className="text-2xl">LSP Partner Registration</CardTitle>
          <div className="flex justify-center mt-6">
            <div className="flex items-center space-x-4 text-sm font-medium">
              <div className={`flex items-center ${step >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 border-2 ${step > 1 ? 'border-primary bg-primary text-primary-foreground' : step === 1 ? 'border-primary bg-primary/10' : 'border-muted-foreground'}`}>
                  {step > 1 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
                </div>
                Corporate Details
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className={`flex items-center ${step >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 border-2 ${step >= 2 ? 'border-primary bg-primary/10' : 'border-muted-foreground'}`}>2</div>
                Compliance Upload
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-8">
          {error && <div className="p-4 mb-6 text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg flex items-center"><X className="w-4 h-4 mr-2"/> {error}</div>}
          
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-left-4 fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} required />
                <Input label="Tax ID / Registration Number" name="taxId" value={formData.taxId} onChange={handleChange} required />
                
                <div className="w-full md:col-span-2 mt-2">
                  <label className="block text-sm font-semibold mb-3 text-foreground">Primary Transport Modes</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { id: 'road', label: 'Road', icon: '🚛' },
                      { id: 'rail', label: 'Rail', icon: '🚂' },
                      { id: 'ship', label: 'Ship', icon: '🚢' },
                      { id: 'air', label: 'Air', icon: '✈️' }
                    ].map(mode => (
                      <label 
                        key={mode.id} 
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.transportMode.includes(mode.id) 
                            ? 'border-primary bg-primary/5 text-primary' 
                            : 'border-border bg-background hover:border-primary/40'
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          className="sr-only"
                          checked={formData.transportMode.includes(mode.id)}
                          onChange={() => handleCheckboxChange(mode.id)}
                        />
                        <span className="text-2xl mb-2">{mode.icon}</span>
                        <span className="text-sm font-medium">{mode.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h3 className="text-lg font-semibold mb-2">Compliance Documents</h3>
                
                {/* Drag and drop target */}
                <div 
                  className="border-2 border-dashed border-primary/30 rounded-2xl bg-primary/5 p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-primary/10 transition-colors"
                  onClick={() => {
                    if (files.length < 1) {
                      setFiles([...files, { name: 'Carrier_Liability_Insurance.pdf', size: 2.4 }]);
                    }
                  }}
                >
                  <div className="w-16 h-16 bg-background rounded-full shadow-sm flex items-center justify-center mb-4 text-primary">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <p className="font-semibold text-lg mb-1">Click to select or drop Carrier Liability Insurance Certificate (PDF format max 10MB)</p>
                </div>

                {/* Uploaded files list */}
                {files.length > 0 && (
                  <div className="mt-6 space-y-3 mb-8">
                    <h4 className="text-sm font-semibold text-foreground">Uploaded Documents</h4>
                    {files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border bg-background shadow-sm">
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-blue-500 mr-3" />
                          <div>
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-muted-foreground">{file.size} MB</p>
                          </div>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="pt-6 border-t border-border mt-6">
                <h3 className="text-lg font-semibold mb-6">Admin Account Setup</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input label="Contact Name" name="name" value={formData.name} onChange={handleChange} required />
                  <Input label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} required />
                  <Input label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} required />
                  <Input label="Password" type="password" name="password" value={formData.password} onChange={handleChange} required />
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="p-6 bg-muted/10 border-t border-border flex justify-between rounded-b-xl">
          {step === 1 ? (
            <>
              <Link href="/login">
                <Button variant="outline" className="text-muted-foreground">Cancel</Button>
              </Link>
              <Button onClick={() => setStep(2)}>Next Step →</Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="text-muted-foreground" onClick={() => setStep(1)}>Back to Details</Button>
              <Button onClick={handleApply} disabled={isLoading || files.length === 0} className="px-8 shadow-md bg-blue-600 hover:bg-blue-700 text-white">
                {isLoading ? 'Submitting...' : 'Submit Application'}
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
