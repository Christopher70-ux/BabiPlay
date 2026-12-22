package com.babiplay.config;

/** L'élément demandé n'existe pas. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
