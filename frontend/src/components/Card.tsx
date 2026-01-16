import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  hoverable?: boolean
  bordered?: boolean
  padded?: boolean
  onClick?: () => void
}

export default function Card({ 
  children, 
  className = '', 
  hoverable = false,
  bordered = true,
  padded = true,
  onClick
}: CardProps) {
  const cardClass = [
    'card',
    hoverable && 'card-hoverable',
    bordered && 'card-bordered',
    padded && 'card-padded',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={cardClass} onClick={onClick} role={onClick ? 'button' : undefined}>
      {children}
    </div>
  )
}
