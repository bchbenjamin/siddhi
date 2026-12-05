import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from '../../lib/navigation';
import { api } from '../../lib/api';
import type { ReportsSummary } from '../../types';
import { useAuth } from '../../app/AuthContext';
import { LearningSummary, LoadingState, ErrorState, StatusBadge } from '../../components/ui';


export default function StaffDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery<ReportsSummary>({
    queryKey: ['reports-summary', user?.active_role ?? 'unknown'],
    queryFn: () => api.get('/reports/summary'),
  });

  if (!user) return null;

  const roleName = user.active_role.replace(/_/g, ' ');
  const greeting = `Welcome, ${user.full_name.split(' ')[0]}`;
  const showClassOverview = ['school_admin', 'school_head'].includes(user.active_role);
  const classes = Object.values((data?.students ?? []).reduce<Record<string, { grade_class: string; count: number }>>((acc, student) => {
    const key = student.grade_class || 'Unassigned';
    acc[key] ??= { grade_class: key, count: 0 };
    acc[key].count += 1;
    return acc;
  }, {})).sort((a, b) => a.grade_class.localeCompare(b.grade_class, undefined, { numeric: true }));

  return (
    <>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 siddhi-dashboard-intro">
          <p className="text-sm font-medium text-muted-text capitalize">{roleName} · Dashboard</p>
          <h1 className="mt-1 font-display text-maroon">{greeting}</h1>
        </div>

        {isLoading && <LoadingState />}
        {error && <ErrorState message="Unable to load dashboard data." onRetry={() => refetch()} />}

        {data && (
          <>
            <LearningSummary summary={data} />

            {showClassOverview ? (
              <section className="animate-fade-up">
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div><h2 className="text-base font-semibold text-maroon">Classes</h2><p className="text-sm text-slate-gray">Select a class to view its students.</p></div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-deep-blue border border-sky-blue/30">{classes.length} classes</span>
                </div>
                {classes.length === 0 ? <p className="text-sm text-graphite">No active students registered yet.</p> : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {classes.map((item) => {
                      return (
                        <Link key={item.grade_class} to={`/students?grade_class=${encodeURIComponent(item.grade_class)}`} className="siddhi-class-link">
                          <span className="min-w-0"><strong>{item.grade_class}</strong><small>{item.count} {item.count === 1 ? 'student' : 'students'}</small></span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            ) : (
              <section className="animate-fade-up">
                <h2 className="text-base font-medium text-ink-black mb-3">{data.students.length > 0 ? 'Students assigned to you' : 'Assigned students'}</h2>
                {data.students.length === 0 ? <p className="text-sm text-graphite">No students are currently assigned to you.</p> : (
                  <div className="space-y-2 animate-stagger">
                    {data.students.slice(0, 10).map((s) => (
                      <button key={s.student_id} onClick={() => navigate(`/students/${s.student_id}`)} className="flex w-full items-center gap-4 rounded-lg border border-mist-gray bg-gallery-white p-4 text-left card-interactive">
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{s.full_name}</p><p className="text-xs text-graphite">{s.grade_class} · {s.disability_category}</p></div>
                        <div className="hidden items-center gap-3 text-xs text-graphite sm:flex">{s.academic_year && <span>{s.academic_year}</span>}{s.goal_attainment_pct != null && <span className="font-medium text-deep-blue">{s.goal_attainment_pct}% attainment</span>}</div>
                        {s.active_iep && <StatusBadge status="active" />}
                      </button>
                    ))}
                    {data.students.length > 10 && <button onClick={() => navigate('/students')} className="w-full py-2 text-center text-xs font-medium text-maroon hover:underline">View all {data.students.length} students →</button>}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
