import { createFileRoute } from '@tanstack/react-router';
import { CONSENT, LegalPage } from '../components/Legal';

export const Route = createFileRoute('/privacy')({ head: () => ({ meta: [{ title: 'Согласие на обработку данных — Havoc' }] }), component: () => <LegalPage doc={CONSENT} /> });
