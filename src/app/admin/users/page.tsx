'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { User } from '@/lib/data';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data.users || []);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading users...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">All Users</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted text-muted-foreground uppercase">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Status / Company</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-muted/50">
                    <td className="p-3 font-medium">{user.id}</td>
                    <td className="p-3">{user.name}</td>
                    <td className="p-3">
                      <Badge variant={user.role === 'admin' ? 'success' : user.role === 'lsp' ? 'warning' : 'info'} className="capitalize">
                        {user.role}
                      </Badge>
                    </td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">
                      {user.role === 'lsp' ? (
                        <>
                          <div className="font-medium">{user.companyName}</div>
                          <div className="text-xs text-muted-foreground capitalize">{user.status}</div>
                        </>
                      ) : user.role === 'trader' ? (
                        <div className="font-medium">{user.companyName}</div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
