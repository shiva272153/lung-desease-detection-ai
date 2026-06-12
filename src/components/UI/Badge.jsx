import React from 'react';
import { clsx } from 'clsx';

export const Badge = ({ children, variant = 'primary', className }) => {
  const variantStyles = {
    primary: { backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--color-primary)' },
    success: { backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' },
    warning: { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' },
    danger: { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)' },
    neutral: { backgroundColor: 'rgba(100, 116, 139, 0.1)', color: 'var(--color-text-muted)' },
  };

  return (
    <span 
      className={clsx(className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.125rem 0.625rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: '600',
        ...variantStyles[variant]
      }}
    >
      {children}
    </span>
  );
};
