'use client';

import { forwardRef } from 'react';
import { Slide, type SlideProps } from '@mui/material';

const SlideUpTransition = forwardRef<HTMLDivElement, SlideProps>((props, ref) => (
  <Slide ref={ref} direction="up" {...props} />
));

SlideUpTransition.displayName = 'SlideUpTransition';

export default SlideUpTransition;
