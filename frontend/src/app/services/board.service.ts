import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BoardDetail, BoardSummary, CardItem, ListItem, Member } from '../models/models';

@Injectable({ providedIn: 'root' })
export class BoardService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getMyBoards(): Observable<BoardSummary[]> {
    return this.http.get<BoardSummary[]>(`${this.base}/boards`);
  }

  createBoard(name: string): Observable<BoardSummary> {
    return this.http.post<BoardSummary>(`${this.base}/boards`, { name });
  }

  getBoard(boardId: number): Observable<BoardDetail> {
    return this.http.get<BoardDetail>(`${this.base}/boards/${boardId}`);
  }

  deleteBoard(boardId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/boards/${boardId}`);
  }

  addMember(boardId: number, email: string): Observable<Member> {
    return this.http.post<Member>(`${this.base}/boards/${boardId}/members`, { email });
  }

  removeMember(boardId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/boards/${boardId}/members/${userId}`);
  }

  createList(boardId: number, name: string): Observable<ListItem> {
    return this.http.post<ListItem>(`${this.base}/boards/${boardId}/lists`, { name });
  }

  deleteList(boardId: number, listId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/boards/${boardId}/lists/${listId}`);
  }

  createCard(listId: number, title: string, description: string): Observable<CardItem> {
    return this.http.post<CardItem>(`${this.base}/lists/${listId}/cards`, { title, description });
  }

  updateCard(listId: number, cardId: number, changes: Partial<{ title: string; description: string; assigneeId: number }>): Observable<CardItem> {
    return this.http.put<CardItem>(`${this.base}/lists/${listId}/cards/${cardId}`, changes);
  }

  moveCard(listId: number, cardId: number, targetListId: number, targetPosition: number): Observable<CardItem> {
    return this.http.post<CardItem>(`${this.base}/lists/${listId}/cards/${cardId}/move`, { targetListId, targetPosition });
  }

  deleteCard(listId: number, cardId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/lists/${listId}/cards/${cardId}`);
  }
}
