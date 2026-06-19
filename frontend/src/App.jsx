import React, { useState, useEffect } from 'react';

// Hooks
import { usePipelineLogs } from './hooks/usePipelineLogs';
import { useAuth } from './hooks/useAuth';
import { useCatalog } from './hooks/useCatalog';
import { useOrders } from './hooks/useOrders';
import { useSearch } from './hooks/useSearch';
import { useNotificationSettings } from './hooks/useNotificationSettings';
import { useNotifications } from './hooks/useNotifications';

// Layout & Auth
import Header from './components/layout/Header';
import Navigation from './components/layout/Navigation';
import Login from './features/auth/Login';

// Features
import CatalogView from './features/catalog/CatalogView';
import TrackerView from './features/tracker/TrackerView';
import SearchView from './features/search/SearchView';
import AdminConsole from './features/admin/AdminConsole';
import StreamMonitor from './features/monitor/StreamMonitor';
import NotificationLogsSidebar from './features/monitor/NotificationLogsSidebar';
import SettingsView from './features/settings/SettingsView';

function App() {
  const [activeTab, setActiveTab] = useState('catalog');

  // 1. Logs state
  const { logs, addLog, clearLogs } = usePipelineLogs();

  // 2. Authentication state
  const {
    token,
    role,
    username,
    loginUser,
    setLoginUser,
    loginPass,
    setLoginPass,
    errorMsg,
    handleLogin,
    handleLogout
  } = useAuth(addLog);

  // 3. Catalog & Inventory state
  const {
    products,
    inventory,
    selectedProduct,
    setSelectedProduct,
    orderQuantity,
    setOrderQuantity,
    fetchProducts,
    fetchInventory
  } = useCatalog(token, role, addLog);

  // 4. Order tracking & checkout execution state
  const {
    trackedOrders,
    handlePlaceOrder
  } = useOrders(token, addLog, fetchProducts);

  // 5. Fuzzy Elasticsearch search state
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    handleSearch
  } = useSearch(token, addLog);

  // 6. User preferences state
  const {
    emailEnabled,
    pushEnabled,
    updatePreference
  } = useNotificationSettings(token, addLog);

  // 7. Push notifications query state
  const {
    notifications,
    loading: loadingNotifications
  } = useNotifications(token);

  // 8. Auto-load catalog/inventory on mount or login when token is available
  useEffect(() => {
    if (token) {
      fetchProducts();
      if (role === 'admin') {
        fetchInventory();
      }
    }
  }, [token, role, fetchProducts, fetchInventory]);

  // Computed values
  const activeTrackerCount = trackedOrders.filter(o => o.status !== 'Fulfilled' && o.status !== 'Failed').length;

  return (
    <div className="app-container">
      {/* Shell layout header */}
      <Header
        token={token}
        username={username}
        role={role}
        onLogout={handleLogout}
      />

      {!token ? (
        // Access gateway login
        <Login
          loginUser={loginUser}
          setLoginUser={setLoginUser}
          loginPass={loginPass}
          setLoginPass={setLoginPass}
          errorMsg={errorMsg}
          onSubmit={handleLogin}
        />
      ) : (
        <>
          {/* Main system navigation tabs */}
          <Navigation
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            role={role}
            activeTrackerCount={activeTrackerCount}
            onCatalogClick={fetchProducts}
          />

          {/* Primary View Grid */}
          <div className="dashboard-grid">
            {/* Interactive feature panels */}
            <div>
              {activeTab === 'catalog' && (
                <CatalogView
                  products={products}
                  onRefresh={fetchProducts}
                  selectedProduct={selectedProduct}
                  setSelectedProduct={setSelectedProduct}
                  orderQuantity={orderQuantity}
                  setOrderQuantity={setOrderQuantity}
                  onPlaceOrder={() => handlePlaceOrder(selectedProduct, orderQuantity, () => setActiveTab('tracker'))}
                />
              )}

              {activeTab === 'tracker' && (
                <TrackerView trackedOrders={trackedOrders} />
              )}

              {activeTab === 'search' && (
                <SearchView
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  searchResults={searchResults}
                  onSubmit={handleSearch}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  emailEnabled={emailEnabled}
                  pushEnabled={pushEnabled}
                  onUpdatePreference={updatePreference}
                  role={role}
                  notifications={notifications}
                  loadingNotifications={loadingNotifications}
                />
              )}

              {activeTab === 'admin' && role === 'admin' && (
                <AdminConsole
                  inventory={inventory}
                  onRefresh={fetchInventory}
                  token={token}
                />
              )}
            </div>

            {/* Sidebar logs / notifications stream */}
            <div>
              {role === 'admin' ? (
                <StreamMonitor
                  logs={logs}
                  onClearLogs={clearLogs}
                />
              ) : (
                <NotificationLogsSidebar
                  notifications={notifications}
                  loading={loadingNotifications}
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
