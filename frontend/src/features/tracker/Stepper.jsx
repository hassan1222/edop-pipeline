import React from 'react';

function Stepper({ stepIndex, isFailed }) {
  const steps = [
    { label: 'Received', key: 0 },
    { label: 'Reserved', key: 1 },
    { label: 'Processing', key: 2 },
    { label: 'Completed', key: 3 }
  ];

  // Helper to render bubble content
  const renderBubble = (index) => {
    const isStepFailed = isFailed && stepIndex === index;
    const isCompleted = stepIndex > index || (stepIndex === 3 && index === 3 && !isFailed);
    const isActive = stepIndex === index && !isFailed;

    if (isStepFailed) {
      // Return cross icon
      return (
        <svg viewBox="0 0 24 24">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      );
    }
    if (isCompleted) {
      // Return check icon
      return (
        <svg viewBox="0 0 24 24">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
        </svg>
      );
    }
    if (isActive) {
      // Return active dot icon
      return <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'white' }} />;
    }
    // Return pending step number
    return <span>{index + 1}</span>;
  };

  return (
    <div className="stepper-container">
      <div className="stepper-line">
        <div 
          className="stepper-line-fill" 
          style={{ 
            width: isFailed ? `${(stepIndex / 3) * 100}%` : `${(stepIndex / 3) * 100}%`,
            background: isFailed ? 'var(--color-danger)' : 'linear-gradient(to right, var(--color-primary), var(--color-success))'
          }}
        />
      </div>
      
      {steps.map((step, idx) => {
        const isStepFailed = isFailed && stepIndex === idx;
        const isCompleted = stepIndex > idx || (stepIndex === 3 && idx === 3 && !isFailed);
        const isActive = stepIndex === idx && !isFailed;

        let stepClass = 'stepper-step';
        if (isStepFailed) stepClass += ' failed';
        else if (isCompleted) stepClass += ' completed';
        else if (isActive) stepClass += ' active';

        return (
          <div key={step.key} className={stepClass}>
            <div className="step-bubble">
              {renderBubble(idx)}
            </div>
            <div className="step-label">
              {idx === 3 && isFailed ? 'Failed (Saga)' : step.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Stepper;
