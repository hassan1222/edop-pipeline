import React from 'react';

function Button({ children, onClick, type = 'button', variant = 'primary', style, disabled, ...props }) {
  const btnClass = `btn btn-${variant}`;
  return (
    <button 
      type={type} 
      className={btnClass} 
      onClick={onClick} 
      style={style} 
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
