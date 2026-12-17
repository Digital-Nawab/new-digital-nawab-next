'use client';

import { useParams } from 'next/navigation';
import RoleFormPage from '@/components/admin/RoleFormPage';

export default function EditRolePage() {
  const params = useParams();
  return <RoleFormPage mode="edit" roleId={params?.id} />;
}
