import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from '../../lib/navigation';
import { Search } from 'lucide-react';
import { api } from '../../lib/api';
import type { StudentListResponse } from '../../types';
import { PageHeader, LoadingState, ErrorState, EmptyState, Button, Input } from '../../components/ui';
import { ageFromDob } from '../../lib/utils';
import { useAuth } from '../../app/AuthContext';

export default function StudentsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const gradeClass = searchParams.get('grade_class') || '';
  const isAssignedRole = ['therapist','psychologist','psychiatrist'].includes(user?.active_role || '');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { data, isLoading, error } = useQuery<StudentListResponse>({
    queryKey: ['students', search, page, gradeClass],
    queryFn: () =>
      api.get<StudentListResponse>('/students', {
        search: search || undefined,
        grade_class: gradeClass || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: (prev) => prev,
  });

  return (
    <>
      <PageHeader title={gradeClass ? `Students · ${gradeClass}` : "Students"} subtitle={isAssignedRole ? "All students assigned to you" : gradeClass ? `Students in ${gradeClass}` : "All students in your school"} actions={gradeClass ? <Button variant="outline" size="sm" onClick={() => navigate('/students')}>Clear class filter</Button> : undefined} />

      {/* Search */}
      <div className="relative mb-5 max-w-sm">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-text"
          aria-hidden="true"
        />
        <Input
          type="search"
          placeholder="Search by name…"
          className="pl-9"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          aria-label="Search students"
          data-app-search-input="true"
        />
      </div>

      {isLoading && <LoadingState />}
      {error && <ErrorState message="Unable to load students." />}

      {data && (
        <>
          {data.items.length === 0 ? (
            <EmptyState
              title="No students found"
              description={search ? 'Try a different search term.' : gradeClass ? 'No students are listed in this class.' : 'No students are registered yet.'}
            />
          ) : (
            <>
              <div className="space-y-2 animate-stagger">
                {data.items.map((student, idx) => {
                  const avatarColors = ['bg-maroon text-white', 'bg-deep-blue text-white', 'bg-sky-blue text-white', 'bg-teal text-white', 'bg-purple text-white', 'bg-brand-coral text-white'];
                  return (
                    <button
                      key={student.id}
                      onClick={() => navigate(`/students/${student.id}`)}
                      className="w-full flex items-center gap-4 bg-white border border-mist-gray rounded-xl p-4
                        card-interactive text-left"
                    >
                      <div className={`w-10 h-10 rounded-full ${avatarColors[idx % avatarColors.length]} flex items-center justify-center text-sm font-semibold flex-shrink-0 shadow-xs`}>
                        {student.full_name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink-black truncate">{student.full_name}</p>
                      <p className="text-xs text-slate-gray">
                        {student.grade_class} · {ageFromDob(student.date_of_birth)} yrs ·{' '}
                        {student.disability_category}
                      </p>
                    </div>
                    <div className="hidden sm:block text-xs font-mono text-deep-blue bg-accent-soft px-2.5 py-1 rounded-full">
                      {student.admission_number}
                    </div>
                  </button>
                  );
                })}
              </div>

              {/* Pagination */}
              {data.total > pageSize && (
                <div className="flex items-center justify-between mt-6 text-sm">
                  <p className="text-muted-text text-xs">
                    {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, data.total)} of {data.total}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage(p => p - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page * pageSize >= data.total}
                      onClick={() => setPage(p => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
