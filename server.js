// ================================================================
// FICHIER : server/server.js
// RÔLE : Serveur HTTP + Socket.io + API Email + Appels de groupe
// ================================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== 1. MIDDLEWARES ==========
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.static(path.join(__dirname, '../')));

// ========== 2. CONFIGURATION EMAIL ==========
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ========== 2. ROUTE RACINE ==========
app.get('/', (req, res) => {
  res.send('🦚 Serveur PaonConnect est opérationnel !');
});

// ========== 3. CONFIGURATION EMAIL ==========
// ... (le reste du code)

app.post('/api/send-email', async (req, res) => {
  const { email, prenom, identifiant, code } = req.body;

  console.log('📧 Envoi email à :', email);
  console.log('📧 Prénom :', prenom);
  console.log('📧 Identifiant :', identifiant);
  console.log('📧 Code :', code);

  if (!email || !prenom || !identifiant || !code) {
    return res.status(400).json({ message: 'Champs manquants.' });
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: '🦚 Bienvenue sur PaonConnect',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f6f0; border-radius: 20px; overflow: hidden; border: 1px solid #e8e0d0; box-shadow: 0 8px 30px rgba(0,0,0,0.08);">
        
        <!-- En-tête -->
        <div style="background: linear-gradient(135deg, #0A3D47 0%, #0B5E44 100%); padding: 30px 20px; text-align: center; border-bottom: 4px solid #C9A84C;">
          <div style="font-size: 48px; display: block; margin-bottom: 6px;">🦚</div>
          <h1 style="color: #C9A84C; font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: 700; margin: 0; letter-spacing: 2px;">PaonConnect</h1>
          <p style="color: rgba(255,255,255,0.5); font-size: 13px; margin: 4px 0 0 0; letter-spacing: 0.3em; text-transform: uppercase;">Espace privé de la famille SANOUSSI</p>
        </div>

        <!-- Corps -->
        <div style="padding: 30px 28px; background: #ffffff;">
          <p style="font-size: 18px; color: #08120F; margin: 0 0 6px 0; font-weight: 600;">Bonjour <span style="color: #C9A84C;">${prenom}</span>,</p>
          <p style="color: #3d3d3d; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">Votre demande d'invitation a été acceptée avec succès. Vous pouvez désormais accéder à votre espace privé PaonConnect.</p>

          <div style="background: #f5f0e8; border-radius: 12px; padding: 18px 20px; margin-bottom: 20px; border-left: 4px solid #C9A84C;">
            <p style="margin: 6px 0; font-size: 15px; color: #08120F;">
              <strong style="color: #0A3D47;">🔑 Identifiant :</strong>
              <span style="background: #e8e0d0; padding: 3px 12px; border-radius: 6px; font-weight: 600; font-size: 15px; color: #0A3D47; display: inline-block;">${identifiant}</span>
            </p>
            <p style="margin: 10px 0 4px 0; font-size: 15px; color: #08120F;">
              <strong style="color: #0A3D47;">🔐 Code de confirmation :</strong>
              <span style="background: #C9A84C; padding: 3px 14px; border-radius: 6px; font-weight: 700; font-size: 18px; color: #0A3D47; letter-spacing: 2px; display: inline-block;">${code}</span>
            </p>
          </div>

          <div style="background: #fff5f5; border: 1px solid #f5d0d0; border-radius: 10px; padding: 14px 18px; margin-bottom: 20px;">
            <p style="margin: 0; color: #b43b2c; font-size: 13px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 18px;">⚠️</span>
              <strong>Important :</strong> Conservez ce code précieusement. Il sera nécessaire pour vos prochaines connexions.
            </p>
          </div>

          <p style="color: #3d3d3d; font-size: 14px; line-height: 1.6; margin: 0 0 6px 0;">Bienvenue dans la communauté SANOUSSI !</p>
          <p style="color: #3d3d3d; font-size: 14px; margin: 0;">À très bientôt sur PaonConnect.</p>
        </div>

        <div style="background: #f8f6f0; padding: 18px 28px; text-align: center; border-top: 1px solid #e8e0d0;">
          <p style="margin: 0; color: #999; font-size: 12px; letter-spacing: 0.05em;">
            Collectivité SANOUSSI · Iyerou Okin · Offa / Porto-Novo
          </p>
          <p style="margin: 4px 0 0 0; color: #bbb; font-size: 11px;">
            Cet email a été envoyé automatiquement. Merci de ne pas y répondre.
          </p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email envoyé :', info.messageId);
    res.status(200).json({ message: 'Email envoyé avec succès.' });
  } catch (error) {
    console.error('❌ Erreur envoi email:', error);
    res.status(500).json({ message: 'Erreur lors de l\'envoi.' });
  }
});

