import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { BoardService } from '../../services/board.service';
import { BoardDetail, CardItem } from '../../models/models';

@Component({
  selector: 'app-board-detail',
  standalone: true,
  imports: [FormsModule, DragDropModule],
  template: `
    @if (board(); as b) {
      <div class="board-page">
        <div class="board-head">
          <h1 class="display">{{ b.name }}</h1>
          <div class="members">
            @for (m of b.members; track m.userId) {
              <span class="chip" [title]="m.email">{{ initials(m.displayName) }}</span>
            }
            <input class="invite" [(ngModel)]="inviteEmail" placeholder="Invite by email" (keyup.enter)="invite()">
            <button (click)="invite()">Invite</button>
          </div>
        </div>
        @if (inviteError()) { <p class="error">{{ inviteError() }}</p> }

        <div class="board" cdkDropListGroup>
          @for (list of b.lists; track list.id) {
            <div class="column">
              <div class="column-head">
                <span>{{ list.name }}</span>
                <span class="count">{{ list.cards.length }}</span>
              </div>

              <div
                class="drop-zone"
                cdkDropList
                [cdkDropListData]="list.cards"
                [id]="'list-' + list.id"
                (cdkDropListDropped)="drop($event, list.id)">
                @for (card of list.cards; track card.id) {
                  <div class="card" cdkDrag>
                    <p class="title">{{ card.title }}</p>
                    @if (card.description) { <p class="desc">{{ card.description }}</p> }
                    @if (card.assigneeName) {
                      <span class="assignee">{{ card.assigneeName }}</span>
                    }
                    <button class="delete" (click)="deleteCard(list.id, card.id)">×</button>
                  </div>
                }
              </div>

              <div class="add-card">
                <input [(ngModel)]="newCardTitles[list.id]" placeholder="+ Add a card" (keyup.enter)="addCard(list.id)">
              </div>
            </div>
          }

          <div class="column new-column">
            <input [(ngModel)]="newListName" placeholder="+ New list" (keyup.enter)="addList()">
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .board-page { padding: 24px 28px; }
    .board-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 6px; }
    h1 { margin: 0; font-size: 24px; }
    .members { display: flex; align-items: center; gap: 8px; }
    .chip {
      width: 30px; height: 30px; border-radius: 50%; background: var(--accent-soft); color: var(--accent);
      display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700;
    }
    .invite { padding: 7px 10px; border: 1px solid var(--line); border-radius: 6px; font-size: 13px; width: 170px; margin-left: 6px; }
    .members button { padding: 7px 12px; border: none; background: var(--accent); color: white; border-radius: 6px; font-size: 13px; font-weight: 600; }
    .error { color: #b3413a; font-size: 13px; }

    .board { display: flex; gap: 16px; margin-top: 18px; overflow-x: auto; padding-bottom: 12px; }
    .column {
      background: var(--panel); border: 1px solid var(--line); border-radius: 10px;
      width: 270px; flex-shrink: 0; padding: 12px; display: flex; flex-direction: column;
    }
    .new-column { background: transparent; border-style: dashed; justify-content: center; }
    .new-column input { border: none; background: transparent; font-size: 14px; text-align: center; }
    .column-head { display: flex; justify-content: space-between; font-weight: 700; font-size: 14px; margin-bottom: 10px; }
    .count { color: var(--slate); font-weight: 500; }

    .drop-zone { min-height: 40px; flex: 1; }
    .card {
      background: var(--paper); border: 1px solid var(--line); border-radius: 8px;
      padding: 10px 12px; margin-bottom: 8px; position: relative; cursor: grab;
    }
    .card .title { margin: 0 0 4px; font-size: 14px; font-weight: 500; }
    .card .desc { margin: 0; font-size: 12px; color: var(--slate); }
    .card .assignee {
      display: inline-block; margin-top: 6px; font-size: 11px; background: var(--accent-soft); color: var(--accent);
      padding: 2px 8px; border-radius: 10px; font-weight: 600;
    }
    .card .delete {
      position: absolute; top: 6px; right: 8px; border: none; background: none; color: var(--slate);
      font-size: 15px; line-height: 1; opacity: 0; transition: opacity 0.1s;
    }
    .card:hover .delete { opacity: 1; }

    .cdk-drag-preview { box-shadow: 0 5px 15px rgba(0,0,0,0.15); }
    .cdk-drop-list-dragging .card:not(.cdk-drag-placeholder) { transition: transform 200ms ease; }

    .add-card { margin-top: 6px; }
    .add-card input {
      width: 100%; border: none; background: transparent; font-size: 13px; padding: 6px 4px; color: var(--slate);
    }
    .add-card input:focus { outline: none; color: var(--ink); }
  `]
})
export class BoardDetailComponent implements OnInit {
  board = signal<BoardDetail | null>(null);
  boardId!: number;
  newListName = '';
  newCardTitles: Record<number, string> = {};
  inviteEmail = '';
  inviteError = signal('');

  constructor(private route: ActivatedRoute, private boardService: BoardService) {}

  ngOnInit(): void {
    this.boardId = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load(): void {
    this.boardService.getBoard(this.boardId).subscribe(b => this.board.set(b));
  }

  initials(name: string): string {
    return name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  }

  invite(): void {
    if (!this.inviteEmail.trim()) return;
    this.inviteError.set('');
    this.boardService.addMember(this.boardId, this.inviteEmail.trim()).subscribe({
      next: () => { this.inviteEmail = ''; this.load(); },
      error: (err) => this.inviteError.set(err?.error ?? 'Could not add member')
    });
  }

  addList(): void {
    if (!this.newListName.trim()) return;
    this.boardService.createList(this.boardId, this.newListName.trim()).subscribe(() => {
      this.newListName = '';
      this.load();
    });
  }

  addCard(listId: number): void {
    const title = this.newCardTitles[listId];
    if (!title?.trim()) return;
    this.boardService.createCard(listId, title.trim(), '').subscribe(() => {
      this.newCardTitles[listId] = '';
      this.load();
    });
  }

  deleteCard(listId: number, cardId: number): void {
    this.boardService.deleteCard(listId, cardId).subscribe(() => this.load());
  }

  drop(event: CdkDragDrop<CardItem[]>, targetListId: number): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    }

    const card = event.container.data[event.currentIndex];
    const sourceListId = Number(event.previousContainer.id.replace('list-', ''));
    this.boardService.moveCard(sourceListId, card.id, targetListId, event.currentIndex).subscribe(() => this.load());
  }
}
