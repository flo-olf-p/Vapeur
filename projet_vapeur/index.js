const express = require("express"); 
const { PrismaClient } = require("@prisma/client"); 
const body_parser = require("body-parser"); 
const hbs = require("hbs"); 
const path = require("path"); 

const app = express(); 
const prisma = new PrismaClient(); 
const port = 8080; 

// Middleware pour servir les fichiers statiques
app.use(express.static("public"));

// Middleware pour parser les données des requêtes 
// Récupère les données envoyées via des formulaires pour les rendre disponibles dans req.body 
app.use(body_parser.urlencoded({ extended: true })); 

// Configuration de Handlebars pour Express 
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser 
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs) 
hbs.registerPartials(path.join(__dirname, "views", "partials")); // On définit le dossier des partials (composants e.g. header, footer, menu...) 

// Gestion des routes de l'application 
app.get("/", async (req, res) => { 

    // Création automatique des genres de jeux disponibles
    const genres = await prisma.genres_de_jeux.findMany();
    // Récupération des jeux en vedette
    const jeux_vedette = await prisma.jeux.findMany({
        where: {
            mise_en_avant: true,
        },
        orderBy: [
            {
                nom: 'asc',
            },
        ],
    })
    if(genres.length === 0){
        const genre = ["Action","Adventure","RPG","Simulation","Sport","MMORPG"];
        for(let i = 0; i<genre.length; ++i){
            await prisma.genres_de_jeux.create({
                data:{
                    nom:genre[i]
                }
            })
        }
    }
    res.render("index", {
        jeux_vedette: jeux_vedette,
    });
}); 

// Affichage de la liste de jeux en ordre alphabétique
app.get("/jeux", async (req,res) => {
    const jeux = await prisma.jeux.findMany({
        orderBy: [
            {
                nom: 'asc',
            },
        ],
    })
    
    res.render("jeux/jeux",{
        jeux:jeux
    });
});

// Gestion de la création d'un jeu
app.get("/jeux/creation", async (req,res)=>{
        const editeurs = await prisma.editeurs.findMany();
    const genres = await prisma.genres_de_jeux.findMany();
    res.render("jeux/jeux_ajout",{
        editeurs:editeurs,
        genres:genres
    });
})

// reception du formulaire de creation de jeu 
app.post("/jeux", async (req,res)=>{
    const { nom,desc,date,avant } = req.body;
    const genre = await prisma.genres_de_jeux.findFirst({
        where:{
            nom:req.body.genre
        }
    })
    let editeur = await prisma.editeurs.findFirst({
        where: {
            nom: req.body.editeur
        }
    });

    if (!editeur) {
        editeur = await prisma.editeurs.create({
            data: {
                nom: req.body.editeur
            }
        });
    }

    
    try {
        await prisma.jeux.create({
            data: { nom : nom
                ,description : desc
                ,date_de_sortie  : new Date(date)
                ,genre_id: Number(genre.id)
                ,editeur_id:Number(editeur.id)
                ,mise_en_avant:Boolean(avant)
            },
        }); 
        res.status(201).redirect("/jeux"); 
    } catch (error) {
        console.error(error);
        res.status(400).json({ error: "La création du jeu a échoué..." });
    }
})

// Affichage de la liste des genres disponibles par ordre alphabétique
app.get("/genres",async (req,res) =>{
    const genres = await prisma.genres_de_jeux.findMany({
        orderBy: [
            {
                nom: 'asc',
            },
        ],
    })
    
    res.render("genres/genre",{
        genres:genres
    })
})

// Affichage de la liste des éditeurs par ordre alphabétique
app.get("/editeurs",async (req,res) =>{
    const editeurs = await prisma.editeurs.findMany({
        orderBy: [
            {
                nom: 'asc',
            },
        ],
    })
    
    res.render("editeurs/editeur",{
        editeurs:editeurs
    })
})


// Gestion de la création d'un éditeur
app.post("/editeurs", async (req,res) => {

    const { Nom } = req.body;

    let editeur = await prisma.editeurs.findFirst({
            where: {
                nom: Nom
            }
    })

    // Si l'éditeur n'existe pas, on l'ajoute normalement
    if(!editeur){
        try {
        await prisma.editeurs.create({
            data: 
            { nom: Nom,
            },
        }); // Ici on ne stock pas le retour de la requête, mais on attend quand même son exécution
        res.status(201).redirect("/editeurs");
    } catch (error) {
          console.error(error);
          res.status(400).json({ error: "La création de l'éditeur a échoué..." });
    }}

    // Si l'éditeur existe déjà, on ne l'ajoute pas à nouveau
    else
    {
        res.status(201).redirect("/");
    }
  });

// Détails d'un jeu en particulier
app.get("/jeux/:id", async (req,res) =>{
    const jeu = await prisma.jeux.findFirst({
        where: {
            id : Number(req.params.id)
        }
    })
    const genre = await prisma.genres_de_jeux.findFirst({
        where:{
            id:jeu.genre_id
        }
    })
    const editeur = await prisma.editeurs.findFirst({
        where:{
            id:jeu.editeur_id
        }
    })
    res.render("jeux/jeu_detail",{
        id:jeu.id,
        nom:jeu.nom,
        description:jeu.description,
        date_de_sortie:jeu.date_de_sortie.toISOString().split('T')[0],
        genre:genre.nom,
        editeur:editeur.nom,
        id_genre:genre.id,
        id_editeur:editeur.id
    });
})

