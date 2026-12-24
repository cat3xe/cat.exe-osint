/* Contenu du site. c = parcours (all, tel, pc), u = module.
   s = cartes [titre, texte] ; d = actions ; q = [question, bonne réponse, fausse, fausse, explication] */
const MODULES=[
['prot','Me protéger','Les réflexes qui bloquent la plupart des attaques.'],
['att','Comprendre les attaques','Comment les pirates font, et comment on les arrête.'],
['hack','Hacking éthique','Tester des systèmes légalement pour les réparer.'],
['job','Les métiers','Études, certifications et premier plan d’action.']];
const COURS=[
{i:'mdp',c:'all',u:'prot',t:'Des mots de passe solides',s:[
['La longueur gagne','Un ordinateur peut essayer des milliards de mots de passe courts par seconde. Chaque caractère en plus multiplie son travail. Cinq ou six mots tirés au hasard valent mieux que <code>P@ssw0rd!</code>, que tous les pirates connaissent.'],
['Un compte, un mot de passe','Quand un site se fait voler sa base, les pirates essaient les mêmes identifiants ailleurs. Si tu réutilises ton mot de passe, un petit forum piraté ouvre ta boîte mail.'],
['Le gestionnaire fait le travail','Un gestionnaire comme Bitwarden, KeePassXC ou celui de ton téléphone crée et retient tout. Tu n’apprends qu’un seul mot de passe, très long.']],
d:['Installe ou active un gestionnaire','Change d’abord le mot de passe de ta boîte mail : elle permet de réinitialiser tous les autres'],q:[
['Quel mot de passe est le plus solide ?','girafe-tunnel-moutarde-violon-orage-balcon','P@ssw0rd2026!','Azerty123','Six mots au hasard sont très longs à deviner. Les deux autres suivent des modèles testés en premier.'],
['Pourquoi ne pas réutiliser un mot de passe ?','Un seul site piraté ouvre tous les autres comptes','Les sites l’interdisent','Il s’use avec le temps','C’est le bourrage d’identifiants : les fuites sont testées partout automatiquement.'],
['Quel compte protéger en premier ?','La boîte mail','Le compte de jeu','Le compte de streaming','Avec ta boîte mail, on peut réinitialiser presque tous tes autres comptes.']]},
{i:'2fa',c:'all',u:'prot',t:'La double authentification',s:[
['Deux preuves au lieu d’une','Le mot de passe est une chose que tu <b>sais</b>. La deuxième preuve est une chose que tu <b>as</b> : ton téléphone ou une clé. Un mot de passe volé ne suffit alors plus.'],
['Du plus faible au plus fort','Le SMS est mieux que rien, mais il peut être détourné. Une application de codes est plus sûre. Une clé d’accès (passkey) ou une clé physique résiste aussi aux faux sites.'],
['Le piège du code','Aucun service ne te demandera ton code par téléphone ou par message. Si quelqu’un le veut, c’est qu’il a déjà ton mot de passe.']],
d:['Active-la sur ta boîte mail et tes réseaux','Garde les codes de secours hors de ton téléphone'],q:[
['Un ami te demande un code reçu par SMS. Que fais-tu ?','Je refuse et je l’appelle pour vérifier','Je lui envoie, c’est un ami','Je l’envoie puis je change le code','Son compte est sûrement piraté et le code ouvre le tien.'],
['Quelle méthode résiste le mieux aux faux sites ?','Une clé d’accès (passkey)','Un code par SMS','Une question secrète','La clé d’accès ne marche que sur le vrai site : rien à recopier, donc rien à voler.'],
['À quoi servent les codes de secours ?','Entrer si je perds mon téléphone','Partager mon compte','Aller plus vite','Chacun marche une seule fois. Garde-les sur papier ou dans ton gestionnaire.']]},
{i:'phish',c:'all',u:'prot',t:'Repérer le phishing',s:[
['Le principe','Un message imite une banque, un livreur ou un ami pour que tu cliques et donnes tes infos. L’attaque vise ta réaction, pas ta machine.'],
['Les trois signaux','<b>Urgence</b> : « dernier rappel ». <b>Émotion</b> : peur, cadeau, curiosité. <b>Demande</b> : lien, code, paiement. Les trois ensemble, c’est presque toujours une arnaque.'],
['Lire une adresse','Regarde ce qui est juste avant le premier <code>/</code>, puis lis de droite à gauche. Dans <code>ameli.fr.compte-verif.com/login</code>, le vrai site est <code>compte-verif.com</code>.']],
d:['Ne clique pas : ouvre l’application ou tape l’adresse toi-même','Transfère les SMS suspects au 33700'],q:[
['Quel est le vrai site dans laposte.fr.suivi-colis.net/payer ?','suivi-colis.net','laposte.fr','payer','On lit juste avant le premier / : le domaine est suivi-colis.net.'],
['Le cadenas du navigateur prouve que…','La connexion est chiffrée','Le site est honnête','Le site est français','Un site d’arnaque peut aussi avoir un cadenas.'],
['Ta « banque » t’écrit en urgence. Le bon réflexe ?','Ouvrir moi-même l’application de la banque','Cliquer pour vérifier','Répondre pour demander une preuve','Passe toujours par un chemin que tu connais déjà.']]},
{i:'pirate',c:'all',u:'prot',t:'Compte piraté : quoi faire',s:[
['Dans l’ordre','1. Change le mot de passe depuis un appareil sain. 2. Déconnecte tous les appareils. 3. Active la double authentification. 4. Vérifie l’adresse mail et le numéro de récupération.'],
['Chercher ce qui reste','Le pirate laisse souvent une porte : une règle qui transfère tes mails, une application connectée, un numéro ajouté. Supprime ce que tu ne reconnais pas.'],
['Prévenir et se faire aider','Préviens tes contacts. En France, <b>17Cyber</b> (17cyber.gouv.fr) t’oriente gratuitement. Si de l’argent est parti, appelle ta banque tout de suite.']],
d:['Vérifie les appareils connectés à ton compte principal','Garde des captures d’écran comme preuves'],q:[
['Première action si ta boîte mail est piratée ?','Changer le mot de passe depuis un appareil sain','Supprimer le compte','Attendre de voir','Si ton appareil est infecté, le nouveau mot de passe serait volé aussi.'],
['Pourquoi déconnecter tous les appareils ?','Le pirate peut rester connecté après le changement','Pour économiser la batterie','C’est obligatoire','Une session ouverte peut survivre au changement de mot de passe.'],
['Un « hacker » propose de récupérer ton compte contre 50 €.','C’est une deuxième arnaque','C’est rapide, je paye','Je négocie','Ces offres visent les victimes. Utilise l’aide officielle du service.']]},
{i:'t-lock',c:'tel',u:'prot',t:'Verrouiller son téléphone',s:[
['Le code d’abord','L’empreinte et le visage sont pratiques, mais c’est le code qui protège tout. Prends au moins 6 chiffres, jamais une date de naissance ni 123456.'],
['Les mises à jour','Elles corrigent des failles déjà connues des pirates. Sur iPhone : Réglages, Général, Mise à jour logicielle. Sur Android : Paramètres, puis Système ou Mise à jour.'],
['L’écran verrouillé parle','Un code reçu par SMS qui s’affiche sans déverrouiller peut être lu par n’importe qui. Masque le contenu des notifications.']],
d:['Passe à un code de 6 chiffres ou plus','Active les mises à jour automatiques','Masque les aperçus sur l’écran verrouillé'],q:[
['Pourquoi faire vite les mises à jour ?','Elles bouchent des failles déjà connues','Pour les nouveaux emojis','Pour libérer de la place','Dès qu’un correctif sort, des attaquants étudient la faille.'],
['Le meilleur code parmi ces trois ?','Un code de 8 chiffres au hasard','Ma date de naissance','Un schéma en L','Les dates et les schémas simples se devinent ou se voient sur l’écran.'],
['Que cacher sur l’écran verrouillé ?','Le contenu des messages','L’heure','La batterie','Sinon tes codes de connexion sont lisibles sans déverrouiller.']]},
{i:'t-perm',c:'tel',u:'prot',t:'Les autorisations des applis',s:[
['La bonne question','Est-ce que l’appli en a besoin pour marcher ? Une carte a besoin de ta position. Une lampe torche n’a pas besoin de tes contacts.'],
['Donner le minimum','Choisis « Seulement pendant l’utilisation » pour la position, le micro et l’appareil photo. Pour les photos, donne accès à une sélection.'],
['L’accès le plus dangereux','Sur Android, l’<b>accessibilité</b> permet de lire l’écran et de cliquer à ta place. Beaucoup de virus bancaires la demandent.']],
d:['Ouvre les réglages de confidentialité et fais le tri','Supprime les applis que tu n’utilises plus'],q:[
['Une lampe torche demande tes contacts.','Je refuse et j’en choisis une autre','J’accepte, c’est normal','J’accepte une seule fois','Ça ne sert pas à éclairer. L’appli cherche tes données.'],
['Quel réglage de position choisir pour une carte ?','Pendant l’utilisation','Toujours','Peu importe','La carte marche et ne te suit pas le reste du temps.'],
['Quel accès Android est le plus risqué ?','L’accessibilité','Les notifications','Le vibreur','Il permet de lire l’écran et d’agir à ta place.']]},
{i:'t-sms',c:'tel',u:'prot',t:'SMS, appels et QR codes piégés',s:[
['Le SMS piégé','« Votre colis est bloqué, payez 1,99 € ». Le petit montant sert à voler ta carte. Sur un petit écran, l’adresse complète est souvent cachée.'],
['Le faux conseiller','Il connaît ton nom et affiche le vrai numéro de ta banque, car un numéro peut être falsifié. Raccroche et rappelle avec le numéro écrit sur ta carte.'],
['Le QR code collé','Un QR code est juste un lien qu’on ne peut pas lire. Sur une borne ou un parcmètre, vérifie qu’un autocollant n’a pas été ajouté.']],
d:['Lis l’adresse affichée avant d’ouvrir un QR code','Bloque puis signale au 33700'],q:[
['Le numéro affiché est celui de ta banque. C’est donc elle ?','Non, il peut être falsifié','Oui, toujours','Oui, si la personne connaît mon nom','Raccroche et rappelle toi-même le numéro de ta carte.'],
['Pourquoi demander seulement 1,99 € ?','Pour récupérer les infos de ma carte','Pour payer le timbre','Par erreur','Le petit montant endort la méfiance. La cible, c’est la carte.'],
['Un QR code est…','Un lien caché, à vérifier','Toujours sûr','Un virus','Il peut mener partout : lis l’adresse avant d’ouvrir.']]},
{i:'t-vol',c:'tel',u:'prot',t:'Téléphone perdu ou volé',s:[
['Avant','Active « Localiser » sur iPhone ou « Localiser mon appareil » sur Android, et la sauvegarde automatique. Note ton numéro IMEI : tape <code>*#06#</code>.'],
['Juste après','Depuis un autre appareil, marque le téléphone comme perdu. Appelle ton opérateur pour bloquer la ligne, puis porte plainte avec l’IMEI.'],
['Le piège qui suit','Tu peux recevoir « votre iPhone a été retrouvé » avec un lien. C’est souvent le voleur qui veut ton mot de passe pour débloquer l’appareil.']],
d:['Vérifie que la localisation est active','Note ton IMEI ailleurs que dans le téléphone'],q:[
['Que donne *#06# ?','Le numéro IMEI','La batterie','Le code PIN','L’IMEI identifie l’appareil et permet de le faire bloquer.'],
['Un SMS dit que ton téléphone volé est retrouvé, avec un lien.','Je passe par l’appli officielle','Je me connecte vite','Je réponds avec mon code','C’est un phishing classique après un vol.'],
['Avant de retirer l’appareil de ton compte, pense que…','Ça peut enlever le verrou antivol','Ça le fait sonner','Ça efface le voleur','Garde-le lié au compte : il reste inutilisable pour un voleur.']]},
{i:'p-maj',c:'pc',u:'prot',t:'Un PC à jour et protégé',s:[
['Tout mettre à jour','Windows ou macOS, le navigateur, mais aussi les logiciels et les pilotes. Une vieille version de lecteur PDF peut suffire à entrer.'],
['L’antivirus intégré suffit souvent','Sur Windows, Microsoft Defender est déjà là. Laisse-le actif. Deux antivirus en même temps se gênent.'],
['Le compte de tous les jours','Un compte administrateur peut tout modifier, et un virus lancé dessus aussi. Utilise un compte standard et lis la fenêtre qui demande l’autorisation.']],
d:['Lance Windows Update et redémarre','Vérifie que Defender est actif'],q:[
['Deux antivirus en temps réel, c’est…','Une mauvaise idée, ils se gênent','Deux fois plus sûr','Obligatoire','Ils ralentissent le PC et se bloquent entre eux.'],
['Pourquoi un compte standard ?','Un virus y a moins de droits','Il est plus rapide','Il est plus joli','Il devra demander l’autorisation pour toucher au système.'],
['Windows 10 ne reçoit plus de correctifs gratuits standards. Le risque ?','Les nouvelles failles restent ouvertes','Le PC s’éteint','Aucun','Le support standard a pris fin en octobre 2025. Il faut passer à Windows 11 ou à un autre système.']]},
{i:'p-dl',c:'pc',u:'prot',t:'Les téléchargements piégés',s:[
['Le vrai site','Les premiers résultats d’un moteur de recherche peuvent être des pubs vers de faux sites. Tape l’adresse de l’éditeur ou passe par le Microsoft Store.'],
['L’extension cachée','<code>facture.pdf.exe</code> n’est pas un PDF, c’est un programme. Windows cache la fin par défaut : dans l’Explorateur, choisis Affichage, Afficher, Extensions de noms de fichiers.'],
['Cracks et cheats','Ils demandent de couper l’antivirus. C’est exactement ce qu’il faut à un voleur de mots de passe.']],
d:['Affiche les extensions de fichiers','Analyse un fichier douteux avant de l’ouvrir'],q:[
['photo.jpg.scr est…','Un programme','Une image','Un dossier','Seule la dernière extension compte, et .scr s’exécute.'],
['Un cheat demande de couper l’antivirus.','Je supprime le fichier','Je coupe 5 minutes','Je mets une exception','5 minutes suffisent pour voler tes comptes.'],
['Où télécharger un logiciel ?','Sur le site de l’éditeur','Sur la première pub','Sur un lien Discord','Les fausses pubs imitent très bien les vrais sites.']]},
{i:'p-nav',c:'pc',u:'prot',t:'Navigateur et extensions',s:[
['Une extension voit beaucoup','Certaines peuvent lire et modifier toutes les pages, même ta banque. Une extension honnête peut aussi être revendue et devenir malveillante.'],
['Faire le tri','Garde celles que tu utilises, de développeurs connus. Un bon bloqueur de pub réduit aussi les pubs piégées.'],
['Le faux captcha','Une page te dit d’appuyer sur <b>Windows + R</b>, de coller puis de valider pour « prouver que tu es humain ». Tu lancerais toi-même le virus. Aucun vrai captcha ne demande ça.']],
d:['Supprime les extensions inutiles','Ne colle jamais une commande que tu ne comprends pas'],q:[
['Un captcha demande Windows + R puis coller.','Je ferme la page','Je suis les étapes','J’essaie en privé','C’est l’attaque ClickFix : tu exécutes la commande du pirate.'],
['Que peut faire une extension trop autorisée ?','Lire les pages que je visite','Rien','Changer la souris','Vérifie la phrase « lire et modifier toutes vos données ».'],
['La navigation privée…','Efface surtout l’historique local','Me rend invisible','Bloque les virus','Ton fournisseur et les sites te voient toujours.']]},
{i:'p-save',c:'pc',u:'prot',t:'Sauvegarder et chiffrer',s:[
['La règle 3-2-1','<b>3</b> copies, sur <b>2</b> supports différents, dont <b>1</b> ailleurs. Par exemple : le PC, un disque externe et un cloud.'],
['Débrancher le disque','Un rançongiciel chiffre aussi les disques branchés. Connecte le tien pour la copie, puis débranche-le.'],
['Chiffrer le PC portable','BitLocker ou le chiffrement de l’appareil sur Windows, FileVault sur Mac. Sans ça, un voleur peut lire le disque sans ton mot de passe. Garde la clé de récupération ailleurs.']],
d:['Fais une copie de tes fichiers importants','Teste la restauration d’un fichier'],q:[
['Dans 3-2-1, que veut dire le 1 ?','Une copie ailleurs','Un seul disque','Une fois par an','Elle te sauve d’un vol ou d’un incendie.'],
['Pourquoi débrancher le disque ?','Un rançongiciel pourrait le chiffrer','Il chauffe','Pour l’électricité','Hors ligne, il est hors d’atteinte.'],
['Une sauvegarde jamais testée est…','Une sauvegarde peut-être inutile','Parfaite','Interdite','On découvre souvent le problème le jour où on en a besoin.']]},
{i:'a-etapes',c:'all',u:'att',t:'Comment pense un attaquant',s:[
['Une suite d’étapes','<b>Se renseigner</b>, <b>entrer</b>, <b>s’installer</b>, <b>avancer</b>, puis <b>agir</b> : voler, bloquer ou espionner. Couper une seule étape peut suffire à tout arrêter.'],
['Le plus facile d’abord','La plupart des attaques sont automatiques et cherchent la porte ouverte, pas toi en particulier. Être un peu mieux protégé écarte déjà beaucoup de monde.'],
['La surface d’attaque','C’est tout ce qui peut être visé : comptes, applis, appareils, infos publiques. Moins il y en a, mieux c’est.']],
d:['Supprime un vieux compte inutile','Cherche ton pseudo sur un moteur de recherche'],q:[
['La première étape d’une attaque ciblée ?','Se renseigner sur la cible','Tout effacer','Demander une rançon','Tes infos publiques servent à préparer un piège crédible.'],
['Réduire sa surface d’attaque, c’est…','Fermer ce qui ne sert pas','Acheter un antivirus','Changer d’écran','Un compte supprimé ne peut plus être piraté.'],
['La plupart des attaques sont…','Automatiques et massives','Faites à la main contre moi','Impossibles à éviter','Les réflexes de base les bloquent souvent.']]},
{i:'a-social',c:'all',u:'att',t:'L’ingénierie sociale',s:[
['Pirater l’humain','Il est souvent plus simple de demander un mot de passe que de le casser. L’attaquant joue un rôle : support technique, chef, livreur, amoureux.'],
['Les leviers','L’autorité, l’urgence, la peur, la gentillesse, la rareté. Quand un message te presse, c’est le moment de ralentir.'],
['Les voix et vidéos truquées','L’IA peut imiter une voix à partir d’un court extrait. Choisissez en famille un mot secret pour les vraies urgences.']],
d:['Choisis un mot secret avec ta famille'],q:[
['Un proche appelle, paniqué, et veut de l’argent.','Je raccroche et je le rappelle','J’envoie vite','Je donne ma carte','La voix peut être imitée. Rappelle son vrai numéro.'],
['Quel levier utilise « il ne reste que 5 minutes » ?','L’urgence','L’autorité','La gentillesse','Elle t’empêche de réfléchir et de vérifier.'],
['La meilleure défense ?','Vérifier par un autre moyen','Être poli','Répondre vite','Un deuxième canal casse presque toutes ces arnaques.']]},
{i:'a-fuite',c:'all',u:'att',t:'Les fuites de données',s:[
['Que devient une fuite','Une base volée est vendue ou partagée. Elle sert au bourrage d’identifiants et à des arnaques bien personnalisées.'],
['Un bon site ne connaît pas ton mot de passe','Il garde une empreinte, ou <b>hash</b>, avec un ajout aléatoire appelé <b>sel</b>. Si un site t’envoie ton mot de passe en clair, il le stocke mal.'],
['Vérifier','Le site <b>haveibeenpwned.com</b> dit si ton adresse apparaît dans des fuites connues.']],
d:['Vérifie ton adresse mail','Change les mots de passe des comptes touchés'],q:[
['Un site t’envoie ton mot de passe oublié en clair.','Il le stocke mal','C’est pratique et normal','C’est du chiffrement','Un bon site propose seulement d’en créer un nouveau.'],
['À quoi sert le sel ?','Rendre chaque empreinte unique','Donner du goût','Accélérer le site','Deux mots de passe identiques n’ont plus la même empreinte.'],
['Une fuite contient ton nom et ton adresse. Le risque ?','Des arnaques plus crédibles','Aucun','Mon PC ralentit','Un message qui connaît ta vie n’est pas forcément honnête.']]},
{i:'t-sim',c:'tel',u:'att',t:'Le vol de ligne (SIM swap)',s:[
['L’attaque','Le pirate se fait passer pour toi auprès de l’opérateur et obtient une SIM avec ton numéro. Il reçoit alors tes appels et tes codes SMS.'],
['Le signe','Plus aucun réseau, d’un coup, alors que les autres en ont. Appelle ton opérateur depuis un autre téléphone, puis ta banque.'],
['La parade','Utilise une application de codes ou une clé d’accès au lieu du SMS. Protège ton espace client avec un mot de passe unique.']],
d:['Remplace le SMS par une appli de codes','Sécurise ton espace opérateur'],q:[
['Quel signe doit t’alerter ?','Plus de réseau d’un coup, sans raison','La batterie baisse','Un SMS de pub','Ta ligne vient peut-être de passer sur une autre SIM.'],
['Que vise surtout le SIM swap ?','Les codes reçus par SMS','Mes photos','Mon écran','Avec eux, le pirate entre dans tes comptes.'],
['Quelle parade marche ?','Une application de codes','Un deuxième SMS','Une coque','Les codes restent dans ton appareil, pas dans ta ligne.']]},
{i:'t-spy',c:'tel',u:'att',t:'Fausses applis et espions',s:[
['Les fausses applis','Elles imitent une banque, un jeu ou une mise à jour. Sur Android, beaucoup arrivent par un fichier APK reçu en message.'],
['Les logiciels espions','Un proche ayant accès au téléphone peut installer une appli de suivi cachée. Signes possibles : appli inconnue, profil de gestion, accès accessibilité actif.'],
['Agir sans danger','Si tu penses être surveillé par quelqu’un de proche, ne supprime pas tout de suite : il pourrait le voir. Parles-en depuis un autre appareil. En France, le <b>3919</b> écoute les femmes victimes de violences et le <b>3018</b> aide les jeunes.']],
d:['Vérifie la liste de tes applis','N’installe que depuis l’App Store ou le Play Store'],q:[
['Un message propose une mise à jour en fichier APK.','Je n’installe pas','J’installe vite','Je le partage','Les mises à jour passent par le store ou les réglages.'],
['Un signe possible de logiciel espion ?','Un profil de gestion inconnu','Un écran rayé','Une nouvelle sonnerie','Il peut donner le contrôle de l’appareil à quelqu’un.'],
['Tu soupçonnes un proche. Que faire d’abord ?','Demander de l’aide depuis un autre appareil','Le confronter seul','Tout effacer','Ta sécurité passe avant le nettoyage du téléphone.']]},
{i:'p-malw',c:'pc',u:'att',t:'Virus et rançongiciels',s:[
['Les familles','Le <b>cheval de Troie</b> se cache dans un faux programme. Le <b>ver</b> se propage seul. L’<b>enregistreur de frappe</b> note ce que tu tapes. Le <b>rançongiciel</b> chiffre tes fichiers et réclame de l’argent.'],
['Si un rançongiciel frappe','Coupe le réseau, débranche les disques et n’efface rien. Le site <b>nomoreransom.org</b> propose des outils gratuits pour certaines familles.'],
['Payer ?','C’est déconseillé : rien ne garantit le retour des fichiers et l’argent finance la suite. La vraie parade est une sauvegarde hors ligne.']],
d:['Repère comment couper vite le réseau de ton PC'],q:[
['Premier geste face à un rançongiciel ?','Couper le réseau','Payer','Redémarrer dix fois','Tu évites qu’il atteigne d’autres appareils.'],
['Un ver se distingue parce qu’il…','Se propage seul','Est gentil','Ne touche que les Mac','Il n’a pas besoin que tu cliques à chaque fois.'],
['La meilleure assurance ?','Une sauvegarde hors ligne','Une rançon prête','Un écran plus grand','Tu restaures sans négocier.']]},
{i:'p-steal',c:'pc',u:'att',t:'Les voleurs de session',s:[
['Le cookie vaut la clé','Après ta connexion, un cookie prouve que c’est toi. Un <b>infostealer</b> le copie : le pirate entre sans mot de passe et sans double authentification.'],
['Où on les attrape','Cracks, cheats, faux jeux « à tester » envoyés sur Discord, fausses pubs de logiciels. Tout peut partir en quelques secondes.'],
['Réagir','Depuis un autre appareil : déconnecte toutes les sessions, puis change les mots de passe. Ensuite seulement, réinstalle le PC.']],
d:['Déconnecte les vieilles sessions de tes comptes'],q:[
['Pourquoi la double authentification ne suffit pas ici ?','Le cookie prouve déjà la connexion','Elle est payante','Elle est trop lente','Le pirate reprend ta session déjà ouverte.'],
['Un ami Discord t’envoie son jeu à tester.','Je vérifie par un autre moyen, sans lancer','Je lance, c’est un ami','Je coupe l’antivirus','Son compte est peut-être déjà volé.'],
['Depuis où changer les mots de passe ?','Un appareil sain','Le PC infecté','Peu importe','Sinon les nouveaux seraient volés aussi.']]},
{i:'h-loi',c:'all',u:'hack',t:'La règle numéro 1 : la loi',s:[
['L’autorisation fait tout','Le même geste est un métier avec un accord écrit, et un délit sans. « Je voulais juste tester » n’est pas une excuse.'],
['Ce que dit la loi','En France, l’article 323-1 du Code pénal punit l’accès frauduleux à un système : jusqu’à 3 ans de prison et 100 000 € d’amende, et plus si des données sont modifiées.'],
['Où s’entraîner','Sur tes propres machines, sur des plateformes prévues pour ça, ou dans un programme de <b>bug bounty</b> en respectant son périmètre.']],
d:['Avant tout test, demande-toi : ai-je un accord écrit ?'],q:[
['Le wifi du voisin est mal protégé. Tu peux le tester ?','Non, sans son accord c’est illégal','Oui, si je ne casse rien','Oui, si je lui dis après','L’accès non autorisé suffit à être puni.'],
['Un bug bounty, c’est…','Un programme qui autorise et récompense la recherche de failles','Un virus','Un concours de vitesse','Le périmètre dit ce que tu peux tester. En sortir n’est plus autorisé.'],
['Tu trouves une faille par hasard. Que fais-tu ?','Je m’arrête et je la signale discrètement','Je la publie','Je copie des données comme preuve','Copier des données aggraverait ton cas. En France, l’ANSSI peut recevoir le signalement.']]},
{i:'h-net',c:'all',u:'hack',t:'Le réseau en 5 minutes',s:[
['Adresse, porte, message','L’<b>adresse IP</b> est l’immeuble, le <b>port</b> est la porte, le <b>paquet</b> est l’enveloppe. Un site web répond en général au port 443.'],
['Le DNS, l’annuaire','Tu tapes un nom, le <b>DNS</b> donne l’adresse IP. S’il ment, tu arrives au mauvais endroit avec la bonne adresse affichée.'],
['Le pare-feu','C’est le gardien : il décide quelles portes sont joignables. Une porte ouverte par un service oublié est une entrée classique.']],
d:['Trouve l’adresse IP locale de ton appareil dans les réglages Wi-Fi'],q:[
['Le port habituel du web chiffré ?','443','22','25','443 sert au HTTPS, 22 à SSH et 25 aux mails.'],
['À quoi sert le DNS ?','Traduire un nom en adresse IP','Chiffrer le disque','Accélérer la souris','C’est l’annuaire d’Internet.'],
['Un pare-feu sert à…','Filtrer les connexions','Refroidir le PC','Nettoyer les virus','Il ferme les portes inutiles.']]},
{i:'h-web',c:'all',u:'hack',t:'Les failles du web',s:[
['Ne jamais croire l’utilisateur','Un site reçoit du texte tapé par n’importe qui. S’il le mélange à ses propres commandes, l’attaquant écrit des ordres.'],
['Injection SQL','Le texte tapé change la question posée à la base de données. Parade : les <b>requêtes préparées</b>, qui séparent l’ordre et les données. Essaie dans le Labo.'],
['XSS et contrôle d’accès','<b>XSS</b> : le texte devient du code exécuté chez les autres visiteurs. <b>Contrôle d’accès</b> : changer <code>?id=12</code> en <code>?id=13</code> ne devrait pas montrer le dossier d’un autre.']],
d:['Fais l’exercice « La porte SQL » dans le Labo'],q:[
['La bonne parade contre l’injection SQL ?','Les requêtes préparées','Cacher la page','Un mot de passe long','Les données ne peuvent plus devenir des ordres.'],
['Changer id=12 en id=13 montre le dossier d’un autre. C’est…','Un défaut de contrôle d’accès','Un virus','Normal','Le serveur doit vérifier à qui appartient le dossier.'],
['XSS signifie que l’attaquant…','Fait exécuter du code dans le navigateur des visiteurs','Coupe le réseau','Vole l’écran','D’où l’importance d’échapper le texte affiché.']]},
{i:'h-crypto',c:'all',u:'hack',t:'Chiffrer, hacher, encoder',s:[
['Chiffrer','On transforme un message avec une clé, et on peut revenir en arrière avec la bonne clé. C’est ce que fait HTTPS.'],
['Hacher','On calcule une empreinte à sens unique. Le même fichier donne toujours la même empreinte, mais elle ne permet pas de retrouver le fichier.'],
['Encoder','Base64 change juste l’écriture. Aucune clé, aucun secret : tout le monde peut décoder.']],
d:['Casse le code de César dans le Labo'],q:[
['Base64 protège un secret ?','Non, tout le monde peut le décoder','Oui, très bien','Oui, avec un cadenas','C’est un encodage, pas un chiffrement.'],
['Que peut-on inverser avec une clé ?','Un chiffrement','Un hachage','Les deux','Le hachage est à sens unique.'],
['À quoi sert l’empreinte d’un fichier téléchargé ?','Vérifier qu’il n’a pas changé','Le rendre plus léger','Le cacher','Une seule lettre modifiée change toute l’empreinte.']]},
{i:'h-linux',c:'all',u:'hack',t:'Premiers pas sous Linux',s:[
['Pourquoi Linux','Une grande partie des serveurs et des outils de sécurité tournent dessus. Le terminal permet d’agir vite et de tout automatiser.'],
['Six commandes','<code>pwd</code> où suis-je, <code>ls</code> lister, <code>cd</code> entrer, <code>cat</code> lire, <code>grep</code> chercher, <code>man</code> lire l’aide.'],
['Fichiers cachés et droits','Un nom qui commence par un point est caché : <code>ls -a</code> le montre. Les droits <code>rwx</code> disent qui peut lire, écrire ou exécuter. <code>root</code> peut tout.']],
d:['Termine les missions du terminal dans le Labo'],q:[
['Comment voir les fichiers cachés ?','ls -a','ls -z','cat *','Le a veut dire all : tout.'],
['À quoi sert grep ?','Chercher du texte','Supprimer','Copier','Pratique pour trouver une ligne dans un énorme journal.'],
['Qui est root ?','Le compte qui a tous les droits','Un virus','Un dossier','D’où la prudence avec sudo.']]},
{i:'p-lab',c:'pc',u:'hack',t:'Monter son labo sur PC',s:[
['La machine virtuelle','C’est un ordinateur dans une fenêtre. Avec VirtualBox, tu casses et tu recommences sans toucher à ton vrai système.'],
['Kali et la cible','Kali Linux contient les outils. Il faut aussi une cible faite pour ça, comme OWASP Juice Shop. Mets les deux sur un réseau isolé.'],
['Les plateformes','<b>TryHackMe</b> guide pas à pas, <b>Root-Me</b> est en français, <b>PortSwigger Web Security Academy</b> est gratuite pour le web.']],
d:['Vérifie que ton PC a au moins 8 Go de mémoire','Installe une machine virtuelle Linux et fais un instantané'],q:[
['Pourquoi une machine virtuelle ?','Tester sans abîmer mon vrai système','Jouer plus vite','Avoir plus de mémoire','Un instantané permet de revenir en arrière.'],
['Une cible vulnérable doit être…','Sur un réseau isolé','Ouverte sur Internet','Sur le wifi de l’école','Sinon n’importe qui pourrait l’attaquer.'],
['Quelle plateforme propose ses défis en français ?','Root-Me','PortSwigger','Aucune','TryHackMe et PortSwigger sont surtout en anglais.']]},
{i:'t-lab',c:'tel',u:'hack',t:'S’entraîner depuis son téléphone',s:[
['C’est possible','Beaucoup de défis se font dans le navigateur : cryptographie, logique, analyse d’images, questions de réseau.'],
['Par où commencer','Le Labo de ce site, puis <b>Root-Me</b> en français. <b>TryHackMe</b> marche mieux sur grand écran, mais la théorie se lit bien sur mobile.'],
['Les fausses applis de hack','Une appli qui promet de « pirater un compte » est une arnaque ou un virus. Les vrais outils demandent d’apprendre.']],
d:['Finis trois exercices du Labo sur ton téléphone'],q:[
['Une appli promet de pirater Instagram en un clic.','C’est une arnaque','Je teste sur moi','C’est du hacking éthique','Elle vole souvent le compte de celui qui l’installe.'],
['Que faire facilement sur téléphone ?','Des défis de cryptographie et de logique','Un labo de trois machines','Rien','Tout ce qui tient dans un navigateur.'],
['Pour aller plus loin, il faudra surtout…','Un PC avec une machine virtuelle','Un téléphone plus cher','Un forfait plus gros','Même un PC modeste ou d’occasion peut suffire.']]},
{i:'j-metiers',c:'all',u:'job',t:'Les métiers de la cyber',s:[
['Défendre','L’<b>analyste SOC</b> surveille les alertes. Le <b>répondant à incident</b> intervient quand ça brûle. L’<b>ingénieur sécurité</b> construit les protections.'],
['Attaquer légalement','Le <b>pentester</b> cherche les failles puis écrit un rapport. Le rapport compte autant que la technique.'],
['Organiser','Le <b>consultant GRC</b> gère risques et règles. Le <b>RSSI</b> dirige la sécurité d’une organisation. Le <b>juriste</b> et le <b>formateur</b> sont aussi des métiers de la cyber.']],
d:['Note le métier qui t’attire et cherche trois offres pour lire ce qui est demandé'],q:[
['Qui surveille les alertes au quotidien ?','L’analyste SOC','Le pentester','Le juriste','C’est aussi une porte d’entrée fréquente dans le métier.'],
['Que livre un pentester ?','Un rapport clair avec des corrections','Un virus','Une capture d’écran','Sans rapport utile, rien n’est réparé.'],
['Faut-il coder pour tous ces métiers ?','Non, certains sont juridiques ou organisationnels','Oui, toujours','Seulement en Java','Mais savoir lire un peu de code aide partout.']]},
{i:'j-etudes',c:'all',u:'job',t:'Études et certifications',s:[
['Après le bac','Le <b>BTS CIEL</b> option informatique et réseaux, le <b>BTS SIO</b>, le <b>BUT Réseaux et télécommunications</b> avec parcours cybersécurité ou le <b>BUT Informatique</b> sont de bonnes bases.'],
['Plus loin','Licence, master ou école d’ingénieurs. Le label <b>SecNumedu</b> de l’ANSSI aide à repérer des formations reconnues en cybersécurité.'],
['Les certifications','<b>Security+</b> pour les bases, <b>eJPT</b> pour débuter en pentest, <b>OSCP</b> plus tard. Elles coûtent cher : apprends d’abord gratuitement.']],
d:['Consulte la liste SecNumedu sur cyber.gouv.fr'],q:[
['À quoi sert le label SecNumedu ?','Repérer des formations cyber reconnues','Payer moins cher','Réussir l’examen','Il est attribué par l’ANSSI.'],
['Quelle certification est plutôt avancée ?','OSCP','Security+','eJPT','Elle demande une longue pratique avant l’examen.'],
['Le bon ordre ?','Les bases, la pratique, puis la certification','L’OSCP tout de suite','Dix certifications d’abord','Une certification prouve un niveau, elle ne le crée pas.']]},
{i:'j-plan',c:'all',u:'job',t:'Ton plan sur 90 jours',s:[
['Jours 1 à 30 : les bases','Termine ce site. Sécurise tes comptes. Apprends dix commandes Linux et comprends IP, DNS et ports.'],
['Jours 31 à 60 : la pratique','Trente minutes par jour sur Root-Me ou TryHackMe. Un peu de Python pour automatiser.'],
['Jours 61 à 90 : montrer','Écris comment tu as résolu trois défis dont la publication est autorisée. Participe à un <b>CTF</b> débutant. Ces preuves parlent plus qu’un CV vide.']],
d:['Bloque un créneau de 30 minutes dans ton agenda'],q:[
['Un bon portfolio cyber contient…','Des explications de défis résolus','Des comptes piratés','Des captures de films','Montre ta méthode, et respecte les règles de publication.'],
['Un CTF, c’est…','Une compétition légale de défis','Un antivirus','Un diplôme','Tu y cherches des « drapeaux » cachés.'],
['Le plus efficace pour progresser ?','Un peu chaque jour','Dix heures une fois par mois','Attendre d’être prêt','La régularité bat l’intensité.']]}
];
/* Exercices de tri : [expéditeur ou nom, contenu, dangereux ?, explication] */
const TRI={
sms:{c:'tel',t:'SMS : vrai ou piège ?',p:'Huit messages arrivent sur ton téléphone. Lesquels sont des arnaques ?',oui:'Arnaque',non:'Sans risque',x:[
['+33 7 56 00 12 34','Colis : votre livraison est suspendue. Réglez 1,99 € : suivi-relais-fr.info/pay',1,'Petit montant, numéro mobile et domaine inventé : on veut ta carte.'],
['Médecin','Rappel : rendez-vous demain à 14 h 30. Pour annuler, appelez le cabinet.',0,'Aucun lien, aucune demande. Tu connais le rendez-vous.'],
['Maman ?','Coucou, j’ai cassé mon téléphone, c’est mon nouveau numéro. Tu peux me faire un virement ?',1,'Le « nouveau numéro » suivi d’argent est un classique. Rappelle l’ancien numéro.'],
['Opérateur','Votre facture est disponible dans votre espace client.',0,'Aucun lien ni urgence. Ouvre quand même l’appli toi-même.'],
['CPF-Info','Vos droits expirent ce soir ! Activez-les : mon-cpf-droits.net',1,'Urgence et faux domaine. Le vrai site se termine par gouv.fr.'],
['Inconnu','Salut, je suis Léa ! On s’est vus au sport ? Au fait, tu investis ?',1,'Un faux contact qui parle vite d’argent prépare une arnaque à l’investissement.'],
['Code','482 193 est votre code. Ne le partagez avec personne.',0,'Normal si tu viens de te connecter. Sinon, change ton mot de passe et ne donne jamais le code.'],
['Banque','Paiement de 899 € en cours. Si ce n’est pas vous, appelez le 09 00 00 00 00.',1,'La peur te pousse à appeler un faux conseiller. Utilise le numéro écrit sur ta carte.']]},
perm:{c:'tel',t:'J’autorise ou pas ?',p:'Des applis demandent des accès. À toi de décider.',oui:'Refuser',non:'Autoriser',x:[
['Lampe torche','veut accéder à tes contacts',1,'Inutile pour éclairer.'],['Carte et GPS','veut ta position pendant l’utilisation',0,'Nécessaire pour te guider, et limité à l’utilisation.'],['Jeu de cartes','veut écouter avec le micro, tout le temps',1,'Un jeu de cartes n’a pas besoin de t’écouter.'],['Messagerie','veut l’appareil photo pour un appel vidéo',0,'Logique au moment où tu lances l’appel.'],['Nettoyeur Turbo','veut l’accès Accessibilité',1,'Il pourrait lire l’écran et cliquer à ta place.'],['Appli de banque','veut t’envoyer des notifications',0,'Utile pour voir vite un paiement anormal.'],['Fond d’écran HD','veut lire tes SMS',1,'Tes codes de connexion arrivent par SMS.']]},
mail:{c:'pc',t:'Mails : vrai ou piège ?',p:'Trie ta boîte de réception. Regarde bien l’expéditeur.',oui:'Arnaque',non:'Sans risque',x:[
['support@micros0ft-securite.com','Votre compte sera supprimé dans 24 h. Vérifiez votre mot de passe.',1,'Un zéro remplace le o, et l’urgence fait le reste.'],
['Ton prof, adresse habituelle','Voici le sujet vu en cours, en PDF. Bonne lecture.',0,'Expéditeur connu, contenu attendu, aucune demande étrange.'],
['compta@fournisseur-pro.biz','Facture impayée en pièce jointe : facture_2291.html',1,'Une pièce jointe HTML inattendue ouvre souvent une fausse page de connexion.'],
['Discord <noreply@discord-nitro.gift>','Un ami t’offre Nitro ! Scanne ce QR code pour l’activer.',1,'Scanner un QR code de connexion donne ton compte au pirate.'],
['Site de billets','Confirmation de la commande que tu viens de passer. Billet dans ton espace.',0,'Tu viens de commander et le billet est dans ton espace. Passe par le site.'],
['Inconnu','Je t’ai filmé avec ta webcam. Paye 500 € en bitcoin. Preuve : ton mot de passe est soleil12',1,'C’est du bluff avec un mot de passe issu d’une fuite. Ne paye pas et change-le.'],
['Direction <pdg.entreprise@gmail.com>','Je suis en réunion. Achète 5 cartes cadeaux et envoie-moi les codes.',1,'La fraude au président : autorité, urgence et cartes cadeaux.']]},
fic:{c:'pc',t:'J’ouvre ou pas ?',p:'Regarde le nom et l’origine de chaque fichier.',oui:'Dangereux',non:'Plutôt sûr',x:[
['facture.pdf.exe','Reçu par mail',1,'La vraie extension est .exe : un programme.'],['vacances.jpg','Copié depuis ton appareil photo',0,'Une image venant de ton propre appareil.'],['jeu-crack.zip','« Désactive l’antivirus avant »',1,'Le conseil de couper l’antivirus est l’alerte.'],['installateur.exe','Téléchargé sur le site officiel et signé par l’éditeur',0,'Origine officielle et signature valide.'],['commande.docm','« Activez les macros pour lire »',1,'Le m de docm veut dire macros : du code peut s’exécuter.'],['cours.txt','Écrit par toi',0,'Du texte simple, dont tu connais l’origine.'],['photo_moi.scr','Envoyé par un contact Discord',1,'.scr est un programme déguisé en économiseur d’écran.']]}
};
