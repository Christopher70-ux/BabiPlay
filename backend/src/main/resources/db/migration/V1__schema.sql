CREATE TABLE game (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug         VARCHAR(160)  NOT NULL,
    title        VARCHAR(140)  NOT NULL,
    studio       VARCHAR(100),
    release_year INT,
    genre        VARCHAR(60)   NOT NULL,
    description  VARCHAR(2000) NOT NULL,
    featured     BOOLEAN       NOT NULL,
    published    BOOLEAN       NOT NULL,
    image_url    VARCHAR(255),
    cover_title  VARCHAR(40),
    cover_motif  VARCHAR(20)   NOT NULL,
    cover_color  VARCHAR(7)    NOT NULL,
    cover_accent VARCHAR(7)    NOT NULL,
    cover_dark   VARCHAR(7)    NOT NULL,
    CONSTRAINT uk_game_slug UNIQUE (slug)
);

CREATE TABLE offer (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    game_id        BIGINT         NOT NULL,
    platform       VARCHAR(10)    NOT NULL,
    price          DECIMAL(12, 2) NOT NULL,
    stock          INT            NOT NULL,
    item_condition VARCHAR(10),
    version        INT            NOT NULL,
    CONSTRAINT uk_offer_game_platform UNIQUE (game_id, platform),
    CONSTRAINT fk_offer_game FOREIGN KEY (game_id) REFERENCES game (id) ON DELETE CASCADE
);

CREATE TABLE customer_order (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference     VARCHAR(12)    NOT NULL,
    created_at    TIMESTAMP      NOT NULL,
    status        VARCHAR(12)    NOT NULL,
    customer_name VARCHAR(100)   NOT NULL,
    phone         VARCHAR(30)    NOT NULL,
    city          VARCHAR(120)   NOT NULL,
    note          VARCHAR(500),
    total         DECIMAL(14, 2) NOT NULL,
    version       INT            NOT NULL,
    CONSTRAINT uk_order_reference UNIQUE (reference)
);
CREATE INDEX ix_order_status_created ON customer_order (status, created_at);

-- Le titre et le prix sont recopiés : une commande garde sa valeur même si le jeu change ou disparaît.
CREATE TABLE order_line (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id   BIGINT         NOT NULL,
    offer_id   BIGINT,
    title      VARCHAR(140)   NOT NULL,
    platform   VARCHAR(10)    NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    quantity   INT            NOT NULL,
    CONSTRAINT fk_line_order FOREIGN KEY (order_id) REFERENCES customer_order (id) ON DELETE CASCADE,
    CONSTRAINT fk_line_offer FOREIGN KEY (offer_id) REFERENCES offer (id) ON DELETE SET NULL
);

CREATE TABLE shop_service (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(100)  NOT NULL,
    description VARCHAR(1000) NOT NULL,
    sort_order  INT           NOT NULL,
    published   BOOLEAN       NOT NULL
);

CREATE TABLE shop_settings (
    id        INT PRIMARY KEY,
    currency  VARCHAR(10) NOT NULL,
    country   VARCHAR(60),
    whatsapp  VARCHAR(15),
    email     VARCHAR(120),
    demo_mode BOOLEAN     NOT NULL
);
