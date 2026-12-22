package com.babiplay.config;

/** La demande est valide mais l'état actuel (stock, statut) ne la permet pas. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
