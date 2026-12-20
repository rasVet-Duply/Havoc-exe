import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { Skeleton } from '@project/components/ui/skeleton';
import { adminData } from '../lib/admin.functions';
import { MedicinesAdmin } from '../components/admin/MedicinesAdmin';
import { PharmaciesAdmin } from '../components/admin/PharmaciesAdmin';
import { OffersAdmin } from '../components/admin/OffersAdmin';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Админ-панель — Havoc' }] }),
  component: AdminPanel,
});

function AdminPanel() {
  const q = useQuery({ queryKey: ['medicines', 'pharmacies', 'admin'], queryFn: () => adminData() });
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold">Админ-панель</h1>
      {q.isLoading && <Skeleton className="mt-6 h-96 rounded-2xl" />}
      {q.isError && <p className="mt-6 text-destructive">{q.error.message}</p>}
      {q.data && (
        <Tabs defaultValue="medicines" className="mt-6">
          <TabsList><TabsTrigger value="medicines">Препараты</TabsTrigger><TabsTrigger value="pharmacies">Аптеки</TabsTrigger><TabsTrigger value="offers">Наличие и цены</TabsTrigger></TabsList>
          <TabsContent value="medicines"><MedicinesAdmin items={q.data.medicines} /></TabsContent>
          <TabsContent value="pharmacies"><PharmaciesAdmin items={q.data.pharmacies} /></TabsContent>
          <TabsContent value="offers"><OffersAdmin data={q.data} /></TabsContent>
        </Tabs>
      )}
    </div>
  );
}
