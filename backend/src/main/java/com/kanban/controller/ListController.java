package com.kanban.controller;

import com.kanban.dto.BoardDtos.CreateListRequest;
import com.kanban.model.Board;
import com.kanban.model.BoardList;
import com.kanban.model.User;
import com.kanban.repository.BoardListRepository;
import com.kanban.repository.BoardRepository;
import com.kanban.security.BoardAccessGuard;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/boards/{boardId}/lists")
public class ListController {

    private final BoardListRepository boardListRepository;
    private final BoardRepository boardRepository;
    private final BoardAccessGuard accessGuard;

    public ListController(
            BoardListRepository boardListRepository,
            BoardRepository boardRepository,
            BoardAccessGuard accessGuard) {
        this.boardListRepository = boardListRepository;
        this.boardRepository = boardRepository;
        this.accessGuard = accessGuard;
    }

    @PostMapping
    public BoardList createList(
            @PathVariable Long boardId,
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody CreateListRequest req) {

        accessGuard.requireMember(boardId, currentUser.getId());

        Board board = boardRepository.findById(boardId)
                .orElseThrow();

        int nextPosition = boardListRepository
                .findByBoardIdOrderByPositionAsc(boardId)
                .size();

        BoardList list = new BoardList(
                req.name(),
                nextPosition,
                board);

        return boardListRepository.save(list);
    }

    @DeleteMapping("/{listId}")
    public ResponseEntity<?> deleteList(
            @PathVariable Long boardId,
            @PathVariable Long listId,
            @AuthenticationPrincipal User currentUser) {

        accessGuard.requireMember(boardId, currentUser.getId());

        boardListRepository.deleteById(listId);

        return ResponseEntity.noContent().build();
    }
}