package com.babiplay.config;

/** La demande contient une valeur refusée. */
public class InvalidRequestException extends RuntimeException {

    public InvalidRequestException(String message) {
        super(message);
    }
}
