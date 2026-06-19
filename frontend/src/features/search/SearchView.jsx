import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import Button from '../../components/common/Button';
import SearchResultCard from './SearchResultCard';

function SearchView({
  searchQuery,
  setSearchQuery,
  searchResults,
  onSubmit
}) {
  return (
    <GlassCard>
      <h2 style={{ marginBottom: '1.5rem' }}>Elasticsearch Diagnostic Query</h2>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <input 
            type="text" 
            placeholder="Search index records by keyword, reference ID, or status..." 
            className="input-field"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button type="submit" style={{ height: '40px' }}>
          <svg style={{ width: '14px', height: '14px', fill: 'currentColor' }} viewBox="0 0 24 24">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
          Search
        </Button>
      </form>

      {searchResults && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>
            Matches for query: "{searchResults.query}"
          </h4>
          
          {/* Products matches */}
          <div>
            <h3 style={{ color: 'white', fontSize: '0.95rem', marginBottom: '0.75rem', fontWeight: 600 }}>
              Products ({searchResults.products.length} of {searchResults.totalProducts})
            </h3>
            {searchResults.products.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No matching products found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {searchResults.products.map((hit, idx) => (
                  <SearchResultCard key={`p-${idx}`} hit={hit} searchType="products" />
                ))}
              </div>
            )}
          </div>

          {/* Orders matches */}
          <div>
            <h3 style={{ color: 'white', fontSize: '0.95rem', marginBottom: '0.75rem', fontWeight: 600, marginTop: '1rem' }}>
              Orders ({searchResults.orders.length} of {searchResults.totalOrders})
            </h3>
            {searchResults.orders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No matching orders found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {searchResults.orders.map((hit, idx) => (
                  <SearchResultCard key={`o-${idx}`} hit={hit} searchType="orders" />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </GlassCard>
  );
}

export default SearchView;
