package com.kanban.model;

import jakarta.persistence.*;

// Join entity: which users are members of which boards (the "team")
@Entity
@Table(name = "board_members", uniqueConstraints = @UniqueConstraint(columnNames = {"board_id", "user_id"}))
public class BoardMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "board_id", nullable = false)
    private Board board;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public BoardMember() {}

    public BoardMember(Board board, User user) {
        this.board = board;
        this.user = user;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Board getBoard() { return board; }
    public void setBoard(Board board) { this.board = board; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}
