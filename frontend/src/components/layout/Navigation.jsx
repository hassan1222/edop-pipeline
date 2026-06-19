import React from 'react';

function Navigation({ activeTab, setActiveTab, role, activeTrackerCount, onCatalogClick }) {
  return (
    <nav className="nav-tabs">
      <button 
        className={`nav-tab ${activeTab === 'catalog' ? 'active' : ''}`} 
        onClick={() => { setActiveTab('catalog'); onCatalogClick(); }}
      >
        <svg viewBox="0 0 24 24">
          <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h14v12zm-7-8c-1.66 0-3-1.34-3-3H7c0 2.76 2.24 5 5 5s5-2.24 5-5h-2c0 1.66-1.34 3-3 3z" />
        </svg>
        Products Catalog
      </button>
      
      <button 
        className={`nav-tab ${activeTab === 'tracker' ? 'active' : ''}`} 
        onClick={() => setActiveTab('tracker')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
        </svg>
        Saga Tracker
        {activeTrackerCount > 0 && (
          <span className="tracker-badge">{activeTrackerCount}</span>
        )}
      </button>
      
      <button 
        className={`nav-tab ${activeTab === 'search' ? 'active' : ''}`} 
        onClick={() => setActiveTab('search')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
        </svg>
        Fuzzy Search
      </button>
      
      <button 
        className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`} 
        onClick={() => setActiveTab('settings')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
        </svg>
        Email Settings
      </button>

      {role === 'admin' && (
        <button 
          className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`} 
          onClick={() => setActiveTab('admin')}
        >
          <svg viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H5v-2h7v2zm4-4H5v-2h11v2zm0-4H5V7h11v2z" />
          </svg>
          Admin Console
        </button>
      )}
    </nav>
  );
}

export default Navigation;
