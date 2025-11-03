import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

export async function POST(req) {
  try {
    const { username } = await req.json();
    const postsRef = collection(db, "posts");
    const q = query(postsRef, where("author", "==", username));
    const snapshot = await getDocs(q);

    const posts = [];

    for (const doc of snapshot.docs) {
      const data = doc.data();
      const postId = doc.id;

      // Kuraho HTML tags
      const cleanStory = data.story ? data.story.replace(/<[^>]*>/g, "") : "";
      const summary =
        cleanStory.length > 300
          ? cleanStory.substring(0, 300) + "..."
          : cleanStory;

      // Fata comments muri subcollection
      const commentsRef = collection(db, "posts", postId, "comments");
      const commentsSnap = await getDocs(commentsRef);

      posts.push({
        id: postId,
        head: data.head,
        imageurl: data.imageurl,
        story: summary,
        views: data.views || 0,
        comments: commentsSnap.size,
        categories: data.categories || [],
      });
    }

    return new Response(JSON.stringify(posts), { status: 200 });
  } catch (err) {
    console.error("🔥 Firestore error:", err);
    return new Response(JSON.stringify({ error: "Failed to load posts" }), {
      status: 500,
    });
  }
}