// Gestion de la modification des détails d'un jeu
app.get("/jeux/:id/modifier", async (req, res) => {
    const jeu = await prisma.jeux.findFirst({
        where: {
            id: Number(req.params.id)
        }
    });
    const editeurs = await prisma.editeurs.findMany();
    const genres = await prisma.genres_de_jeux.findMany();
    const genre = await prisma.genres_de_jeux.findFirst({
        where:{
            id:jeu.genre_id
        }
    })
    const editeur = await prisma.editeurs.findFirst({
        where:{
            id:jeu.editeur_id
        }
    })
    res.render("jeux/jeux_modifier", {
        id: jeu.id,
        nom: jeu.nom,
        description: jeu.description,
        date_de_sortie: jeu.date_de_sortie.toISOString().split('T')[0],
        genre: genre.nom,
        editeur: editeur.nom,
        id_genre: genre.id,
        id_editeur: editeur.id,
        mis_avant:jeu.mise_en_avant,
        editeurs:editeurs,
        genres:genres
    });
});


// reception du formulaire de modification de jeu 
app.post("/jeux/:id", async (req,res)=>{
    const {nom, desc, date,avant}= req.body;
    const genre = await prisma.genres_de_jeux.findFirst({
        where:{
            nom:req.body.genre
        }
    })
    const edit_nom = (req.body.editeur);
    let editeur = await prisma.editeurs.findFirst({
        where: {
            nom: edit_nom
        }
    });

    if (!editeur) {
        editeur = await prisma.editeurs.create({
            data: {
                nom: edit_nom
            }
        });
    }
    const miseEnAvant = !!req.body.avant; // true si coché, false sinon

    
    try {
        await prisma.jeux.update({
            where:{
                id: Number(req.params.id)
            },
            data:{
                nom:nom,
                description:desc,
                date_de_sortie: new Date(date),
                genre_id:Number(genre.id),
                editeur_id:Number(editeur.id),
                mise_en_avant:miseEnAvant
            }
        })
        res.status(201).redirect(`/jeux/${req.params.id}`); 
    } catch (error) {
        console.error(error);
        res.status(400).json({ error: "Task modif failed" });
    }
})

// Gestion de la suppression d'un jeu via le formulaire
app.get("/jeux/:id/supprimer", async (req,res)=>{
    const jeu = await prisma.jeux.findFirst({
        where:{
            id:Number(req.params.id)
        }
    })
    res.render("alert_supprimer",{
        id:jeu.id,
        nom:jeu.nom
    })
})


// suppression d'un jeu après validation 
app.post("/jeux/:id/supprimer", async (req,res)=>{
    const supprimer = !!req.body.supprimer;
    if(supprimer)
    {
        await prisma.jeux.delete({
            where:{
                id:Number(req.params.id)
            }
        })
        res.redirect("/jeux");
    }
    else{
        res.redirect(`/jeux/${req.params.id}`);
    }
})

// Détails d'un genre en particulier
app.get("/genres/:id", async (req,res)=>{
    const jeux = await prisma.jeux.findMany({
        where:{
            genre_id: Number(req.params.id)
        }
    })
    const genre = await prisma.genres_de_jeux.findFirst({
        where:{
            id:Number(req.params.id)
        }
    })
    res.render("genres/genre_detail",{
        nom:genre.nom,
        jeux:jeux
    })
})

// Création d'un nouvel éditeur
app.get("/editeurs/create", async (req,res)=>{

    // On entre dans le fichier formulaire hbs
    res.render("editeurs/ajout" , {

    });
})

// Détails d'un éditeur particulier
app.get("/editeurs/:id", async (req,res)=>{
    const jeux = await prisma.jeux.findMany({
        where:{
            editeur_id:Number(req.params.id)
        }
    })
    const editeur = await prisma.editeurs.findFirst({
        where:{
            id:Number(req.params.id)
        }
    })
    res.render("editeurs/editeur_detail",{
        nom:editeur.nom,
        id_editeur:editeur.id,
        jeux:jeux
    })
})

// Gestion de la suppression d'un éditeur
app.get("/editeurs/:id/supprimer", async (req,res)=>{
    const editeur = await prisma.editeurs.findFirst({
        where:{
            id:Number(req.params.id)
        }
    })
    res.render("alert_delete",{
        id:editeur.id,
        nom:editeur.nom
    })
})

// suppression d'un editeur après validation 
app.post("/editeurs/:id/supprimer", async (req,res)=>{
    const supprimer = !!req.body.supprimer;
    const editeurID = Number(req.params.id)
    if(supprimer){

        await prisma.editeurs.delete({
            where:{
                id: editeurID,
            }
        })
        res.redirect("/editeurs");
    }
    else{
        res.redirect(`/editeurs/${req.params.id}`);
    }
})

// Gestion de la modification d'un éditeur
app.get("/editeurs/:id/modifier", async (req,res)=>{
    const editeur = await prisma.editeurs.findFirst({
        where:{
            id:Number(req.params.id)
        }
    })
    const editeurs = await prisma.editeurs.findMany();
    res.render("editeurs/editeur_modifier",{
        editeur:editeur,
        editeurs:editeurs
    })
})
app.post("/editeurs/:id/modifier", async (req,res)=>{
    const editeur = req.body.editeur;

    await prisma.editeurs.update({
        where:{
            id:Number(req.params.id)
        },
        data:{
            nom:editeur
        }
    })
    res.redirect(`/editeurs/${req.params.id}`)
})

// Middleware de gestion des erreurs 
// Erreur 404 - Ressource non disponible 
app.use((req, res, next) => { 
    res.status(404).send("La ressource demandée est introuvable...");
}); 
// Erreur 500 - Serveur 
app.use((err, req, res, next) => { 
    console.error(err.stack); 
    res.status(500).send("Quelque chose s'est mal passé !"); 
}); 
// Callback d'écoute sur le serveur 
app.listen(port, () => { 
    console.log(`Le serveur est fonctionnel à l'adresse http://localhost:${port}`); 
}); 

 