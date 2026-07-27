import React from 'react'

const Card = ({ children, className = '', hover = false, padding = true }) => {
  const baseStyles = 'bg-white rounded-xl shadow-sm border border-gray-200'
  const hoverStyles = hover ? 'hover:shadow-md transition-shadow duration-200' : ''
  const paddingStyles = padding ? 'p-6' : ''
  
  return (
    <div className={`${baseStyles} ${hoverStyles} ${paddingStyles} ${className}`}>
      {children}
    </div>
  )
}

export default Card