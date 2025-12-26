import matter from 'gray-matter';

export function getAllPosts(postNames) {
    return postNames.map(postName => {
        try {
            const markdownModule = require(`../posts/${postName}.md`);
            const rawContent = markdownModule.default || markdownModule;

            // Parsear con gray-matter
            const parsed = matter(rawContent);

            return {
                slug: postName,
                content: parsed.content,
                title: parsed.data.title || postName,
                date: parsed.data.date,
                excerpt: parsed.data.summary || parsed.data.excerpt,
                author: parsed.data.author,
                ...parsed.data
            };
        } catch (error) {
            return {
                slug: postName,
                title: postName,
                date: 'Error',
                excerpt: '',
                content: ''
            };
        }
    }).sort((a, b) => {
        if (!a.date || !b.date) return 0;
        return a.date < b.date ? 1 : -1;
    });
}

export function getPostBySlug(slug, postNames) {
    const allPosts = getAllPosts(postNames);
    return allPosts.find(post => post.slug === slug);
}