import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdHome, MdArrowForward } from 'react-icons/md';
import { useAuthStore } from '../store/authStore';
import InputField from '../components/InputField';
import AppButton from '../components/AppButton';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'sonner';

const Auth = () => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const navigate = useNavigate();
  const { login, signup, isLoading } = useAuthStore();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      if (authMode === 'signup') {
        await signup(formData.name, formData.email, formData.password);
        toast.success('Signup successful! Please login.');
        setAuthMode('login');
        setFormData({ name: '', email: '', password: '' });
      } else {
        await login(formData.email, formData.password);
        toast.success('Welcome back!');
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-background">
      <div className="bg-card rounded-3xl p-10 w-full max-width-[400px] max-w-md shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <MdHome className="text-4xl text-primary" />
            <h1 className="text-3xl font-bold text-foreground">SmartSpace</h1>
          </div>
          <p className="text-muted-foreground">Control your smart devices from anywhere.</p>
        </div>

        {/* Auth Tabs */}
        <div className="flex gap-2 mb-6 bg-background p-1 rounded-xl">
          <button
            onClick={() => setAuthMode('login')}
            className={`flex-1 py-2.5 rounded-lg font-medium transition-all ${
              authMode === 'login'
                ? 'bg-card text-foreground shadow-md'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setAuthMode('signup')}
            className={`flex-1 py-2.5 rounded-lg font-medium transition-all ${
              authMode === 'signup'
                ? 'bg-card text-foreground shadow-md'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Signup
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {authMode === 'signup' && (
            <InputField
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              autoComplete="name"
            />
          )}
          
          <InputField
            type="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            autoComplete="email"
          />
          
          <InputField
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
          />

          <AppButton
            type="submit"
            variant="primary"
            className="w-full mt-6"
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <span>{authMode === 'signup' ? 'Create Account' : 'Login'}</span>
                <MdArrowForward className="text-xl" />
              </>
            )}
          </AppButton>
        </form>
      </div>
    </div>
  );
};

export default Auth;
