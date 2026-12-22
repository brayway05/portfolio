import { Briefcase } from 'lucide-react';

const companies = ['Pattern', 'Bricks and Minifigs Franchising', 'Missionary Training Center'];

export function CompaniesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:px-6 lg:px-8">
      <h2 className="mb-12 text-center text-4xl font-bold">Companies</h2>
      <div className="flex flex-wrap justify-center gap-6">
        {companies.map((name) => (
          <div
            key={name}
            className="flex items-center gap-3 rounded-2xl border px-8 py-6 shadow-sm"
          >
            <Briefcase className="h-6 w-6 shrink-0 text-muted-foreground" />
            <span className="text-xl font-semibold">{name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
