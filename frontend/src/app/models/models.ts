export interface AuthResponse {
  token: string;
  userId: number;
  email: string;
  displayName: string;
}

export interface BoardSummary {
  id: number;
  name: string;
  ownerId: number;
}

export interface CardItem {
  id: number;
  title: string;
  description: string | null;
  position: number;
  listId: number;
  assigneeId: number | null;
  assigneeName: string | null;
}

export interface ListItem {
  id: number;
  name: string;
  position: number;
  cards: CardItem[];
}

export interface Member {
  userId: number;
  email: string;
  displayName: string;
}

export interface BoardDetail {
  id: number;
  name: string;
  ownerId: number;
  lists: ListItem[];
  members: Member[];
}
