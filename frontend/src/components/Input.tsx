import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  fullWidth?: boolean
}

export default function Input({ 
  label, 
  error, 
  helperText,
  fullWidth = true,
  className = '',
  ...props 
}: InputProps) {
  const inputClass = [
    'input',
    error && 'input-error',
    fullWidth && 'input-full-width',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={`input-wrapper ${fullWidth ? 'input-wrapper-full' : ''}`}>
      {label && (
        <label className="input-label">{label}</label>
      )}
      <input 
        className={inputClass}
        {...props}
      />
      {error && (
        <span className="input-error-text">{error}</span>
      )}
      {helperText && !error && (
        <span className="input-helper-text">{helperText}</span>
      )}
    </div>
  )
}
