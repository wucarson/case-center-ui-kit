import { Component, computed, signal } from '@angular/core';
import { Button, DataTable, EmptyState, FilterChips, ListItem, Pagination, StatusBadge, TableCell, TagSearch } from '@wucarson/amoebic-angular';
import { CASE_COLS, CASE_FILTERS, CASE_ROWS, CASE_TAGS, NOTICES, TODAY } from '../../../shared/pages';

@Component({
  selector: 'app-list-page',
  imports: [Button, DataTable, EmptyState, FilterChips, ListItem, Pagination, StatusBadge, TableCell, TagSearch],
  templateUrl: './list-page.html',
})
export class ListPage {
  protected readonly cols = CASE_COLS;
  protected readonly tags = CASE_TAGS;
  protected readonly notices = NOTICES;
  protected readonly today = TODAY;
  protected readonly q = signal('');
  protected readonly filters = signal([...CASE_FILTERS]);
  protected readonly sort = signal({ key: 'due' as string | null, dir: 'asc' as 'asc' | 'desc' });
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly rows = computed(() => CASE_ROWS.filter((r) => !this.q() || r.nm.includes(this.q()) || r.id.includes(this.q())));
  protected clear() { this.q.set(''); this.filters.set([]); }
}
