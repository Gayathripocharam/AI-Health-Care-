import { Search, Filter } from 'lucide-react';

export default function SearchAndFilter({ searchQuery, setSearchQuery, activeFilter, setActiveFilter }) {
  const filters = ["All", "Most Active", "Highest Priority", "Completed"];

  return (
    <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
      {/* Search Bar */}
      <div className="relative w-full md:w-96">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
        <input 
          type="text" 
          placeholder="Search subjects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-accent)] transition-colors placeholder:text-[var(--color-text-muted)]"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 custom-scrollbar">
        <Filter className="w-4 h-4 text-[var(--color-text-muted)] mr-2 hidden md:block" />
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
              activeFilter === f 
                ? 'bg-[var(--color-accent)] text-white shadow-[0_0_15px_var(--color-accent)]' 
                : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text-main)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}
