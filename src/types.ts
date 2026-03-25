export interface ComicPanel {
  imageUrl: string;
  dialogue: string;
  description: string;
}

export interface Comic {
  id: string;
  title: string;
  coverUrl: string;
  panels: ComicPanel[];
  createdAt: number;
}
