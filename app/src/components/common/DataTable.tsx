// ============================================
// iRecipe PRO - DataTable Component
// ============================================

import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  X,
} from 'lucide-react';

function getItemValue<T>(item: T, key: string): unknown {
  return (item as Record<string, unknown>)[key];
}

function normalizeSortableValue(value: unknown): string | number {
  if (typeof value === 'string') {
    return value.toLowerCase();
  }

  if (typeof value === 'number') {
    return value;
  }

  return String(value ?? '');
}

export interface Column<T> {
  key: string;
  header: string;
  width?: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (item: T) => React.ReactNode;
  getValue?: (item: T) => string | number;
}

export interface FilterOption {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  filterOptions?: FilterOption[];
  searchPlaceholder?: string;
  searchFields?: (keyof T)[];
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  actions?: (item: T) => React.ReactNode;
  className?: string;
  maxHeight?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  filterOptions = [],
  searchPlaceholder = 'Buscar...',
  searchFields = [],
  onRowClick,
  emptyMessage = 'No hay datos disponibles',
  emptyIcon,
  actions,
  className,
  maxHeight = 'calc(100vh - 300px)',
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);

  // Filter and sort data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search
    if (searchQuery && searchFields.length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) =>
        searchFields.some((field) => {
          const value = item[field];
          return value !== undefined && value !== null
            ? String(value).toLowerCase().includes(query)
            : false;
        })
      );
    }

    // Apply filters
    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value) {
        result = result.filter((item) => {
          const itemValue = getItemValue(item, key);
          return String(itemValue) === value;
        });
      }
    });

    // Apply sorting
    if (sortConfig) {
      const column = columns.find((c) => c.key === sortConfig.key);
      result.sort((a, b) => {
        let aValue = getItemValue(a, sortConfig.key);
        let bValue = getItemValue(b, sortConfig.key);

        if (column?.getValue) {
          aValue = column.getValue(a);
          bValue = column.getValue(b);
        }

        const normalizedA = normalizeSortableValue(aValue);
        const normalizedB = normalizeSortableValue(bValue);

        if (normalizedA < normalizedB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (normalizedA > normalizedB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, activeFilters, sortConfig, columns, searchFields]);

  const handleSort = (key: string) => {
    setSortConfig((current) => {
      if (!current || current.key !== key) {
        return { key, direction: 'asc' };
      }
      if (current.direction === 'asc') {
        return { key, direction: 'desc' };
      }
      return null;
    });
  };

  const handleFilterChange = (key: string, value: string) => {
    setActiveFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setSearchQuery('');
    setActiveFilters({});
    setSortConfig(null);
  };

  const hasActiveFilters = searchQuery || Object.values(activeFilters).some(Boolean);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search and Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        {filterOptions.map((filter) => (
          <DropdownMenu key={filter.key}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'gap-2',
                  activeFilters[filter.key] && 'border-[#FF6B6B] text-[#FF6B6B]'
                )}
              >
                <Filter className="w-4 h-4" />
                {filter.label}
                {activeFilters[filter.key] && (
                  <Badge variant="secondary" className="ml-1">
                    1
                  </Badge>
                )}
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => handleFilterChange(filter.key, '')}>
                Todos
              </DropdownMenuItem>
              {filter.options.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => handleFilterChange(filter.key, option.value)}
                  className={cn(
                    activeFilters[filter.key] === option.value && 'bg-[#FF6B6B]/10'
                  )}
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ))}

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button variant="ghost" onClick={clearFilters} className="gap-2 text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
            Limpiar filtros
          </Button>
        )}

        {/* Results count */}
        <div className="ml-auto text-sm text-muted-foreground">
          {filteredData.length} de {data.length} registros
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <ScrollArea style={{ maxHeight }}>
          <Table>
            <TableHeader className="sticky top-0 bg-muted/70 backdrop-blur">
              <TableRow>
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(
                      'font-semibold text-foreground',
                      column.sortable && 'cursor-pointer hover:bg-muted/80',
                      column.width
                    )}
                    style={{ width: column.width }}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-1">
                      {column.header}
                      {column.sortable && (
                        <span className="text-muted-foreground">
                          {sortConfig?.key === column.key ? (
                            sortConfig.direction === 'asc' ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3 h-3" />
                          )}
                        </span>
                      )}
                    </div>
                  </TableHead>
                ))}
                {actions && <TableHead className="w-16">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <TableRow
                    key={keyExtractor(item)}
                    className={cn(
                      onRowClick && 'cursor-pointer hover:bg-muted/40',
                      'transition-colors'
                    )}
                    onClick={() => onRowClick?.(item)}
                  >
                    {columns.map((column) => (
                      <TableCell key={column.key}>
                        {column.render
                          ? column.render(item)
                          : String(getItemValue(item, column.key) || '-')}
                      </TableCell>
                    ))}
                    {actions && (
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        {actions(item)}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="text-center py-12"
                  >
                    <div className="flex flex-col items-center text-muted-foreground">
                      {emptyIcon || <Search className="w-12 h-12 mb-2 opacity-50" />}
                      <p>{emptyMessage}</p>
                      {hasActiveFilters && (
                        <Button
                          variant="link"
                          onClick={clearFilters}
                          className="mt-2 text-[#FF6B6B]"
                        >
                          Limpiar filtros
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    </div>
  );
}
