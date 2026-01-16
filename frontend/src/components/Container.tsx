import React from 'react'

interface ContainerProps {
  children: React.ReactNode
  className?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
}

export default function Container({ 
  children, 
  className = '', 
  maxWidth = 'xl',
  padding = 'md'
}: ContainerProps) {
  const maxWidthClass = `container-${maxWidth}`
  const paddingClass = `container-padding-${padding}`
  const finalClassName = `container ${maxWidthClass} ${paddingClass} ${className}`.trim()

  return (
    <div className={finalClassName}>
      {children}
    </div>
  )
}
