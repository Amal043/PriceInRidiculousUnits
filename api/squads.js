import { classifyServerError, connectToDatabase, parseRequestBody } from './_db.js';

const FUN_CODES = ['CHAI', 'MOMO', 'BROKE', 'YOLO', 'SAVA', 'DEBT', 'TAPR', 'GAIN'];

function generate4LetterCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += letters[Math.floor(Math.random() * letters.length)];
  }
  return out;
}

function formatSquad(doc) {
  if (!doc) return null;
  const sortedMembers = [...(doc.members || [])].sort((a, b) => b.totalSaved - a.totalSaved);
  return {
    code: doc.code,
    squadName: doc.squadName,
    members: sortedMembers,
    createdAt: doc.createdAt,
  };
}

export default async function handler(req, res) {
  try {
    const db = await connectToDatabase();
    const squadsCol = db.collection('squads');

    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const code = (url.searchParams.get('code') || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{3,8}$/.test(code)) {
        return res.status(400).json({ error: 'Valid squad code (3–8 alphanumeric chars) is required.' });
      }

      const squad = await squadsCol.findOne({ code }, { projection: { _id: 0 } });
      if (!squad) {
        return res.status(404).json({ error: `Squad "${code}" not found.` });
      }

      return res.status(200).json({ squad: formatSquad(squad) });
    }

    if (req.method === 'POST') {
      const body = await parseRequestBody(req);
      const { action, squadName, memberName, code } = body;
      const cleanMember =
        typeof memberName === 'string' && memberName.trim()
          ? memberName.trim().slice(0, 24)
          : 'Roommate';

      if (action === 'create') {
        const cleanSquad =
          typeof squadName === 'string' && squadName.trim()
            ? squadName.trim().slice(0, 36)
            : 'Hostel Legends';

        let roomCode =
          Math.random() < 0.25
            ? FUN_CODES[Math.floor(Math.random() * FUN_CODES.length)].slice(0, 4)
            : generate4LetterCode();

        for (let attempt = 0; attempt < 6; attempt++) {
          const exists = await squadsCol.findOne({ code: roomCode });
          if (!exists) break;
          roomCode = generate4LetterCode();
        }

        const doc = {
          code: roomCode,
          squadName: cleanSquad,
          members: [{ name: cleanMember, totalSaved: 0, resistsCount: 0 }],
          createdAt: new Date(),
        };

        await squadsCol.insertOne(doc);
        return res.status(201).json({ squad: formatSquad(doc) });
      }

      if (action === 'join') {
        const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
        if (!/^[A-Z0-9]{3,8}$/.test(cleanCode)) {
          return res.status(400).json({ error: 'Enter a valid 3–8 character squad code.' });
        }

        const squad = await squadsCol.findOne({ code: cleanCode });
        if (!squad) {
          return res.status(404).json({ error: `Squad "${cleanCode}" not found.` });
        }

        const alreadyMember = (squad.members || []).some(
          (m) => m.name.toLowerCase() === cleanMember.toLowerCase()
        );

        if (!alreadyMember) {
          await squadsCol.updateOne(
            { code: cleanCode },
            {
              $push: {
                members: { name: cleanMember, totalSaved: 0, resistsCount: 0 },
              },
            }
          );
        }

        const updated = await squadsCol.findOne({ code: cleanCode }, { projection: { _id: 0 } });
        return res.status(200).json({ squad: formatSquad(updated) });
      }

      return res.status(400).json({ error: 'Invalid squad action.' });
    }

    if (req.method === 'PATCH') {
      const body = await parseRequestBody(req);
      const cleanCode = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
      const cleanMember =
        typeof body.memberName === 'string' && body.memberName.trim()
          ? body.memberName.trim().slice(0, 24)
          : '';
      const amountInINR = Number(body.amountInINR);

      if (
        !/^[A-Z0-9]{3,8}$/.test(cleanCode) ||
        !cleanMember ||
        !Number.isFinite(amountInINR) ||
        amountInINR <= 0 ||
        amountInINR > 100000000
      ) {
        return res.status(400).json({ error: 'Valid code, memberName, and reasonable amountInINR required.' });
      }

      const squad = await squadsCol.findOne({ code: cleanCode });
      if (!squad) {
        return res.status(404).json({ error: `Squad "${cleanCode}" not found.` });
      }

      const rounded = Math.round(amountInINR);
      const hasMember = (squad.members || []).some(
        (m) => m.name.toLowerCase() === cleanMember.toLowerCase()
      );

      if (hasMember) {
        const exactName = squad.members.find(
          (m) => m.name.toLowerCase() === cleanMember.toLowerCase()
        ).name;
        await squadsCol.updateOne(
          { code: cleanCode, 'members.name': exactName },
          {
            $inc: {
              'members.$.totalSaved': rounded,
              'members.$.resistsCount': 1,
            },
          }
        );
      } else {
        await squadsCol.updateOne(
          { code: cleanCode },
          {
            $push: {
              members: { name: cleanMember, totalSaved: rounded, resistsCount: 1 },
            },
          }
        );
      }

      const updated = await squadsCol.findOne({ code: cleanCode }, { projection: { _id: 0 } });
      return res.status(200).json({ squad: formatSquad(updated) });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Squads API error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
