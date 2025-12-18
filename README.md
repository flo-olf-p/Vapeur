# Welcome on our web project, Vapeur!


Vapeur's a student web application project consisting in a video games library.
Games are affiliated to a category and an editor.


# Launch settings

Before launching the app, you'll need to recreate the .env file at the project's root and add:

# DATABASE_URL="file:./database.db"
(or whatever place you want) to it


# _____________________________
# Architecture
You can navigate following these paths:

      add/remove/modify <--> GAMES <--> details
                             ^   ^
                            /     \
       games <--> CATEGORIES <---> EDITOR <--> add/remove/modify
     contained                         ^
                                        \
                                games published by

# _____________________________
# Functionalities
You can add new games and editor and modify them through forms.

When adding a game, if its editor doesn't exist, it is created.

When removing an editor, all its games are removed too.

Categories are already fixed, including:
-   Action
-   Aventure
-   RPG
-   Simulation
-   Sport
-   MMORPG
# _____________________________
# Authors
Elven Bosc-Charlès

Elliot Bellaïche-Larue

Florian Pleigneur

Tristan Fabre
