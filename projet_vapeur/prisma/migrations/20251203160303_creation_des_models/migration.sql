-- CreateTable
CREATE TABLE "Jeux" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "date_de_sortie" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "genre_id" INTEGER NOT NULL,
    "editeur_id" INTEGER NOT NULL,
    "mise_en_avant" BOOLEAN NOT NULL,
    CONSTRAINT "Jeux_genre_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "Genres_de_jeux" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Jeux_editeur_id_fkey" FOREIGN KEY ("editeur_id") REFERENCES "Editeurs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Editeurs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Genres_de_jeux" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL
);
