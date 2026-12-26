import matter from 'gray-matter';

export function getAllPosts(language, postNames) {
    return postNames.map(postName => {
        try {
            const markdownModule = require(`../posts/${language}/${postName}.md`);
            const rawContent = markdownModule.default || markdownModule;

            // Parsear with gray-matter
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

export function getPostBySlug(language, slug, postNames) {
    const allPosts = getAllPosts(language, postNames);
    return allPosts.find(post => post.slug === slug);
}