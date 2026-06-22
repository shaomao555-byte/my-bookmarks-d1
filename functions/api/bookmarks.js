export async function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);
    const method = request.method;

    if (method === 'GET') {
        const { results } = await env.DB.prepare(
            "SELECT * FROM bookmarks ORDER BY created_at DESC"
        ).all();
        return new Response(JSON.stringify(results), {
            headers: { "Content-Type": "application/json" }
        });
    }

    if (method === 'POST') {
        const { title, url: targetUrl } = await request.json();
        await env.DB.prepare(
            "INSERT INTO bookmarks (title, url) VALUES (?, ?)"
        ).bind(title, targetUrl).run();
        return new Response(JSON.stringify({ success: true }), { status: 201 });
    }

    if (method === 'DELETE') {
        const id = url.searchParams.get('id');
        if (!id) return new Response("Missing ID", { status: 400 });
        await env.DB.prepare(
            "DELETE FROM bookmarks WHERE id = ?"
        ).bind(id).run();
        return new Response(JSON.stringify({ success: true }));
    }

    return new Response("Method Not Allowed", { status: 405 });
}