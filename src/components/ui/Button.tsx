import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', fullWidth = false, children, ...props }, ref) => {
        const baseClass = "inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
        
        const variants = {
            primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm focus-visible:outline-indigo-600",
            secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-50 dark:hover:bg-slate-700 focus-visible:outline-slate-400",
            outline: "border-2 border-slate-200 bg-transparent hover:bg-slate-50 text-slate-900 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-50 focus-visible:outline-slate-400",
            ghost: "bg-transparent hover:bg-slate-50 text-slate-700 dark:hover:bg-slate-800 dark:text-slate-300 focus-visible:outline-slate-400",
        };

        const sizes = {
            sm: "px-3 py-1.5 text-sm",
            md: "px-4 py-2 text-base",
            lg: "px-6 py-3 text-lg",
        };

        const widthClass = fullWidth ? "w-full" : "";

        return (
            <button
                ref={ref}
                className={`${baseClass} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
                {...props}
            >
                {children}
            </button>
        );
    }
);
Button.displayName = "Button";
