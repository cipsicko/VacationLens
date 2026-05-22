import { useState, useEffect } from 'react';
import HomePage from './components/HomePage';
import Dashboard from './components/Dashboard';

export default function App() {
  const [view, setView] = useState('home');
  const [slipData, setSlipData] = useState(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState(null);
  const [companyConfig, setCompanyConfig] = useState(null);

  useEffect(() => {
    const year = new Date().getFullYear();
    fetch(`/api/admin/company-config/${year}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        return res.json();
      })
      .then(({ data }) => {
        setCompanyConfig(data);
        setConfigError(null);
      })
      .catch((err) => {
        setConfigError(err.message || 'Unable to reach the server.');
      })
      .finally(() => setConfigLoading(false));
  }, []);

  function handleSaveDone(payload) {
    setSlipData(payload);
    setView('dashboard');
  }

  const sharedProps = { configLoading, configError, companyConfig };

  if (view === 'dashboard') {
    return (
      <Dashboard
        {...sharedProps}
        slipData={slipData}
        onGoHome={() => setView('home')}
        onSave={(payload) => setSlipData(payload)}
      />
    );
  }

  return <HomePage {...sharedProps} onSave={handleSaveDone} />;
}
