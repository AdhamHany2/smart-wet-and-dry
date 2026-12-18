import React, { useEffect, useMemo, useState } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createDashboardTheme } from '@/theme/theme';
import { SnackbarProvider } from '@/hooks/useMuiSnackbar';
import SuspenseLoader from '~components/SuspenseLoader/SuspenseLoader';
import { loadBlynkConfig } from '~features/smart-waste/api/smartWasteApi';
import { SmartWasteDashboard } from '~features/smart-waste';
import type { BlynkConfig } from '~features/smart-waste/types';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000,
    },
  },
});

export const App: React.FC = () => {
  const [config, setConfig] = useState<BlynkConfig>(() => loadBlynkConfig());
  const direction = config.lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = config.lang;
    document.documentElement.dir = direction;
  }, [config.lang, direction]);

  const theme = useMemo(() => createDashboardTheme(direction), [direction]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <SuspenseLoader height={560}>
            <SmartWasteDashboard config={config} onUpdateConfig={setConfig} />
          </SuspenseLoader>
        </SnackbarProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
