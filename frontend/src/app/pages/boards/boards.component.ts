import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BoardService } from '../../services/board.service';
import { BoardSummary } from '../../models/models';

@Component({
  selector: 'app-boards',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-head">
        <h1 class="display">Your boards</h1>
        <div class="new-board">
          <input [(ngModel)]="newBoardName" placeholder="New board name" (keyup.enter)="create()">
          <button (click)="create()">+ New board</button>
        </div>
      </div>

      <div class="grid">
        @for (board of boards(); track board.id) {
          <a class="board-tile" [routerLink]="['/boards', board.id]">
            <span class="dot"></span>
            <span class="name">{{ board.name }}</span>
          </a>
        }
        @if (boards().length === 0) {
          <p class="empty">No boards yet — create one to get your team started.</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; padding: 32px 24px; }
    .page-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 12px; }
    h1 { margin: 0; font-size: 26px; }
    .new-board { display: flex; gap: 8px; }
    .new-board input {
      padding: 9px 12px; border: 1px solid var(--line); border-radius: 8px; font-size: 14px; width: 200px;
    }
    .new-board button {
      padding: 9px 14px; background: var(--accent); color: white; border: none; border-radius: 8px; font-weight: 600; font-size: 13px;
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
    .board-tile {
      display: flex; align-items: center; gap: 10px;
      padding: 20px; background: var(--panel); border: 1px solid var(--line); border-radius: 10px;
      text-decoration: none; color: var(--ink); font-weight: 600;
      transition: border-color 0.15s;
    }
    .board-tile:hover { border-color: var(--accent); }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
    .empty { color: var(--slate); font-size: 14px; }
  `]
})
export class BoardsComponent implements OnInit {
  boards = signal<BoardSummary[]>([]);
  newBoardName = '';

  constructor(private boardService: BoardService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.boardService.getMyBoards().subscribe(boards => this.boards.set(boards));
  }

  create(): void {
    if (!this.newBoardName.trim()) return;
    this.boardService.createBoard(this.newBoardName.trim()).subscribe(() => {
      this.newBoardName = '';
      this.load();
    });
  }
}
