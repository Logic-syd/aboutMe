import { Newsreader } from 'next/font/google';

// Open-source display serif, shared by the homepage and project collection.
export const displaySerif = Newsreader({
  style: 'normal',
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--display-serif',
  display: 'swap',
});
