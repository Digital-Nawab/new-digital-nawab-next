'use client';

import { useParams } from 'next/navigation';
import UserFormPage from '@/components/admin/UserFormPage';

export default function EditUserPage() {
  const params = useParams();
  return <UserFormPage mode="edit" userId={params?.id} />;
}
