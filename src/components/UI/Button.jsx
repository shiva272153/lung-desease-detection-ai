import React from 'react';
import { clsx } from 'clsx';

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className, 
  icon: Icon,
  style,
  ...props 
}) => {
  
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '500',
    borderRadius: 'var(--radius-md)',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    border: 'none',
    gap: '0.5rem',
  };

  const variantStyles = {
    primary: {
      backgroundColor: 'var(--color-primary)',
      color: 'white',
      boxShadow: 'var(--shadow-sm)',
    },
    secondary: {
      backgroundColor: 'var(--color-secondary)',
      color: 'white',
      boxShadow: 'var(--shadow-sm)',
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--color-primary)',
      border: '1px solid var(--color-primary)',
    },
    danger: {
      backgroundColor: 'var(--color-danger)',
      color: 'white',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--color-text-main)',
    }
  };

  const sizeStyles = {
    sm: { padding: '0.375rem 0.75rem', fontSize: '0.875rem' },
    md: { padding: '0.5rem 1rem', fontSize: '0.875rem' },
    lg: { padding: '0.75rem 1.5rem', fontSize: '1rem' },
  };

  const combinedStyles = {
    ...baseStyle,
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  return (
    <button 
      className={clsx('btn-hover', className)} 
      style={combinedStyles}
      onMouseOver={(e) => {
        if(variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--color-primary-hover)';
        if(variant === 'secondary') e.currentTarget.style.backgroundColor = 'var(--color-secondary-hover)';
        if(variant === 'ghost') e.currentTarget.style.backgroundColor = 'var(--color-background)';
      }}
      onMouseOut={(e) => {
        if(variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--color-primary)';
        if(variant === 'secondary') e.currentTarget.style.backgroundColor = 'var(--color-secondary)';
        if(variant === 'ghost') e.currentTarget.style.backgroundColor = 'transparent';
      }}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : 20} />}
      {children}
    </button>
  );
};
