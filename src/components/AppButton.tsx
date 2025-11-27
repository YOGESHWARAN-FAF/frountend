import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  children: React.ReactNode;
}

const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(
  ({ variant = 'primary', className, children, ...props }, ref) => {
    const baseClasses = 'px-5 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variantClasses = {
      primary: 'bg-primary hover:bg-primary-hover text-white hover:translate-y-[-1px]',
      secondary: 'bg-secondary hover:bg-secondary/80 text-secondary-foreground',
      ghost: 'bg-transparent hover:bg-accent text-muted-foreground hover:text-foreground',
      danger: 'bg-destructive/10 hover:bg-destructive/20 text-destructive',
    };

    return (
      <button
        ref={ref}
        className={cn(baseClasses, variantClasses[variant], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

AppButton.displayName = 'AppButton';

export default AppButton;