// ========== 3. SERVEUR HTTP ==========
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Serveur PaonConnect lancé sur http://0.0.0.0:${PORT}`);
});

// ========== 4. SOCKET.IO ==========
const io = require('socket.io')(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

const connectedUsers = {};
const callRooms = {};

io.on('connection', (socket) => {
  console.log('🟢 Nouvelle connexion Socket:', socket.id);

  socket.on('user-connect', (userData) => {
    connectedUsers[socket.id] = userData;
    socket.userId = userData.id;
    io.emit('users-update', Object.values(connectedUsers));
    console.log(`👤 ${userData.prenom} ${userData.nom} connecté`);
  });

  socket.on('join-group', (groupId) => {
    socket.join(`group-${groupId}`);
    console.log(`📁 Socket ${socket.id} a rejoint le groupe ${groupId}`);
  });
  socket.on('leave-group', (groupId) => {
    socket.leave(`group-${groupId}`);
    console.log(`📁 Socket ${socket.id} a quitté le groupe ${groupId}`);
  });

  socket.on('send-message', (data) => {
    const { groupId, content } = data;
    const user = connectedUsers[socket.id];
    if (!user) return;
    const message = {
      userId: user.id,
      prenom: user.prenom,
      nom: user.nom,
      role: user.role || 'user',
      content,
      createdAt: new Date().toISOString()
    };
    io.to(`group-${groupId}`).emit('new-message', message);
    console.log(`💬 Message de ${user.prenom} dans ${groupId}`);
  });

  socket.on('send-audio-message', (data) => {
    const { groupId, message } = data;
    const user = connectedUsers[socket.id];
    if (!user) return;
    message.userId = user.id;
    message.prenom = user.prenom;
    message.nom = user.nom;
    message.role = user.role || 'user';
    message.createdAt = new Date().toISOString();
    io.to(`group-${groupId}`).emit('new-audio-message', message);
    console.log(`🎤 Message audio de ${user.prenom} dans ${groupId}`);
  });

  socket.on('send-file-message', (data) => {
    const { groupId, message } = data;
    const user = connectedUsers[socket.id];
    if (!user) return;
    io.to(`group-${groupId}`).emit('new-file-message', message);
    console.log(`📎 Fichier envoyé par ${user.prenom} dans ${groupId}`);
  });

  socket.on('typing', (data) => {
    const { groupId } = data;
    const user = connectedUsers[socket.id];
    if (!user || !groupId) return;
    socket.to(`group-${groupId}`).emit('user-typing', { userId: user.id, prenom: user.prenom });
  });

  socket.on('stop-typing', (data) => {
    const { groupId } = data;
    const user = connectedUsers[socket.id];
    if (!user || !groupId) return;
    socket.to(`group-${groupId}`).emit('user-stop-typing', { userId: user.id });
  });

  // ================================================================
  // ===== GESTION DES RÉACTIONS (NOUVEAU) ==========================
  // ================================================================
  socket.on('message-reaction', (data) => {
    socket.on('message-deleted', (data) => {
      const { messageId, groupId } = data;
      if (!groupId) return;
      io.to(`group-${groupId}`).emit('message-deleted', { messageId });
      console.log(`🗑️ Message ${messageId} supprimé dans le groupe ${groupId}`);
    });

    socket.on('message-seen', (data) => {
      const { messageId, userId, groupId } = data;
      if (!groupId) return;
      socket.to(`group-${groupId}`).emit('message-seen', { messageId, userId });
    });

    socket.on('message-edited', (data) => {
      const { messageId, newContent, groupId } = data;
      if (!groupId) return;
      io.to(`group-${groupId}`).emit('message-edited', { messageId, newContent });
      console.log(`✏️ Message ${messageId} modifié dans le groupe ${groupId}`);
    });

    socket.on('delete-selected-messages', (data) => {
      const { messageIds, groupId } = data;
      if (!groupId) return;
      io.to(`group-${groupId}`).emit('messages-deleted', { groupId, count: messageIds?.length || 0 });
      console.log(`🗑️ ${messageIds?.length || 0} message(s) supprimé(s) dans le groupe ${groupId}`);
    });
    const { messageId, reaction, userId, removed, groupId } = data;
    if (!groupId) {
      console.warn('⚠️ Réaction reçue sans groupId, ignorée.');
      return;
    }

    // Diffuser la réaction à tout le groupe
    io.to(`group-${groupId}`).emit('new-reaction', {
      messageId,
      reaction,
      userId,
      removed
    });

    console.log(`🔁 Réaction ${reaction} ${removed ? 'retirée' : 'ajoutée'} par ${userId} sur le message ${messageId} dans le groupe ${groupId}`);
  });

  // ================================================================
  // ===== APPELS DE GROUPE ========================================
  // ================================================================

  socket.on('call-request', (data) => {
    const { groupId, type, fromName } = data;
    const caller = connectedUsers[socket.id];
    if (!caller) return;

    if (!callRooms[groupId]) {
      callRooms[groupId] = {
        caller: caller.id,
        type: type,
        participants: [caller.id],
        startTime: Date.now()
      };
    } else {
      socket.emit('call-error', { message: 'Un appel est déjà en cours dans ce groupe.' });
      return;
    }

    const room = io.sockets.adapter.rooms.get(`group-${groupId}`);
    if (!room) return;

    const targetSockets = [];
    room.forEach(socketId => {
      if (socketId !== socket.id) targetSockets.push(socketId);
    });

    const notificationData = {
      from: caller.id,
      fromName: `${caller.prenom} ${caller.nom}`,
      fromPrenom: caller.prenom,
      fromNom: caller.nom,
      type: type,
      groupId: groupId
    };

    targetSockets.forEach(socketId => {
      io.to(socketId).emit('incoming-call', notificationData);
    });

    console.log(`📞 Appel ${type} lancé par ${caller.prenom} dans le groupe ${groupId}`);
  });

  socket.on('call-accept', (data) => {
    const { groupId, userId } = data;
    const user = connectedUsers[socket.id];
    if (!user) return;

    const room = callRooms[groupId];
    if (!room) {
      socket.emit('call-error', { message: 'Aucun appel en cours dans ce groupe.' });
      return;
    }

    if (!room.participants.includes(userId)) {
      room.participants.push(userId);
    }

    const participantList = room.participants.map(id => {
      for (const [sid, u] of Object.entries(connectedUsers)) {
        if (u.id === id) return { id: u.id, prenom: u.prenom, nom: u.nom };
      }
      return null;
    }).filter(p => p !== null);

    room.participants.forEach(pid => {
      for (const [sid, u] of Object.entries(connectedUsers)) {
        if (u.id === pid) {
          io.to(sid).emit('participant-joined', {
            participants: participantList,
            userId: userId
          });
          break;
        }
      }
    });

    console.log(`📞 ${user.prenom} a rejoint l'appel du groupe ${groupId}`);
  });

  socket.on('call-reject', (data) => {
    const { groupId } = data;
    console.log(`📞 Un utilisateur a refusé l'appel du groupe ${groupId}`);
  });

  socket.on('call-leave', (data) => {
    const { groupId } = data;
    const user = connectedUsers[socket.id];
    if (!user) return;

    const room = callRooms[groupId];
    if (!room) return;

    room.participants = room.participants.filter(id => id !== user.id);

    const participantList = room.participants.map(id => {
      for (const [sid, u] of Object.entries(connectedUsers)) {
        if (u.id === id) return { id: u.id, prenom: u.prenom, nom: u.nom };
      }
      return null;
    }).filter(p => p !== null);

    room.participants.forEach(pid => {
      for (const [sid, u] of Object.entries(connectedUsers)) {
        if (u.id === pid) {
          io.to(sid).emit('participant-left', {
            participantId: user.id,
            participants: participantList
          });
          break;
        }
      }
    });

    if (room.participants.length === 0) {
      delete callRooms[groupId];
      console.log(`📞 Appel du groupe ${groupId} terminé (plus de participants)`);
    }
  });

  socket.on('call-end', (data) => {
    const { groupId, duration } = data;
    const room = callRooms[groupId];
    if (!room) return;

    room.participants.forEach(pid => {
      for (const [sid, u] of Object.entries(connectedUsers)) {
        if (u.id === pid) {
          io.to(sid).emit('call-ended', { duration });
          break;
        }
      }
    });

    delete callRooms[groupId];
    console.log(`📞 Appel du groupe ${groupId} terminé, durée: ${duration}s`);
  });

  socket.on('webrtc-offer', (data) => {
    const { targetUserId, offer } = data;
    let targetSocket = null;
    for (const [sid, u] of Object.entries(connectedUsers)) {
      if (u.id === targetUserId) { targetSocket = sid; break; }
    }
    if (!targetSocket) return;
    io.to(targetSocket).emit('webrtc-offer', {
      offer,
      from: socket.id,
      fromUserId: socket.userId
    });
    console.log('📤 Offre WebRTC envoyée à', targetUserId);
  });
  socket.on('webrtc-answer', (data) => {
    const { targetSocket, answer } = data;
    io.to(targetSocket).emit('webrtc-answer', {
      answer,
      from: socket.id,
      fromUserId: socket.userId
    });
    console.log('📤 Réponse WebRTC envoyée à', targetSocket);
  });
  socket.on('webrtc-ice-candidate', (data) => {
    const { targetUserId, candidate } = data;
    let targetSocket = null;
    for (const [sid, u] of Object.entries(connectedUsers)) {
      if (u.id === targetUserId) { targetSocket = sid; break; }
    }
    if (!targetSocket) return;
    io.to(targetSocket).emit('webrtc-ice-candidate', {
      candidate,
      from: socket.id,
      fromUserId: socket.userId
    });
    console.log('🧊 ICE candidate relayé à', targetUserId);
  });

  socket.on('disconnect', () => {
    const user = connectedUsers[socket.id];
    if (user) {
      for (const [groupId, room] of Object.entries(callRooms)) {
        if (room.participants.includes(user.id)) {
          room.participants = room.participants.filter(id => id !== user.id);
          room.participants.forEach(pid => {
            for (const [sid, u] of Object.entries(connectedUsers)) {
              if (u.id === pid) {
                io.to(sid).emit('participant-left', {
                  participantId: user.id,
                  participants: room.participants.map(id => {
                    for (const [s, u2] of Object.entries(connectedUsers)) {
                      if (u2.id === id) return { id: u2.id, prenom: u2.prenom, nom: u2.nom };
                    }
                    return null;
                  }).filter(p => p !== null)
                });
                break;
              }
            }
          });
          if (room.participants.length === 0) delete callRooms[groupId];
        }
      }
      delete connectedUsers[socket.id];
      io.emit('users-update', Object.values(connectedUsers));
      console.log(`🔴 ${user.prenom} ${user.nom} déconnecté`);
    }
  });
});

console.log('🦚 PaonConnect Socket.IO prêt !');