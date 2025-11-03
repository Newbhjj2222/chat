import { db } from "@/lib/firebaseAdmin";

export async function GET() {
  const snapshot = await db.collection("messages").get();
  const messages = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return Response.json(messages);
}

export async function POST(req) {
  const body = await req.json();
  const newMessage = {
    text: body.text,
    sender: body.sender,
    receiver: body.receiver,
    timestamp: Date.now(),
  };

  const docRef = await db.collection("messages").add(newMessage);
  return Response.json({ id: docRef.id, ...newMessage });
}
