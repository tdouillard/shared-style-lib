export interface DropdownOptions {
  /** `well` (default): sunken like `pb-select`. `raised`: a raised button, for toolbars and table cells. */
  variant?: "well" | "raised";
}

export interface InitDropdownsOptions extends DropdownOptions {
  /** Which selects to enhance. Default `select.pb-select`. */
  selector?: string;
  /** Where to look, and watch for selects added later. Default `document`. */
  root?: ParentNode;
}

/** Next enabled index from `from`, going `step` (1 or -1); `from` when there is none. */
export function nextEnabled(disabled: boolean[], from: number, step: 1 | -1): number;
/** The next enabled option after `active` (wrapping) whose label starts with `char`; -1 when none. */
export function typeAheadIndex(labels: string[], disabled: boolean[], active: number, char: string): number;

/** Replaces the list of one `<select>` with a Pebble dropdown. The select stays in the page, hidden, and keeps its value and `change` event. */
export function enhanceDropdown(select: HTMLSelectElement, options?: DropdownOptions): void;
/** Re-reads the label of every enhanced select under `root` (call it after changing options from code). */
export function refreshDropdowns(root?: ParentNode): void;
/** Enhances every matching select now and whenever one is added. Returns a function that stops watching. */
export function initDropdowns(options?: InitDropdownsOptions): () => void;
