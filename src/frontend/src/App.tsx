import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useActor } from './hooks/useActor';
import SignInScreen from './components/auth/SignInScreen';
import Dashboard from './components/dashboard/Dashboard';
import AppHeader from './components/layout/AppHeader';
import { Toaster } from '@/components/ui/sonner';

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { isFetching: actorFetching } = useActor();

  const isAuthenticated = !!identity;
  const isLoading = isInitializing || actorFetching;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {isAuthenticated ? (
        <>
          <AppHeader />
          <Dashboard />
        </>
      ) : (
        <SignInScreen />
      )}
      <Toaster />
    </div>
  );
}
