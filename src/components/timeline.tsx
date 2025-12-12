import { qwikify$ } from '@builder.io/qwik-react';
import { Chrono } from 'react-chrono';

import "react-chrono/dist/style.css";

export const Timeline = qwikify$(Chrono, {
	clientOnly: true
});
