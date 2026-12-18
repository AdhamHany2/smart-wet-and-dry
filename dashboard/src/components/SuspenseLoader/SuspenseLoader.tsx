import React, { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';

interface SuspenseLoaderProps {
  children: ReactNode;
  height?: number | string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class FeatureErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('FeatureErrorBoundary caught error:', error, info);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Alert
          severity="error"
          sx={{ borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={this.handleReset}>
              Retry
            </Button>
          }
        >
          {this.state.errorMessage}
        </Alert>
      );
    }
    return this.props.children;
  }
}

export const SuspenseLoader: React.FC<SuspenseLoaderProps> = ({ children, height = 220 }) => {
  return (
    <FeatureErrorBoundary>
      <Suspense
        fallback={
          <Box sx={{ width: '100%' }}>
            <Stack spacing={1.5}>
              <Skeleton variant="rounded" height={42} sx={{ borderRadius: 2 }} />
              <Skeleton variant="rounded" height={height} sx={{ borderRadius: 3 }} />
            </Stack>
          </Box>
        }
      >
        {children}
      </Suspense>
    </FeatureErrorBoundary>
  );
};

export default SuspenseLoader;
