-- Esquema lógico SQLite (TypeORM crea las tablas en el primer arranque de desarrollo).
CREATE TABLE categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name VARCHAR(80) NOT NULL UNIQUE, type VARCHAR(10) NOT NULL, color VARCHAR(7));
CREATE TABLE transactions (id INTEGER PRIMARY KEY AUTOINCREMENT, type VARCHAR(10) NOT NULL, amount_cents INTEGER NOT NULL, description VARCHAR(120) NOT NULL, date DATE NOT NULL, category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT);
CREATE TABLE budgets (id INTEGER PRIMARY KEY AUTOINCREMENT, category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT, month VARCHAR(7) NOT NULL, limit_cents INTEGER NOT NULL, UNIQUE(category_id, month));
