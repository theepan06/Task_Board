package com.kanban.controller;

import com.kanban.dto.BoardDtos.*;
import com.kanban.model.*;
import com.kanban.repository.*;
import com.kanban.security.BoardAccessGuard;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/boards")
public class BoardController {

    private final BoardRepository boardRepository;
    private final BoardListRepository boardListRepository;
    private final CardRepository cardRepository;
    private final BoardMemberRepository boardMemberRepository;
    private final UserRepository userRepository;
    private final BoardAccessGuard accessGuard;

    public BoardController(BoardRepository boardRepository, BoardListRepository boardListRepository,
                            CardRepository cardRepository, BoardMemberRepository boardMemberRepository,
                            UserRepository userRepository, BoardAccessGuard accessGuard) {
        this.boardRepository = boardRepository;
        this.boardListRepository = boardListRepository;
        this.cardRepository = cardRepository;
        this.boardMemberRepository = boardMemberRepository;
        this.userRepository = userRepository;
        this.accessGuard = accessGuard;
    }

    // Boards the current user owns or is a member of
    @GetMapping
    public List<BoardSummary> myBoards(@AuthenticationPrincipal User currentUser) {
        List<Long> memberBoardIds = boardMemberRepository.findByUserId(currentUser.getId())
                .stream().map(m -> m.getBoard().getId()).toList();

        return boardRepository.findAll().stream()
                .filter(b -> b.getOwner().getId().equals(currentUser.getId()) || memberBoardIds.contains(b.getId()))
                .map(b -> new BoardSummary(b.getId(), b.getName(), b.getOwner().getId()))
                .toList();
    }

    @PostMapping
    public BoardSummary createBoard(@AuthenticationPrincipal User currentUser, @Valid @RequestBody CreateBoardRequest req) {
        Board board = boardRepository.save(new Board(req.name(), currentUser));
        boardMemberRepository.save(new BoardMember(board, currentUser));
        // Seed default columns so the board isn't empty
        boardListRepository.save(new BoardList("To Do", 0, board));
        boardListRepository.save(new BoardList("In Progress", 1, board));
        boardListRepository.save(new BoardList("Done", 2, board));
        return new BoardSummary(board.getId(), board.getName(), board.getOwner().getId());
    }

    @GetMapping("/{boardId}")
    public BoardResponse getBoard(@PathVariable Long boardId, @AuthenticationPrincipal User currentUser) {
        accessGuard.requireMember(boardId, currentUser.getId());
        Board board = boardRepository.findById(boardId).orElseThrow();

        List<ListResponse> lists = boardListRepository.findByBoardIdOrderByPositionAsc(boardId).stream()
                .map(l -> {
                    List<CardResponse> cards = cardRepository.findByListIdOrderByPositionAsc(l.getId()).stream()
                            .map(c -> new CardResponse(
                                    c.getId(), c.getTitle(), c.getDescription(), c.getPosition(),
                                    l.getId(),
                                    c.getAssignee() != null ? c.getAssignee().getId() : null,
                                    c.getAssignee() != null ? c.getAssignee().getDisplayName() : null))
                            .toList();
                    return new ListResponse(l.getId(), l.getName(), l.getPosition(), cards);
                }).toList();

        List<MemberResponse> members = boardMemberRepository.findByBoardId(boardId).stream()
                .map(m -> new MemberResponse(m.getUser().getId(), m.getUser().getEmail(), m.getUser().getDisplayName()))
                .toList();

        return new BoardResponse(board.getId(), board.getName(), board.getOwner().getId(), lists, members);
    }

    @DeleteMapping("/{boardId}")
    public ResponseEntity<?> deleteBoard(@PathVariable Long boardId, @AuthenticationPrincipal User currentUser) {
        Board board = boardRepository.findById(boardId).orElseThrow();
        if (!board.getOwner().getId().equals(currentUser.getId())) {
            return ResponseEntity.status(403).body("Only the board owner can delete this board");
        }
        boardRepository.deleteById(boardId);
        return ResponseEntity.noContent().build();
    }

    // --- Team members ---

    @PostMapping("/{boardId}/members")
    public ResponseEntity<?> addMember(@PathVariable Long boardId, @AuthenticationPrincipal User currentUser,
                                        @Valid @RequestBody AddMemberRequest req) {
        accessGuard.requireMember(boardId, currentUser.getId());
        Board board = boardRepository.findById(boardId).orElseThrow();
        User user = userRepository.findByEmail(req.email())
                .orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("No user found with that email. They need to register first.");
        }
        if (boardMemberRepository.findByBoardIdAndUserId(boardId, user.getId()).isPresent()) {
            return ResponseEntity.badRequest().body("User is already a member of this board");
        }
        boardMemberRepository.save(new BoardMember(board, user));
        return ResponseEntity.ok(new MemberResponse(user.getId(), user.getEmail(), user.getDisplayName()));
    }

    @DeleteMapping("/{boardId}/members/{userId}")
    public ResponseEntity<?> removeMember(@PathVariable Long boardId, @PathVariable Long userId,
                                           @AuthenticationPrincipal User currentUser) {
        accessGuard.requireMember(boardId, currentUser.getId());
        boardMemberRepository.findByBoardIdAndUserId(boardId, userId)
                .ifPresent(boardMemberRepository::delete);
        return ResponseEntity.noContent().build();
    }
}
