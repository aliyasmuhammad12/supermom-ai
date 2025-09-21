"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export default function AdminMigration() {
  const [migrationStatus, setMigrationStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [migrationResult, setMigrationResult] = useState<any>(null);

  const runMigration = async () => {
    setMigrationStatus('running');
    setMigrationResult(null);

    try {
      const response = await fetch('/api/admin/migrate-users-to-supabase', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      
      if (response.ok) {
        setMigrationStatus('success');
        setMigrationResult(result);
      } else {
        setMigrationStatus('error');
        setMigrationResult(result);
      }
    } catch (error) {
      setMigrationStatus('error');
      setMigrationResult({ error: 'Network error occurred' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Admin Migration Tool</CardTitle>
          <CardDescription className="text-center">
            Migrate users from the old system to Supabase
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertDescription>
              This tool will migrate all users from the legacy system to Supabase. 
              This is a one-time operation and should only be run during system migration.
            </AlertDescription>
          </Alert>

          <div className="text-center">
            <Button 
              onClick={runMigration}
              disabled={migrationStatus === 'running'}
              className="bg-supermom-primary hover:bg-supermom-primary-light text-white"
            >
              {migrationStatus === 'running' ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Running Migration...
                </>
              ) : (
                'Start Migration'
              )}
            </Button>
          </div>

          {migrationStatus === 'success' && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Migration completed successfully!</strong>
                <div className="mt-2 space-y-1">
                  {migrationResult?.migratedUsers && (
                    <p>Users migrated: {migrationResult.migratedUsers}</p>
                  )}
                  {migrationResult?.skippedUsers && (
                    <p>Users skipped: {migrationResult.skippedUsers}</p>
                  )}
                  {migrationResult?.errors && migrationResult.errors.length > 0 && (
                    <div>
                      <p className="font-semibold">Errors encountered:</p>
                      <ul className="list-disc list-inside ml-4">
                        {migrationResult.errors.map((error: string, index: number) => (
                          <li key={index} className="text-sm">{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {migrationStatus === 'error' && (
            <Alert className="bg-red-50 border-red-200">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>Migration failed!</strong>
                <div className="mt-2">
                  {migrationResult?.error && (
                    <p>Error: {migrationResult.error}</p>
                  )}
                  {migrationResult?.message && (
                    <p>Message: {migrationResult.message}</p>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="text-center">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/admin'}
              className="mr-4"
            >
              Back to Admin
            </Button>
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/login'}
            >
              Go to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
