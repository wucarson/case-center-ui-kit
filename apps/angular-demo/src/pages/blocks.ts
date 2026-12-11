import { Component, signal } from '@angular/core';
import { Button, FieldControl, FilterChips, FormField, ListItem, Menu, MultiSelect, Segmented, StatusBadge, TagSearch } from '@wucarson/amoebic-angular';
import { BLOCK, CASE_FILTERS, CASE_TAGS } from '../../../shared/pages';

@Component({
  selector: 'app-blocks',
  imports: [Button, FieldControl, FilterChips, FormField, ListItem, Menu, MultiSelect, Segmented, StatusBadge, TagSearch],
  templateUrl: './blocks.html',
})
export class Blocks {
  protected readonly b = BLOCK;
  protected readonly tags = CASE_TAGS;
  protected readonly q = signal('');
  protected readonly depts = signal<string[]>([]);
  protected readonly view = signal(0);
  protected readonly filters = signal(CASE_FILTERS);
}
