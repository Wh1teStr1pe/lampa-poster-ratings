export type LabelledSource = 'imdb' | 'kp';

export const sourceLabels: { readonly [source in LabelledSource]: string } = { imdb: 'IMDb', kp: 'KP' };

export function scoreLabel(source: LabelledSource, value: string): string {
  return sourceLabels[source] + ' ' + value;
}
