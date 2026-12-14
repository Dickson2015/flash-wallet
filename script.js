/*
 * UI controller for the non-custodial testnet wallet.
 * Wires the onboarding gate, home/wallet/me screens and every action to a
 * distinct, real handler (no more "same message for every click").
 */
(function () {
  'use strict';

  const LANG_KEY = 'ncw.lang';

  const I18N = {
    en: {
      heroTitle:'FLASH WALLET', heroLine:'You are one flash away from receiving your token', heroLine2:'Kindly select your language in a flash.',
      continue:'Continue', welcomeTitle:'Flash Wallet', welcomeSub:'Non-custodial · Testnet only',
      createNew:'Create new wallet', importExisting:'Import existing wallet', changeLang:'Change language',
      gateNote:'Your seed phrase is encrypted on this device. We never see it.',
      unlockTitle:'Welcome back', unlockSub:'Unlock your wallet', password:'Password', unlockPwPh:'Enter your wallet password',
      unlockBtn:'Unlock wallet', resetWallet:'Reset wallet (erases this device)',
      createTitle:'Create wallet', createSub:'Choose a password to encrypt your seed phrase',
      setPw:'Set a password', pwPh:'At least 8 characters', confirmPw:'Confirm password', confirmPwPh:'Repeat your password',
      genSeed:'Generate seed phrase', back:'Back',
      seedTitle:'Your seed phrase', seedSub:'Write it down in order and keep it offline',
      seedWarn:'Write these words down in order. Anyone with them controls your wallet.',
      seedSaved:'I have safely stored my seed phrase', createWallet:'Create wallet',
      importTitle:'Import wallet', importSub:'Restore from an existing seed phrase',
      seedPhrase:'Seed phrase', importPh:'Enter your 12 or 24 words', importWallet:'Import wallet',
      hello:'Hello,', testnet:'TESTNET', testnetMode:'Testnet mode — these funds have no real value.',
      balance:'balance', hideBalance:'Hide balance', send:'Send', receive:'Receive', refresh:'Refresh',
      yourAssets:'Your Assets', recentActivity:'Recent Activity', showMore:'Show more ›', loadingActivity:'Loading activity…',
      wallet:'Wallet', walletKeys:'Your keys live on this device. Back them up safely.',
      revealSeed:'Reveal seed phrase', lockWallet:'Lock wallet', allDerived:'All three accounts are derived from one seed phrase. Testnet only.',
      profile:'Local non-custodial wallet', security:'Security', changePassword:'Change password', walletGroup:'Wallet',
      netInfo:'Network information', aboutSupport:'About & support', deleteWallet:'Delete wallet',
      home:'Home', me:'Me',
      noticeTitle:'Flash Notice', noticeBody:'Never submit your recovery phrase, private key, wallet password or authentication codes. Flash support will never ask for them.',
      iUnderstand:'I understand',
      copied:'Copied to clipboard.', walletCreated:'Wallet created.', walletImported:'Wallet imported.', walletErased:'Wallet erased from this device.',
      refreshing:'Refreshing balances…', refreshed:'Balances updated.',
      pwMin:'Password must be at least 8 characters.', pwNoMatch:'Passwords do not match.',
      badPhrase:'That seed phrase is not valid. Check the words and order.',
      creating:'Creating…', importing:'Importing…', unlocking:'Unlocking…',
      couldNotCreate:'Could not create wallet.', couldNotImport:'Could not import wallet.', couldNotUnlock:'Could not unlock.',
      incorrectPw:'Incorrect password.', noActivity:'No {name} activity yet.',
      sent:'Sent', received:'Received', failed:' · failed',
      sendCrypto:'Send crypto', sendLead:'Transfers are real on testnet. Double-check the address and network.',
      network:'Network', recipient:'Recipient address', recipientEns:'Recipient address or ENS name',
      recipientPh:'Paste a testnet address', recipientPhEns:'0x address or name.eth', amount:'Amount', available:'Available: ', max:'Max',
      reviewSend:'Review & send', resolving:'Resolving…', resolvingName:'Resolving {name}…',
      enterValid:'Enter a valid {name} ({network}) address', enterValidEns:'Enter a valid {name} ({network}) address or ENS name.',
      enterAmount:'Enter an amount greater than zero.', exceeds:'Amount exceeds your balance of {bal} {sym}.',
      confirmSend:'Confirm send', to:'To', broadcastInfo:'This broadcasts a real {name} testnet transaction. Gas/fees apply.',
      sendNow:'Send now', sending:'Sending…', sendingLead:'Broadcasting your {name} transfer. This can take a few seconds.',
      waiting:'Waiting for confirmation…', sentTitle:'Sent', confirmed:'Transaction confirmed on {network}.',
      txHash:'Tx hash', viewOn:'View on {name}', done:'Done', sendFailed:'Send failed', tryAgain:'Try again', close:'Close',
      receiveTitle:'Receive {name}', receiveLead:'Share this {network} address to receive {sym}.', copy:'Copy',
      getTestnet:'Get testnet {sym}', faucetRequested:'Testnet funds requested. Refreshing balance…',
      faucetCredited:'Testnet funds credited.', couldNotFund:'Could not request funds.', funded:'This account was funded.',
      openFaucet:'Open faucet', openFaucetLead:'Get {sym} for {network} from the official faucet.',
      revealTitle:'Reveal seed phrase', revealLead:'Enter your password to reveal your recovery phrase. Never share it.',
      revealBtn:'Reveal', yourRecovery:'Your recovery phrase', recoveryWarn:'Keep this offline. Anyone with these words can take your funds.',
      hide:'Hide', currentPw:'Current password', newPw:'New password', updatePw:'Update password', pwChanged:'Password changed.',
      resetTitle:'Reset wallet', resetBody:'This erases the encrypted seed phrase on this device. Make sure you have your backup first.',
      cancel:'Cancel', erase:'Erase',
      netInfoTitle:'Network information', netInfoLead:'This wallet connects to public testnets only. No mainnet funds are at risk.',
      aboutTitle:'About Flash Wallet', aboutBody:'Flash Wallet is a non-custodial testnet wallet. Your keys are generated locally, encrypted with your password (AES-256-GCM + PBKDF2), and stored only on this device.',
      support:'Support: support@flashwallet.app', deleteConfirm:'Delete this wallet from this device? Make sure your seed phrase is backed up.',
      deleteNow:'Delete wallet', deleteCancelled:'Delete cancelled.', txSent:'Transaction sent.',
      notEnough:'Not enough {sym} to cover fees.', balLoading:'Balance still loading.',
      langChanged:'Language changed.'
    },
    es: {
      heroTitle:'FLASH WALLET', heroLine:'Estás a un flash de recibir tu token', heroLine2:'Selecciona tu idioma en un flash.',
      continue:'Continuar', welcomeTitle:'Flash Wallet', welcomeSub:'Sin custodia · Solo testnet',
      createNew:'Crear nueva billetera', importExisting:'Importar billetera existente', changeLang:'Cambiar idioma',
      gateNote:'Tu frase semilla se cifra en este dispositivo. Nunca la vemos.',
      unlockTitle:'Bienvenido de nuevo', unlockSub:'Desbloquea tu billetera', password:'Contraseña', unlockPwPh:'Ingresa la contraseña de tu billetera',
      unlockBtn:'Desbloquear billetera', resetWallet:'Restablecer billetera (borra este dispositivo)',
      createTitle:'Crear billetera', createSub:'Elige una contraseña para cifrar tu frase semilla',
      setPw:'Crear una contraseña', pwPh:'Al menos 8 caracteres', confirmPw:'Confirmar contraseña', confirmPwPh:'Repite tu contraseña',
      genSeed:'Generar frase semilla', back:'Atrás',
      seedTitle:'Tu frase semilla', seedSub:'Escríbela en orden y guárdala sin conexión',
      seedWarn:'Escribe estas palabras en orden. Quien las tenga controla tu billetera.',
      seedSaved:'He guardado mi frase semilla de forma segura', createWallet:'Crear billetera',
      importTitle:'Importar billetera', importSub:'Restaura desde una frase semilla existente',
      seedPhrase:'Frase semilla', importPh:'Ingresa tus 12 o 24 palabras', importWallet:'Importar billetera',
      hello:'Hola,', testnet:'TESTNET', testnetMode:'Modo testnet — estos fondos no tienen valor real.',
      balance:'saldo', hideBalance:'Ocultar saldo', send:'Enviar', receive:'Recibir', refresh:'Actualizar',
      yourAssets:'Tus activos', recentActivity:'Actividad reciente', showMore:'Ver más ›', loadingActivity:'Cargando actividad…',
      wallet:'Billetera', walletKeys:'Tus claves viven en este dispositivo. Respalda con seguridad.',
      revealSeed:'Mostrar frase semilla', lockWallet:'Bloquear billetera', allDerived:'Las tres cuentas se derivan de una sola frase semilla. Solo testnet.',
      profile:'Billetera local sin custodia', security:'Seguridad', changePassword:'Cambiar contraseña', walletGroup:'Billetera',
      netInfo:'Información de red', aboutSupport:'Acerca de y soporte', deleteWallet:'Eliminar billetera',
      home:'Inicio', me:'Yo',
      noticeTitle:'Aviso de Flash', noticeBody:'Nunca envíes tu frase de recuperación, clave privada, contraseña de billetera ni códigos de autenticación. El soporte de Flash nunca los pedirá.',
      iUnderstand:'Entiendo',
      copied:'Copiado al portapapeles.', walletCreated:'Billetera creada.', walletImported:'Billetera importada.', walletErased:'Billetera borrada de este dispositivo.',
      refreshing:'Actualizando saldos…', refreshed:'Saldos actualizados.',
      pwMin:'La contraseña debe tener al menos 8 caracteres.', pwNoMatch:'Las contraseñas no coinciden.',
      badPhrase:'Esa frase semilla no es válida. Revisa las palabras y el orden.',
      creating:'Creando…', importing:'Importando…', unlocking:'Desbloqueando…',
      couldNotCreate:'No se pudo crear la billetera.', couldNotImport:'No se pudo importar la billetera.', couldNotUnlock:'No se pudo desbloquear.',
      incorrectPw:'Contraseña incorrecta.', noActivity:'Aún no hay actividad en {name}.',
      sent:'Enviado', received:'Recibido', failed:' · falló',
      sendCrypto:'Enviar cripto', sendLead:'Las transferencias son reales en testnet. Verifica la dirección y la red.',
      network:'Red', recipient:'Dirección del destinatario', recipientEns:'Dirección o nombre ENS',
      recipientPh:'Pega una dirección de testnet', recipientPhEns:'Dirección 0x o nombre.eth', amount:'Monto', available:'Disponible: ', max:'Máx',
      reviewSend:'Revisar y enviar', resolving:'Resolviendo…', resolvingName:'Resolviendo {name}…',
      enterValid:'Ingresa una dirección válida de {name} ({network})', enterValidEns:'Ingresa una dirección válida de {name} ({network}) o un nombre ENS.',
      enterAmount:'Ingresa un monto mayor que cero.', exceeds:'El monto supera tu saldo de {bal} {sym}.',
      confirmSend:'Confirmar envío', to:'Para', broadcastInfo:'Esto envía una transacción real de testnet en {name}. Se aplican comisiones.',
      sendNow:'Enviar ahora', sending:'Enviando…', sendingLead:'Transmitiendo tu transferencia en {name}. Esto puede tardar unos segundos.',
      waiting:'Esperando confirmación…', sentTitle:'Enviado', confirmed:'Transacción confirmada en {network}.',
      txHash:'Hash de tx', viewOn:'Ver en {name}', done:'Listo', sendFailed:'Envío fallido', tryAgain:'Intentar de nuevo', close:'Cerrar',
      receiveTitle:'Recibir {name}', receiveLead:'Comparte esta dirección de {network} para recibir {sym}.', copy:'Copiar',
      getTestnet:'Obtener {sym} de testnet', faucetRequested:'Fondos de testnet solicitados. Actualizando saldo…',
      faucetCredited:'Fondos de testnet acreditados.', couldNotFund:'No se pudieron solicitar fondos.', funded:'Esta cuenta fue financiada.',
      openFaucet:'Abrir faucet', openFaucetLead:'Obtén {sym} para {network} desde el faucet oficial.',
      revealTitle:'Mostrar frase semilla', revealLead:'Ingresa tu contraseña para ver tu frase de recuperación. Nunca la compartas.',
      revealBtn:'Mostrar', yourRecovery:'Tu frase de recuperación', recoveryWarn:'Guárdala sin conexión. Cualquiera con estas palabras puede tomar tus fondos.',
      hide:'Ocultar', currentPw:'Contraseña actual', newPw:'Nueva contraseña', updatePw:'Actualizar contraseña', pwChanged:'Contraseña cambiada.',
      resetTitle:'Restablecer billetera', resetBody:'Esto borra la frase semilla cifrada en este dispositivo. Asegúrate de tener tu respaldo primero.',
      cancel:'Cancelar', erase:'Borrar',
      netInfoTitle:'Información de red', netInfoLead:'Esta billetera se conecta solo a testnets públicas. No hay fondos de mainnet en riesgo.',
      aboutTitle:'Acerca de Flash Wallet', aboutBody:'Flash Wallet es una billetera sin custodia de testnet. Tus claves se generan localmente, se cifran con tu contraseña (AES-256-GCM + PBKDF2) y se guardan solo en este dispositivo.',
      support:'Soporte: support@flashwallet.app', deleteConfirm:'¿Eliminar esta billetera de este dispositivo? Asegúrate de tener respaldada tu frase semilla.',
      deleteNow:'Eliminar billetera', deleteCancelled:'Eliminación cancelada.', txSent:'Transacción enviada.',
      notEnough:'No hay suficiente {sym} para cubrir las comisiones.', balLoading:'El saldo aún está cargando.',
      langChanged:'Idioma cambiado.'
    },
    fr: {
      heroTitle:'FLASH WALLET', heroLine:"Vous n'êtes qu'à un flash de recevoir votre jeton", heroLine2:'Sélectionnez votre langue en un flash.',
      continue:'Continuer', welcomeTitle:'Flash Wallet', welcomeSub:'Non dépositaire · Testnet uniquement',
      createNew:'Créer un nouveau portefeuille', importExisting:'Importer un portefeuille existant', changeLang:'Changer de langue',
      gateNote:"Votre phrase secrète est chiffrée sur cet appareil. Nous ne la voyons jamais.",
      unlockTitle:'Bon retour', unlockSub:'Déverrouillez votre portefeuille', password:'Mot de passe', unlockPwPh:'Entrez le mot de passe du portefeuille',
      unlockBtn:'Déverrouiller le portefeuille', resetWallet:"Réinitialiser le portefeuille (efface cet appareil)",
      createTitle:'Créer un portefeuille', createSub:'Choisissez un mot de passe pour chiffrer votre phrase secrète',
      setPw:'Définir un mot de passe', pwPh:'Au moins 8 caractères', confirmPw:'Confirmer le mot de passe', confirmPwPh:'Répétez votre mot de passe',
      genSeed:'Générer la phrase secrète', back:'Retour',
      seedTitle:'Votre phrase secrète', seedSub:"Notez-la dans l'ordre et gardez-la hors ligne",
      seedWarn:"Notez ces mots dans l'ordre. Quiconque les possède contrôle votre portefeuille.",
      seedSaved:"J'ai sauvegardé ma phrase secrète en lieu sûr", createWallet:'Créer le portefeuille',
      importTitle:'Importer un portefeuille', importSub:'Restaurer depuis une phrase secrète existante',
      seedPhrase:'Phrase secrète', importPh:'Entrez vos 12 ou 24 mots', importWallet:'Importer le portefeuille',
      hello:'Bonjour,', testnet:'TESTNET', testnetMode:"Mode testnet — ces fonds n'ont aucune valeur réelle.",
      balance:'solde', hideBalance:'Masquer le solde', send:'Envoyer', receive:'Recevoir', refresh:'Actualiser',
      yourAssets:'Vos actifs', recentActivity:'Activité récente', showMore:'Voir plus ›', loadingActivity:"Chargement de l'activité…",
      wallet:'Portefeuille', walletKeys:'Vos clés restent sur cet appareil. Sauvegardez-les en sécurité.',
      revealSeed:'Afficher la phrase secrète', lockWallet:'Verrouiller le portefeuille', allDerived:"Les trois comptes sont dérivés d'une seule phrase secrète. Testnet uniquement.",
      profile:'Portefeuille local non dépositaire', security:'Sécurité', changePassword:'Changer le mot de passe', walletGroup:'Portefeuille',
      netInfo:'Informations réseau', aboutSupport:'À propos et support', deleteWallet:'Supprimer le portefeuille',
      home:'Accueil', me:'Moi',
      noticeTitle:'Avis Flash', noticeBody:"Ne communiquez jamais votre phrase de récupération, clé privée, mot de passe du portefeuille ou codes d'authentification. Le support Flash ne les demandera jamais.",
      iUnderstand:"Je comprends",
      copied:'Copié dans le presse-papiers.', walletCreated:'Portefeuille créé.', walletImported:'Portefeuille importé.', walletErased:'Portefeuille effacé de cet appareil.',
      refreshing:'Actualisation des soldes…', refreshed:'Soldes mis à jour.',
      pwMin:'Le mot de passe doit contenir au moins 8 caractères.', pwNoMatch:'Les mots de passe ne correspondent pas.',
      badPhrase:"Cette phrase secrète n'est pas valide. Vérifiez les mots et l'ordre.",
      creating:'Création…', importing:'Importation…', unlocking:'Déverrouillage…',
      couldNotCreate:'Impossible de créer le portefeuille.', couldNotImport:"Impossible d'importer le portefeuille.", couldNotUnlock:'Impossible de déverrouiller.',
      incorrectPw:'Mot de passe incorrect.', noActivity:"Aucune activité {name} pour l'instant.",
      sent:'Envoyé', received:'Reçu', failed:' · échec',
      sendCrypto:'Envoyer des cryptos', sendLead:"Les transferts sont réels sur testnet. Vérifiez l'adresse et le réseau.",
      network:'Réseau', recipient:'Adresse du destinataire', recipientEns:'Adresse ou nom ENS du destinataire',
      recipientPh:'Collez une adresse testnet', recipientPhEns:'Adresse 0x ou nom.eth', amount:'Montant', available:'Disponible : ', max:'Max',
      reviewSend:'Vérifier et envoyer', resolving:'Résolution…', resolvingName:'Résolution de {name}…',
      enterValid:'Entrez une adresse {name} ({network}) valide', enterValidEns:'Entrez une adresse {name} ({network}) valide ou un nom ENS.',
      enterAmount:'Entrez un montant supérieur à zéro.', exceeds:'Le montant dépasse votre solde de {bal} {sym}.',
      confirmSend:"Confirmer l'envoi", to:'À', broadcastInfo:'Ceci diffuse une vraie transaction testnet {name}. Des frais s’appliquent.',
      sendNow:'Envoyer maintenant', sending:'Envoi…', sendingLead:'Diffusion de votre transfert {name}. Cela peut prendre quelques secondes.',
      waiting:'En attente de confirmation…', sentTitle:'Envoyé', confirmed:'Transaction confirmée sur {network}.',
      txHash:'Hash tx', viewOn:'Voir sur {name}', done:'Terminé', sendFailed:"Échec de l'envoi", tryAgain:'Réessayer', close:'Fermer',
      receiveTitle:'Recevoir {name}', receiveLead:'Partagez cette adresse {network} pour recevoir des {sym}.', copy:'Copier',
      getTestnet:'Obtenir des {sym} testnet', faucetRequested:'Fonds testnet demandés. Actualisation du solde…',
      faucetCredited:'Fonds testnet crédités.', couldNotFund:'Impossible de demander des fonds.', funded:'Ce compte a été financé.',
      openFaucet:'Ouvrir le faucet', openFaucetLead:'Obtenez des {sym} pour {network} via le faucet officiel.',
      revealTitle:'Afficher la phrase secrète', revealLead:'Entrez votre mot de passe pour afficher votre phrase de récupération. Ne la partagez jamais.',
      revealBtn:'Afficher', yourRecovery:'Votre phrase de récupération', recoveryWarn:'Gardez-la hors ligne. Quiconque possède ces mots peut prendre vos fonds.',
      hide:'Masquer', currentPw:'Mot de passe actuel', newPw:'Nouveau mot de passe', updatePw:'Mettre à jour le mot de passe', pwChanged:'Mot de passe modifié.',
      resetTitle:'Réinitialiser le portefeuille', resetBody:"Cela efface la phrase secrète chiffrée sur cet appareil. Assurez-vous d'avoir une sauvegarde.",
      cancel:'Annuler', erase:'Effacer',
      netInfoTitle:'Informations réseau', netInfoLead:"Ce portefeuille se connecte uniquement aux testnets publics. Aucun fonds mainnet n'est à risque.",
      aboutTitle:'À propos de Flash Wallet', aboutBody:"Flash Wallet est un portefeuille testnet non dépositaire. Vos clés sont générées localement, chiffrées avec votre mot de passe (AES-256-GCM + PBKDF2) et stockées uniquement sur cet appareil.",
      support:'Support : support@flashwallet.app', deleteConfirm:'Supprimer ce portefeuille de cet appareil ? Assurez-vous que votre phrase secrète est sauvegardée.',
      deleteNow:'Supprimer le portefeuille', deleteCancelled:'Suppression annulée.', txSent:'Transaction envoyée.',
      notEnough:'Pas assez de {sym} pour couvrir les frais.', balLoading:'Le solde est en cours de chargement.',
      langChanged:'Langue modifiée.'
    }
  };
  // Fallback: pt/de/ar use English for now? No - provide basic translations.
  I18N.pt = Object.assign({}, I18N.en, {
    heroLine:'Você está a um flash de receber seu token', heroLine2:'Selecione seu idioma em um flash.',
    continue:'Continuar', welcomeSub:'Sem custódia · Apenas testnet', createNew:'Criar nova carteira', importExisting:'Importar carteira existente', changeLang:'Mudar idioma',
    gateNote:'Sua frase-semente é criptografada neste dispositivo. Nunca a vemos.',
    unlockTitle:'Bem-vindo de volta', unlockSub:'Desbloqueie sua carteira', password:'Senha', unlockPwPh:'Digite a senha da sua carteira', unlockBtn:'Desbloquear carteira', resetWallet:'Redefinir carteira (apaga este dispositivo)',
    createTitle:'Criar carteira', createSub:'Escolha uma senha para criptografar sua frase-semente', setPw:'Defina uma senha', pwPh:'Pelo menos 8 caracteres', confirmPw:'Confirmar senha', confirmPwPh:'Repita sua senha', genSeed:'Gerar frase-semente', back:'Voltar',
    seedTitle:'Sua frase-semente', seedSub:'Anote em ordem e guarde offline', seedWarn:'Anote estas palavras em ordem. Quem as tiver controla sua carteira.', seedSaved:'Guardei minha frase-semente com segurança', createWallet:'Criar carteira',
    importTitle:'Importar carteira', importSub:'Restaure a partir de uma frase-semente existente', seedPhrase:'Frase-semente', importPh:'Digite suas 12 ou 24 palavras', importWallet:'Importar carteira',
    hello:'Olá,', testnetMode:'Modo testnet — estes fundos não têm valor real.', balance:'saldo', hideBalance:'Ocultar saldo', send:'Enviar', receive:'Receber', refresh:'Atualizar',
    yourAssets:'Seus ativos', recentActivity:'Atividade recente', showMore:'Mostrar mais ›', loadingActivity:'Carregando atividade…',
    wallet:'Carteira', walletKeys:'Suas chaves ficam neste dispositivo. Faça backup com segurança.', revealSeed:'Revelar frase-semente', lockWallet:'Bloquear carteira', allDerived:'Todas as três contas são derivadas de uma única frase-semente. Apenas testnet.',
    profile:'Carteira local sem custódia', security:'Segurança', changePassword:'Alterar senha', walletGroup:'Carteira', netInfo:'Informações de rede', aboutSupport:'Sobre e suporte', deleteWallet:'Excluir carteira', home:'Início', me:'Eu',
    noticeTitle:'Aviso Flash', noticeBody:'Nunca envie sua frase de recuperação, chave privada, senha da carteira ou códigos de autenticação. O suporte Flash nunca pedirá isso.', iUnderstand:'Entendi',
    copied:'Copiado para a área de transferência.', walletCreated:'Carteira criada.', walletImported:'Carteira importada.', refreshing:'Atualizando saldos…', refreshed:'Saldos atualizados.',
    pwMin:'A senha deve ter pelo menos 8 caracteres.', pwNoMatch:'As senhas não coincidem.', badPhrase:'Essa frase-semente não é válida. Verifique as palavras e a ordem.',
    creating:'Criando…', importing:'Importando…', unlocking:'Desbloqueando…', incorrectPw:'Senha incorreta.', noActivity:'Ainda não há atividade em {name}.',
    sent:'Enviado', received:'Recebido', sendCrypto:'Enviar cripto', sendLead:'Transferências são reais na testnet. Verifique o endereço e a rede.',
    network:'Rede', recipient:'Endereço do destinatário', recipientEns:'Endereço ou nome ENS do destinatário', recipientPh:'Cole um endereço testnet', recipientPhEns:'Endereço 0x ou nome.eth', amount:'Valor', available:'Disponível: ', max:'Máx',
    reviewSend:'Revisar e enviar', resolving:'Resolvendo…', resolvingName:'Resolvendo {name}…', confirmSend:'Confirmar envio', to:'Para', sendNow:'Enviar agora', sending:'Enviando…', waiting:'Aguardando confirmação…', sentTitle:'Enviado', confirmed:'Transação confirmada em {network}.', done:'Concluído', sendFailed:'Falha no envio', tryAgain:'Tentar novamente', close:'Fechar',
    receiveTitle:'Receber {name}', receiveLead:'Compartilhe este endereço {network} para receber {sym}.', copy:'Copiar', getTestnet:'Obter {sym} de testnet', cancel:'Cancelar', erase:'Apagar', langChanged:'Idioma alterado.'
  });
  I18N.de = Object.assign({}, I18N.en, {
    heroLine:'Du bist nur einen Flash davon entfernt, deinen Token zu erhalten', heroLine2:'Wähle deine Sprache in einem Flash.',
    continue:'Weiter', welcomeSub:'Nicht verwahrt · Nur Testnet', createNew:'Neue Wallet erstellen', importExisting:'Bestehende Wallet importieren', changeLang:'Sprache ändern',
    gateNote:'Deine Seed-Phrase wird auf diesem Gerät verschlüsselt. Wir sehen sie nie.',
    unlockTitle:'Willkommen zurück', unlockSub:'Entsperre deine Wallet', password:'Passwort', unlockPwPh:'Wallet-Passwort eingeben', unlockBtn:'Wallet entsperren', resetWallet:'Wallet zurücksetzen (löscht dieses Gerät)',
    createTitle:'Wallet erstellen', createSub:'Wähle ein Passwort, um deine Seed-Phrase zu verschlüsseln', setPw:'Passwort festlegen', pwPh:'Mindestens 8 Zeichen', confirmPw:'Passwort bestätigen', confirmPwPh:'Passwort wiederholen', genSeed:'Seed-Phrase generieren', back:'Zurück',
    seedTitle:'Deine Seed-Phrase', seedSub:'Schreibe sie der Reihe nach auf und bewahre sie offline auf', seedWarn:'Schreibe diese Wörter der Reihe nach auf. Wer sie hat, kontrolliert deine Wallet.', seedSaved:'Ich habe meine Seed-Phrase sicher gespeichert', createWallet:'Wallet erstellen',
    importTitle:'Wallet importieren', importSub:'Aus einer bestehenden Seed-Phrase wiederherstellen', seedPhrase:'Seed-Phrase', importPh:'Gib deine 12 oder 24 Wörter ein', importWallet:'Wallet importieren',
    hello:'Hallo,', testnetMode:'Testnet-Modus — diese Guthaben haben keinen echten Wert.', balance:'Guthaben', hideBalance:'Guthaben ausblenden', send:'Senden', receive:'Empfangen', refresh:'Aktualisieren',
    yourAssets:'Deine Assets', recentActivity:'Letzte Aktivität', showMore:'Mehr anzeigen ›', loadingActivity:'Aktivität wird geladen…',
    wallet:'Wallet', walletKeys:'Deine Schlüssel bleiben auf diesem Gerät. Sichere sie sorgfältig.', revealSeed:'Seed-Phrase anzeigen', lockWallet:'Wallet sperren', allDerived:'Alle drei Konten werden aus einer Seed-Phrase abgeleitet. Nur Testnet.',
    profile:'Lokale nicht verwahrte Wallet', security:'Sicherheit', changePassword:'Passwort ändern', walletGroup:'Wallet', netInfo:'Netzwerkinformationen', aboutSupport:'Über & Support', deleteWallet:'Wallet löschen', home:'Start', me:'Ich',
    noticeTitle:'Flash-Hinweis', noticeBody:'Gib niemals deine Wiederherstellungsphrase, deinen privaten Schlüssel, dein Wallet-Passwort oder Authentifizierungscodes weiter. Der Flash-Support wird nie danach fragen.', iUnderstand:'Verstanden',
    copied:'In die Zwischenablage kopiert.', walletCreated:'Wallet erstellt.', walletImported:'Wallet importiert.', refreshing:'Guthaben werden aktualisiert…', refreshed:'Guthaben aktualisiert.',
    pwMin:'Das Passwort muss mindestens 8 Zeichen lang sein.', pwNoMatch:'Passwörter stimmen nicht überein.', badPhrase:'Diese Seed-Phrase ist ungültig. Prüfe die Wörter und die Reihenfolge.',
    creating:'Erstelle…', importing:'Importiere…', unlocking:'Entsperre…', incorrectPw:'Falsches Passwort.', noActivity:'Noch keine {name}-Aktivität.',
    sent:'Gesendet', received:'Empfangen', sendCrypto:'Krypto senden', sendLead:'Überweisungen sind im Testnet echt. Prüfe Adresse und Netzwerk.',
    network:'Netzwerk', recipient:'Empfängeradresse', recipientEns:'Empfängeradresse oder ENS-Name', recipientPh:'Testnet-Adresse einfügen', recipientPhEns:'0x-Adresse oder name.eth', amount:'Betrag', available:'Verfügbar: ', max:'Max',
    reviewSend:'Prüfen & senden', resolving:'Wird aufgelöst…', resolvingName:'{name} wird aufgelöst…', confirmSend:'Senden bestätigen', to:'An', sendNow:'Jetzt senden', sending:'Senden…', waiting:'Warte auf Bestätigung…', sentTitle:'Gesendet', confirmed:'Transaktion auf {network} bestätigt.', done:'Fertig', sendFailed:'Senden fehlgeschlagen', tryAgain:'Erneut versuchen', close:'Schließen',
    receiveTitle:'{name} empfangen', receiveLead:'Teile diese {network}-Adresse, um {sym} zu empfangen.', copy:'Kopieren', getTestnet:'Testnet-{sym} holen', cancel:'Abbrechen', erase:'Löschen', langChanged:'Sprache geändert.'
  });
  I18N.ar = Object.assign({}, I18N.en, {
    heroLine:'أنت على بعد فلاش واحد من استلام رمزك', heroLine2:'اختر لغتك في لمح البصر.',
    continue:'متابعة', welcomeSub:'غير وصائي · شبكة اختبار فقط', createNew:'إنشاء محفظة جديدة', importExisting:'استيراد محفظة موجودة', changeLang:'تغيير اللغة',
    gateNote:'يتم تشفير عبارة الاسترداد على هذا الجهاز. لا يمكننا رؤيتها.',
    unlockTitle:'مرحبًا بعودتك', unlockSub:'افتح محفظتك', password:'كلمة المرور', unlockPwPh:'أدخل كلمة مرور المحفظة', unlockBtn:'فتح المحفظة', resetWallet:'إعادة تعيين المحفظة (يمسح هذا الجهاز)',
    createTitle:'إنشاء محفظة', createSub:'اختر كلمة مرور لتشفير عبارة الاسترداد', setPw:'تعيين كلمة مرور', pwPh:'8 أحرف على الأقل', confirmPw:'تأكيد كلمة المرور', confirmPwPh:'أعد إدخال كلمة المرور', genSeed:'إنشاء عبارة الاسترداد', back:'رجوع',
    seedTitle:'عبارة الاسترداد الخاصة بك', seedSub:'اكتبها بالترتيب واحتفظ بها دون اتصال', seedWarn:'اكتب هذه الكلمات بالترتيب. من يملكها يتحكم في محفظتك.', seedSaved:'لقد حفظت عبارة الاسترداد بأمان', createWallet:'إنشاء المحفظة',
    importTitle:'استيراد محفظة', importSub:'استعد من عبارة استرداد موجودة', seedPhrase:'عبارة الاسترداد', importPh:'أدخل 12 أو 24 كلمة', importWallet:'استيراد المحفظة',
    hello:'مرحبًا،', testnetMode:'وضع شبكة الاختبار — هذه الأموال ليس لها قيمة حقيقية.', balance:'الرصيد', hideBalance:'إخفاء الرصيد', send:'إرسال', receive:'استلام', refresh:'تحديث',
    yourAssets:'أصولك', recentActivity:'النشاط الأخير', showMore:'عرض المزيد ›', loadingActivity:'جارٍ تحميل النشاط…',
    wallet:'المحفظة', walletKeys:'مفاتيحك محفوظة على هذا الجهاز. احتفظ بنسخة احتياطية آمنة.', revealSeed:'إظهار عبارة الاسترداد', lockWallet:'قفل المحفظة', allDerived:'جميع الحسابات الثلاثة مشتقة من عبارة استرداد واحدة. شبكة اختبار فقط.',
    profile:'محفظة محلية غير وصائية', security:'الأمان', changePassword:'تغيير كلمة المرور', walletGroup:'المحفظة', netInfo:'معلومات الشبكة', aboutSupport:'حول والدعم', deleteWallet:'حذف المحفظة', home:'الرئيسية', me:'أنا',
    noticeTitle:'تنبيه Flash', noticeBody:'لا تشارك أبدًا عبارة الاسترداد أو المفتاح الخاص أو كلمة مرور المحفظة أو رموز المصادقة. لن يطلبها دعم Flash أبدًا.', iUnderstand:'فهمت',
    copied:'تم النسخ إلى الحافظة.', walletCreated:'تم إنشاء المحفظة.', walletImported:'تم استيراد المحفظة.', refreshing:'جارٍ تحديث الأرصدة…', refreshed:'تم تحديث الأرصدة.',
    pwMin:'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.', pwNoMatch:'كلمتا المرور غير متطابقتين.', badPhrase:'عبارة الاسترداد غير صالحة. تحقق من الكلمات والترتيب.',
    creating:'جارٍ الإنشاء…', importing:'جارٍ الاستيراد…', unlocking:'جارٍ الفتح…', incorrectPw:'كلمة المرور غير صحيحة.', noActivity:'لا يوجد نشاط {name} بعد.',
    sent:'تم الإرسال', received:'تم الاستلام', sendCrypto:'إرسال عملات', sendLead:'التحويلات حقيقية على شبكة الاختبار. تحقق من العنوان والشبكة.',
    network:'الشبكة', recipient:'عنوان المستلم', recipientEns:'عنوان المستلم أو اسم ENS', recipientPh:'الصق عنوان شبكة اختبار', recipientPhEns:'عنوان 0x أو name.eth', amount:'المبلغ', available:'المتاح: ', max:'الأقصى',
    reviewSend:'مراجعة وإرسال', resolving:'جارٍ الحل…', resolvingName:'جارٍ حل {name}…', confirmSend:'تأكيد الإرسال', to:'إلى', sendNow:'إرسال الآن', sending:'جارٍ الإرسال…', waiting:'بانتظار التأكيد…', sentTitle:'تم الإرسال', confirmed:'تم تأكيد المعاملة على {network}.', done:'تم', sendFailed:'فشل الإرسال', tryAgain:'حاول مرة أخرى', close:'إغلاق',
    receiveTitle:'استلام {name}', receiveLead:'شارك عنوان {network} هذا لاستلام {sym}.', copy:'نسخ', getTestnet:'احصل على {sym} للاختبار', cancel:'إلغاء', erase:'مسح', langChanged:'تم تغيير اللغة.'
  });

  const state = {
    keys: null,
    activeChain: 'base',
    balances: {},
    history: {},
    balanceVisible: true,
    pendingPhrase: '',
    pendingPassword: '',
    language: localStorage.getItem(LANG_KEY) || 'en'
  };

  function t(key, vars) {
    const dict = I18N[state.language] || I18N.en;
    let out = (dict && dict[key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return out;
  }

  const el = {};
  let toastTimer;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    if (!libsReady()) {
      el.bootError.hidden = false;
      el.gate.hidden = true;
      return;
    }
    bindGate();
    bindApp();
    applyLanguage();
    if (WalletCore.walletExists()) showGateView('unlock');
    else if (localStorage.getItem(LANG_KEY)) showGateView('welcome');
    else showGateView('language');
  }

  function libsReady() {
    return !!(window.ethers && window.solanaWeb3 && window.StellarSdk && window.QRCode && window.WalletCore && window.Chains && window.Ens);
  }

  function cacheElements() {
    const ids = [
      'bootError', 'gate', 'gateTitle', 'gateSub', 'welcomeActions', 'unlockForm', 'createForm',
      'seedReveal', 'importForm', 'seedGrid', 'seedSaved', 'finishCreateBtn', 'createError',
      'importError', 'unlockError', 'createBtn', 'importBtn', 'resetWalletBtn', 'appShell',
      'greetingName', 'profileName', 'assetGrid', 'walletChains', 'homeHistory', 'balanceValue',
      'ngnBalance', 'balanceLabel', 'activeIcon', 'toggleBalance', 'modalBackdrop', 'modalContent',
      'modalClose', 'toast', 'chainPills',
      'languageView', 'langPickerBtn', 'langPickerLabel', 'langList', 'langContinueBtn', 'changeLangBtn', 'welcomeLangLabel'
    ];
    ids.forEach((id) => { el[id] = document.getElementById(id); });
  }

  /* ============================ helpers ============================ */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function shortAddr(address, size) {
    const n = size || 4;
    const value = String(address || '');
    if (value.length <= n * 2 + 3) return value;
    return value.slice(0, n) + '…' + value.slice(-n);
  }

  function trimAmount(input) {
    const num = Number(input);
    if (!Number.isFinite(num)) return String(input);
    if (num === 0) return '0';
    const fixed = num.toFixed(6).replace(/\.?0+$/, '');
    return fixed || '0';
  }

  function timeAgo(timestamp) {
    if (!timestamp) return '';
    const diff = Math.max(0, Date.now() - timestamp);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + 'm ago';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + 'd ago';
    return new Date(timestamp).toLocaleDateString();
  }

  function coinIcon(chain) {
    return { base: '■', solana: '≋', stellar: '✧' }[chain] || '◈';
  }

  function accounts() {
    if (state.keys) return state.keys;
    return null;
  }

  function addressList() {
    const stored = WalletCore.storedAddresses() || {};
    if (!state.keys) return stored;
    return {
      base: state.keys.evm.address,
      solana: state.keys.solana.address,
      stellar: state.keys.stellar.address
    };
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2800);
  }

  function copyText(text) {
    const done = () => showToast(t('copied'));
    const fallback = () => {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        showToast(ok ? 'Copied to clipboard.' : 'Copy failed.');
      } catch (err) {
        showToast(t('copy') + ' failed.');
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function humanizeError(err) {
    if (!err) return 'Something went wrong.';
    const raw = String(err.shortMessage || err.message || err).trim();
    const lower = raw.toLowerCase();
    if (lower.includes('insufficient funds')) return 'Insufficient funds to cover the amount plus the network fee.';
    if (lower.includes('debit an account') || lower.includes('prior credit')) return 'This Solana account has no SOL yet. Use the faucet first.';
    if ((err.response && err.response.status === 404) || lower.includes('account not found')) return 'This Stellar account is not funded on testnet yet. Use the faucet first.';
    if (err.response && err.response.data && err.response.data.extras && err.response.data.extras.result_codes) {
      return 'Stellar rejected the transaction: ' + JSON.stringify(err.response.data.extras.result_codes);
    }
    if (lower.includes('network') || lower.includes('fetch')) return 'Network error. Check your connection and try again.';
    return raw.length > 190 ? raw.slice(0, 190) + '…' : raw;
  }

  /* ============================ gate ============================ */

  function showGateView(view) {
    el.gate.hidden = false;
    el.appShell.hidden = true;
    el.languageView.hidden = view !== 'language';
    el.welcomeActions.hidden = view !== 'welcome';
    el.unlockForm.hidden = view !== 'unlock';
    el.createForm.hidden = view !== 'create';
    el.seedReveal.hidden = view !== 'seed';
    el.importForm.hidden = view !== 'import';

    const isLanguage = view === 'language';
    el.gateTitle.hidden = isLanguage;
    el.gateSub.hidden = isLanguage;

    const titles = {
      welcome: ['Flash Wallet', 'Non-custodial · Testnet only'],
      unlock: ['Welcome back', 'Unlock your wallet'],
      create: ['Create wallet', 'Choose a password to encrypt your seed phrase'],
      seed: ['Your seed phrase', 'Write it down in order and keep it offline'],
      import: ['Import wallet', 'Restore from an existing seed phrase']
    };
    const [title, sub] = titles[view] || titles.welcome;
    el.gateTitle.textContent = title;
    el.gateSub.textContent = sub;
    if (!isLanguage) {
      el.langList.hidden = true;
      el.langPickerBtn.setAttribute('aria-expanded', 'false');
    }

    if (view === 'unlock') {
      document.getElementById('unlockPassword').value = '';
      el.unlockError.hidden = true;
      setTimeout(() => document.getElementById('unlockPassword').focus(), 50);
    }
    if (view === 'create') {
      document.getElementById('createPassword').value = '';
      document.getElementById('createPassword2').value = '';
      el.createError.hidden = true;
    }
    if (view === 'import') el.importError.hidden = true;
  }

  function applyLanguage() {
    const label = state.language === 'en' ? 'English'
      : state.language === 'es' ? 'Español'
      : state.language === 'fr' ? 'Français'
      : state.language === 'pt' ? 'Português'
      : state.language === 'de' ? 'Deutsch'
      : state.language === 'ar' ? 'العربية'
      : 'English';
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
    el.langPickerLabel.textContent = label;
    if (el.welcomeLangLabel) el.welcomeLangLabel.textContent = label;
    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.language);
    });
    // static gate/app text
    const set = (id, val) => { const n = document.getElementById(id); if (n && val != null) n.textContent = val; };
    const setPh = (id, val) => { const n = document.getElementById(id); if (n && val != null) n.placeholder = val; };
    set('heroLine', t('heroLine')); set('heroLine2', t('heroLine2'));
    const heroTitle = document.querySelector('.gate-title-hero'); if (heroTitle) heroTitle.textContent = t('heroTitle');
    set('langContinueBtn', t('continue'));
    set('createBtn', t('createNew')); set('importBtn', t('importExisting'));
    set('changeLangText', t('changeLang')); set('gateNote', t('gateNote'));
    set('unlockPwLabel', t('password')); setPh('unlockPassword', t('unlockPwPh'));
    set('unlockSubmitBtn', t('unlockBtn')); set('resetWalletBtn', t('resetWallet'));
    set('unlockChangeLangBtn', '🌐 ' + t('changeLang'));
    set('createPwLabel', t('setPw')); setPh('createPassword', t('pwPh'));
    set('createPw2Label', t('confirmPw')); setPh('createPassword2', t('confirmPwPh'));
    set('genSeedBtn', t('genSeed')); set('backFromCreate', t('back'));
    set('seedWarn', t('seedWarn')); set('seedSavedText', t('seedSaved'));
    if (el.finishCreateBtn && el.finishCreateBtn.textContent !== t('creating')) el.finishCreateBtn.textContent = t('createWallet');
    set('backFromSeed', t('back'));
    set('importSeedLabel', t('seedPhrase')); setPh('importMnemonic', t('importPh'));
    set('importPwLabel', t('setPw')); setPh('importPassword', t('pwPh'));
    set('importPw2Label', t('confirmPw')); setPh('importPassword2', t('confirmPwPh'));
    set('importSubmitBtn', t('importWallet')); set('backFromImport', t('back'));
    set('helloLabel', t('hello')); set('networkBadge', t('testnet'));
    set('announcementText', t('testnetMode'));
    set('sendActionText', t('send')); set('receiveActionText', t('receive')); set('refreshActionText', t('refresh'));
    set('yourAssetsTitle', t('yourAssets')); set('refreshBtnText', t('refresh') + ' ↻');
    set('recentActivityTitle', t('recentActivity')); set('showMoreText', t('showMore'));
    const loading = document.getElementById('loadingActivityText'); if (loading) loading.textContent = t('loadingActivity');
    set('walletTitle', t('wallet')); set('walletSubText', t('walletKeys'));
    set('revealActionBtn', t('revealSeed')); set('lockActionBtn', t('lockWallet'));
    set('footNoteText', t('allDerived')); set('profileSubText', t('profile'));
    set('securityTitle', t('security')); set('profileRevealText', t('revealSeed'));
    set('profilePwText', t('changePassword')); set('profileLockText', t('lockWallet'));
    set('walletGroupTitle', t('walletGroup')); set('profileNetText', t('netInfo'));
    set('profileAboutText', t('aboutSupport')); set('profileDeleteText', t('deleteWallet'));
    set('navHomeText', t('home')); set('navWalletText', t('wallet')); set('navMeText', t('me'));
    const toggle = document.getElementById('toggleBalance'); if (toggle) toggle.setAttribute('aria-label', t('hideBalance'));
    // refresh dynamic areas if app is visible
    if (state.keys) { renderAssets(); updateBalanceCard(); renderWalletChains(); renderHomeHistory(); }
    // keep gate titles in sync
    if (el.gate && !el.gate.hidden && !el.languageView.hidden === false) {
      // will be updated by showGateView on next nav; update current title/sub if visible
      const titleMap = { welcome:['welcomeTitle','welcomeSub'], unlock:['unlockTitle','unlockSub'], create:['createTitle','createSub'], seed:['seedTitle','seedSub'], import:['importTitle','importSub'] };
      // detect current view
      const view = !el.welcomeActions.hidden ? 'welcome' : !el.unlockForm.hidden ? 'unlock' : !el.createForm.hidden ? 'create' : !el.seedReveal.hidden ? 'seed' : !el.importForm.hidden ? 'import' : null;
      if (view && titleMap[view]) { el.gateTitle.textContent = t(titleMap[view][0]); el.gateSub.textContent = t(titleMap[view][1]); }
    }
  }

  function showFlashNotice(onContinue) {
    openNoticeModal(
      '<div class="notice-mark">⚠</div>' +
      '<h2>' + esc(t('noticeTitle')) + '</h2>' +
      '<p class="lead notice-copy">' + esc(t('noticeBody')) + '</p>' +
      '<button class="primary-button" id="flashNoticeOk" type="button">' + esc(t('iUnderstand')) + '</button>',
      (root) => {
        root.querySelector('#flashNoticeOk').onclick = () => {
          closeModal();
          onContinue();
        };
      }
    );
  }

  function bindGate() {
    el.langPickerBtn.addEventListener('click', () => {
      const open = el.langList.hidden;
      el.langList.hidden = !open;
      el.langPickerBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.language = btn.dataset.lang;
        localStorage.setItem(LANG_KEY, state.language);
        applyLanguage();
        el.langList.hidden = true;
        el.langPickerBtn.setAttribute('aria-expanded', 'false');
        showToast(t('langChanged'));
      });
    });
    el.langContinueBtn.addEventListener('click', () => {
      localStorage.setItem(LANG_KEY, state.language);
      showGateView('welcome');
    });
    el.changeLangBtn.addEventListener('click', () => showGateView('language'));

    el.createBtn.addEventListener('click', () => showGateView('create'));
    el.importBtn.addEventListener('click', () => showGateView('import'));
    document.querySelectorAll('[data-gate-back]').forEach((btn) => {
      btn.addEventListener('click', () => showGateView('welcome'));
    });
    document.querySelectorAll('[data-gate-lang]').forEach((btn) => {
      btn.addEventListener('click', () => showGateView('language'));
    });
    el.seedSaved.addEventListener('change', (e) => { el.finishCreateBtn.disabled = !e.target.checked; });

    document.getElementById('createForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const p1 = document.getElementById('createPassword').value;
      const p2 = document.getElementById('createPassword2').value;
      if (p1.length < 8) return showFormError(el.createError, t('pwMin'));
      if (p1 !== p2) return showFormError(el.createError, t('pwNoMatch'));
      el.createError.hidden = true;
      state.pendingPassword = p1;
      state.pendingPhrase = WalletCore.generateMnemonic(12);
      renderSeedGrid(el.seedGrid, state.pendingPhrase);
      el.seedSaved.checked = false;
      el.finishCreateBtn.disabled = true;
      showGateView('seed');
    });

    el.finishCreateBtn.addEventListener('click', async () => {
      el.finishCreateBtn.disabled = true;
      el.finishCreateBtn.textContent = t('creating');
      try {
        const keys = await WalletCore.createWallet(state.pendingPhrase, state.pendingPassword);
        state.pendingPhrase = '';
        state.pendingPassword = '';
        showFlashNotice(() => {
          enterApp(keys);
          showToast(t('walletCreated'));
        });
      } catch (err) {
        el.finishCreateBtn.disabled = false;
        el.finishCreateBtn.textContent = t('createWallet');
        showToast(err.message || t('couldNotCreate'));
      }
    });

    document.getElementById('importForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const phrase = document.getElementById('importMnemonic').value;
      const p1 = document.getElementById('importPassword').value;
      const p2 = document.getElementById('importPassword2').value;
      if (!WalletCore.isValidMnemonic(phrase)) return showFormError(el.importError, t('badPhrase'));
      if (p1.length < 8) return showFormError(el.importError, t('pwMin'));
      if (p1 !== p2) return showFormError(el.importError, t('pwNoMatch'));
      el.importError.hidden = true;
      const btn = e.submitter || e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = t('importing'); }
      try {
        const keys = await WalletCore.createWallet(WalletCore.normalizePhrase(phrase), p1);
        showFlashNotice(() => {
          enterApp(keys);
          showToast(t('walletImported'));
        });
      } catch (err) {
        showFormError(el.importError, err.message || t('couldNotImport'));
        if (btn) { btn.disabled = false; btn.textContent = t('importWallet'); }
      }
    });

    el.unlockForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = document.getElementById('unlockPassword').value;
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = t('unlocking');
      try {
        const keys = await WalletCore.unlock(password);
        enterApp(keys);
      } catch (err) {
        showFormError(el.unlockError, err.message || t('couldNotUnlock'));
        btn.disabled = false;
        btn.textContent = t('unlockBtn');
      }
    });

    el.resetWalletBtn.addEventListener('click', () => {
      openModal(
        '<h2>Reset wallet</h2>' +
        '<div class="status err">This erases the encrypted seed phrase on this device. Make sure you have your backup first.</div>' +
        '<div class="actions"><button class="secondary-button" id="resetCancel" type="button">Cancel</button>' +
        '<button class="primary-button" id="resetGo" type="button" style="background:#ef626c;color:#fff">Erase</button></div>',
        (root) => {
          root.querySelector('#resetCancel').onclick = closeModal;
          root.querySelector('#resetGo').onclick = () => {
            WalletCore.deleteWallet();
            closeModal();
            showGateView('welcome');
            showToast(t('walletErased'));
          };
        }
      );
    });
  }

  function showFormError(node, message) {
    node.textContent = message;
    node.hidden = false;
  }

  function renderSeedGrid(node, phrase) {
    node.innerHTML = phrase.split(' ').map((word, i) => (
      '<div class="seed-word"><b>' + (i + 1) + '</b>' + esc(word) + '</div>'
    )).join('');
  }

  /* ============================ app ============================ */

  function enterApp(keys) {
    state.keys = keys;
    state.activeChain = 'base';
    state.balances = {};
    state.history = {};
    closeModal();
    el.gate.hidden = true;
    el.appShell.hidden = false;
    showScreen('home');
    renderAssets();
    renderWalletChains();
    updateBalanceCard();
    renderHomeHistory();
    refreshAll();
  }

  function bindApp() {
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.addEventListener('click', () => showScreen(item.dataset.screen));
    });
    el.toggleBalance.addEventListener('click', () => {
      state.balanceVisible = !state.balanceVisible;
      el.toggleBalance.textContent = state.balanceVisible ? '◉' : '⊘';
      renderAssets();
      updateBalanceCard();
      renderWalletChains();
    });
    el.modalClose.addEventListener('click', () => { if (!el.modalBackdrop._blockClose) closeModal(); });
    el.modalBackdrop.addEventListener('click', (e) => { if (e.target === el.modalBackdrop && !el.modalBackdrop._blockClose) closeModal(); });
    el.appShell.addEventListener('click', onAppClick);
  }

  function onAppClick(e) {
    const sendBtn = e.target.closest('[data-chain-send]');
    if (sendBtn) return openSendModal(sendBtn.dataset.chainSend);
    const receiveBtn = e.target.closest('[data-chain-receive]');
    if (receiveBtn) return openReceiveModal(receiveBtn.dataset.chainReceive);
    const faucetBtn = e.target.closest('[data-chain-faucet]');
    if (faucetBtn) return requestFaucet(faucetBtn.dataset.chainFaucet);
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) return copyText(copyBtn.dataset.copy);
    const chainBtn = e.target.closest('[data-chain]');
    if (chainBtn) return setActiveChain(chainBtn.dataset.chain);
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) return handleAction(actionBtn.dataset.action);
  }

  function handleAction(action) {
    switch (action) {
      case 'send': return openSendModal(state.activeChain);
      case 'receive': return openReceiveModal(state.activeChain);
      case 'refresh': return refreshWithToast();
      case 'transactions': return openHistoryModal(state.activeChain);
      case 'reveal': return openRevealModal();
      case 'lock': return lockWallet();
      case 'password': return openChangePasswordModal();
      case 'networks': return openNetworksModal();
      case 'about': return openAboutModal();
      case 'delete': return openDeleteModal();
      default: return showToast('Action unavailable.');
    }
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach((screen) => {
      screen.classList.toggle('active', screen.id === name + 'Screen');
    });
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.screen === name);
    });
    if (name === 'wallet') renderWalletChains();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setActiveChain(chain) {
    if (!Chains.config[chain]) return;
    state.activeChain = chain;
    el.chainPills.querySelectorAll('.chain-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.chain === chain);
    });
    renderAssets();
    updateBalanceCard();
    renderHomeHistory();
  }

  /* ============================ rendering ============================ */

  function renderAssets() {
    if (!state.keys) return;
    const addresses = addressList();
    el.assetGrid.innerHTML = Chains.order.map((chain) => {
      const conf = Chains.config[chain];
      const balance = state.balances[chain];
      const value = balance
        ? (balance.loading ? '<span class="spin"></span>' : (state.balanceVisible ? balance.formatted : '••••'))
        : '—';
      return '<button class="asset-card' + (chain === state.activeChain ? ' active' : '') + '" data-chain="' + chain + '" type="button">' +
        '<span class="coin ' + chain + '">' + coinIcon(chain) + '</span>' +
        '<span class="asset-info"><strong>' + conf.name + '</strong><small>' + conf.network + ' · ' + esc(shortAddr(addresses[chain], 5)) + '</small></span>' +
        '<span class="asset-balance"><strong>' + value + '</strong><small>' + conf.symbol + '</small></span>' +
        '</button>';
    }).join('');
  }

  function updateBalanceCard() {
    const chain = state.activeChain;
    const conf = Chains.config[chain];
    const balance = state.balances[chain];
    el.activeIcon.textContent = coinIcon(chain);
    el.balanceLabel.textContent = conf.name + ' ' + t('balance');
    el.ngnBalance.textContent = conf.network + ' · ' + conf.symbol;
    let value = '0.0000';
    if (balance) value = balance.loading ? '…' : balance.formatted;
    el.balanceValue.textContent = state.balanceVisible ? value : '••••';
  }

  function renderWalletChains() {
    if (!state.keys) return;
    const addresses = addressList();
    el.walletChains.innerHTML = Chains.order.map((chain) => {
      const conf = Chains.config[chain];
      const balance = state.balances[chain];
      let value = '0.0000';
      if (balance) value = balance.loading ? '…' : balance.formatted;
      const shown = state.balanceVisible ? value : '••••';
      const address = addresses[chain];
      return '<div class="wallet-chain">' +
        '<div class="wallet-chain-head"><span class="coin ' + chain + '">' + coinIcon(chain) + '</span>' +
        '<div><strong>' + conf.name + '</strong><small>' + conf.network + '</small></div>' +
        '<span class="network-badge">' + conf.symbol + '</span></div>' +
        '<div class="wallet-chain-balance">' + shown + ' <span>' + conf.symbol + '</span></div>' +
        '<div class="address-box"><code>' + esc(address) + '</code>' +
        '<button class="copy-btn" data-copy="' + esc(address) + '" type="button">Copy</button></div>' +
        '<div class="wallet-chain-actions">' +
        '<button class="action-btn" data-chain-send="' + chain + '" type="button"><span>➤</span> Send</button>' +
        '<button class="action-btn" data-chain-receive="' + chain + '" type="button"><span>◢</span> Receive</button>' +
        '<button class="action-btn" data-chain-faucet="' + chain + '" type="button"><span>✦</span> Faucet</button>' +
        '</div></div>';
    }).join('');
  }

  function historyItemHtml(item) {
    const conf = Chains.config[item.chain];
    const url = conf.txUrl(item.hash);
    const incoming = item.direction === 'in';
    return '<a class="history-item" href="' + esc(url) + '" target="_blank" rel="noopener">' +
      '<span class="history-icon ' + item.direction + '">' + (incoming ? '↓' : '↑') + '</span>' +
      '<span class="history-main"><strong>' + (incoming ? t('received') : t('sent')) + ' ' + conf.name + '</strong>' +
      '<small>' + esc(timeAgo(item.timestamp)) + (item.address ? ' · ' + esc(shortAddr(item.address, 5)) : '') + '</small></span>' +
      '<span class="history-amount ' + item.direction + '">' + (incoming ? '+' : '−') + trimAmount(item.amount) +
      '<small>' + esc(item.symbol) + (item.success === false ? ' · failed' : '') + '</small></span>' +
      '</a>';
  }

  function renderHomeHistory() {
    const chain = state.activeChain;
    const items = state.history[chain];
    if (!items) {
      el.homeHistory.innerHTML = '<div class="empty-state">' + esc(t('loadingActivity')) + '</div>';
      return;
    }
    if (!items.length) {
      el.homeHistory.innerHTML = '<div class="empty-state">' + esc(t('noActivity', {name: Chains.config[chain].name})) + '</div>';
      return;
    }
    el.homeHistory.innerHTML = items.slice(0, 5).map(historyItemHtml).join('');
  }

  /* ============================ data refresh ============================ */

  async function refreshAll() {
    if (!state.keys) return;
    const addresses = addressList();
    Chains.order.forEach((chain) => {
      state.balances[chain] = Object.assign({}, state.balances[chain], { loading: true });
    });
    renderAssets();
    updateBalanceCard();
    renderWalletChains();

    await Promise.all(Chains.order.map(async (chain) => {
      try {
        const balance = await Chains.getBalance(chain, addresses[chain]);
        state.balances[chain] = Object.assign({}, balance, { loading: false });
      } catch (err) {
        state.balances[chain] = { value: 0, formatted: '—', symbol: Chains.config[chain].symbol, loading: false, error: humanizeError(err) };
      }
    }));
    renderAssets();
    updateBalanceCard();
    renderWalletChains();

    await loadHistory(state.activeChain, true);
    Chains.order.filter((c) => c !== state.activeChain).forEach((c) => loadHistory(c, false));
  }

  async function loadHistory(chain, isActive) {
    if (!state.keys) return;
    try {
      const items = await Chains.getHistory(chain, addressList()[chain]);
      state.history[chain] = items;
    } catch (err) {
      state.history[chain] = [];
    }
    if (isActive || chain === state.activeChain) renderHomeHistory();
  }

  async function refreshWithToast() {
    if (!state.keys) return;
    showToast(t('refreshing'));
    await refreshAll();
    showToast(t('refreshed'));
  }

  /* ============================ modal ============================ */

  function openModal(html, mount) {
    el.modalBackdrop._blockClose = false;
    el.modalClose.hidden = false;
    el.modalContent.innerHTML = html;
    el.modalBackdrop.hidden = false;
    if (mount) mount(el.modalContent);
  }

  function openNoticeModal(html, mount) {
    el.modalBackdrop._blockClose = true;
    el.modalClose.hidden = true;
    el.modalContent.innerHTML = html;
    el.modalBackdrop.hidden = false;
    if (mount) mount(el.modalContent);
  }

  function closeModal() {
    el.modalBackdrop.hidden = true;
    el.modalBackdrop._blockClose = false;
    el.modalClose.hidden = false;
    el.modalContent.innerHTML = '';
  }

  /* ============================ send ============================ */

  function openSendModal(chain) {
    if (!state.keys) return;
    const selected = Chains.config[chain] ? chain : state.activeChain;
    const options = Chains.order.map((c) => (
      '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' +
      Chains.config[c].name + ' · ' + Chains.config[c].network + '</option>'
    )).join('');

    const html = '<h2>' + esc(t('sendCrypto')) + '</h2>' +
      '<p class="lead">' + esc(t('sendLead')) + '</p>' +
      '<div class="field"><label>' + esc(t('network')) + '</label><select id="sendChain">' + options + '</select></div>' +
      '<div class="field"><label id="sendToLabel">' + esc(t('recipient')) + '</label><input id="sendTo" autocomplete="off" spellcheck="false" placeholder="' + esc(t('recipientPhEns')) + '"><div class="ens-hint" id="sendResolved" hidden></div></div>' +
      '<div class="field"><label>' + esc(t('amount')) + '</label><div class="amount-row">' +
      '<input id="sendAmount" type="number" min="0" step="any" inputmode="decimal" placeholder="0.0">' +
      '<button class="copy-btn" id="sendMax" type="button">' + esc(t('max')) + '</button></div></div>' +
      '<div class="meta-row"><span id="sendAvail">' + esc(t('available')) + '—</span><span id="sendSymbol"></span></div>' +
      '<div class="status err" id="sendStatus" hidden></div>' +
      '<button class="primary-button" id="sendSubmit" type="button">' + esc(t('reviewSend')) + '</button>';

    openModal(html, (root) => {
      const chainSelect = root.querySelector('#sendChain');
      const toInput = root.querySelector('#sendTo');
      const toLabel = root.querySelector('#sendToLabel');
      const resolvedEl = root.querySelector('#sendResolved');
      const amountInput = root.querySelector('#sendAmount');
      const availEl = root.querySelector('#sendAvail');
      const symbolEl = root.querySelector('#sendSymbol');
      const statusEl = root.querySelector('#sendStatus');
      const submitBtn = root.querySelector('#sendSubmit');
      const maxBtn = root.querySelector('#sendMax');
      let active = selected;

      function syncNetwork() {
        active = chainSelect.value;
        const conf = Chains.config[active];
        const balance = state.balances[active];
        availEl.textContent = t('available') + (balance ? balance.formatted : '—');
        symbolEl.textContent = conf.symbol;
        const evm = active === 'base';
        toLabel.textContent = evm ? t('recipientEns') : t('recipient');
        toInput.placeholder = evm ? t('recipientPhEns') : t('recipientPh');
        if (!evm) {
          resolvedEl.hidden = true;
          delete toInput.dataset.resolved;
        }
      }
      syncNetwork();
      chainSelect.addEventListener('change', syncNetwork);

      async function resolveIfEns() {
        const value = toInput.value.trim();
        delete toInput.dataset.resolved;
        if (active !== 'base' || !Ens.isEnsName(value)) {
          resolvedEl.hidden = true;
          return null;
        }
        resolvedEl.className = 'ens-hint';
        resolvedEl.textContent = t('resolvingName', {name: value});
        resolvedEl.hidden = false;
        try {
          const address = await Ens.resolve(value);
          if (active !== 'base' || toInput.value.trim() !== value) return null;
          toInput.dataset.resolved = address;
          resolvedEl.className = 'ens-hint ok';
          resolvedEl.textContent = '→ ' + address;
          resolvedEl.hidden = false;
          return address;
        } catch (err) {
          if (toInput.value.trim() !== value) return null;
          resolvedEl.className = 'ens-hint err';
          resolvedEl.textContent = err.message || 'Could not resolve that name.';
          resolvedEl.hidden = false;
          return null;
        }
      }
      toInput.addEventListener('blur', resolveIfEns);
      toInput.addEventListener('input', () => {
        delete toInput.dataset.resolved;
        if (!Ens.isEnsName(toInput.value.trim())) resolvedEl.hidden = true;
      });

      maxBtn.addEventListener('click', () => {
        const conf = Chains.config[active];
        const balance = state.balances[active];
        if (!balance || balance.loading) return showToast(t('balLoading'));
        let max = Number(balance.value) || 0;
        if (active === 'base') max = Math.max(0, max - 0.0002);
        else if (active === 'solana') max = Math.max(0, max - 0.00005);
        else if (active === 'stellar') max = Math.max(0, max - 1);
        amountInput.value = max > 0 ? String(Math.floor(max * 1e6) / 1e6) : '0';
        if (max <= 0) showToast(t('notEnough', {sym: conf.symbol}));
      });

      submitBtn.addEventListener('click', async () => {
        statusEl.hidden = true;
        const conf = Chains.config[active];
        const entered = toInput.value.trim();
        const amount = Number(amountInput.value);
        let to = entered;
        let label = '';
        if (active === 'base' && Ens.isEnsName(entered)) {
          if (toInput.dataset.resolved) {
            to = toInput.dataset.resolved;
          } else {
            const original = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = t('resolving');
            try {
              to = await Ens.resolve(entered);
            } catch (err) {
              submitBtn.disabled = false;
              submitBtn.textContent = original;
              return showSendStatus(statusEl, 'err', err.message || 'Could not resolve that ENS name.');
            }
            submitBtn.disabled = false;
            submitBtn.textContent = original;
          }
          label = entered;
        }
        if (!Chains.validateAddress(active, to)) {
          return showSendStatus(statusEl, 'err', active === 'base' ? t('enterValidEns', {name: conf.name, network: conf.network}) : t('enterValid', {name: conf.name, network: conf.network}));
        }
        if (!Number.isFinite(amount) || amount <= 0) {
          return showSendStatus(statusEl, 'err', t('enterAmount'));
        }
        const balance = state.balances[active];
        if (balance && !balance.loading && amount > Number(balance.value)) {
          return showSendStatus(statusEl, 'err', t('exceeds', {bal: balance.formatted, sym: conf.symbol}));
        }
        renderSendConfirm(root, active, to, amount, label);
      });
    });
  }

  function showSendStatus(node, type, message) {
    node.className = 'status ' + type;
    node.textContent = message;
    node.hidden = false;
  }

  function renderSendConfirm(root, chain, to, amount, label) {
    const conf = Chains.config[chain];
    const toCell = label
      ? esc(label) + '<br><small style="color:#777;word-break:break-all">' + esc(to) + '</small>'
      : esc(to);
    root.innerHTML = '<h2>' + esc(t('confirmSend')) + '</h2>' +
      '<div class="key-value"><span>' + esc(t('network')) + '</span><span>' + conf.network + '</span></div>' +
      '<div class="key-value"><span>' + esc(t('to')) + '</span><span>' + toCell + '</span></div>' +
      '<div class="key-value"><span>' + esc(t('amount')) + '</span><span>' + trimAmount(amount) + ' ' + conf.symbol + '</span></div>' +
      '<div class="status info">' + esc(t('broadcastInfo', {name: conf.name})) + '</div>' +
      '<div class="actions"><button class="secondary-button" id="sendBack" type="button">' + esc(t('back')) + '</button>' +
      '<button class="primary-button" id="sendGo" type="button">' + esc(t('sendNow')) + '</button></div>';
    root.querySelector('#sendBack').onclick = () => openSendModal(chain);
    root.querySelector('#sendGo').onclick = () => performSend(root, chain, to, amount);
  }

  async function performSend(root, chain, to, amount) {
    const conf = Chains.config[chain];
    root.innerHTML = '<h2>' + esc(t('sending')) + '</h2>' +
      '<p class="lead">' + esc(t('sendingLead', {name: conf.name})) + '</p>' +
      '<div class="status info"><span class="spin"></span> ' + esc(t('waiting')) + '</div>';
    try {
      const hash = await Chains.send(chain, state.keys, to, amount);
      root.innerHTML = '<h2>' + esc(t('sentTitle')) + '</h2>' +
        '<div class="status ok">' + esc(t('confirmed', {network: conf.network})) + '</div>' +
        '<div class="key-value"><span>' + esc(t('amount')) + '</span><span>' + esc(trimAmount(amount)) + ' ' + conf.symbol + '</span></div>' +
        '<div class="key-value"><span>' + esc(t('txHash')) + '</span><span>' + esc(shortAddr(hash, 8)) + '</span></div>' +
        '<a class="primary-button" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="' + esc(conf.txUrl(hash)) + '" target="_blank" rel="noopener">' + esc(t('viewOn', {name: conf.explorerName})) + '</a>' +
        '<button class="link-button" id="sendDone" type="button">' + esc(t('done')) + '</button>';
      root.querySelector('#sendDone').onclick = closeModal;
      showToast(t('txSent'));
      refreshAll();
    } catch (err) {
      root.innerHTML = '<h2>' + esc(t('sendFailed')) + '</h2>' +
        '<div class="status err">' + esc(humanizeError(err)) + '</div>' +
        '<button class="primary-button" id="sendRetry" type="button">' + esc(t('tryAgain')) + '</button>' +
        '<button class="link-button" id="sendCancel" type="button">' + esc(t('close')) + '</button>';
      root.querySelector('#sendRetry').onclick = () => openSendModal(chain);
      root.querySelector('#sendCancel').onclick = closeModal;
    }
  }

  /* ============================ receive ============================ */

  function openReceiveModal(chain) {
    if (!state.keys) return;
    const conf = Chains.config[chain];
    const address = addressList()[chain];
    const html = '<h2>' + esc(t('receiveTitle', {name: conf.name})) + '</h2>' +
      '<p class="lead">' + esc(t('receiveLead', {network: conf.network, sym: conf.symbol})) + '</p>' +
      '<div class="qr-wrap" id="receiveQr"></div>' +
      '<div class="address-box"><code>' + esc(address) + '</code>' +
      '<button class="copy-btn" data-copy="' + esc(address) + '" id="receiveCopy" type="button">' + esc(t('copy')) + '</button></div>' +
      '<button class="secondary-button" id="receiveFaucet" type="button">' + esc(t('getTestnet', {sym: conf.symbol})) + '</button>';

    openModal(html, (root) => {
      const qrNode = root.querySelector('#receiveQr');
      try {
        new QRCode(qrNode, { text: address, width: 170, height: 170, colorDark: '#000000', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
      } catch (err) {
        qrNode.textContent = 'QR unavailable';
      }
      root.querySelector('#receiveCopy').onclick = () => copyText(address);
      root.querySelector('#receiveFaucet').onclick = () => requestFaucet(chain);
    });
  }

  async function requestFaucet(chain) {
    if (!state.keys) return;
    const conf = Chains.config[chain];
    const address = addressList()[chain];
    if (chain === 'base') {
      window.open(conf.faucet, '_blank', 'noopener');
      showToast(t('openFaucet'));
      return;
    }
    showToast(t('faucetRequested'));
    try {
      const result = await Chains.faucet(chain, address);
      showToast(result.hash ? 'Airdrop requested. It may take a moment to arrive.' : 'Faucet funded your account.');
      setTimeout(refreshAll, 3000);
    } catch (err) {
      showToast(humanizeError(err));
    }
  }

  /* ============================ reveal / password / lock ============================ */

  function openRevealModal() {
    if (!state.keys) return;
    const html = '<h2>Reveal seed phrase</h2>' +
      '<p class="lead">Enter your password to view your recovery phrase. Never share it with anyone.</p>' +
      '<div class="field" id="revealField"><label>Password</label>' +
      '<input type="password" id="revealPw" autocomplete="current-password" placeholder="Wallet password"></div>' +
      '<div class="status err" id="revealErr" hidden></div>' +
      '<div class="seed-grid" id="revealSeed" hidden></div>' +
      '<button class="primary-button" id="revealGo" type="button">Reveal</button>';

    openModal(html, (root) => {
      root.querySelector('#revealGo').onclick = async () => {
        const password = root.querySelector('#revealPw').value;
        const errEl = root.querySelector('#revealErr');
        const seedEl = root.querySelector('#revealSeed');
        errEl.hidden = true;
        try {
          const phrase = await WalletCore.revealPhrase(password);
          renderSeedGrid(seedEl, phrase);
          seedEl.hidden = false;
          root.querySelector('#revealGo').hidden = true;
          root.querySelector('#revealField').hidden = true;
          const note = document.createElement('p');
          note.className = 'modal-note';
          note.textContent = 'Anyone with these words can control your funds. Keep them offline and never type them into a website.';
          seedEl.after(note);
        } catch (err) {
          errEl.textContent = err.message || 'Incorrect password.';
          errEl.hidden = false;
        }
      };
    });
  }

  function openChangePasswordModal() {
    if (!state.keys) return;
    const html = '<h2>Change password</h2>' +
      '<p class="lead">Your seed phrase will be re-encrypted with the new password.</p>' +
      '<div class="field"><label>Current password</label><input type="password" id="cpOld" autocomplete="current-password"></div>' +
      '<div class="field"><label>New password</label><input type="password" id="cpNew" autocomplete="new-password"></div>' +
      '<div class="field"><label>Confirm new password</label><input type="password" id="cpNew2" autocomplete="new-password"></div>' +
      '<div class="status err" id="cpErr" hidden></div>' +
      '<button class="primary-button" id="cpGo" type="button">Update password</button>';

    openModal(html, (root) => {
      root.querySelector('#cpGo').onclick = async () => {
        const oldPw = root.querySelector('#cpOld').value;
        const n1 = root.querySelector('#cpNew').value;
        const n2 = root.querySelector('#cpNew2').value;
        const errEl = root.querySelector('#cpErr');
        errEl.hidden = true;
        if (n1.length < 8) { errEl.textContent = 'New password must be at least 8 characters.'; errEl.hidden = false; return; }
        if (n1 !== n2) { errEl.textContent = 'New passwords do not match.'; errEl.hidden = false; return; }
        const btn = root.querySelector('#cpGo');
        btn.disabled = true;
        btn.textContent = 'Updating…';
        try {
          state.keys = await WalletCore.changePassword(oldPw, n1);
          closeModal();
          showToast(t('pwChanged'));
        } catch (err) {
          errEl.textContent = err.message || 'Could not update password.';
          errEl.hidden = false;
          btn.disabled = false;
          btn.textContent = 'Update password';
        }
      };
    });
  }

  function lockWallet() {
    state.keys = null;
    state.balances = {};
    state.history = {};
    closeModal();
    el.appShell.hidden = true;
    showGateView(WalletCore.walletExists() ? 'unlock' : 'welcome');
  }

  function openDeleteModal() {
    const html = '<h2>Delete wallet</h2>' +
      '<p class="lead">This erases the encrypted seed phrase and addresses stored on this device. Without a backup you lose access forever.</p>' +
      '<div class="status err">This cannot be undone.</div>' +
      '<div class="actions"><button class="secondary-button" id="delCancel" type="button">Cancel</button>' +
      '<button class="primary-button" id="delGo" type="button" style="background:#ef626c;color:#fff">Delete</button></div>';
    openModal(html, (root) => {
      root.querySelector('#delCancel').onclick = closeModal;
      root.querySelector('#delGo').onclick = () => {
        WalletCore.deleteWallet();
        state.keys = null;
        state.balances = {};
        state.history = {};
        closeModal();
        el.appShell.hidden = true;
        showGateView('welcome');
        showToast(t('walletErased'));
      };
    });
  }

  /* ============================ history / info ============================ */

  async function openHistoryModal(chain) {
    if (!state.keys) return;
    const conf = Chains.config[chain];
    openModal('<h2>' + conf.name + ' activity</h2>' +
      '<p class="lead">' + conf.network + ' · latest transactions</p>' +
      '<div id="histModalBody"><div class="status info"><span class="spin"></span> Loading…</div></div>');

    let items = state.history[chain];
    if (!items) {
      items = await Chains.getHistory(chain, addressList()[chain]).catch(() => []);
      state.history[chain] = items;
    }
    const body = document.getElementById('histModalBody');
    if (!body) return;
    body.innerHTML = items.length
      ? '<div class="history-list">' + items.map(historyItemHtml).join('') + '</div>'
      : '<div class="empty-state">No ' + conf.name + ' transactions yet.</div>';
  }

  function openNetworksModal() {
    const rows = Chains.order.map((chain) => {
      const conf = Chains.config[chain];
      return '<div class="key-value"><span>' + conf.name + '</span><span>' + conf.network + '</span></div>';
    }).join('');
    openModal('<h2>Networks</h2>' +
      '<p class="lead">This wallet connects to public testnets only. No mainnet funds are at risk.</p>' +
      rows +
      '<div class="key-value"><span>Base RPC</span><span>sepolia.base.org</span></div>' +
      '<div class="key-value"><span>Solana RPC</span><span>api.devnet.solana.com</span></div>' +
      '<div class="key-value"><span>Stellar Horizon</span><span>horizon-testnet.stellar.org</span></div>');
  }

  function openAboutModal() {
    openModal('<h2>About &amp; support</h2>' +
      '<p class="lead">Flash wallet is a non-custodial, client-side wallet. Your keys are generated and encrypted in this browser.</p>' +
      '<div class="key-value"><span>Chains</span><span>Base · Solana · Stellar</span></div>' +
      '<div class="key-value"><span>Network</span><span>Testnet only</span></div>' +
      '<div class="key-value"><span>Storage</span><span>Encrypted on this device</span></div>' +
      '<div class="status info">Someone deserves more than a thank you — but keep your seed phrase private.</div>' +
      '<a class="primary-button" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="https://www.alchemy.com/faucets/base-sepolia" target="_blank" rel="noopener">Base Sepolia faucet</a>');
  }
})();
