export type MessageVisibleBase = {
  id: string;
  title: string | null;
  summary: string;
  body: string;
  keywords: string[];
  reference: string;
  reference_book: string;
  reference_book_name: string;
  reference_chapter: number;
  reference_verse_start: number;
  reference_verse_end: number | null;
  preached_at: string | null;
  is_public: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  is_mine: boolean;
  can_edit: boolean;
  can_delete: boolean;
  can_change_visibility: boolean;
};

export type MessageForUser = MessageVisibleBase & {
  author_id?: undefined;
};

export type MessageForAdmin = MessageVisibleBase & {
  author_id: string | null;
};

export type VisibleMessage = MessageForUser | MessageForAdmin;

export function stripAuthorForUser<T extends MessageForAdmin>(
  row: T,
  isAdmin: boolean
): VisibleMessage {
  if (isAdmin) return row;
  const { author_id: _omit, ...rest } = row;
  void _omit;
  return rest as MessageForUser;
}