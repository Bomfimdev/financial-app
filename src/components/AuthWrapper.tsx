import { useEffect } from 'react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, User } from 'lucide-react';

interface AuthWrapperProps {
  children: React.ReactNode;
}

export default function AuthWrapper({ children }: AuthWrapperProps) {
  const { user, loading, signInAnonymously } = useSupabaseAuth();

  useEffect(() => {
    // Auto sign in anonymously if no user
    if (!loading && !user) {
      signInAnonymously().catch(console.error);
    }
  }, [loading, user, signInAnonymously]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Carregando aplicação...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <User className="w-6 h-6" />
              Controle Financeiro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-gray-600">
              Conectando ao sistema...
            </p>
            <Button 
              onClick={signInAnonymously} 
              className="w-full"
            >
              Entrar na Aplicação
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}