import type { Localized } from '../i18n/ui';

export const introCopy: Localized<{
  lead: string;
  /** Poziv na stranicu o povijesti. */
  history: string;
  landmarksTitle: string;
  previous: string;
  next: string;
  /** Uvod u popis mjesta koja još nemaju fotografiju. */
}> = {
  hr: {
    lead: 'Zmijavci čuvaju jedinstvenu priču o prostoru, povijesti i baštini. Od ranokršćanske bazilike i srednjovjekovnih stećaka do kamenih mostova i mlinica na Vrljici.',
    history: 'Uđite u vremeplov i vratite se 4000\u00a0godina unatrag',
    landmarksTitle: 'Znamenitosti u Zmijavcima',
    previous: 'Prethodna znamenitost',
    next: 'Sljedeća znamenitost',
  },
  en: {
    lead: 'Zmijavci holds a unique story of landscape, history and heritage. From an Early Christian basilica and medieval stećci to stone bridges and watermills on the Vrljika.',
    history: 'Step into the time machine and go back 4,000\u00a0years',
    landmarksTitle: 'Landmarks in Zmijavci',
    previous: 'Previous landmark',
    next: 'Next landmark',
  },
};

export const eventsCopy: Localized<{ eyebrow: string; title: string; calendar: string }> = {
  hr: { eyebrow: 'Događanja', title: 'Zmijavci kroz godinu', calendar: 'Kalendar događanja' },
  en: { eyebrow: 'Events', title: 'Zmijavci through the year', calendar: 'Events calendar' },
};
