import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Camera, Upload, Download, Sparkles } from 'lucide-react';

export default function SignInScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Hero Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(/assets/generated/studio-hero.dim_1600x900.png)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/90 to-background/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="p-6">
          <div className="flex items-center gap-3">
            <img 
              src="/assets/generated/photo-aperture-logo.dim_512x512.png" 
              alt="Logo" 
              className="w-10 h-10"
            />
            <span className="text-xl font-semibold">PhotoFlow</span>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="max-w-2xl w-full space-y-12">
            {/* Hero Section */}
            <div className="text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Automatic Photo Enhancement
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance">
                Professional Photo Editing,
                <span className="block text-accent mt-2">Instantly Automated</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-xl mx-auto text-balance">
                Upload your photos and let our system automatically enhance them. 
                Support for RAW formats with secure storage.
              </p>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg bg-card/50 backdrop-blur-sm border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold">Upload</h3>
                <p className="text-sm text-muted-foreground">
                  Drop your photos including RAW formats
                </p>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg bg-card/50 backdrop-blur-sm border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold">Auto-Edit</h3>
                <p className="text-sm text-muted-foreground">
                  Automatic enhancement applied instantly
                </p>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg bg-card/50 backdrop-blur-sm border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Download className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold">Download</h3>
                <p className="text-sm text-muted-foreground">
                  Get both original and edited versions
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center space-y-4">
              <Button
                size="lg"
                onClick={login}
                disabled={isLoggingIn}
                className="px-8 py-6 text-lg h-auto"
              >
                {isLoggingIn ? (
                  <>
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <Camera className="w-5 h-5 mr-2" />
                    Sign In to Get Started
                  </>
                )}
              </Button>
              
              <p className="text-sm text-muted-foreground">
                <strong>Note:</strong> RAW files are stored securely. In-browser editing is available for JPEG, PNG, and WebP formats.
              </p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="p-6 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} PhotoFlow. Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
