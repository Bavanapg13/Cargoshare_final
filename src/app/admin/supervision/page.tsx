'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, CheckCircle, Database, Users, TrendingUp, DollarSign } from 'lucide-react';
import { User } from '@/lib/data';

interface AdminStats {
  totalEscrow: number;
  utilizationRate: string;
  approvedLSPsCount: number;
  tradersCount: number;
}

export default function AdminSupervisionPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingLSPs, setPendingLSPs] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/dashboard');
      const data = await res.json();
      setStats(data.stats);
      setPendingLSPs(data.pendingLSPs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await fetch(`/api/auth/approve?id=${id}`, { method: 'POST' });
      await fetchData(); // Refresh data
    } catch (e) {
      console.error(e);
      alert('Failed to approve LSP.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      await fetch('/api/admin/seed', { method: 'POST' });
      alert('Global Mock Logistics Fleet Seeded Successfully!');
      await fetchData(); // Refresh stats
    } catch (e) {
      console.error(e);
      alert('Failed to seed database.');
    } finally {
      setIsSeeding(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-muted/10 h-[calc(100vh-4rem)]">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <div className="flex items-center mb-2">
              <ShieldAlert className="w-6 h-6 text-primary mr-2" />
              <h1 className="text-3xl font-bold tracking-tight">Central Administrative Audit Portal</h1>
            </div>
            <p className="text-muted-foreground text-sm">Supervise platform activity, approve LSPs, and manage mock data infrastructure.</p>
          </div>
          
          {process.env.NODE_ENV !== 'production' && (
            <Button 
              onClick={handleSeed} 
              disabled={isSeeding}
              variant="outline" 
              className="border-dashed border-primary/50 text-primary hover:bg-primary/5 shadow-sm"
            >
              <Database className="w-4 h-4 mr-2" />
              {isSeeding ? 'Seeding Database...' : 'Seed Mock Global Logistics Fleet'}
            </Button>
          )}
        </div>

        {/* Macro Marketplace Analytics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-emerald-100 font-medium mb-1">Total Platform Escrow Volume</div>
                  <div className="text-4xl font-bold">${stats?.totalEscrow.toLocaleString()}</div>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-indigo-100 font-medium mb-1">Global Space Utilization Rate</div>
                  <div className="text-4xl font-bold">{stats?.utilizationRate}%</div>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-blue-100 font-medium mb-1">Active Registrations</div>
                  <div className="text-2xl font-bold">{stats?.tradersCount} Traders</div>
                  <div className="text-lg font-medium text-blue-200">{stats?.approvedLSPsCount} Verified LSPs</div>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Registration Audit Queue */}
        <Card className="shadow-md border-border/50">
          <CardHeader className="border-b border-border bg-muted/10 pb-4">
            <CardTitle className="text-xl flex items-center">
              <ShieldAlert className="w-5 h-5 mr-2 text-warning" />
              Registration Audit Queue (Pending LSPs)
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30">
                <tr>
                  <th className="px-6 py-4 font-semibold">Company Name</th>
                  <th className="px-6 py-4 font-semibold">Contact Email</th>
                  <th className="px-6 py-4 font-semibold">Transport Modes</th>
                  <th className="px-6 py-4 font-semibold">Current Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingLSPs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No LSPs are currently pending inspection.
                    </td>
                  </tr>
                ) : (
                  pendingLSPs.map(lsp => (
                    <tr key={lsp.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">
                        {lsp.companyName || lsp.name}
                        <div className="text-xs text-muted-foreground mt-0.5">ID: {lsp.id}</div>
                      </td>
                      <td className="px-6 py-4">{lsp.email}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1 flex-wrap">
                          {lsp.transportMode?.map(mode => (
                            <Badge key={mode} variant="default" className="capitalize text-xs">{mode}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="warning">Pending Inspection</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          size="sm" 
                          onClick={() => handleApprove(lsp.id)}
                          disabled={actionLoading === lsp.id}
                        >
                          {actionLoading === lsp.id ? (
                            <span className="flex items-center">
                              <span className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full mr-2"></span>
                              Processing
                            </span>
                          ) : (
                            <span className="flex items-center">
                              <CheckCircle className="w-4 h-4 mr-1.5" />
                              Approve & Issue Token
                            </span>
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
        
      </div>
    </DashboardLayout>
  );
}
