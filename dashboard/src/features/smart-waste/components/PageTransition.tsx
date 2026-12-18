import React, { type ReactNode } from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/system';

const pageGlideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

interface PageTransitionProps {
  pageKey: string;
  children: ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ pageKey, children }) => {
  return (
    <Box
      key={pageKey}
      sx={{
        '@media (prefers-reduced-motion: no-preference)': {
          animation: `${pageGlideIn} 0.32s cubic-bezier(0.22, 1, 0.36, 1) both`,
        },
      }}
    >
      {children}
    </Box>
  );
};

export default PageTransition;
