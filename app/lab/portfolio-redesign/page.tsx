import { permanentRedirect } from 'next/navigation';

/** Retire the preview URL now that the portfolio is the homepage. */
export default function RetiredPortfolioPreview() { permanentRedirect('/'); }
