const prisma = require('./src/config/database');

(async () => {
  const notifs = await prisma.notification.findMany({ orderBy: { createdAt: 'desc' } });
  console.log('Total notifications en BDD :', notifs.length);
  notifs.forEach(n => console.log('  - ' + n.titre + ' | type:' + n.type + ' | cible:' + n.cible));

  console.log('');

  const users = await prisma.user.findMany({
    select: { name: true, email: true, role: true, filiere: true, niveau: true, isPremium: true, isBlocked: true }
  });
  console.log('Total utilisateurs :', users.length);
  users.forEach(u => console.log('  - ' + u.name + ' | ' + u.email + ' | ' + u.role + ' | ' + u.filiere + ' ' + u.niveau + ' | premium:' + u.isPremium + ' | bloque:' + u.isBlocked));

  console.log('');

  const uns = await prisma.userNotification.findMany({
    include: {
      user: { select: { name: true, email: true } },
      notification: { select: { titre: true } }
    }
  });
  console.log('Total UserNotifications :', uns.length);
  uns.forEach(un => console.log('  - ' + un.user.name + ' recoit : ' + un.notification.titre));

  process.exit(0);
})();