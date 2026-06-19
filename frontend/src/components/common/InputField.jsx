import React from 'react';

function InputField({ label, type = 'text', value, onChange, placeholder, min, max, required, style, ...props }) {
  return (
    <div className="form-group" style={style}>
      {label && <label>{label}</label>}
      <input
        type={type}
        className="input-field"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        required={required}
        {...props}
      />
    </div>
  );
}

export default InputField;
