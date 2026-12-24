export interface BlogComment {
  id: string;
  author: string;
  email: string;
  website?: string;
  content: string;
  date: string;
}

export interface BlogPost {
  id: number;
  title: string;
  image: string;
  day: string;
  monthYear: string;
  archiveKey: string;
  author: string;
  categories: string[];
  tags: string[];
  excerpt: string;
  paragraphs: string[];
  initialComments: BlogComment[];
}
