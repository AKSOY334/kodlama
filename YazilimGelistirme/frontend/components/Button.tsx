import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth = false, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variantStyles = {
      primary: 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:from-cyan-400 hover:to-purple-500 focus:ring-purple-500 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50',
      secondary: 'bg-slate-700 text-gray-200 hover:bg-slate-600 focus:ring-slate-500 border border-slate-600',
      danger: 'bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-400 hover:to-pink-500 focus:ring-red-500 shadow-lg shadow-red-500/30',
      ghost: 'bg-transparent text-gray-300 hover:bg-slate-700/50 focus:ring-slate-500',
      gradient: 'relative overflow-hidden group/btn bg-slate-800 hover:bg-slate-700 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300',
    };
    
    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2.5 text-sm font-semibold',
      lg: 'px-6 py-3 text-base font-semibold',
    };

    if (variant === 'gradient') {
      return (
        <button
          ref={ref}
          className={cn(
            'relative overflow-hidden rounded-lg group/btn bg-slate-800 hover:bg-slate-700 transition-all duration-300',
            sizeStyles[size],
            fullWidth && 'w-full',
            className
          )}
          {...props}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover/btn:opacity-10 transition-opacity duration-500 transform -translate-x-full group-hover/btn:translate-x-full"></div>
          <span className="relative font-bold bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
            {children}
          </span>
        </button>
      );
    }

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
