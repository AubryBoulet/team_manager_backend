import nodemailer from 'nodemailer';

const host = process.env.MAIL_HOST;
const port = process.env.MAIL_PORT;
const user = process.env.MAIL_USER;
const password = process.env.MAIL_PASSWORD;

const transporter = nodemailer.createTransport({
    host: host,
    port: port,
    secure: false, // true for 465, false for other ports
    auth: {
        user: user,
        pass: password
    }
});

export async function sendEmail(to, subject, text) {
    const info = await transporter.sendMail({
        from: `"Tour de l'Eure" <${user}>`, // sender address
        to: to, // list of receivers
        subject: subject, // Subject line
        text: text, // plain text body
    });
    return info;
};

export const accountCreationMail = `Bonjour,

Votre équipe est officiellement sélectionnée pour participer au Tour de l’Eure Juniors 2026.

Afin de préparer votre participation, nous avons créé votre accès à l’espace officiel de gestion des équipes.

Accéder à la plateforme :
http://gestion.tourdeleure.fr/



Vos identifiants provisoires

Identifiant : [IDENTIFIANT]
Mot de passe : [MOT_DE_PASSE]

Lors de votre première connexion, nous vous inviterons à modifier votre mot de passe.


3 actions à réaliser dès maintenant

 Compléter la composition de votre équipe

Renseignez les informations concernant vos coureurs et votre encadrement.

⚠️ La composition officielle doit également être enregistrée sur votre espace club FFC.



Déposer les médias de l’équipe

Merci d’ajouter :

les photos de vos coureurs
la maquette de votre maillot

Ces éléments serviront à la présentation officielle des équipes et à la communication de l’épreuve.



Organiser votre logistique

Depuis la plateforme, vous pouvez réserver :

Les repas équipes (samedi, dimanche et lundi midi)

Hébergement équipes – vendredi soir au lundi matin

⚠️ Information importante :

L’organisation dispose d’une capacité d’hébergement très limitée.

Nous pouvons actuellement proposer un hébergement pour seulement 4 équipes.

Les places seront attribuées dans l’ordre des réservations effectuées sur la plateforme.

Si vous souhaitez bénéficier de cet hébergement, nous vous recommandons de réserver dès votre première connexion.

Une fois la capacité atteinte, il ne sera malheureusement plus possible de proposer d’hébergement supplémentaire.---


Tour de l’Eure Juniors 2026

Dates : 23 – 24 – 25 mai 2026
Lieu : Département de l’Eure – Normandie

---

Merci de compléter votre espace dans les meilleurs délais afin de faciliter l’organisation de l’événement.

Pour toute question, l’équipe d’organisation reste à votre disposition.

Sportivement,

Organisation
Tour de l’Eure Juniors`