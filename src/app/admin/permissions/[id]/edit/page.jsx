'use client';

import { useParams } from 'next/navigation';
import PermissionFormPage from '@/components/admin/PermissionFormPage';

export default function EditPermissionPage() {
  const params = useParams();
  return <PermissionFormPage mode="edit" permId={params?.id} />;
}
