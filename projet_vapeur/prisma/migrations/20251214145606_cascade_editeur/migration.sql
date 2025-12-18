-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Jeux" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "date_de_sortie" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "genre_id" INTEGER NOT NULL,
    "editeur_id" INTEGER NOT NULL,
    "mise_en_avant" BOOLEAN NOT NULL,
    CONSTRAINT "Jeux_genre_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "Genres_de_jeux" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Jeux_editeur_id_fkey" FOREIGN KEY ("editeur_id") REFERENCES "Editeurs" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Jeux" ("date_de_sortie", "description", "editeur_id", "genre_id", "id", "mise_en_avant", "nom") SELECT "date_de_sortie", "description", "editeur_id", "genre_id", "id", "mise_en_avant", "nom" FROM "Jeux";
DROP TABLE "Jeux";
ALTER TABLE "new_Jeux" RENAME TO "Jeux";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
