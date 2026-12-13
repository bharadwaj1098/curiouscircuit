export const postKinds = ['research', 'case-study', 'position', 'note'] as const;
export type PostKind = (typeof postKinds)[number];

/** Labels and pill colours belong here; every pill uses KindPill. */
export const kindStyles = {
  research: {
    label: 'Research',
    background: '#edf2f6',
    color: '#4a5761',
  },
  'case-study': {
    label: 'Case study',
    background: '#eef3e7',
    color: '#4f5946',
  },
  position: {
    label: 'Position',
    background: '#f6ecef',
    color: '#6a525b',
  },
  note: {
    label: 'Note',
    background: '#f1eee8',
    color: '#5f584d',
  },
} as const satisfies Record<PostKind, {
  label: string;
  background: string;
  color: string;
}>;
