// The four wings shown in the hero pillar switcher (spec §5.1).
// Descriptions are DRAFTS written from the club's own About text — for the club to review.
import type { Team } from './heads';

export type Pillar = { id: 'quills' | 'stills' | 'design' | 'voice'; label: string; kicker: string; team: Team; body: string };

export const pillars: Pillar[] = [
  {
    id: 'quills',
    kicker: 'Quills',
    label: 'Content & Writing',
    team: 'Content Team',
    body: 'Poets, columnists and storytellers — from a haiku on a napkin to the long-form features that fill every edition.',
  },
  {
    id: 'stills',
    kicker: 'Stills',
    label: 'Photography & Editing',
    team: 'Photography & Editing Team',
    body: 'The campus through a lens: frames, edits and visual essays that give our stories their light.',
  },
  {
    id: 'design',
    kicker: 'Editorial',
    label: 'Design',
    team: 'Design Team',
    body: 'Covers, spreads and layouts — the craft that turns a folder of words and images into a magazine.',
  },
  {
    id: 'voice',
    kicker: 'Voice',
    label: 'Social Media',
    team: 'Social Media Team',
    body: 'Series like Career Catalyst and every announcement that carries QnS beyond the printed page.',
  },
];
