package com.kanban.controller;

import com.kanban.dto.BoardDtos.*;
import com.kanban.model.BoardList;
import com.kanban.model.Card;
import com.kanban.model.User;
import com.kanban.repository.BoardListRepository;
import com.kanban.repository.CardRepository;
import com.kanban.repository.UserRepository;
import com.kanban.security.BoardAccessGuard;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/lists/{listId}/cards")
public class CardController {

    private final CardRepository cardRepository;
    private final BoardListRepository boardListRepository;
    private final UserRepository userRepository;
    private final BoardAccessGuard accessGuard;

    public CardController(CardRepository cardRepository, BoardListRepository boardListRepository,
                           UserRepository userRepository, BoardAccessGuard accessGuard) {
        this.cardRepository = cardRepository;
        this.boardListRepository = boardListRepository;
        this.userRepository = userRepository;
        this.accessGuard = accessGuard;
    }

    @PostMapping
    public Card createCard(@PathVariable Long listId, @AuthenticationPrincipal User currentUser,
                            @Valid @RequestBody CreateCardRequest req) {
        BoardList list = boardListRepository.findById(listId).orElseThrow();
        accessGuard.requireMember(list.getBoard().getId(), currentUser.getId());
        int nextPosition = cardRepository.findByListIdOrderByPositionAsc(listId).size();
        return cardRepository.save(new Card(req.title(), req.description(), nextPosition, list));
    }

    @PutMapping("/{cardId}")
    public Card updateCard(@PathVariable Long listId, @PathVariable Long cardId,
                            @AuthenticationPrincipal User currentUser,
                            @RequestBody UpdateCardRequest req) {
        BoardList list = boardListRepository.findById(listId).orElseThrow();
        accessGuard.requireMember(list.getBoard().getId(), currentUser.getId());
        Card card = cardRepository.findById(cardId).orElseThrow();
        if (req.title() != null) card.setTitle(req.title());
        if (req.description() != null) card.setDescription(req.description());
        if (req.assigneeId() != null) {
            User assignee = userRepository.findById(req.assigneeId()).orElse(null);
            card.setAssignee(assignee);
        }
        return cardRepository.save(card);
    }

    // Move a card to a different list and/or position (drag-and-drop target)
    @PostMapping("/{cardId}/move")
    public Card moveCard(@PathVariable Long listId, @PathVariable Long cardId,
                          @AuthenticationPrincipal User currentUser,
                          @RequestBody MoveCardRequest req) {
        BoardList sourceList = boardListRepository.findById(listId).orElseThrow();
        accessGuard.requireMember(sourceList.getBoard().getId(), currentUser.getId());
        Card card = cardRepository.findById(cardId).orElseThrow();
        BoardList targetList = boardListRepository.findById(req.targetListId()).orElseThrow();
        // A card can only move to a list on the same board the user already has access to
        accessGuard.requireMember(targetList.getBoard().getId(), currentUser.getId());
        card.setList(targetList);
        card.setPosition(req.targetPosition());
        return cardRepository.save(card);
    }

    @DeleteMapping("/{cardId}")
    public ResponseEntity<?> deleteCard(@PathVariable Long listId, @PathVariable Long cardId,
                                         @AuthenticationPrincipal User currentUser) {
        BoardList list = boardListRepository.findById(listId).orElseThrow();
        accessGuard.requireMember(list.getBoard().getId(), currentUser.getId());
        cardRepository.deleteById(cardId);
        return ResponseEntity.noContent().build();
    }
}
