'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Avatar, Card, Button, Field, Input, PageHeader } from '../../components/ui';
import { useAuth } from '../../app/AuthContext';
import { Mail, BadgeCheck, Building2, UserRound } from 'lucide-react';
import { api } from '../../lib/api';

function prettyRole(role: string) { return role.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }

function Detail({ label, value, icon }: { label: string; value?: string | null; icon: ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b border-ink/10 py-4 last:border-0">
      <span className="mt-1.5 text-maroon">{icon}</span>
      <div className="min-w-0"><p className="text-sm text-muted-text">{label}</p><p className="mt-1 break-words text-base font-medium text-ink">{value || 'Not provided'}</p></div>
    </div>
  );
}

export default function StaffProfilePage() {
  const { user, refreshUser } = useAuth();
  const [phone, setPhone] = useState(user?.phone ?? '');
  useEffect(() => setPhone(user?.phone ?? ''), [user?.phone]);
  const phoneMutation = useMutation({ mutationFn: () => api.patch('/profile', { phone }), onSuccess: () => refreshUser() });
  if (!user) return null;

  const memberships = user.memberships.filter((membership) => membership.school_id === user.active_school_id);
  return (
    <>
      <div className="mx-auto max-w-4xl space-y-7">
        <PageHeader title="My profile" subtitle="Manage your account information and school access." />
        <Card className="!p-6 sm:!p-8">
          <div className="flex flex-col gap-5 border-b border-mist-gray pb-7 sm:flex-row sm:items-center">
            <Avatar name={user.full_name} size="xl" />
            <div><h2 className="font-display text-[24px] leading-tight text-ink sm:text-[30px]">{user.full_name}</h2><p className="mt-2 text-xs capitalize text-graphite">{user.active_role.replace(/_/g, ' ')}</p></div>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-x-10 md:grid-cols-2">
            <Detail label="Email address" value={user.email} icon={<Mail size={17} />} />
            <Detail label="Faculty ID" value={user.faculty_id} icon={<BadgeCheck size={17} />} />
            <Detail label="Active role" value={prettyRole(user.active_role)} icon={<UserRound size={17} />} />
          </div>
          <form onSubmit={(event) => { event.preventDefault(); phoneMutation.mutate(); }} className="mt-4 flex flex-col gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:items-end">
            <div className="w-full max-w-sm"><Field label="Mobile number" htmlFor="profile-phone"><Input id="profile-phone" type="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Add your mobile number" /></Field></div>
            <Button type="submit" loading={phoneMutation.isPending} disabled={phone.trim() === (user.phone ?? '')}>Save mobile number</Button>
          </form>
          {phoneMutation.error && <p className="mt-2 text-sm text-error-text" role="alert">{phoneMutation.error instanceof Error ? phoneMutation.error.message : 'Unable to update mobile number.'}</p>}
          {phoneMutation.isSuccess && <p className="mt-2 text-sm text-graphite" role="status">Mobile number updated.</p>}
        </Card>
        <Card className="!p-6 sm:!p-8">
          <div className="mb-4 flex items-center gap-3"><span className="text-maroon"><Building2 size={18} /></span><div><h2 className="text-xl font-semibold text-ink">Workspace</h2><p className="text-xs text-graphite">Your active school access</p></div></div>
          {memberships.length > 0 ? memberships.map((membership) => (
            <div key={`${membership.school_id}-${membership.role}`} className="flex flex-col gap-1 border-t border-ink/10 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-ink">{membership.school_name}</p>
              <span className="text-xs capitalize text-graphite">{prettyRole(membership.role)}</span>
            </div>
          )) : <p className="text-sm text-graphite">No school membership details available.</p>}
        </Card>
      </div>
    </>
  );
}
