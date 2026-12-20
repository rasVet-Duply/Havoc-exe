import { createFileRoute } from '@tanstack/react-router';
import { APP_TERMS, LegalPage } from '../components/Legal';

export const Route = createFileRoute('/app-terms')({ head: () => ({ meta: [{ title: 'Условия приложения — Havoc' }] }), component: () => <LegalPage doc={APP_TERMS} /> });
