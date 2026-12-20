import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, SITE_TERMS } from '../components/Legal';

export const Route = createFileRoute('/terms')({ head: () => ({ meta: [{ title: 'Условия использования — Havoc' }] }), component: () => <LegalPage doc={SITE_TERMS} /> });
