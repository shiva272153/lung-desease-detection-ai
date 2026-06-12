import React from 'react';
import { clsx } from 'clsx';

export const Card = ({ children, className, ...props }) => {
  return (
    <div 
      className={clsx('card glass', className)} 
      style={{
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden'
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className }) => (
  <div className={clsx('card-header', className)} style={{ padding: '1.25rem 1.25rem 0 1.25rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
    {children}
  </div>
);

export const CardTitle = ({ children, className }) => (
  <h3 className={clsx('card-title', className)} style={{ fontSize: '1.125rem', fontWeight: '600' }}>
    {children}
  </h3>
);

export const CardContent = ({ children, className }) => (
  <div className={clsx('card-content', className)} style={{ padding: '0 1.25rem 1.25rem 1.25rem' }}>
    {children}
  </div>
);
