import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import Button from '../../components/common/Button';
import ProductCard from './ProductCard';
import CheckoutPanel from './CheckoutPanel';

function CatalogView({
  products,
  onRefresh,
  selectedProduct,
  setSelectedProduct,
  orderQuantity,
  setOrderQuantity,
  onPlaceOrder
}) {
  return (
    <GlassCard style={{ marginBottom: '1.5rem' }}>
      <h2 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Product Inventory
        <Button 
          variant="secondary" 
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderRadius: '6px' }} 
          onClick={onRefresh}
        >
          <svg style={{ width: '12px', height: '12px', marginRight: '0.25rem', fill: 'currentColor' }} viewBox="0 0 24 24">
            <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
          </svg>
          Sync Catalog
        </Button>
      </h2>

      <div className="products-grid">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onSelect={() => {
              setSelectedProduct(product);
              setOrderQuantity(1);
            }}
          />
        ))}
      </div>

      {selectedProduct && (
        <CheckoutPanel
          selectedProduct={selectedProduct}
          orderQuantity={orderQuantity}
          setOrderQuantity={setOrderQuantity}
          onPlaceOrder={onPlaceOrder}
          onCancel={() => setSelectedProduct(null)}
        />
      )}
    </GlassCard>
  );
}

export default CatalogView;
